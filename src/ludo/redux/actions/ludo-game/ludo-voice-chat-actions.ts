import { createAsyncThunk } from '@reduxjs/toolkit';
import { LudoLiveGameState, setIsLastGame, setSessionState, updateActiveSpeakers } from './ludoLiveGameStore';
import { VoiceChatState } from './ludo-actions-types';
//import createAgoraRtcEngine, { ChannelProfileType, ClientRoleType, RtcConnection, AudioVolumeInfo } from 'react-native-agora';
import { Platform } from 'react-native';
import { InitialLudoLiveGameState } from './ludoLiveGameStore';
import store from '../../../../store';
import { setData } from '../../../cric_ludo/realtimeService';
import { firebase } from '@react-native-firebase/auth';
import { RootState } from '../../../../store';
import { PlayersPosition } from '../../../cric_ludo/constants/constants';

const INITIALIZE_VOICE_CHAT = 'ludo/initializeVoiceChat';
const JOIN_VOICE_CHANNEL = 'ludo/joinVoiceChannel';
const LEAVE_VOICE_CHANNEL = 'ludo/leaveVoiceChannel';
const TOGGLE_MUTE = 'ludo/toggleMute';
const UPDATE_REMOTE_USERS = 'ludo/updateRemoteUsers';
const UPDATE_USER_AUDIO_STATE = 'ludo/updateUserAudioState';
const UPDATE_ACTIVE_SPEAKERS = 'ludoLiveGame/updateActiveSpeakers';
const UPDATE_CALL_STATUS = 'ludo/updateCallStatus';
const RESET_VOICE_CHAT = 'ludo/resetVoiceChat';


const updateVoiceConnectivityToFirebase = async (
  contestId: number,
  userId: string,
  status: 'connected' | 'disconnected' | 'waiting',
  reason: 'manual' | 'automatic' | 'network' | 'token_expired' | 'join_failed' | 'leave_failed' | 'connection_lost' | 'user_offline' | 'user_joined' | 'audio_state_starting' | 'audio_state_decoding' | 'audio_state_stopped',
  dispatch: any,
  agoraUid?: number
) => {
  try {
    const timestamp = firebase.database().getServerTime().getTime();

    // Format timestamp in Kolkata timezone (IST - UTC+5:30)
    const kolkataDate = new Date(timestamp);
    const kolkataTimeString = kolkataDate.toLocaleString('en-IN', {
      timeZone: 'Asia/Kolkata',
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false
    });

    // Get current game session info
    const state = store.getState() as { ludoLiveGame: LudoLiveGameState };
    const currentGameId = state.ludoLiveGame.currentLiveGameId;
    const liveGameInfo = state.ludoLiveGame.liveGameInfo;
    const sessionId = state.ludoLiveGame.sessionId;
    const incomingRequest = state.ludoLiveGame.liveLudoIncomingRequest;

    const callUpdateData = {
      timestamp,
      formattedTimestamp: kolkataTimeString,
      status,
      reason,
      agoraUid: agoraUid || null,
      requestId: incomingRequest?.id || null,
      deviceInfo: {
        platform: Platform.OS,
        version: Platform.Version
      },
      sessionInfo: {
        currentGameId: currentGameId || null,
        liveGameInfo: liveGameInfo || null,
        id: sessionId || null,
      }
    };

    if (!!status) {
      const firebasePath = `ludo-live/requests/${contestId}/session/callUpdates/${userId}/${status}`;
      await setData(firebasePath, callUpdateData);
      if (status === 'disconnected') {
        dispatch(setIsLastGame(true));
        dispatch(setSessionState('COMPLETED'));
      }
      // Set sessionState to 'COMPLETED' when connected, null otherwise

      console.log('Voice connectivity updated to Firebase:', firebasePath, callUpdateData);
    }
  } catch (error) {
    console.error('Failed to update voice connectivity to Firebase:', error);
  }
};

