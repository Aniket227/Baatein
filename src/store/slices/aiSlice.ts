import { createAsyncThunk, createSlice, PayloadAction } from '@reduxjs/toolkit';
import { AxiosError } from 'axios';
import { aiRetryConstants } from '../../constants/app-constants';
import { Api } from '../../services/api/Api';
import { Agent, AgentsResponse, AgentsResponseV2, AgentV2, ConversationsResponse, Message, MessageRequest, MessagesResponse, ReplyItem, ReplyResponse } from '../../types/aiTypes';
import { RemoteConfigState } from './remoteConfigSlice';
import { CommentOnStoryPayload, StoriesResponse } from '../../types/stories';
import { UpdateVoiceModeReq, UpdateVoiceModeRes, VoiceConfigResponse } from '../../types/voiceModeTypes';
import { setAvailableBalance } from './addCashSlice';
import { RootState } from '..';

type MessageStatus = 'pending' | 'sent' | 'delivered' | 'seen' | 'failed';

interface RejectError {
  errCode?: string;
  status?: number;
  message?: string;
}

interface voiceModeDataTypes {
  voice_mode: boolean,
  current_ts?: number,
  voice_timer_start_time_with_buffer?: number 
}

export interface AiState {
  totalUnreadMessages: number;
  isLoadingAgents: boolean;
  isLoadingExpertAgents: boolean;
  isLoadingConversations: boolean;
  isLoadingMessages: boolean;
  isSending: Record<string, boolean>;
  agents: AgentV2[];
  expertAgents: Agent[];
  conversations: ConversationsResponse['data']['conversations'];
  messagesByConversation: Record<string, Message[]>;
  lastReplyByConversation: Record<string, string>;
  pendingRepliesByConversation: Record<string, string[]>;
  pendingReplySender: "user" | "agent" | "system";
  isTypingByConversation: Record<string, boolean>;
  // Tracks whether a delivery loop is running for a conversation to avoid parallel deliveries
  deliveryInProgressByConversation: Record<string, boolean>;
  // Persisted local message chunks for each conversation with agent context
  localMessageChunks: Record<string, { chunks: Message[]; agentId: string }>;
  // Retry state tracking for failed message sends (per message)
  retryStateByMessage: Record<string, {
    retryCount: number;
    originalMessage: MessageRequest;
    isRetrying: boolean;
  }>;
  // Navigation focus state per conversation. If false, append replies immediately (no typing queue)
  isFocusedByConversation: Record<string, boolean>;
  // Agent initiated game 
  agentInitiatedGame: any;
  error?: string;
  voice_mode?: boolean;
  Voice_mode_config_id?: number;
  voiceModeData?: voiceModeDataTypes;
  has_voice_mode_config: boolean;
  voiceModeConfig?: VoiceConfigResponse,
  loadingVoiceConfig: boolean,
  hasMoreMessages: boolean
}

const initialState: AiState = {
  totalUnreadMessages: 0,
  isLoadingAgents: false,
  isLoadingExpertAgents: false,
  isLoadingConversations: false,
  isLoadingMessages: false,
  isSending: {},
  agents: [],
  expertAgents: [],
  conversations: [],
  messagesByConversation: {},
  lastReplyByConversation: {},
  pendingRepliesByConversation: {},
  isTypingByConversation: {},
  deliveryInProgressByConversation: {},
  localMessageChunks: {},
  retryStateByMessage: {},
  isFocusedByConversation: {},
  error: undefined,
  agentInitiatedGame: {},
  pendingReplySender: "agent",
  voiceModeData: undefined,
  voiceModeConfig: undefined,
  loadingVoiceConfig: false,
  voice_mode: false,
  Voice_mode_config_id: undefined,
  has_voice_mode_config: false,
  hasMoreMessages: true
};

export const fetchAgents = createAsyncThunk<AgentsResponseV2>(
  'ai/fetchAgents',
  async (_, { rejectWithValue, getState }) => {
    try {
      const state: any = getState();
      const isNewUser = state.userRegister?.isNewUser;
      const res = await Api.getAiAgentsProfileV2(isNewUser);
      return res;
    } catch (err) {
      return rejectWithValue('Failed to fetch agents');
    }
  }
);

export const fetchExpertAgents = createAsyncThunk<AgentsResponse>(
  'ai/fetchExpertAgents',
  async (_, { rejectWithValue }) => {
    try {
      const res = await Api.getExpertAiAgentsProfile();
      return res;
    } catch (err) {
      return rejectWithValue('Failed to fetch expert agents');
    }
  }
);

export const fetchActiveChats = createAsyncThunk<ConversationsResponse, { userId: string }>(
  'ai/fetchActiveChats',
  async ({ userId }, { rejectWithValue }) => {
    try {
      const res = await Api.getActiveChats(userId);
      return res;
    } catch (err) {
      return rejectWithValue('Failed to fetch active chats');
    }
  }
);

export const getVoiceModeConfig = createAsyncThunk<VoiceConfigResponse, { conversationId: string }, { rejectValue: RejectError }>(
  'ai/getVoiceModeConfig',
  async ({ conversationId }, { rejectWithValue }) => {
    try {
      const res = await Api.getVoiceModeConfig(conversationId);
      return res;
    } catch (error: any) {
      return rejectWithValue({
        errCode: error?.response?.status,
        message: error?.response?.data?.message || error?.message,
      });

    }
  }
);

