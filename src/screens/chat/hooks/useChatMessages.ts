import { useIsFocused } from "@react-navigation/native";
import { useCallback, useEffect, useMemo, useRef } from "react";
import { useAppDispatch, useAppSelector } from "../../../store";
import {
  clearLocalMessageChunks,
  deliverNextMessage,
  fetchChatMessages,
  selectIsTypingByConversation,
  selectLocalMessageChunks,
  selectMessagesByConversation,
  selectPendingRepliesByConversation,
  sendChatMessage,
  updateMessageStatus
} from "../../../store/slices/aiSlice";
import { Message } from "../../../types/aiTypes";
import { ListItem } from "../types";
import { formatDateForDivider, getDateKey } from "../utils/dateUtils";

export const useChatMessages = (
  conversationId: string | undefined,
  agentId: string | undefined,
  contestInstanceId: string | undefined,
  gameType: string | undefined
) => {
  const dispatch = useAppDispatch();
  const screenFocused = useIsFocused();
  const waitingForReplyRef = useRef(false);
  const typingTimeoutRef = useRef<any | null>(null);

  const messagesByConversation = useAppSelector(selectMessagesByConversation);
  const regularMessages: Message[] = (conversationId && messagesByConversation[conversationId]) || [];
  const isTypingByConversation = useAppSelector(selectIsTypingByConversation);
  const pendingRepliesByConversation = useAppSelector(selectPendingRepliesByConversation);
  const localMessageChunks = useAppSelector(selectLocalMessageChunks);
  const currentLocalChunks = conversationId ? (localMessageChunks[conversationId]?.chunks || []) : [];

  const isTyping = conversationId ? !!isTypingByConversation[conversationId] : false;

  const messagesWithDateDividers = useMemo(() => {
    if (!regularMessages || regularMessages.length === 0) return [];

    const items: ListItem[] = [];
    
    // In an inverted FlatList, index 0 is at the bottom (newest).
    // To have the divider ABOVE the messages of a day, it must have a HIGHER index.
    // We process newest to oldest and insert a divider when the day changes.
    for (let i = 0; i < regularMessages.length; i++) {
      const msg = regularMessages[i];
      items.push(msg);

      const nextMsg = regularMessages[i + 1];
      const currentDateKey = getDateKey(msg.ts);
      const nextDateKey = nextMsg ? getDateKey(nextMsg.ts) : null;

      // If next message is from a different day, or it's the last (oldest) message
      if (!nextMsg || currentDateKey !== nextDateKey) {
        items.push({
          type: 'dateDivider',
          date: formatDateForDivider(msg.ts),
          ts: msg.ts
        } as ListItem);
      }
    }

    return items;
  }, [regularMessages]);

  const scheduleSendCombined = useCallback((ts: number) => {
    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }
    typingTimeoutRef.current = setTimeout(() => {
      if (currentLocalChunks.length > 0 && conversationId) {
        const combinedMessage = currentLocalChunks.map(m => m.content).join(" ");
        currentLocalChunks.forEach(chunk => {
          dispatch(updateMessageStatus({
            conversationId,
            ts: chunk.ts,
            status: 'seen'
          }));
        });
        dispatch(clearLocalMessageChunks(conversationId));
        waitingForReplyRef.current = true;
        dispatch(
          sendChatMessage({
            conversation_id: conversationId,
            text: combinedMessage,
            userMessage: combinedMessage,
            agent_id: agentId || "",
            contestInstanceId: contestInstanceId,
            gameType: gameType,
            ts: ts
          })
        );
        dispatch(deliverNextMessage({ conversationId, delayMs: 0 }));
      }
    }, 4000);
  }, [conversationId, agentId, contestInstanceId, gameType, currentLocalChunks, dispatch]);

  const sendMessageImmediately = useCallback(() => {
    if (!conversationId) return;
    const combinedMessage = currentLocalChunks.map(m => m.content).join(" ");
    waitingForReplyRef.current = true;
    const message = combinedMessage.trim();
    if (!message || message.length <= 0) return;
    dispatch(
      sendChatMessage({
        conversation_id: conversationId,
        text: combinedMessage,
        userMessage: combinedMessage,
        agent_id: agentId || "",
        contestInstanceId: contestInstanceId,
        ts: Date.now()
      })
    );
    dispatch(clearLocalMessageChunks(conversationId));
  }, [conversationId, agentId, contestInstanceId, currentLocalChunks, dispatch]);

  const sendMessageImmediatelyRef = useRef(sendMessageImmediately);
  sendMessageImmediatelyRef.current = sendMessageImmediately;

  useEffect(() => {
    if (!conversationId) return;
    dispatch(fetchChatMessages({ conversationId, limit: 200 }));
  }, [conversationId, dispatch]);

  useEffect(() => {
    if (!screenFocused) return;
    if (currentLocalChunks.length > 0) {
      scheduleSendCombined(currentLocalChunks?.[0]?.ts);
    }
  }, [screenFocused, currentLocalChunks.length, scheduleSendCombined]);

  useEffect(() => {
    if (!conversationId) return;
    if (!screenFocused) {
      return;
    }
    const queue = conversationId ? (pendingRepliesByConversation[conversationId] || []) : [];
    if (queue.length > 0) {
      dispatch(deliverNextMessage({ conversationId }));
    } else {
      waitingForReplyRef.current = false;
    }
  }, [conversationId, pendingRepliesByConversation, screenFocused, dispatch]);

  useEffect(() => {
    return () => {
      if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
    };
  }, []);

  return {
    messagesWithDateDividers,
    regularMessages,
    isTyping,
    currentLocalChunks,
    scheduleSendCombined,
    sendMessageImmediatelyRef,
    waitingForReplyRef,
  };
};