export const initializeVoiceChat = createAsyncThunk(
  'ludo/initializeVoiceChat',
  async (_, { getState, dispatch }) => {
    try {

      // const state = getState() as RootState;
      // const isCreator = state.ludoLiveGame.isCreator;
      // const agoraEngine = createAgoraRtcEngine();
      // if (state.ludoLiveGame.agoraVoiceChannelResponse) {
      //   const result = agoraEngine.initialize({
      //     appId: state.ludoLiveGame.agoraVoiceChannelResponse.appId
      //   });
      //   const resultenableAudio = agoraEngine.enableAudio()
      //   agoraEngine.setEnableSpeakerphone(true);
      //   const resultdisableVideo = agoraEngine.disableVideo()

      //   agoraEngine.addListener('onUserJoined', (
      //     { localUid, channelId }: RtcConnection,
      //     remoteUid: number,
      //     elapsed: number
      //   ) => {
      //     dispatch(updateCallStatusWithFirebase('oncall'));
      //   });

      //   /*
      //   - triggers in 20 seconds if device or network issues of opponent
      //   - audio_state_stopped for device issues like mic not working, network issues like no internet, etc.
      //   */
      //   agoraEngine.addListener('onUserOffline', (
      //     { localUid, channelId }: RtcConnection,
      //     remoteUid: number,
      //     elapsed: number
      //   ) => {
      //     console.log('agoraEngineLOG onUserOffline localUid', localUid, 'channelId', channelId, 'remoteUid', remoteUid, 'elapsed', elapsed)
      //     dispatch(updateCallStatusWithFirebase('disconnected'));
      //   });

      //   agoraEngine.addListener('onAudioVolumeIndication', (
      //     connection: RtcConnection,
      //     speakers: AudioVolumeInfo[],
      //     speakerNumber: number,
      //     totalVolume: number
      //   ) => {
      //     // console.log('agoraEngineLOG onAudioVolumeIndication speakerNumber', speakerNumber, ' speakers', speakers, 'totalVolume', totalVolume)
      //     if (!!speakers[0] && !isNaN(speakers[0].uid)) {
      //       dispatch(updateActiveSpeakers({ [speakers[0]?.uid === 0 ? PlayersPosition.bottom : PlayersPosition.top]: speakers[0] }))
      //     }

      //   })


        /*
        - 10 seconds after its connection to the server is interrupted after joinChannel locally
        */
        // agoraEngine.addListener('onConnectionLost', ({ localUid, channelId }) => {
        //   console.log('agoraEngineLOG onConnectionLost');
        // });

        /*
        - when it loses connection with the server for more than 4 seconds after it successfully joins the channel.
        */
        // agoraEngine.addListener('onConnectionInterrupted', ({ localUid, channelId }) => {
        //   console.log('agoraEngineLOG onConnectionInterrupted');
        // });



        // agoraEngine.addListener('onConnectionStateChanged', (
        //   connection: RtcConnection,
        //   connectionState: ConnectionStateType,
        //   reason: ConnectionChangedReasonType
        // ) => {
        //   // console.log('ludoLiveGame onConnectionStateChanged connectionState', connectionState, 'connection.localUid', connection.localUid, 'connection.channelId', connection.channelId)
        //   // Update call status based on connection state
        //   if (connectionState === 3) { // CONNECTED
        //     // console.log('ludoLiveGame onConnectionStateChanged callStatus oncall')
        //     dispatch({ type: 'ludo/updateCallStatus', payload: 'connected' });
        //   }
        //   else { // RECONNECTING
        //     // console.log('ludoLiveGame onConnectionStateChanged callStatus disconnected')
        //     dispatch({ type: 'ludo/updateCallStatus', payload: 'disconnected' });
        //   }
        // });

        return {
          agoraEngine: undefined,
          isInitialized: true,
          channelName: "", //state.ludoLiveGame.agoraVoiceChannelResponse.channelName,
          token: ""//state.ludoLiveGame.agoraVoiceChannelResponse.token
        };
      //}
    } catch (error) {
      console.error('Failed to initialize voice chat:', error);
      // Set status to disconnected on initialization failure
      dispatch({ type: 'ludo/updateCallStatus', payload: 'disconnected' });
      throw error;
    }
  }
);