export const updateVoiceMode = createAsyncThunk<
  UpdateVoiceModeRes,
  UpdateVoiceModeReq
>(
  "ai/updateVoiceMode",
  async ({ voice_mode_config_id, voice_mode, conversation_id }, { rejectWithValue, dispatch }) => {
    const req = {
      voice_mode_config_id,
      voice_mode,
      conversation_id
    }
    try {
      const res = await Api.updateVoiceMode(req);
      if (res?.data?.available_balance != null && res?.data?.available_balance != undefined) {
        dispatch(setAvailableBalance(res?.data?.available_balance))
      }
     return res
    } catch (error: any) {
      return rejectWithValue({
        errCode: error?.response?.status,
        message: error?.response?.data?.message || error?.message,
      });
    }
  }
);

export const fetchChatMessages = createAsyncThunk<MessagesResponse, { conversationId: string, limit: number, offset: number | null }>(
  'ai/fetchChatMessages',
  async ({ conversationId, limit, offset }, { rejectWithValue }) => {
    try {
      const res = await Api.getChatsMessages(conversationId, limit, offset);
      return res;
    } catch (err) {
      return rejectWithValue('Failed to fetch messages');
    }
  }
);

export const retrySendMessage = createAsyncThunk<
  void,
  { conversationId: string; ts: number, agentId: string },
  { state: any }
>(
  'ai/retrySendMessage',
  async ({ conversationId, ts, agentId }, { getState, dispatch }) => {
    const state = getState().ai as AiState;
    const msgs = state.messagesByConversation[conversationId];

    const msg = msgs?.find(m => m.ts === ts);
    if (!msg) return;

    // reset status
    // msg.status = 'pending';
    dispatch(clearRetryState(String(ts)));
    dispatch(updateMessageStatus({
      conversationId,
      ts,
      status: 'pending',
    }));

    dispatch(sendChatMessage({
      conversation_id: conversationId,
      text: msg.content,
      message_type: msg.message_type,
      url: msg.url,
      duration: msg.duration,
      agent_id: agentId,
      ts
    }));
  }
);

let typingTimeout: number;
let statusTimeout: number

