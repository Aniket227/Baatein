import { createSlice } from '@reduxjs/toolkit';
import { VoiceChatState } from './ludo-actions-types';
import voiceChatReducer, {
  initializeVoiceChat,
  joinVoiceChannel,
  leaveVoiceChannel,
  toggleMute
} from './ludo-voice-chat-actions';
import { joinLudoLiveContest } from '../ludo-contests/action/cl-all-contests-action';

export interface LudoLiveGameState {
  voiceChat: VoiceChatState;
  agoraVoiceChannelResponse: {
    appId: string;
    channelName: string;
    role: any;
    token: string;
    userId: string;
    rtmToken: string;
  } | null;
  liveLudoIncomingRequest: any | null;
  liveContestId: number | null;
  requestId: string | null;
  requestRejected: boolean;
  requestFailed: boolean;
  currentLiveGameId: string | null;
  isLastGame: boolean;
  liveGameInfo: string | null;
  sessionId: string | null;
  sessionState: 'COMPLETED' | null;
  isCreator: boolean;
}

export const InitialLudoLiveGameState: LudoLiveGameState = {
  voiceChat: {
    agoraEngine: null,
    isJoined: false,
    isMuted: false,
    isAudioEnabled: false,
    channelName: null,
    token: null,
    uid: null,
    remoteUsers: {},
    userAudioStates: {},
    activeSpeakers: {},
    isInitialized: false,
    callStatus: 'initialised'
  },
  agoraVoiceChannelResponse: null,
  liveLudoIncomingRequest: null,
  liveContestId: null,
  requestId: null,
  requestRejected: false,
  requestFailed: false,
  currentLiveGameId: null,
  isLastGame: false,
  liveGameInfo: null,
  sessionId: null,
  sessionState: null,
  isCreator: false
};

export const ludoLiveGameSlice = createSlice({
  name: 'ludoLiveGame',
  initialState: InitialLudoLiveGameState,
  reducers: {
    updateRemoteUsers: (state: LudoLiveGameState, action) => {
      state.voiceChat = voiceChatReducer(state.voiceChat, action);
    },
    updateUserAudioState: (state: LudoLiveGameState, action) => {
      state.voiceChat = voiceChatReducer(state.voiceChat, action);
    },
    updateActiveSpeakers: (state: LudoLiveGameState, action) => {
      state.voiceChat = voiceChatReducer(state.voiceChat, action);
    },
    updateCallStatus: (state: LudoLiveGameState, action) => {
      state.voiceChat = voiceChatReducer(state.voiceChat, action);
    },
    setLiveLudoIncomingRequest(state, action) {
      state.liveLudoIncomingRequest = action.payload;
    },
    setLiveLudoIncomingRequestRejected(state, action) {
      state.requestRejected = action.payload;
    },
    setLiveLudoIncomingRequestFailed(state, action) {
      state.requestFailed = action.payload;
    },
    setLiveLudoIncomingRequestStatus(state, action) {
      if (state.liveLudoIncomingRequest) {
        state.liveLudoIncomingRequest.status = action.payload;
      }
    },
    setCurrentLiveGameId(state, action) {
      state.currentLiveGameId = action.payload;
    },
    setLiveGameInfo(state, action) {
      const gameInfoPattern = /^(\d+)\/\1$/;
      state.isLastGame = gameInfoPattern.test(action.payload || '');
      state.liveGameInfo = action.payload;
    },
    setIsLastGame(state, action) {
      state.isLastGame = action.payload;
    },
    setSessionId(state, action) {
      state.sessionId = action.payload;
    },
    setSessionState(state, action) {
      state.sessionState = action.payload;
    },
    setAudioChatData: (state: LudoLiveGameState, action) => {
      const { audioChatData, currentUserId, incomingRequest } = action.payload;
      if (audioChatData && incomingRequest) {
        const isCreator = currentUserId === incomingRequest.creatorId;
        const isUser = currentUserId === incomingRequest.userId;

        if (isCreator || isUser) {
          state.isCreator = isCreator;
          state.agoraVoiceChannelResponse = {
            appId: state.agoraVoiceChannelResponse?.appId || 'aca50f42c3bb487d95537e0d941755de',
            channelName: String(audioChatData.channelId),
            role: isCreator ? 'host' : 'audience',
            token: isCreator ? audioChatData.creatorVoiceAuthToken : audioChatData.userVoiceAuthToken,
            userId: currentUserId,
            rtmToken: state.agoraVoiceChannelResponse?.rtmToken || ''
          };
        }
      }
    },
    resetLivegameState: (state: LudoLiveGameState) => {
      state.currentLiveGameId = null;
      state.requestRejected = false;
      state.requestFailed = false;
      state.liveGameInfo = null;
      state.sessionId = null;
      state.sessionState = null;
      state.agoraVoiceChannelResponse = null;
      state.isLastGame = false;
      state.isCreator = false;

    },
    resetLiveRequestState: (state: LudoLiveGameState) => {
      state.liveLudoIncomingRequest = null;
      state.requestRejected = false;
      state.requestFailed = false;
      state.liveContestId = null;
      state.requestId = null;
      state.sessionState = null;
      state.isLastGame = false;
      state.isCreator = false;
    },
    resetLudoLiveGameState: (state: LudoLiveGameState) => {
      return InitialLudoLiveGameState;
    }
  },
  extraReducers: (builder) => {
    builder.addCase(joinLudoLiveContest.fulfilled, (state: LudoLiveGameState, { payload }: { payload: { contestId: number, requestId: string } }) => {
      state.liveContestId = payload.contestId;
      state.requestId = payload.requestId;
    })
    builder.addCase(initializeVoiceChat.fulfilled, (state: LudoLiveGameState, action) => {
      state.voiceChat = { ...state.voiceChat, ...action.payload };
    })
    builder.addCase(joinVoiceChannel.fulfilled, (state: LudoLiveGameState, action) => {
      state.voiceChat = { ...state.voiceChat, ...action.payload };
    })
    builder.addCase(leaveVoiceChannel.fulfilled, (state: LudoLiveGameState) => {
      state.voiceChat = InitialLudoLiveGameState.voiceChat;
    })
    builder.addCase(toggleMute.fulfilled, (state: LudoLiveGameState, action) => {
      state.voiceChat = { ...state.voiceChat, ...action.payload };
    });
  }
});

export const {
  updateRemoteUsers,
  updateUserAudioState,
  updateActiveSpeakers,
  updateCallStatus,
  setLiveLudoIncomingRequest,
  setCurrentLiveGameId,
  setLiveGameInfo,
  setSessionId,
  setSessionState,
  setAudioChatData,
  setLiveLudoIncomingRequestStatus,
  resetLivegameState,
  resetLiveRequestState,
  resetLudoLiveGameState,
  setLiveLudoIncomingRequestRejected,
  setLiveLudoIncomingRequestFailed,
  setIsLastGame
} = ludoLiveGameSlice.actions;

export default ludoLiveGameSlice.reducer; 