export const joinVoiceChannel = createAsyncThunk(
  'ludo/joinVoiceChannel',
  async (_, { getState, dispatch }) => {
    const state = getState() as { ludoLiveGame: LudoLiveGameState };
    const { agoraEngine, channelName, token } = state.ludoLiveGame.voiceChat;
    const { role, userId } = state.ludoLiveGame.agoraVoiceChannelResponse || {};
    if (agoraEngine && channelName && token) {
      try {
        agoraEngine?.setChannelProfile(
          //ChannelProfileType.ChannelProfileLiveBroadcasting
        );

        agoraEngine.setEnableSpeakerphone(true);
        agoraEngine.setDefaultAudioRouteToSpeakerphone(true);
        const result = await agoraEngine?.joinChannelWithUserAccount(
          token,
          channelName,
          userId,
          {
            //clientRoleType: ClientRoleType.ClientRoleBroadcaster,
          },
        );
        const resultenableAudioVolumeIndication = agoraEngine.enableAudioVolumeIndication(1000, 3, true);

        if (result === 0) {
          const isSpeakerphoneEnabled = agoraEngine.isSpeakerphoneEnabled();
          console.log('joinVoiceChannel isSpeakerphoneEnabled', isSpeakerphoneEnabled)
          if (!isSpeakerphoneEnabled) {
            agoraEngine.setEnableSpeakerphone(true);
            agoraEngine.setDefaultAudioRouteToSpeakerphone(true);
          }
          return { isAudioEnabled: true, isJoined: true, callStatus: 'oncall' };
        }
      } catch (error) {
        console.error('Failed to join voice channel:', error);
        // Set status to disconnected on join failure
        dispatch({ type: 'ludo/updateCallStatus', payload: 'disconnected' });
        return {}
      }
    }
  }
);

export const leaveVoiceChannel = createAsyncThunk(
  'ludo/leaveVoiceChannel',
  async (_, { getState }) => {
    const state = getState() as { ludoLiveGame: LudoLiveGameState };
    const { agoraEngine } = state.ludoLiveGame.voiceChat;

    if (agoraEngine) {
      try {
        const resultdisableAudioVolumeIndication = agoraEngine.enableAudioVolumeIndication(0, 3, true);
        console.log('leaveVoiceChannel resultDisableAudioVolumeIndication', resultdisableAudioVolumeIndication)
        const statusUnsubscribe = agoraEngine.removeAllListeners();
        // console.log('ludoLiveGame leaveVoiceChannel statusUnsubscribe', statusUnsubscribe)
        const result = await agoraEngine.leaveChannel();
        agoraEngine.disableAudio();
        agoraEngine.disableVideo();
        agoraEngine.release();
        // console.log('ludoLiveGame leaveVoiceChannel result', result)
        return { isJoined: false, callStatus: 'waiting' };
      } catch (error) {
        console.error('Failed to leave voice channel:', error);
        throw error;
      }
    }
  }
);

export const toggleMute = createAsyncThunk(
  'ludo/toggleMute',
  async (_, { getState }) => {
    const state = getState() as { ludoLiveGame: LudoLiveGameState };
    const { agoraEngine, isMuted } = state.ludoLiveGame.voiceChat;

    if (agoraEngine) {
      try {
        await agoraEngine.muteLocalAudioStream(!isMuted);
        return { isMuted: !isMuted };
      } catch (error) {
        console.error('Failed to toggle mute:', error);
        throw error;
      }
    }
  }
);



const updateRemoteUsers = (payload: { uid: number; userInfo: UserInfo | null }) => ({
  type: 'ludo/updateRemoteUsers',
  payload
});