const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs < 10 ? "0" : ""}${secs}`;
  };

/** Pending queue entries for structured reply_items (must not collide with JSON suggestedMsg payloads). */
const REPLY_ITEM_QUEUE_PREFIX = '__reply_item__:';

function normalizeRawReplyItems(raw: any[]): ReplyItem[] {
  return raw.map(r => ({
    message: typeof r?.message === 'string' ? r.message : '',
    type: typeof r?.type === 'string' ? r.type : 'text',
    image_url: r?.image_url ?? null,
    audio_url: r?.audio_url ?? null,
    duration: r?.duration ?? null,
    metadata: r?.metadata ?? null,
  }));
}

/**
 * Prefer `reply_items` from the API; otherwise derive items from legacy `replies` / `reply` / top-level media.
 */
function getReplyItemsFromResponse(data: Record<string, any> | undefined): ReplyItem[] {
  if (!data) return [];
  const raw = data.reply_items;
  if (Array.isArray(raw) && raw.length > 0) {
    return normalizeRawReplyItems(raw);
  }
  const items: ReplyItem[] = [];
  const replies = data.replies;
  if (Array.isArray(replies)) {
    for (const msg of replies) {
      if (typeof msg === 'string' && msg.trim()) {
        items.push({
          message: msg,
          type: 'text',
          image_url: null,
          audio_url: null,
          duration: null,
          metadata: null,
        });
      }
    }
  }
  if (typeof data.reply === 'string' && data.reply.trim()) {
    items.push({
      message: data.reply.trim(),
      type: 'text',
      image_url: null,
      audio_url: null,
      duration: null,
      metadata: null,
    });
  }
  const messageType = (data.message_type as string | undefined)?.toLowerCase();
  const mediaUrl = data.url as string | undefined;
  if (messageType === 'image' && mediaUrl) {
    items.push({
      message: '',
      type: 'image',
      image_url: mediaUrl,
      audio_url: null,
      duration: null,
      metadata: null,
    });
  } else if (mediaUrl && messageType === 'voice') {
    items.push({
      message: '',
      type: 'voice',
      image_url: null,
      audio_url: mediaUrl,
      duration: data.duration ?? null,
      metadata: null,
    });
  }
  return items;
}

function formatReplyItemDuration(duration: number | null | undefined): string | undefined {
  if (duration == null || Number.isNaN(Number(duration))) return undefined;
  const n = Number(duration);
  const seconds = n > 10_000 ? n / 1000 : n;
  return formatDuration(seconds);
}

function replyItemToMessage(
  item: ReplyItem,
  ts: number,
  sender: 'user' | 'agent' | 'system',
): Message {
  const typeLower = (item.type || '').toLowerCase();

  if (item.audio_url) {
    const dur =
      typeof item.duration === 'string'
        ? item.duration
        : formatReplyItemDuration(
            typeof item.duration === 'number' ? item.duration : undefined,
          );
    return {
      sender,
      message_type: 'voice',
      url: item.audio_url,
      ts,
      duration: dur,
    };
  }
  if (item.image_url) {
    return {
      sender,
      message_type: 'image',
      url: item.image_url,
      content: item.message || '',
      ts,
    };
  }

  if (typeLower === 'suggestedmsg' || typeLower === 'suggested_msg') {
    const meta = item.metadata;
    const content = Array.isArray(meta)
      ? meta
      : Array.isArray(meta?.questions)
        ? meta.questions
        : suggestedQuestionArrayFromMessage(item.message);
    return {
      sender,
      message_type: 'suggestedMsg',
      ts,
      content: (content && content.length > 0 ? content : [item.message].filter(Boolean)) as any,
    };
  }

  return {
    sender,
    content: item.message || '',
    ts,
    message_type: typeLower && typeLower !== 'text' ? item.type : undefined,
  };
}

function suggestedQuestionArrayFromMessage(message: string): string[] {
  if (!message?.trim()) return [];
  try {
    const parsed = JSON.parse(message);
    return Array.isArray(parsed) ? parsed : [message];
  } catch {
    return [message];
  }
}

function queueEntryToMessage(
  entry: string,
  sender: 'user' | 'agent' | 'system',
  ts: number,
): Message {
  if (entry.startsWith(REPLY_ITEM_QUEUE_PREFIX)) {
    try {
      const item = JSON.parse(entry.slice(REPLY_ITEM_QUEUE_PREFIX.length)) as ReplyItem;
      return replyItemToMessage(item, ts, sender);
    } catch {
      return { sender, content: entry, ts };
    }
  }
  try {
    const parsed = JSON.parse(entry);
    if (parsed?.message_type === 'suggestedMsg') {
      return {
        sender: parsed.sender || sender,
        message_type: parsed.message_type,
        ts: parsed.ts || ts,
        content: parsed.content,
      };
    }
  } catch {
    // plain text
  }
  return { sender, content: entry, ts };
}

function queueEntryTypingLength(entry: string): number {
  if (entry.startsWith(REPLY_ITEM_QUEUE_PREFIX)) {
    try {
      const item = JSON.parse(entry.slice(REPLY_ITEM_QUEUE_PREFIX.length)) as ReplyItem;
      const base = item.message?.length ?? 0;
      if (item.audio_url || item.image_url) return Math.max(base, 24);
      return Math.max(base, 1);
    } catch {
      return entry.length;
    }
  }
  return entry.length;
}

export const commentOnStory = createAsyncThunk<
  any,
  CommentOnStoryPayload
>(
  "stories/commentOnStory",
  async ({ story_id, user_id, text, conversation_id }, { rejectWithValue, dispatch }) => {
    console.log("story_id", story_id, "user_id", user_id, "text", text)
    try {
      dispatch(setTypingByConversation({ conversationId: conversation_id, isTyping: true }));
      if (!story_id) {
        dispatch(setTypingByConversation({ conversationId: conversation_id, isTyping: false }));
        throw new Error("Story id missing");
      }

      const payload = {
        user_id,
        text,
      };

     const res = await Api.commentStory(story_id, payload);
     return {conversationId: conversation_id, response: res}
    } catch (error: any) {
      return rejectWithValue({
        conversationId: conversation_id,
        ts: Date.now(),
      });
    }
  }
);

export const sendChatMessage = createAsyncThunk<{ conversationId: string; response: ReplyResponse; userMessage: string }, MessageRequest & { userMessage?: string }>(
  'ai/sendChatMessage',
  async (payload, { rejectWithValue, getState, dispatch }) => {
    const state = (getState() as any).ai as AiState;
    const remoteConfig = (getState() as any).remoteConfig as RemoteConfigState
    const formatedDuration = payload.duration ? formatDuration((payload.duration || 0) / 1000) : undefined
    // Create unique message identifier using conversation_id + text + timestamp
    const messageId = String(payload.ts);
    const retryState = state.retryStateByMessage[messageId];

    // Check if this is a retry attempt
    const isRetry = retryState?.isRetrying || false;
    const currentRetryCount = retryState?.retryCount || 0;
    const duration = (((payload?.duration) / (remoteConfig.voice_duration_devide_number || 2)) || 0)
    if (payload.message_type == "voice") {
      typingTimeout = setTimeout(() => {
        dispatch(setTypingByConversation({ conversationId: payload.conversation_id, isTyping: true }));
      }, duration);
    } else {
      typingTimeout = setTimeout(() => {
        dispatch(setTypingByConversation({ conversationId: payload.conversation_id, isTyping: true }));
      }, 600);
    }

    try {
      statusTimeout = setTimeout(() => {
        if (payload.message_type == "voice" || payload.message_type == "image") {
          dispatch(updateMessageStatus({ conversationId: payload?.conversation_id, ts: payload.ts, status: 'seen' }));
        }
      }, 1000)

      const res = await Api.sendMessage({ conversation_id: payload.conversation_id, user_id: payload.user_id, text: payload?.text, agent_id: payload.agent_id, contestInstanceId: payload.contestInstanceId, gameType: payload.gameType, message_type: payload?.message_type, url: payload.url, duration: formatedDuration });
      dispatch(setAvailableBalance(res?.data?.available_balance))
      if (isRetry) {
        dispatch(clearRetryState(messageId));
        // clearRetryState(payload.ts.toString())
      }
      clearTimeout(typingTimeout);
      clearTimeout(statusTimeout);
      return { conversationId: payload.conversation_id, response: res, userMessage: payload.text };
    } catch (err) {
      const error = err as AxiosError;
      const status = error?.response?.status;

      const nextRetryCount = currentRetryCount + 1;

      if (nextRetryCount <= aiRetryConstants.maxRetryAttempts) {
        clearTimeout(typingTimeout);
        clearTimeout(statusTimeout);
        dispatch(setRetryState({
          messageId,
          retryCount: nextRetryCount,
          originalMessage: payload,
          isRetrying: true,
        }));

        await new Promise(r => setTimeout(r, aiRetryConstants.retryDelayMs));

        // 🔁 recursive retry with SAME ts
        return await dispatch(sendChatMessage(payload)).unwrap();
      }

      // ❌ retry limit exceeded
      dispatch(clearRetryState(messageId));
      clearTimeout(typingTimeout);
      clearTimeout(statusTimeout)

      return rejectWithValue({
        conversationId: payload.conversation_id,
        ts: payload.ts,
      });
    }

  }
);

const aiSlice = createSlice({
  name: 'ai',
  initialState,
  reducers: {
    updateTotalUnreadMessages: (state, action: PayloadAction<number>) => {
      state.totalUnreadMessages = action.payload;
    },
    appendLocalMessage: (
      state,
      action: PayloadAction<{ conversationId: string; message: Message }>,
    ) => {
      const { conversationId, message } = action.payload;
      const existing = state.messagesByConversation[conversationId] || [];
      state.messagesByConversation[conversationId] = [message, ...existing];
    },
    clearAiError: state => {
      state.error = undefined;
    },
    clearConversationMessages: (state, action: PayloadAction<string>) => {
      delete state.messagesByConversation[action.payload];
      delete state.lastReplyByConversation[action.payload];
      delete state.pendingRepliesByConversation[action.payload];
      delete state.isTypingByConversation[action.payload];
      delete state.localMessageChunks[action.payload];

      // Clean up retry state for all messages in this conversation
      // Object.keys(state.retryStateByMessage).forEach(messageId => {
      //   if (messageId.startsWith(action.payload + '_')) {
      //     delete state.retryStateByMessage[messageId];
      //   }
      // });
      Object.keys(state.retryStateByMessage).forEach(messageId => {
        const retry = state.retryStateByMessage[messageId];
        if (retry?.originalMessage?.conversation_id === action.payload) {
          delete state.retryStateByMessage[messageId];
        }
      });
    },
    enqueueReplies: (
      state,
      action: PayloadAction<{
        conversationId: string;
        replies: string[];
        sender?: 'user' | 'agent' | 'system';
      }>,
    ) => {
      const { conversationId, replies } = action.payload;
      if (!(conversationId in state.messagesByConversation)) return;
      const existingQueue =
        state.pendingRepliesByConversation[conversationId] || [];
      state.pendingRepliesByConversation[conversationId] = [
        ...existingQueue,
        ...replies,
      ];
      state.isTypingByConversation[conversationId] = replies.length > 0;
      state.pendingReplySender = action.payload.sender || 'agent';
    },
    dequeueAndAppendNext: (
      state,
      action: PayloadAction<{ conversationId: string }>,
    ) => {
      const { conversationId } = action.payload;
      const queue = state.pendingRepliesByConversation[conversationId] || [];
      if (queue.length === 0) {
        state.isTypingByConversation[conversationId] = false;
        return;
      }
      const [nextReply, ...rest] = queue;
      state.pendingRepliesByConversation[conversationId] = rest;
      const existing = state.messagesByConversation[conversationId] || [];
      const newMessage = queueEntryToMessage(
        nextReply,
        state.pendingReplySender,
        Date.now(),
      );

      const appended: Message[] = [
        newMessage,
        ...existing,
      ];
      state.messagesByConversation[conversationId] = appended;
      state.lastReplyByConversation[conversationId] =
        (typeof newMessage.content === 'string' && newMessage.content.trim())
          ? newMessage.content
          : newMessage.url || '';
      // state.lastReplyByConversation[conversationId] = nextReply;
      state.isTypingByConversation[conversationId] = rest.length > 0;
    },
    setDeliveryInProgress: (
      state,
      action: PayloadAction<{ conversationId: string; inProgress: boolean }>,
    ) => {
      const { conversationId, inProgress } = action.payload;
      state.deliveryInProgressByConversation[conversationId] = inProgress;
    },
    updateMessageStatus: (
      state,
      action: PayloadAction<{
        conversationId: string;
        ts: number;
        status: MessageStatus;
      }>,
    ) => {
      const { conversationId, ts, status } = action.payload;
      const msgs = state.messagesByConversation[conversationId];
      if (msgs) {
        const msg = msgs.find(m => m.ts === ts);
        if (msg) {
          msg.status = status;
        }
      }
    },
    addLocalMessageChunk: (
      state,
      action: PayloadAction<{
        conversationId: string;
        message: Message;
        agentId: string;
      }>,
    ) => {
      const { conversationId, message, agentId } = action.payload;
      const existing = state.localMessageChunks[conversationId] || {
        chunks: [],
        agentId: '',
      };

      // Add the new chunk
      const newChunks = [...existing.chunks, message];

      // Also add individual messages to the conversation for immediate display
      const existingMessages =
        state.messagesByConversation[conversationId] || [];
      state.messagesByConversation[conversationId] = [
        message,
        ...existingMessages,
      ];

      state.localMessageChunks[conversationId] = {
        chunks: newChunks,
        agentId: existing.agentId || agentId,
      };
    },
    appendNewMessage: (
      state,
      action: PayloadAction<{
        conversationId: string;
        message: Message;
        agentId: string;
      }>,
    ) => {
      const { conversationId, message } = action.payload;

      // Also add individual messages to the conversation for immediate display
      const existingMessages =
        state.messagesByConversation[conversationId] || [];
      state.messagesByConversation[conversationId] = [
        message,
        ...existingMessages,
      ];
    },
    removeLastMessage: (
      state,
      action: PayloadAction<{
        conversationId: string;
      }>,
    ) => {
      const { conversationId } = action.payload;
    
      const existingMessages =
        state.messagesByConversation[conversationId] || [];
    
      if (existingMessages.length === 0) return;
    
      state.messagesByConversation[conversationId] =
        existingMessages.slice(1);
    },
    clearLocalMessageChunks: (state, action: PayloadAction<string>) => {
      delete state.localMessageChunks[action.payload];
    },
    removeLocalMessageChunk: (
      state,
      action: PayloadAction<{ conversationId: string; messageIndex: number }>,
    ) => {
      const { conversationId, messageIndex } = action.payload;
      const existing = state.localMessageChunks[conversationId];
      if (
        existing &&
        messageIndex >= 0 &&
        messageIndex < existing.chunks.length
      ) {
        state.localMessageChunks[conversationId] = {
          ...existing,
          chunks: existing.chunks.filter((_, index) => index !== messageIndex),
        };
      }
    },
    setRetryState: (
      state,
      action: PayloadAction<{
        messageId: string;
        retryCount: number;
        originalMessage: MessageRequest;
        isRetrying: boolean;
      }>,
    ) => {
      const { messageId, retryCount, originalMessage, isRetrying } =
        action.payload;
      state.retryStateByMessage[messageId] = {
        retryCount,
        originalMessage,
        isRetrying,
      };
    },
    clearRetryState: (state, action: PayloadAction<string>) => {
      delete state.retryStateByMessage[action.payload];
    },
    setTypingByConversation: (
      state,
      action: PayloadAction<{ conversationId: string; isTyping: boolean }>,
    ) => {
      const { conversationId, isTyping } = action.payload;
      state.isTypingByConversation[conversationId] = isTyping;
    },
    setConversationFocus: (
      state,
      action: PayloadAction<{ conversationId: string; focused: boolean }>,
    ) => {
      const { conversationId, focused } = action.payload;
      state.isFocusedByConversation[conversationId] = focused;
    },
    setAgentInitiatedGame: (state, action: PayloadAction<{}>) => {
      state.agentInitiatedGame = action.payload;
    },
    setVoiceMode: (state, action: PayloadAction<boolean>) => {
      state.voice_mode = action.payload;
    },
    setVoiceModeData: (
      state,
      action: PayloadAction<voiceModeDataTypes | undefined>,
    ) => {
      state.voiceModeData = action.payload;
    },
  },
  extraReducers: builder => {
    builder
      .addCase(fetchAgents.pending, state => {
        state.isLoadingAgents = true;
        state.error = undefined;
      })
      .addCase(fetchAgents.fulfilled, (state, action) => {
        state.isLoadingAgents = false;
        state.agents = action.payload.data.agents;
      })
      .addCase(fetchAgents.rejected, (state, action) => {
        state.isLoadingAgents = false;
        state.error = (action.payload as string) || 'Failed to fetch agents';
      })

      .addCase(fetchExpertAgents.pending, state => {
        state.isLoadingExpertAgents = true;
        state.error = undefined;
      })
      .addCase(fetchExpertAgents.fulfilled, (state, action) => {
        state.isLoadingExpertAgents = false;
        state.expertAgents = action.payload.data.agents;
      })
      .addCase(fetchExpertAgents.rejected, (state, action) => {
        state.isLoadingExpertAgents = false;
        state.error =
          (action.payload as string) || 'Failed to fetch expert agents';
      })

      .addCase(fetchActiveChats.pending, state => {
        state.isLoadingConversations = true;
        state.error = undefined;
      })
      .addCase(fetchActiveChats.fulfilled, (state, action) => {
        state.isLoadingConversations = false;
        state.totalUnreadMessages = action.payload.data.total_unread;
        state.conversations = action.payload.data.conversations;
      })
      .addCase(fetchActiveChats.rejected, (state, action) => {
        state.isLoadingConversations = false;
        state.error =
          (action.payload as string) || 'Failed to fetch active chats';
      })
      .addCase(getVoiceModeConfig.pending, state => {
        state.loadingVoiceConfig = true;
      })
      .addCase(getVoiceModeConfig.fulfilled, (state, action) => {
        state.voiceModeConfig = action.payload;
        state.Voice_mode_config_id = action.payload.data.config_id;
        state.loadingVoiceConfig = false;
      })
      .addCase(getVoiceModeConfig.rejected, (state, action) => {
        state.loadingVoiceConfig = false;
      })
      .addCase(updateVoiceMode.pending, state => {})
      .addCase(updateVoiceMode.fulfilled, (state, action) => {
        state.voice_mode = action.payload?.data?.voice_mode;
        state.voiceModeData = {
          voice_mode: action.payload?.data?.voice_mode,
          current_ts: action?.payload?.data?.current_ts,
          voice_timer_start_time_with_buffer:
            action?.payload?.data?.voice_timer_start_time_with_buffer,
        };
      })
      .addCase(updateVoiceMode.rejected, (state, action) => {
        state.loadingVoiceConfig = false;
      })
      .addCase(fetchChatMessages.pending, state => {
        state.isLoadingMessages = true;
        state.error = undefined;
      })
      .addCase(fetchChatMessages.fulfilled, (state, action) => {
        state.has_voice_mode_config =
          action.payload?.data?.has_voice_mode_config;
        state.isLoadingMessages = false;
        const newMessages = action.payload.data.messages;
        state.hasMoreMessages = newMessages?.length == 20;
        const conversationId = (action.meta.arg as { conversationId: string })
          .conversationId;
        state.voice_mode = action?.payload?.data?.voice_mode;
        state.Voice_mode_config_id = action.payload?.data?.voice_mode_config_id;
        state.voiceModeData = {
          voice_mode: action?.payload?.data?.voice_mode,
          current_ts: action?.payload?.data?.current_ts,
          voice_timer_start_time_with_buffer:
            action?.payload?.data?.voice_timer_start_time_with_buffer,
        };
        state.isSending[conversationId] = false;
        const existingMessages =
          state.messagesByConversation[conversationId] || [];
        const merged = [...existingMessages, ...newMessages];
        const uniqueMessages = Array.from(
          new Map(
            merged.map(msg => [
              `${msg.ts}_${msg.sender}_${msg.content}_${msg.message_type}`,
              msg,
            ]),
          ).values(),
        );
        state.messagesByConversation[conversationId] = uniqueMessages;
      })
      .addCase(fetchChatMessages.rejected, (state, action) => {
        state.isLoadingMessages = false;
        state.voiceModeData = undefined;
        state.error = (action.payload as string) || 'Failed to fetch messages';
      })
      .addCase(commentOnStory.pending, (state, action) => {
        state.error = undefined;
      })
      .addCase(commentOnStory.fulfilled, (state, action) => {
        const { conversationId, response } = action.payload;
        // Skip if conversation was cleared
        if (!(conversationId in state.messagesByConversation)) return;
        const storyData = (response as any).data as Record<string, any> | undefined;
        const replyItems = getReplyItemsFromResponse(storyData);
        if (replyItems.length > 0) {
          const existingQueue =
            state.pendingRepliesByConversation[conversationId] || [];
          const serialized = replyItems.map(
            item => REPLY_ITEM_QUEUE_PREFIX + JSON.stringify(item),
          );
          state.pendingRepliesByConversation[conversationId] = [
            ...existingQueue,
            ...serialized,
          ];
          state.isTypingByConversation[conversationId] = true;
        } else {
          const maybeReplies = ((response as any).data?.replies ??
            (response as any).replies) as string[] | undefined;
          if (Array.isArray(maybeReplies) && maybeReplies.length > 0) {
            const existingQueue =
              state.pendingRepliesByConversation[conversationId] || [];
            state.pendingRepliesByConversation[conversationId] = [
              ...existingQueue,
              ...maybeReplies,
            ];
            state.isTypingByConversation[conversationId] = true;
          } else {
            const single = ((response as any).data?.reply ??
              (response as any).reply) as string;
            const existingQueue =
              state.pendingRepliesByConversation[conversationId] || [];
            state.pendingRepliesByConversation[conversationId] = [
              ...existingQueue,
              single,
            ];
            state.isTypingByConversation[conversationId] = true;
          }
        }

        // If the conversation is not focused, append all queued replies immediately and clear typing
        const isFocused = !!state.isFocusedByConversation[conversationId];
        if (!isFocused) {
          const queue =
            state.pendingRepliesByConversation[conversationId] || [];
          if (queue.length > 0) {
            const existing = state.messagesByConversation[conversationId] || [];
            const baseTs = Date.now();
            const toAppend: Message[] = queue.map((entry, i) =>
              queueEntryToMessage(entry, 'agent', baseTs + i),
            );
            state.messagesByConversation[conversationId] = [
              ...toAppend,
              ...existing,
            ];
            const last = toAppend[toAppend.length - 1];
            state.lastReplyByConversation[conversationId] =
              (typeof last.content === 'string' && last.content.trim())
                ? last.content
                : last.url || '';
          }
          state.pendingRepliesByConversation[conversationId] = [];
          state.isTypingByConversation[conversationId] = false;
        }
      })
      .addCase(commentOnStory.rejected, (state, action) => {
        const { conversationId, ts } = action.payload as any;
        state.isSending[conversationId] = false;
        state.isTypingByConversation[conversationId] = false;
        const msgs = state.messagesByConversation[conversationId];
        if (!msgs || !ts) return;
        const msg = msgs.find(m => Number(m.ts) === Number(ts));
        if (msg) {
          msg.status = 'failed';
        }
      })
      .addCase(sendChatMessage.pending, (state, action) => {
        state.error = undefined;
        const { conversation_id } = action.meta.arg as MessageRequest & {
          userMessage?: string;
        };
        // state.isSending[conversation_id] = true;
      })
      .addCase(sendChatMessage.fulfilled, (state, action) => {
        const { conversationId, response } = action.payload;
        state.isSending[conversationId] = false;
        state.voice_mode = response?.data?.voice_mode;
        state.has_voice_mode_config = response?.data?.has_voice_mode_config;
        state.voiceModeData = {
          voice_timer_start_time_with_buffer:
            response?.data?.voice_timer_start_time_with_buffer,
          current_ts: response?.data?.current_ts,
          voice_mode: response?.data?.voice_mode,
        };
        // Skip if conversation was cleared
        if (!(conversationId in state.messagesByConversation)) return;

        const data = (response as any)?.data as Record<string, any> | undefined;

        if (data?.game_flags?.user_agreed_to_game) {
          state.agentInitiatedGame = data.game_flags;
        }

        const suggestedQuestionAstro = data?.suggested_questions as
          | string[]
          | undefined;
        const replyItems = getReplyItemsFromResponse(data);

        if (replyItems.length > 0) {
          const existingQueue =
            state.pendingRepliesByConversation[conversationId] || [];
          const serialized = replyItems.map(
            item => REPLY_ITEM_QUEUE_PREFIX + JSON.stringify(item),
          );
          let nextQueue = [...existingQueue, ...serialized];
          if (suggestedQuestionAstro?.length) {
            const suggestedMessagesString = JSON.stringify({
              sender: 'agent' as const,
              message_type: 'suggestedMsg',
              ts: Date.now(),
              content: suggestedQuestionAstro,
            });
            nextQueue = [...nextQueue, suggestedMessagesString];
          }
          state.pendingRepliesByConversation[conversationId] = nextQueue;
          state.isTypingByConversation[conversationId] = nextQueue.length > 0;
        } else {
          const maybeReplies = data?.replies as string[] | undefined;
          const mediaUrl = data?.url as string | undefined;
          const messageType = data?.message_type as string | undefined;

          if (
            Array.isArray(maybeReplies) &&
            maybeReplies.length > 0 &&
            suggestedQuestionAstro &&
            suggestedQuestionAstro?.length > 0
          ) {
            const existingQueue =
              state.pendingRepliesByConversation[conversationId] || [];
            const suggestedMessages = {
              sender: 'agent' as const,
              message_type: 'suggestedMsg',
              ts: Date.now(),
              content: suggestedQuestionAstro,
            };
            const suggestedMessagesString = JSON.stringify(suggestedMessages);
            state.pendingRepliesByConversation[conversationId] = [
              ...existingQueue,
              ...maybeReplies,
              suggestedMessagesString,
            ];
            state.isTypingByConversation[conversationId] = true;
          } else if (
            Array.isArray(maybeReplies) &&
            maybeReplies.length > 0 &&
            messageType !== 'voice'
          ) {
            const existingQueue =
              state.pendingRepliesByConversation[conversationId] || [];
            state.pendingRepliesByConversation[conversationId] = [
              ...existingQueue,
              ...maybeReplies,
            ];
            state.isTypingByConversation[conversationId] = true;
          } else if (mediaUrl != undefined && messageType === 'voice') {
            const agentMessage = {
              sender: 'agent' as const,
              url: mediaUrl,
              message_type: 'voice',
              ts: Date.now(),
              duration: data?.duration,
            };
            const existing = state.messagesByConversation[conversationId] || [];
            state.messagesByConversation[conversationId] = [
              agentMessage,
              ...existing,
            ];
            state.isTypingByConversation[conversationId] = false;
          } else {
            const single = data?.reply as string;
            const existingQueue =
              state.pendingRepliesByConversation[conversationId] || [];
            state.pendingRepliesByConversation[conversationId] = [
              ...existingQueue,
              single,
            ];
            state.isTypingByConversation[conversationId] = true;
          }
        }

        // If the conversation is not focused, append all queued replies immediately and clear typing
        const isFocused = !!state.isFocusedByConversation[conversationId];
        if (!isFocused) {
          const queue =
            state.pendingRepliesByConversation[conversationId] || [];
          if (queue.length > 0) {
            const existing = state.messagesByConversation[conversationId] || [];
            const baseTs = Date.now();
            const toAppend: Message[] = queue.map((entry, i) =>
              queueEntryToMessage(entry, 'agent', baseTs + i),
            );
            state.messagesByConversation[conversationId] = [
              ...toAppend,
              ...existing,
            ];
            const last = toAppend[toAppend.length - 1];
            state.lastReplyByConversation[conversationId] =
              (typeof last.content === 'string' && last.content.trim())
                ? last.content
                : last.url || '';
          }
          state.pendingRepliesByConversation[conversationId] = [];
          state.isTypingByConversation[conversationId] = false;
        }
      })
      .addCase(sendChatMessage.rejected, (state, action) => {
        const { conversationId, ts } = action.payload as any;
        state.isSending[conversationId] = false;
        state.isTypingByConversation[conversationId] = false;
        const msgs = state.messagesByConversation[conversationId];
        if (!msgs || !ts) return;
        const msg = msgs.find(m => Number(m.ts) === Number(ts));
        if (msg) {
          msg.status = 'failed';
        }
      });
  },
});

export const {
  clearAiError,
  clearConversationMessages,
  enqueueReplies,
  dequeueAndAppendNext,
  setDeliveryInProgress,
  appendLocalMessage,
  addLocalMessageChunk,
  appendNewMessage,
  removeLastMessage,
  clearLocalMessageChunks,
  removeLocalMessageChunk,
  updateMessageStatus,
  setRetryState,
  clearRetryState,
  setTypingByConversation,
  updateTotalUnreadMessages,
  setConversationFocus,
  setAgentInitiatedGame,
  setVoiceMode,
  setVoiceModeData
} = aiSlice.actions;

export const refreshActiveChats = (userId: string) => {
  return fetchActiveChats({ userId });
};

export const processPendingLocalChunks = createAsyncThunk<void, void>(
  'ai/processPendingLocalChunks',
  async (_, { getState, dispatch }) => {
    const state = (getState() as any).ai as AiState;
    const localChunks = state.localMessageChunks;

    // Process each conversation's pending chunks
    for (const [conversationId, chunkData] of Object.entries(localChunks)) {
      if (chunkData && chunkData.chunks && chunkData.chunks.length > 0) {
        const combinedMessage = chunkData.chunks.map(chunk => chunk.content).join(" ");
        // Send the combined message
        dispatch(
          sendChatMessage({
            conversation_id: conversationId,
            text: combinedMessage,
            userMessage: combinedMessage,
            agent_id: chunkData.agentId,
            ts: Date.now()
          })
        );
        dispatch(clearLocalMessageChunks(conversationId))
      }
    }
  }
);

export const deliverNextMessage = createAsyncThunk<void, { conversationId: string; delayMs?: number, isExpertAstro: boolean }>(
  'ai/deliverNextMessage',
  async ({ conversationId, delayMs = 0, isExpertAstro = false }, { getState, dispatch }) => {
    const getAiState = () => ((getState() as any).ai as AiState);
    const rootState = getState() as RootState;
    const astro_char_per_sec = rootState?.remoteConfig?.astro_char_per_sec;
    const chat_char_per_sec = rootState?.remoteConfig?.chat_char_per_sec

    // Guard: avoid multiple parallel delivery loops per conversation
    const alreadyRunning = getAiState().deliveryInProgressByConversation[conversationId];
    if (alreadyRunning) {
      return;
    }
    dispatch(setDeliveryInProgress({ conversationId, inProgress: true }));

    try {
      // Deliver messages one by one with computed delay based on next message length
      // characters per second
      const charsPerSecond = ((isExpertAstro == true)  ? astro_char_per_sec  : chat_char_per_sec);
      const minDelayMs = 100; // small floor so tiny messages don't flash
      const maxDelayMs = 7500; // reasonable cap

      // Loop until queue empties
      // Re-read state each iteration to see newly enqueued replies
      // Delay is applied BEFORE showing the next reply (simulating typing time)
      // If an explicit delayMs was passed (>0), use it only for the first message as an override
      let firstIteration = true;
      // eslint-disable-next-line no-constant-condition
      while (true) {
        const state = getAiState();
        const queue = state.pendingRepliesByConversation[conversationId] || [];
        if (queue.length === 0) {
          break;
        }

        const nextReply = queue[0] || '';

        let computedDelay = 0;
        if (firstIteration && delayMs && delayMs > 0) {
          computedDelay = delayMs;
        } else {
          const estimatedMs = Math.ceil((queueEntryTypingLength(nextReply) / charsPerSecond) * 1000);
          computedDelay = Math.max(minDelayMs, Math.min(maxDelayMs, estimatedMs));
        }
        firstIteration = false;

        // wait computed delay then deliver next
        await new Promise<void>((resolve) => setTimeout(resolve, computedDelay));
        dispatch(dequeueAndAppendNext({ conversationId }));
      }
    } finally {
      dispatch(setDeliveryInProgress({ conversationId, inProgress: false }));
    }
  }
);

export const selectAiState = (state: any) => state.ai as AiState;
export const selectAgents = (state: any) => (state.ai as AiState).agents;
export const selectExpertAgents = (state: any) => (state.ai as AiState).expertAgents;
export const selectConversations = (state: any) => (state.ai as AiState).conversations;
export const selectMessagesByConversation = (state: any) => (state.ai as AiState).messagesByConversation;
export const selectIsTypingByConversation = (state: any) => (state.ai as AiState).isTypingByConversation;
export const selectPendingRepliesByConversation = (state: any) => (state.ai as AiState).pendingRepliesByConversation;
export const selectLocalMessageChunks = (state: any) => (state.ai as AiState).localMessageChunks;
export const selectRetryStateByMessage = (state: any) => (state.ai as AiState).retryStateByMessage;
export const selectIsFocusedByConversation = (state: any) => (state.ai as AiState).isFocusedByConversation;

export default aiSlice.reducer;


