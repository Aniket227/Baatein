import { useEffect, useRef } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { RootState } from '../../store';
import {
  initializeVoiceChat,
  joinVoiceChannel,
  leaveVoiceChannel,
  toggleMute
} from '../redux/actions/ludo-game/ludo-voice-chat-actions';

let voiceChatInstance: any = null;

export const useVoiceChat = () => {
  const dispatch = useDispatch();
  const voiceChat = useSelector((state: RootState) => state.ludoLiveGame.voiceChat);
  const agoraVoiceChannelResponse = useSelector((state: RootState) => state.ludoLiveGame.agoraVoiceChannelResponse);
  const isInitialized = useRef(false);

  useEffect(() => {
    if (!isInitialized.current && agoraVoiceChannelResponse?.channelName && agoraVoiceChannelResponse?.token && !voiceChat.isInitialized) {
      isInitialized.current = true;
      dispatch(initializeVoiceChat() as any);
    }
  }, [agoraVoiceChannelResponse, voiceChat.isInitialized]);


  useEffect(() => {
    if (voiceChat.isInitialized && !voiceChat.isJoined && agoraVoiceChannelResponse?.channelName && agoraVoiceChannelResponse?.token) {
      handleJoinChannel();
    }
  }, [agoraVoiceChannelResponse]);

  const handleJoinChannel = async () => {
    try {
      dispatch(joinVoiceChannel() as any);
    } catch (error) {
      console.error('Failed to join voice channel:', error);
    }
  };

  const handleLeaveChannel = async () => {
    try {
      dispatch(leaveVoiceChannel() as any);
    } catch (error) {
      console.error('Failed to leave voice channel:', error);
    }
  };

  const handleToggleMute = async () => {
    try {
      dispatch(toggleMute() as any);
    } catch (error) {
      console.error('Failed to toggle mute:', error);
    }
  };


  voiceChatInstance = {
    handleJoinChannel,
    handleLeaveChannel,
    handleToggleMute,
    voiceChat,
    agoraVoiceChannelResponse
  };

  return {
    handleJoinChannel,
    handleLeaveChannel,
    handleToggleMute,
    voiceChat,
    agoraVoiceChannelResponse
  };
};

export const getVoiceChatInstance = () => {
  return voiceChatInstance;
};

export const voiceChatMethods = {
  joinChannel: () => {
    if (voiceChatInstance) {
      return voiceChatInstance.handleJoinChannel();
    }
  },
  leaveChannel: () => {
    if (voiceChatInstance) {
      return voiceChatInstance.handleLeaveChannel();
    }
  },
  toggleMute: () => {
    if (voiceChatInstance) {
      return voiceChatInstance.handleToggleMute();
    }
  },
  getVoiceChat: () => {
    return voiceChatInstance?.voiceChat;
  },
  getAgoraResponse: () => {
    return voiceChatInstance?.agoraVoiceChannelResponse;
  }
};