const updateUserAudioState = (payload: { uid: number; state: RemoteAudioState }) => ({
  type: 'ludo/updateUserAudioState',
  payload
});

const updateCallStatus = (status: 'waiting' | 'oncall' | 'disconnected') => ({
  type: UPDATE_CALL_STATUS,
  payload: status
});

// Helper function to trigger Firebase update based on call status
const triggerFirebaseUpdate = async (callStatus: 'waiting' | 'oncall' | 'disconnected', dispatch: any) => {
  try {
    const state = store.getState() as RootState;
    const { agoraVoiceChannelResponse, liveLudoIncomingRequest, isCreator } = state.ludoLiveGame;
    const contestId = state.ludo.contest?.contestId || state.creatorDetails?.creatorDetails?.creatorLudoLiveContestId;

    if (!agoraVoiceChannelResponse) {
      return;
    }

    const currentUserId = agoraVoiceChannelResponse.userId;

    // Map call status to Firebase status
    let firebaseStatus: 'connected' | 'disconnected' | 'waiting';
    let reason: 'audio_state_starting' | 'audio_state_decoding' | 'audio_state_stopped';

    switch (callStatus) {
      case 'oncall':
        firebaseStatus = 'connected';
        reason = 'audio_state_decoding';
        break;
      case 'waiting':
        firebaseStatus = 'waiting';
        reason = 'audio_state_starting';
        break;
      case 'disconnected':
        firebaseStatus = 'disconnected';
        reason = 'audio_state_stopped';
        break;
      default:
        return;
    }

    await updateVoiceConnectivityToFirebase(contestId, currentUserId, firebaseStatus, reason, dispatch);
  } catch (error) {
    console.error('Failed to trigger Firebase update:', error);
  }
};

// Enhanced updateCallStatus that also triggers Firebase update
export const updateCallStatusWithFirebase = (status: 'waiting' | 'oncall' | 'disconnected') => {
  return async (dispatch: any) => {
    dispatch(updateCallStatus(status));
    await triggerFirebaseUpdate(status, dispatch);
  };
};

const resetVoiceChat = () => ({
  type: RESET_VOICE_CHAT
});

// Reducer
const voiceChatReducer = (state: VoiceChatState = InitialLudoLiveGameState.voiceChat, action: any) => {
  switch (action.type) {
    case initializeVoiceChat.fulfilled.type:
      return { ...state, ...action.payload };
    case joinVoiceChannel.fulfilled.type:
      return { ...state, ...action.payload };
    case leaveVoiceChannel.fulfilled.type:
      return InitialLudoLiveGameState.voiceChat;
    case toggleMute.fulfilled.type:
      return { ...state, ...action.payload };
    case 'ludo/updateRemoteUsers':
      const { uid, userInfo } = action.payload;
      const newRemoteUsers = { ...state.remoteUsers };
      if (userInfo) {
        newRemoteUsers[uid] = userInfo;
      } else {
        delete newRemoteUsers[uid];
      }
      return { ...state, remoteUsers: newRemoteUsers };
    case 'ludo/updateUserAudioState':
      const { uid: audioUid, state: audioState } = action.payload;
      const newUserAudioStates = { ...state.userAudioStates };
      newUserAudioStates[audioUid] = audioState;
      return { ...state, userAudioStates: newUserAudioStates };
    case UPDATE_ACTIVE_SPEAKERS:
      const returnSpeakersState = { ...state.activeSpeakers, ...action.payload }
      console.log('voiceChatReducer UPDATE_ACTIVE_SPEAKERS', returnSpeakersState)
      return { ...state, activeSpeakers: returnSpeakersState };
    case UPDATE_CALL_STATUS:
      return { ...state, callStatus: action.payload };
    case RESET_VOICE_CHAT:
      return InitialLudoLiveGameState.voiceChat;
    default:
      return state;
  }
};

export { updateCallStatus };
export default voiceChatReducer; 