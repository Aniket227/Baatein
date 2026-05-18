import { useCallback, useRef } from "react";
import { Keyboard } from "react-native";
import { useAppDispatch } from "../../../store";
import {
  addLocalMessageChunk,
  appendNewMessage,
  sendChatMessage,
  updateMessageStatus,
} from "../../../store/slices/aiSlice";
import { Message } from "../../../types/aiTypes";

export const useMessageHandlers = (
  conversationId: string | undefined,
  agentId: string | undefined,
  contestInstanceId: string | undefined,
  scheduleSendCombined: (ts: number) => void,
  onSendAudio: (audioUrl: string, duration: string) => void
) => {
  const dispatch = useAppDispatch();
  let sentTimer: number;
  let deliveredTimer: number;

  const onSendMessage = useCallback((typingMessageText: string, setTypingMessageText: (text: string) => void) => {
    if (!conversationId || !typingMessageText.trim()) return;
    if (contestInstanceId) {
      Keyboard.dismiss();
    }
    const trimmedText = typingMessageText.trim();
    const now = Date.now();

    const tempMessage: Message = {
      sender: 'user',
      content: trimmedText,
      ts: now,
      status: 'pending',
    };

    dispatch(addLocalMessageChunk({ conversationId, message: tempMessage, agentId: agentId || "" }));
    setTypingMessageText("");
    sentTimer = setTimeout(() => {
      dispatch(updateMessageStatus({ conversationId, ts: now, status: 'sent' }));
    }, 500);

    deliveredTimer = setTimeout(() => {
      dispatch(updateMessageStatus({ conversationId, ts: now, status: 'delivered' }));
    }, 1000);
    scheduleSendCombined(now);
  }, [conversationId, agentId, contestInstanceId, scheduleSendCombined, dispatch]);

  const onSendAudioMsg = useCallback((audioUrl: string, duration: string) => {
    const now = Date.now();
    const tempMessage: Message = {
      sender: 'user',
      ts: now,
      status: 'pending',
      message_type: "voice",
      url: audioUrl,
      duration: duration
    };
    dispatch(appendNewMessage({ conversationId, message: tempMessage, agentId: agentId || "" }));
    setTimeout(() => {
      dispatch(updateMessageStatus({ conversationId, ts: now, status: 'sent' }));
    }, 500);
    setTimeout(() => {
      dispatch(updateMessageStatus({ conversationId, ts: now, status: 'delivered' }));
    }, 1000);
    dispatch(sendChatMessage({
      conversation_id: conversationId,
      message_type: "voice",
      url: audioUrl,
      agent_id: agentId || "",
      contestInstanceId: contestInstanceId,
      duration: duration,
      ts: now
    }));
  }, [conversationId, agentId, contestInstanceId, dispatch]);

  const sendImageMessage = useCallback(async (imageUri: string, type?: string) => {
    if (!conversationId) return;
    const { uploadImage, clearTempCameraFile } = await import("../../../utils/s3-file-uploader");
    const resp = await uploadImage(imageUri, type);
    if (resp.submitStatus === 'SUCCESS') {
      if (!type) {
        await clearTempCameraFile(imageUri);
      }
    }
    const imageFilePath = `https://baatein-audio-recording.s3.ap-south-1.amazonaws.com/${resp.url}`;
    const now = Date.now();

    const tempMessage: Message = {
      sender: 'user',
      ts: now,
      status: 'pending',
      message_type: 'image',
      url: imageFilePath,
    };

    dispatch(appendNewMessage({
      conversationId,
      message: tempMessage,
      agentId: agentId || ""
    }));

    setTimeout(() => {
      dispatch(updateMessageStatus({ conversationId, ts: now, status: 'sent' }));
    }, 500);

    setTimeout(() => {
      dispatch(updateMessageStatus({ conversationId, ts: now, status: 'delivered' }));
    }, 1000);

    dispatch(sendChatMessage({
      conversation_id: conversationId,
      message_type: 'image',
      url: imageFilePath,
      agent_id: agentId || "",
      contestInstanceId: contestInstanceId,
      ts: now
    }));
  }, [conversationId, agentId, contestInstanceId, dispatch]);

  return {
    onSendMessage,
    onSendAudioMsg,
    sendImageMessage,
  };
};

