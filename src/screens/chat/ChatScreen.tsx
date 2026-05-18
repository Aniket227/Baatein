// ChatScreen.js
import { RouteProp, useFocusEffect, useIsFocused, useNavigation, useRoute } from "@react-navigation/native";
import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ActivityIndicator, Alert, BackHandler, Dimensions, FlatList, Keyboard, KeyboardAvoidingView, Linking, Modal, PermissionsAndroid, Platform, Pressable, StyleSheet, Text, View } from "react-native";
import BackgroundTimer from 'react-native-background-timer';
import RNFS from "react-native-fs";
import LinearGradient from "react-native-linear-gradient";
import Sound, { RecordBackType } from "react-native-nitro-sound";
import { Camera } from "react-native-vision-camera";
import { useSelector } from "react-redux";
import { hcJoinContest } from "../../hand-cricket/action/hc-contest-action";
import { setAgentData } from "../../hand-cricket/action/hc-game-action";
import { HCGameSubscriber } from "../../hand-cricket/subscriber/game-subscriber";
import LudoSubscriptionManager from "../../ludo/cric_ludo/ludo-firebase-subscribers-manger";
import { ROUTE_NAMES } from "../../navigation/constants";
import { buyStarsLogService, CHAT_SCREEN_WIDGETS, CLICK_EVENT, EVENT_KEY, LOW_BALANCE_ADD_CASH_DRAWER_CLOSED } from "../../services/analyticsService";
import { RootState, useAppDispatch, useAppSelector } from "../../store";
import { joinContestNormalTC } from "../../store/slices";
import {
  addLocalMessageChunk,
  appendNewMessage,
  clearLocalMessageChunks,
  deliverNextMessage,
  fetchAgents,
  fetchChatMessages,
  getVoiceModeConfig,
  retrySendMessage,
  selectAiState,
  selectIsTypingByConversation,
  selectLocalMessageChunks,
  selectMessagesByConversation,
  selectPendingRepliesByConversation,
  sendChatMessage,
  setAgentInitiatedGame,
  setConversationFocus,
  setVoiceMode,
  updateMessageStatus,
  updateVoiceMode,
} from "../../store/slices/aiSlice";
import { palette } from "../../theme/palette";
import { AgentV2, Message } from "../../types/aiTypes";
import { GAME_TYPES } from "../../types/gameTypes";
import { clearTempCameraFile, uploadAudio, uploadImage } from "../../utils/s3-file-uploader";
import AgentInitiatedGames from "./components/AgentInitiatedGames";
import AudioRecording from "./components/AudioRecording";
import CameraPicker from "./components/CameraPicker";
import { ChatBubble } from "./components/ChatBubble";
import { ChatDateDivider } from "./components/ChatDateDivider";
import ChatEmojiPicker from "./components/ChatEmojiPicker";
import { ChatHeader } from "./components/ChatHeader";
import { ChatInput } from "./components/ChatInput";
import { GameSelectionModal } from "./components/GameSelectionModal";
import { MessageSkeleton } from "./components/MessageSkeleton";
import { NewUserChat } from "./components/NewUserChat";
import { ListItem } from "./types";
import { formatDateForDivider, getDateKey } from "./utils/dateUtils";
import { useTranslation } from "react-i18next";
import { fonts } from "../../utils/fonts";
import { VoiceModeHeader } from "./components/VoiceModeHeader";
import { EnableVoiceNotesDrawer } from "./components/EnableVoiceNotesDrawer";
import { AddCashDrawer } from "../addCoins/addCashDrawer";
import { VoiceModeRecording } from "./components/VoiceModeRecording";
import firebaseSubscriberManager from "../../utils/firebase-subscriber-manager";
import { dbPaths } from "./utils/realtimeDbPaths";
import { setAvailableBalance } from "../../store/slices/addCashSlice";
import { fetchAstrologer } from "../../store/slices/astroSlice";
import { AstroSuggestedQuestions } from "../astro/components/AstroSuggestedQuestions";

const { height } = Dimensions.get("window");

enum GameType {
  LUDO = 'ludo',
  CRIC_LUDO = 'cric_ludo',
  HAND_CRICKET = 'hand_cricket',
  TRUMP_CARDS = 'trump_cards',
}
const MAX_RECORDING_MS = 5 * 60 * 1000;
export const ChatScreen = (props: any) => {
  const route = useRoute<RouteProp<Record<string, { conversation_id: string; showHeader?: boolean; agent_id?: string; profileName?: string, agentData: any, showPlayLudoButton?: boolean, isExpertAstro: boolean }>, string>>();
  const conversationId = route?.params?.conversation_id || props?.conversation_id;
  const agentId = route?.params?.agent_id || props?.agent_id;
  const showHeader = route?.params?.showHeader || props?.showHeader
  const isExpertAstro = route?.params?.isExpertAstro
  const gradientColor = props?.gradientColor
  const location = props?.location
  const contestInstanceId = props?.contestInstanceId
  const gameType = props?.gameType
  const dispatch = useAppDispatch();
  const waitingForReplyRef = useRef(false)
  const screenFocused = useIsFocused();
  let sentTimer: number
  let deliveredTimer: number

  const [pendingEmoji, setPendingEmoji] = useState<string>("");
  const [showEmojiPicker, setShowEmojiPicker] = useState<boolean>(false);
  const [showGameSelectionModal, setShowGameSelectionModal] = useState<boolean>(false);
  const [showGameBottomSelectionModal, setShowGameBottomSelectionModal] = useState<boolean>(false);
  const [agentData, setAgentDataa] = useState<AgentV2>()
  const [isRecordingAudio, setIsRecordingAudio] = useState<boolean>(false)
  const [recordingFilePath, setRecordingFilePath] = useState<string | undefined>();
  const [isAudioPlaying, setIsAudioPlaying] = useState(false)
  const [recordedMillis, setRecordedMillis] = useState<number | undefined>(0);
  const [playingMessageId, setPlayingMessageId] = useState<string | undefined>();
  const [recordingStopped, setRecordingStopped] = useState(false)
  const [recordingDuration, setRecordingDuration] = useState<string>('');
  const [meteringValue, setMeteringValue] = useState<number | undefined>(0);
  const [showCameraPicker, setShowCameraPicker] = useState(false);
  const [showAgentProfile, setShowAgentProfile] = useState<boolean>(false);
  const [headerHeight, setHeaderHeight] = useState(50)
  const [showToolTip, setShowToolTip] = useState(true)
  const [showUserInitiatedPopup, setShowUserInitiatedPopup] = useState(false)
  const [showLowBalance, setShowLowBalance] = useState(false)
  const [switchEnabled, setSwitchEnabled] = useState<boolean | undefined>(false)
  const [enableVoiceNotes, setEnableVoiceNotes] = useState(false)
  const [isKeyboardModeEnabled, setIsKeyboardModeEnabled] = useState(false)
  const [lastMessageTimestemp, setLastMessageTimestemp] = useState<number | null>(null)
  const navigation = useNavigation<any>();
  const { t } = useTranslation()
  const isHindiEnabled = useAppSelector((state: RootState) => state.developerOptions.isHindiEnabled);
  const styles = useMemo(() => createStyles(), [isHindiEnabled]);
  const hasSentGreeting = useRef(false);
  const messagesByConversation = useAppSelector(selectMessagesByConversation);
  const userId = useSelector((state: RootState) => state.userRegister.userData?.userId);
  const { isLoadingMessages, isSending, hasMoreMessages } = useAppSelector(selectAiState);
  const regularMessages: Message[] = (conversationId && messagesByConversation[conversationId]) || undefined;
  const isTypingByConversation = useAppSelector(selectIsTypingByConversation);
  const isSendingByConversation = conversationId ? isSending[conversationId] : false;
  const pendingRepliesByConversation = useAppSelector(selectPendingRepliesByConversation);
  const localMessageChunks = useAppSelector(selectLocalMessageChunks);
  const agentInitiatedGame = useSelector((state: RootState) => state.ai.agentInitiatedGame)
  const open_direct_gameplay = useSelector((state: RootState) => state.remoteConfig.open_direct_gameplay)
  const low_balance_journey = useSelector((state: RootState) => state.remoteConfig.low_balance_journey)
  const voiceModeEnabled = useSelector((state: RootState)=>state?.ai?.voice_mode)
  const voiceModeConfig = useSelector((state: RootState)=> state?.ai?.voiceModeConfig)
  const Voice_mode_config_id = useSelector((state: RootState)=> state.ai.Voice_mode_config_id)
  const has_voice_mode_config = useSelector((state: RootState)=> state.ai.has_voice_mode_config)
  const voiceModeAbExp = useSelector((state: RootState)=> state.abExp.voiceModeExp)
  const addCashAbExp = useSelector((state: RootState)=> state.abExp.addCashExp)
  const availableBalance = useSelector((state: RootState)=> state.addCash.availableBalance)
  const loadingVoiceConfig = useSelector((state: RootState)=> state.ai.loadingVoiceConfig)
  const isTyping = conversationId ? !!isTypingByConversation[conversationId] : false;
  const typingTimeoutRef = useRef<any | null>(null);
  const isProcessingJoin = useRef(false);
  const hasExceededUserMsgLimitRef = useRef(false);
  const localChunksRef = useRef<Message[]>([]);

  // Get persisted local chunks for this conversation
  const currentLocalChunks = conversationId ? (localMessageChunks[conversationId]?.chunks || []) : [];

  // Messages are now handled directly in messagesByConversation
  const messages: Message[] = regularMessages || [];

  // Group messages with date dividers
  const messagesWithDateDividers = useMemo(() => {
    if (!messages || messages.length === 0) return [];

    const items: ListItem[] = [];
    setLastMessageTimestemp(messages?.[messages.length - 1]?.ts || null)

    // In an inverted FlatList, index 0 is at the bottom (newest).
    // To have the divider ABOVE the messages of a day, it must have a HIGHER index.
    // We process newest to oldest and insert a divider when the day changes.
    for (let i = 0; i < messages.length; i++) {
      const msg = messages[i];
      items.push(msg);

      const nextMsg = messages[i + 1];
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
  }, [messages]);

  useEffect(() => {
    if (hasSentGreeting.current) return;
    if (isExpertAstro && regularMessages?.length == 0 && conversationId && agentId && userId) {
      hasSentGreeting.current = true;
      dispatch(sendChatMessage({
        conversation_id: conversationId,
        agent_id: agentId || "",
        user_id: userId,
        message_type: "greeting"
      }))
    }
  }, [isExpertAstro, regularMessages, conversationId, agentId, userId])
  
  useEffect(() => {
    localChunksRef.current = currentLocalChunks;
  }, [currentLocalChunks]);

  useEffect(() => {
    if (!voiceModeEnabled || !voiceModeAbExp) return;
    const walletPath = `${dbPaths.wallet}/${userId}/${dbPaths.totalBalance}`;
    const voiceModePath = `${dbPaths.voiceModeUpdate}/${userId}`
    const onUpdateBalance = (totalAmount: string) => {
      if (totalAmount) {
        dispatch(setAvailableBalance(totalAmount));
      }
    };
    const onUpdateVoiceMode = (voiceModeData: any) => {
      dispatch(setVoiceMode(voiceModeData?.voice_mode))
      if (voiceModeData?.voice_mode == true) {
        buyStarsLogService(CLICK_EVENT, {
          [EVENT_KEY.PAGE_NAME_KEY]: ROUTE_NAMES.CHAT_SCREEN,
          [EVENT_KEY.WIDGET_NAME_KEY]: CHAT_SCREEN_WIDGETS.VOICE_MODE_AUTO_ENABLED,
        });
      } else {
        buyStarsLogService(CLICK_EVENT, {
          [EVENT_KEY.PAGE_NAME_KEY]: ROUTE_NAMES.CHAT_SCREEN,
          [EVENT_KEY.WIDGET_NAME_KEY]: CHAT_SCREEN_WIDGETS.VOICE_MODE_AUTO_DISABLED,
        });
      }
      if (voiceModeData?.voice_mode == false && voiceModeData?.voice_rate_per_minute != undefined && voiceModeData?.voice_rate_per_minute > (availableBalance || 0)) {
        setShowLowBalance(true)
        buyStarsLogService(CHAT_SCREEN_WIDGETS.LOW_BALANCE_POPUP, {
          [EVENT_KEY.PAGE_NAME_KEY]: ROUTE_NAMES.CHAT_SCREEN
        });
      }
    }
    firebaseSubscriberManager.subscribe(walletPath, onUpdateBalance);
    firebaseSubscriberManager.subscribe(voiceModePath, onUpdateVoiceMode);
    return () => {
      firebaseSubscriberManager.unsubscribe(walletPath);
      firebaseSubscriberManager.unsubscribe(voiceModePath)
    };
  }, [voiceModeEnabled, userId]);

  const scheduleSendCombined = (ts: number) => {
    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }
    typingTimeoutRef.current = setTimeout(() => {
      const chunks = localChunksRef.current;
      if (chunks.length > 0 && conversationId) {
        const combinedMessage = chunks.map(m => m.content).join(" ");
        chunks.forEach(chunk => {
          dispatch(updateMessageStatus({
            conversationId,
            ts: chunk.ts,
            status: 'seen'
          }));
        });
        dispatch(clearLocalMessageChunks(conversationId))
        waitingForReplyRef.current = true;
        if(isExpertAstro) Keyboard.dismiss()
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
        dispatch(deliverNextMessage({ conversationId, delayMs: 0, isExpertAstro }));
      }
    }, 4000);
  };

  useEffect(() => {
    const getAgentData = async () => {
      let agentPayload: any
      if(isExpertAstro == true){
        agentPayload = await dispatch(fetchAstrologer("astrologer"))
      }else{
        agentPayload = await dispatch(fetchAgents());
      }
      console.log("agentPayload", agentPayload)
      const agents = agentPayload?.payload?.data?.agents
      const filteraAgent = Array.isArray(agents)
        ? agents?.find((item: AgentV2) => item?._id === agentId)
        : undefined
      setAgentDataa(filteraAgent || {})
      dispatch(fetchChatMessages({ conversationId: conversationId, limit: 20, offset: Date.now() }))
    }
    if (agentId && !route?.params?.agentData) {
      getAgentData()
    } else {
      setAgentDataa(route?.params?.agentData)
    }
  }, [route?.params, agentId, isExpertAstro])

  useEffect(() => {
    if (props?.agentData) {
      setAgentDataa(props?.agentData)
    }
  }, [props.agentData])

  const sendMessageImmediately = () => {
    if (!conversationId) return;
    const combinedMessage = currentLocalChunks.map(m => m.content).join(" ");
    waitingForReplyRef.current = true;
    const message = combinedMessage.trim()
    if (!message || message.length <= 0) return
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
    dispatch(clearLocalMessageChunks(conversationId))
  }

  const sendMessageImmediatelyRef = useRef(sendMessageImmediately);
  sendMessageImmediatelyRef.current = sendMessageImmediately;

  useFocusEffect(
    useCallback(() => {
      // Mark this conversation as focused
      if (conversationId) {
        dispatch(setConversationFocus({ conversationId, focused: true }));
      }
      return () => {
        // On blur, mark unfocused and send any pending chunks immediately
        if (conversationId) {
          dispatch(setConversationFocus({ conversationId, focused: false }));
        }
        sendMessageImmediatelyRef.current();
      };
    }, [conversationId, agentId])
  );

  useEffect(() => {
    if (!conversationId) return;
    dispatch(fetchChatMessages({ conversationId, limit: 20, offset: Date.now() }));
  }, [conversationId]);


  const onSendMessage = useCallback((text: string) => {
    if (showGameSelectionModal) setShowGameSelectionModal(false);
    if (showGameBottomSelectionModal) setShowGameBottomSelectionModal(false);
    if (!conversationId || !text?.trim()) return;
    if (contestInstanceId) {
      Keyboard.dismiss();
    }
    const trimmedText = text?.trim();
    const now = Date.now();

    const tempMessage: Message = {
      sender: 'user',
      content: trimmedText,
      ts: now,
      status: 'pending',
    };

    dispatch(addLocalMessageChunk({ conversationId, message: tempMessage, agentId: agentId || "" }));
    sentTimer = setTimeout(() => {
      dispatch(updateMessageStatus({ conversationId, ts: now, status: 'sent' }));
    }, 500);
    deliveredTimer = setTimeout(() => {
      dispatch(updateMessageStatus({ conversationId, ts: now, status: 'delivered' }));
    }, 1000);
    scheduleSendCombined(now);
  }, [conversationId, contestInstanceId, agentId, showGameSelectionModal, showGameBottomSelectionModal, dispatch]);

  const onSendAudioMsg = (audioUrl: string) => {
    const now = Date.now();
    const formatedDuration = formatDuration((recordedMillis || 0) / 1000)
    const tempMessage: Message = {
      sender: 'user',
      ts: now,
      status: 'pending',
      message_type: "voice",
      url: audioUrl,
      duration: formatedDuration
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
      duration: recordedMillis,
      ts: now
    }))
  }

  useEffect(() => {
    if (!screenFocused) return;
    if (currentLocalChunks.length > 0) {
      scheduleSendCombined(currentLocalChunks?.[0]?.ts);
    }
  }, [screenFocused, currentLocalChunks.length]);

  useEffect(() => {
    return () => {
      if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
      clearTimeout(sentTimer)
      clearTimeout(deliveredTimer)
    };
  }, []);

  useEffect(() => {
    if (!conversationId) return;
    if (!screenFocused) {
      // If not focused, do not run delivery loop here; slice will append immediately
      return;
    }
    const queue = pendingRepliesByConversation[conversationId] || [];
    if (queue.length > 0) {
      // Ensure delivery is progressing while focused
      dispatch(deliverNextMessage({ conversationId, isExpertAstro }));
    } else {
      waitingForReplyRef.current = false
    }
  }, [conversationId, pendingRepliesByConversation[conversationId]?.length, screenFocused]);

  const onPlayGame = () => {
    buyStarsLogService(CLICK_EVENT, {
      [EVENT_KEY.PAGE_NAME_KEY]: ROUTE_NAMES.CHAT_SCREEN,
      [EVENT_KEY.WIDGET_NAME_KEY]: CHAT_SCREEN_WIDGETS.PLAY_GAME_BUTTON,
    });
    if (showGameSelectionModal) {
      setShowGameSelectionModal(false)
      return
    }
    if (showGameBottomSelectionModal) setShowGameBottomSelectionModal(false)
    if (isProcessingJoin.current) return;
    setShowGameSelectionModal(true);
  };

  const handleGameSelection = async (gameType: string) => {
    resetAudioState()
    if (Voice_mode_config_id != undefined) {
      onUpdateVoiceMode(Voice_mode_config_id, false)
    }
    buyStarsLogService(CLICK_EVENT, {
      [EVENT_KEY.PAGE_NAME_KEY]: ROUTE_NAMES.CHAT_SCREEN,
      [EVENT_KEY.WIDGET_NAME_KEY]: CHAT_SCREEN_WIDGETS.START_GAME_BUTTON,
      [EVENT_KEY.GAME_TYPE]: gameType,
      [EVENT_KEY.USER_ID]: userId,
    });
    if (isProcessingJoin.current) return;
    isProcessingJoin.current = true;

    const resetProcessingFlag = () => {
      setTimeout(() => {
        isProcessingJoin.current = false;
      }, 500);
    };

    try {
      dispatch(setAgentData(agentData));
      const propsData = { conversationId, agentData, agentId };

      if (gameType === GAME_TYPES.HAND_CRICKET) {
        const joinData = await dispatch(hcJoinContest({
          contestId: null,
          agentId: agentId || '',
          userId: userId || '',
          conversation_id: conversationId,
          gameType: gameType,
          tcVersion: GAME_TYPES.HAND_CRICKET
        }));
        HCGameSubscriber.subscribeChatSummary(joinData?.data.contestInstanceId || '', conversationId);
        navigation.navigate(ROUTE_NAMES.CHAT_GAMEPLAY_SCREEN, {
          conversationId: conversationId,
          agentData: agentData,
          agentId: agentId,
          contestInstanceId: joinData?.data?.contestInstanceId,
          gameType: GAME_TYPES.HAND_CRICKET
        });
        resetProcessingFlag();
      } else if (gameType === GAME_TYPES.CLASSIC_LUDO || gameType === GAME_TYPES.CRIC_LUDO) {
        const isClassicLudo = gameType === GAME_TYPES.CLASSIC_LUDO;
        LudoSubscriptionManager.getInstance().handleJoinChatLudo(
          isClassicLudo ? GAME_TYPES.CLASSIC_LUDO : GAME_TYPES.CRIC_LUDO,
          false,
          propsData,
          null,
          `${userId}`,
          { agentId: agentId, version: gameType === GAME_TYPES.CLASSIC_LUDO ? "LUDO_V2" : "LUDO_V1" },
          false,
          () => {
            resetProcessingFlag();
          }
        );
      } else if (gameType === "TRUMP_CARD") {
        const joinData = await dispatch(joinContestNormalTC({
          contestId: null,
          agentId: agentId || '',
          userId: userId || '',
          conversation_id: conversationId,
          gameType: gameType,
          tcVersion: "HAND_CRICKET",
          conversationId: conversationId
        }));
        navigation.navigate(ROUTE_NAMES.CHAT_GAMEPLAY_SCREEN, {
          conversationId: conversationId,
          agentData: agentData,
          agentId: agentId,
          contestInstanceId: joinData?.payload?.data?.contestInstanceId,
          gameType: GAME_TYPES.STAT_CLASH
        });
        resetProcessingFlag();
      }
    } catch (error) {
      console.error("Error joining game:", error);
      resetProcessingFlag();
    }
  };

  const handleStickerPress = () => {
    if (showAgentProfile) setShowAgentProfile(false)
    if (showGameSelectionModal) setShowGameSelectionModal(false)
    if (showGameBottomSelectionModal) setShowGameBottomSelectionModal(false)
    Keyboard.dismiss();
    setShowEmojiPicker(prev => !prev);
  };

  const handleEmojiSelect = useCallback((emoji: string) => {
    setPendingEmoji(emoji);
  }, []);

  const handleInputFocus = () => {
    setShowToolTip(false)
    if (showAgentProfile) setShowAgentProfile(false)
    if (showGameSelectionModal) setShowGameSelectionModal(false)
    if (showGameBottomSelectionModal) setShowGameBottomSelectionModal(false)
    if (showEmojiPicker) setShowEmojiPicker(false);
  };

  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs < 10 ? "0" : ""}${secs}`;
  };

  const onStartRecording = async () => {
    setShowToolTip(false)
    buyStarsLogService(CLICK_EVENT, {
      [EVENT_KEY.PAGE_NAME_KEY]: ROUTE_NAMES.CHAT_SCREEN,
      [EVENT_KEY.WIDGET_NAME_KEY]: CHAT_SCREEN_WIDGETS.START_RECORDING_BUTTON,
    });
    setShowAgentProfile(false)
    if (Platform.OS === 'android') {
      const granted = await PermissionsAndroid.request(
        PermissionsAndroid.PERMISSIONS.RECORD_AUDIO,
        {
          title: 'Audio Recording Permission',
          message: 'This app needs access to your microphone to record audio.',
          buttonNeutral: 'Ask Me Later',
          buttonNegative: 'Cancel',
          buttonPositive: 'OK',
        }
      );
      if (granted !== PermissionsAndroid.RESULTS.GRANTED) {
        resetAudioState()
        Alert.alert("Microphone Permission Needed", "This permission is required to record audio for this feature.", [{
          text: "Open Settings",
          onPress: () => {
            Linking.openSettings();
          },
        }], { cancelable: true })
      };
    }

    Sound.addRecordBackListener((e: RecordBackType) => {
      setMeteringValue(e.currentMetering);
      setRecordingDuration(formatDuration(((e?.recordSecs || 0) / 1000)));
      setRecordedMillis(e?.recordSecs)
      if(e?.recordSecs >= MAX_RECORDING_MS){
        handleStopAndSend()
      }
    });

    const filePath = `${RNFS.CachesDirectoryPath}/record${Date.now()}.m4a`;
    const path = await Sound.startRecorder(filePath, undefined, true);
    setRecordingFilePath(path)
    setIsRecordingAudio(true);
  };

  const startPlayback = async (audioUrl?: string) => {
    const source = audioUrl?.trim() || recordingFilePath?.trim();
    if (!source) {
      return;
    }
    try {
      await Sound.startPlayer(source);
      setIsAudioPlaying(true);
      setPlayingMessageId(audioUrl);
      Sound.addPlayBackListener((e) => {
        setRecordingDuration(formatDuration((e.currentPosition) / 1000));
      });

      Sound.addPlaybackEndListener(() => {
        setIsAudioPlaying(false);
        setPlayingMessageId(undefined);
        Sound.removePlayBackListener();
        Sound.removePlaybackEndListener();
      });
    } catch (err) {
      console.error('Failed to start playback', err);
      setIsAudioPlaying(false);
      setPlayingMessageId(undefined);
    }
  };

  const stopPlayback = async () => {
    try {
      await Sound.stopPlayer();
      Sound.removePlayBackListener();
      Sound.removePlaybackEndListener();
      setIsAudioPlaying(false);
      setPlayingMessageId(undefined);
    } catch (err) {
      console.error('Failed to stop playback', err);
      setIsAudioPlaying(false);
      setPlayingMessageId(undefined);
    }
  };

  useEffect(() => {
    const backHandler = BackHandler.addEventListener('hardwareBackPress', () => {
      onStopRecording()
      return false;
    });
    const timer = BackgroundTimer.setTimeout(() => {
      setShowToolTip(false)
    }, 60000);
    return () => {
      backHandler.remove()
      BackgroundTimer.clearTimeout(timer)
    }
  }, [])

  const onStopRecording = async () => {
    const result = await Sound.stopRecorder();
    setRecordingFilePath(result);
    Sound.removeRecordBackListener();
    setRecordingFilePath(result);
    setRecordingStopped(true)
    return result;
  };

  const deleteRecording = async () => {
    try {
      if (isAudioPlaying) {
        await Sound.stopPlayer();
        Sound.removePlayBackListener();
        Sound.removePlaybackEndListener();
        setIsAudioPlaying(false);
        setPlayingMessageId(undefined);
      }
      if (!recordingStopped) {
        await Sound.stopRecorder();
        Sound.removeRecordBackListener();
      }
      setIsRecordingAudio(false);

      if (recordingFilePath) {
        const exists = await RNFS.exists(recordingFilePath);
        if (exists) {
          await RNFS.unlink(recordingFilePath);
        }
      }

      setRecordingFilePath(undefined);
      setRecordingStopped(false);
      setRecordingDuration("0:00");
      setMeteringValue(0);

    } catch (e) {
    }
  };


  const handleStopAndSend = async () => {
    buyStarsLogService(CLICK_EVENT, {
      [EVENT_KEY.PAGE_NAME_KEY]: ROUTE_NAMES.CHAT_SCREEN,
      [EVENT_KEY.WIDGET_NAME_KEY]: CHAT_SCREEN_WIDGETS.SEND_RECORDING_BUTTON,
    });
    let filePath = recordingFilePath
    if (!recordingStopped) {
      filePath = await onStopRecording();
    }
    setIsRecordingAudio(false)
    if (filePath) {
      const resp = await uploadAudio(filePath);
      const audioFilePath = `https://baatein-audio-recording.s3.ap-south-1.amazonaws.com/${resp.url}`
      onSendAudioMsg(audioFilePath)
      setRecordingStopped(false);
    }
  };

  const splitGameMessage = (text: string) => {
    const [result, score] = text.split(" Score ");
    return {
      result: result || text,
      score: score ? `Score ${score}` : "",
    };
  };

  const resetAudioState = async () => {
    try {
      // Stop playback if running
      try { await Sound.stopPlayer(); } catch { }
      try { Sound.removePlayBackListener(); } catch { }
      try { Sound.removePlaybackEndListener(); } catch { }

      // Stop recording if running
      try { await Sound.stopRecorder(); } catch { }
      try { Sound.removeRecordBackListener(); } catch { }

      // Delete temp file
      if (recordingFilePath) {
        const exists = await RNFS.exists(recordingFilePath);
        if (exists) await RNFS.unlink(recordingFilePath);
      }

      // Reset states
      setIsRecordingAudio(false);
      setRecordingStopped(false);
      setRecordingFilePath(undefined);
      setIsAudioPlaying(false);
      setPlayingMessageId(undefined)
      setRecordingDuration("0:00");
      setMeteringValue(0);
    } catch (e) {
    }
  };


  useEffect(() => {
    return () => { resetAudioState() };
  }, []);

  const shouldShowNewUserJourney = useMemo(() => {
    if (!isLoadingMessages) {
      if (hasExceededUserMsgLimitRef.current) {
        return false;
      }

      let count = 0;

      for (let i = 0; i < messages?.length; i++) {
        if (messages[i].sender === 'user') {
          count++;
          if (count >= 1) {
            hasExceededUserMsgLimitRef.current = true;
            return false;

          }
        }
      }
      return true;
    } else {
      return false
    }
  }, [messages, isLoadingMessages]);

  const onImagePress = async () => {
    buyStarsLogService(CLICK_EVENT, {
      [EVENT_KEY.PAGE_NAME_KEY]: ROUTE_NAMES.CHAT_SCREEN,
      [EVENT_KEY.WIDGET_NAME_KEY]: CHAT_SCREEN_WIDGETS.SELECT_IMAGE_BUTTON,
    });
    setShowAgentProfile(false)
    Keyboard.dismiss();
    setShowEmojiPicker(false);
    setShowGameSelectionModal(false);
    if (showGameBottomSelectionModal) setShowGameBottomSelectionModal(false)

    const permission = Camera.getCameraPermissionStatus();
    const granted = await PermissionsAndroid.request(
      PermissionsAndroid.PERMISSIONS.READ_MEDIA_IMAGES,
      {
        title: 'Image Permission',
        message: 'This app needs access to your gallery.',
        buttonNeutral: 'Ask Me Later',
        buttonNegative: 'Cancel',
        buttonPositive: 'OK',
      }
    );
    if (granted !== PermissionsAndroid.RESULTS.GRANTED) {
      Alert.alert("Gallery Permission Needed", "This permission is required to access gallery for this feature.", [{
        text: "Open Settings",
        onPress: () => {
          Linking.openSettings();
        },
      }], { cancelable: true })
      return
    };
    if (permission == 'granted') {
      setShowCameraPicker(true);
      return;
    }
    if (permission === 'not-determined' || permission == 'denied') {
      const newStatus = await Camera.requestCameraPermission();
      if (newStatus === 'granted') {
        setShowCameraPicker(true);
      }
      return;
    }

    // denied / restricted
    Alert.alert(
      'Camera Permission',
      'Please enable camera access to take photos.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Open Settings',
          onPress: () => Linking.openSettings(),
        },
      ]
    );
  };

  const sendImageMessage = async (imageUri: string, type?: string) => {
    if (!conversationId) return;
    const resp = await uploadImage(imageUri, type);
    if (resp.submitStatus === 'SUCCESS') {
      if (!type) {
        await clearTempCameraFile(imageUri);
      }
    }
    const imageFilePath = `https://baatein-audio-recording.s3.ap-south-1.amazonaws.com/${resp.url}`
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
  };

  const onRetry = (ts: number) => {
    buyStarsLogService(CLICK_EVENT, {
      [EVENT_KEY.PAGE_NAME_KEY]: ROUTE_NAMES.CHAT_SCREEN,
      [EVENT_KEY.WIDGET_NAME_KEY]: CHAT_SCREEN_WIDGETS.RETRY_ON_SEND_MESSAGE,
    });
    dispatch(retrySendMessage({
      conversationId,
      ts,
      agentId
    }));
  };

  const onReject = () => {
    dispatch(setAgentInitiatedGame({}))
    setShowUserInitiatedPopup(false)
  }

  const getGameString = () => {
    const game =
      agentInitiatedGame?.game_to_start == GameType.LUDO
        ? "Ludo"
        : agentInitiatedGame?.game_to_start == GameType.CRIC_LUDO
          ? "Cric ludo"
          : agentInitiatedGame?.game_to_start == GameType.HAND_CRICKET
            ? "Hand cricket"
            : agentInitiatedGame?.game_to_start == GameType.TRUMP_CARDS ? "Trump Card" : "Ludo";
    return game
  }

  const onAgentPlay = () => {
    const gameType =
      agentInitiatedGame?.game_to_start == GameType.LUDO
        ? GAME_TYPES.CLASSIC_LUDO
        : agentInitiatedGame?.game_to_start == GameType.CRIC_LUDO
          ? GAME_TYPES.CRIC_LUDO
          : agentInitiatedGame?.game_to_start == GameType.HAND_CRICKET
            ? GAME_TYPES.HAND_CRICKET
            : agentInitiatedGame?.game_to_start == GameType.TRUMP_CARDS ? "TRUMP_CARD" : GAME_TYPES.CLASSIC_LUDO;
    dispatch(setAgentInitiatedGame({}))
    handleGameSelection(gameType)
  }

  useEffect(() => {
    if (agentInitiatedGame?.user_agreed_to_game == true && open_direct_gameplay) {
      onAgentPlay()
    } else {
      setShowUserInitiatedPopup(true)
    }
  }, [agentInitiatedGame?.user_agreed_to_game, open_direct_gameplay])

  // Memoized key extractor for FlatList optimization
  const keyExtractor = useCallback((item: ListItem, index: number) => {
    if ('type' in item && item.type === 'dateDivider') {
      return `date-${item.ts}-${index}`;
    }
    return `message-${item.ts}-${index}`;
  }, []);

  // Memoized render item for FlatList optimization
  const renderItem = useCallback(({ item, index }: { item: ListItem, index: number }) => {
    // Render date divider
    if ('type' in item && item.type === 'dateDivider') {
      return <ChatDateDivider date={item.date} />;
    }

    // Render message
    const message = item as Message;
    if (message.sender == "user" || message.sender == "agent") {
      return (
        <>
        {message?.message_type == "suggestedMsg" ? <AstroSuggestedQuestions conversationId={conversationId} suggestedQuestions={message?.content || []} onQuestionPress={onSendMessage}/> : 
        <ChatBubble
          caption={message?.caption}
          isLastMessage={ index == 0}
          isAgentStartTyping={isTyping}
          ts={message.ts}
          onRetry={onRetry}
          agentName={agentData?.name}
          opponentImgUrl={agentData?.image_url}
          startPlayback={startPlayback}
          stopPlayback={stopPlayback}
          isAudioPlaying={playingMessageId}
          type={message.sender === "user" ? "sent" : "received"}
          mediaUrl ={message.url}
          text={(message.message_type == "voice" || message.message_type == "image") ? (message.url || message.content) : message.content}
          message_type={message.message_type}
          status={message.status}
          duration={message.duration}
          currentDuration={recordingDuration}
          time={new Date(message.ts).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
        />
      }
        </>
      );
    } else {
      return (
        <View style={styles.gameMessage}>
          {(() => {
            const { result, score } = splitGameMessage(message?.content || '');
            return (
              <Text>
                <Text style={score ? styles.resultTextStyle : styles.scoreTextStyle}>
                  {result}
                </Text>
                {' '}
                {score ? (
                  <Text style={styles.scoreTextStyle}>
                    {score}
                  </Text>
                ) : null}
              </Text>
            );
          })()}
          <Text style={styles.timeTextStyle}>{new Date(message.ts).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</Text>
        </View>
      );
    }
  }, [onRetry, agentData?.image_url, startPlayback, stopPlayback, playingMessageId, recordingDuration, isTyping]);

  useEffect(() => {
    setSwitchEnabled(voiceModeEnabled)
  }, [voiceModeEnabled])

  const toggleSwitch = useCallback(async () => {
    if(loadingVoiceConfig) return
    setSwitchEnabled(prev => !prev)
    if (voiceModeEnabled) {
      if (Voice_mode_config_id) {
        onUpdateVoiceMode(Voice_mode_config_id, false)
      }
    } else {
      try {
        const res = await dispatch(getVoiceModeConfig({ conversationId: conversationId || "" })).unwrap();
        if (res?.status == 200) {
           if (res?.data?.can_start_voice_mode) {
            setEnableVoiceNotes(true)
            buyStarsLogService(CLICK_EVENT, {
              [EVENT_KEY.PAGE_NAME_KEY]: ROUTE_NAMES.CHAT_SCREEN,
              [EVENT_KEY.WIDGET_NAME_KEY]: CHAT_SCREEN_WIDGETS.VOICE_MODE_DRAWER_OPEN,
            });
          } else {
            setSwitchEnabled(false)
             if (addCashAbExp?.enabled) {
               setShowLowBalance(true)
             }
          }
        } else if (res?.status == 400) {
          setSwitchEnabled(false)
          if (addCashAbExp?.enabled) {
            setShowLowBalance(true)
          }
        }
      } catch (err) {
        if (err?.errCode == 400) {
          setSwitchEnabled(false)
          if (addCashAbExp?.enabled) {
            setShowLowBalance(true)
          }
        }
      }
    }
  }, [voiceModeEnabled, conversationId, dispatch, Voice_mode_config_id])

  const onUpdateVoiceMode = useCallback(async(config_id: number, enable: boolean) => {
    try{
    const req = {
      conversation_id: conversationId,
      voice_mode: enable,
      voice_mode_config_id: config_id
    }
    const res = await dispatch(updateVoiceMode(req)).unwrap();
    if(res?.status == 200){
      setEnableVoiceNotes(false)
      if (enable) {
        setIsKeyboardModeEnabled(false)
        buyStarsLogService(CLICK_EVENT, {
          [EVENT_KEY.PAGE_NAME_KEY]: ROUTE_NAMES.CHAT_SCREEN,
          [EVENT_KEY.WIDGET_NAME_KEY]: CHAT_SCREEN_WIDGETS.VOICE_MODE_ENABLED,
        });
      } else {
        buyStarsLogService(CLICK_EVENT, {
          [EVENT_KEY.PAGE_NAME_KEY]: ROUTE_NAMES.CHAT_SCREEN,
          [EVENT_KEY.WIDGET_NAME_KEY]: CHAT_SCREEN_WIDGETS.VOICE_MODE_DISABLED,
        });
        setIsKeyboardModeEnabled(true)
      }
    }
    }catch(err){
      if(err?.errCode == 400){
        setEnableVoiceNotes(false)
        setSwitchEnabled(false)
        if (addCashAbExp?.enabled) {
          setShowLowBalance(true)
        }
      }
    }
  }, [dispatch])

  const voiceModeConfigBtn_cta = useMemo(()=>{
    const pricing = voiceModeConfig?.data?.pricing
    return (pricing?.first_time_offer_applicable) ? ((pricing?.current_rate_per_minute == 0) ? t("chat.free") : (`₹${pricing?.current_rate_per_minute}/min`)) : ((pricing?.standard_rate_per_minute == 0) ? t("chat.free") : (`₹${pricing?.standard_rate_per_minute}/min`))
  },[voiceModeConfig])

  const voiceModeFooter_cta = useMemo(()=>{
    const pricing = voiceModeConfig?.data?.pricing
    return (pricing?.first_time_offer_applicable) ? (`for first ${pricing?.first_time_duration_minutes} mins, then ₹${pricing?.standard_rate_per_minute}/min `) : undefined
  },[voiceModeConfig])

  const onCloseVoiceModeDrawer = useCallback(()=>{
    buyStarsLogService(CLICK_EVENT, {
      [EVENT_KEY.PAGE_NAME_KEY]: ROUTE_NAMES.CHAT_SCREEN,
      [EVENT_KEY.WIDGET_NAME_KEY]: CHAT_SCREEN_WIDGETS.CLOSE_VOICE_MODE_DRAWER,
    });
    setEnableVoiceNotes(false)
    setSwitchEnabled(false)
  },[])
  
  const onCloseAddCashDrawer = useCallback(()=>{
    buyStarsLogService(LOW_BALANCE_ADD_CASH_DRAWER_CLOSED, {
      [EVENT_KEY.PAGE_NAME_KEY]: ROUTE_NAMES.CHAT_SCREEN,
    });
    setShowLowBalance(false)
  },[])

  const onTypingMsg = (text: string) => {
    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }
    scheduleSendCombined(Date.now());
  }

  return (
    <View style={styles.container}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 84 : 30}
        style={styles.container}
      >
        <LinearGradient colors={gradientColor ? gradientColor : [palette.baateinThemeColor1, palette.baateinThemeColor2, palette.whiteColor]} locations={location ? location : [0, .19, .25]} style={styles.container}>
          {showHeader != false && <ChatHeader isExpertAstro={isExpertAstro} setHeaderHeight={setHeaderHeight} showAgentProfile={showAgentProfile} setShowAgentProfile={setShowAgentProfile} isNewUser={shouldShowNewUserJourney} isProcessingJoin={isProcessingJoin} onPlayGame={onPlayGame} name={agentData?.name || ""} status="Online" isExpert={agentData?.isExpert} tagging={agentData?.tagging} avatar={{ uri: agentData?.image_url || "" }} />}
          {((shouldShowNewUserJourney || showAgentProfile) && !isExpertAstro && !contestInstanceId) && <Pressable onPress={() => setShowAgentProfile(false)} style={[StyleSheet.absoluteFill, { bottom: 100, zIndex: 1, top: headerHeight }]}>
            <NewUserChat _id={agentId} name={agentData?.name || ''} image_url={agentData?.image_url || ''} location={agentData?.location || ''} personality={agentData?.personality} age={agentData?.age || 0} />
          </Pressable>}
          {(voiceModeAbExp?.enabled && has_voice_mode_config && !contestInstanceId) && <VoiceModeHeader isEnabled={(switchEnabled || false)} toggleSwitch={toggleSwitch}/>}
          {showGameSelectionModal && <GameSelectionModal
            onClose={() => setShowGameSelectionModal(false)}
            onSelectGame={handleGameSelection}
          />}
          {(isLoadingMessages && regularMessages?.length === 0) ? (
            <View style={[styles.container, styles.chatList]}>
              {new Array(6).fill(0).map((_, idx) => (
                <MessageSkeleton key={idx} align={idx % 2 === 0 ? 'left' : 'right'} />
              ))}
            </View>
          ) : (
            <FlatList
              data={messagesWithDateDividers}
              keyExtractor={keyExtractor}
              renderItem={renderItem}
              contentContainerStyle={styles.chatList}
              showsVerticalScrollIndicator={false}
              inverted
              onEndReachedThreshold={0.5}
              initialNumToRender={10}
                onEndReached={() => {
                  if (!isLoadingMessages && hasMoreMessages) {
                    dispatch(fetchChatMessages({ conversationId, limit: 20, offset: lastMessageTimestemp }))
                  }
                }}
                ListFooterComponent={hasMoreMessages ? <ActivityIndicator color={palette.purpleColor} size="large"/>:<></>}
            />
          )}
          {showCameraPicker && (
            <Modal visible={showCameraPicker} onRequestClose={() => setShowCameraPicker(false)}>
              <View style={styles.container}>
                <CameraPicker
                  onClose={() => setShowCameraPicker(false)}
                  onMediaSelected={(uri, type?: string) => {
                    setShowCameraPicker(false);
                    sendImageMessage(uri, type);
                  }}
                />
              </View>
            </Modal>
          )}
          {showGameBottomSelectionModal && <GameSelectionModal
            onClose={() => setShowGameBottomSelectionModal(false)}
            onSelectGame={handleGameSelection}
            isBottom={true}
          />}
          <AgentInitiatedGames visible={showUserInitiatedPopup} imageUrl={agentData?.image_url || ''} userName={agentData?.name || ''} gameType={getGameString()} onPlay={onAgentPlay} onReject={onReject} />
          {(showToolTip && !voiceModeEnabled) && <ToolTip />}
          {(isSendingByConversation || isTyping) ? <ChatBubble voiceModeEnabled={voiceModeEnabled} isTyping={true} /> : null}
          {(voiceModeEnabled && !isKeyboardModeEnabled) ? <VoiceModeRecording setIsKeyboardModeEnabled={setIsKeyboardModeEnabled} isRecordingAudio={isRecordingAudio} onStartRecording={onStartRecording}  isAudioPlaying={isAudioPlaying} deleteRecording={deleteRecording} onStopSendRecording={handleStopAndSend} startPlayback={startPlayback} stopPlayback={stopPlayback} recordingStopped={recordingStopped} recordingDuration={recordingDuration} onStopRecording={onStopRecording} metering={meteringValue}/>
          : isRecordingAudio ? <AudioRecording isAudioPlaying={isAudioPlaying} deleteRecording={deleteRecording} onStopSendRecording={handleStopAndSend} startPlayback={startPlayback} stopPlayback={stopPlayback} recordingStopped={recordingStopped} recordingDuration={recordingDuration} onStopRecording={onStopRecording} metering={meteringValue} /> : <ChatInput isExpertAstro={isExpertAstro} setShowGameBottomSelectionModal={setShowGameBottomSelectionModal} onImagePress={onImagePress} onStartRecording={onStartRecording} onInputFocus={handleInputFocus} onStickerPress={handleStickerPress} onMsgInput={onTypingMsg} onSendMessage={onSendMessage} />}
          <ChatEmojiPicker height={height * .3} visible={showEmojiPicker} onSelect={handleEmojiSelect} />
          <EnableVoiceNotesDrawer onBuy={()=>onUpdateVoiceMode(voiceModeConfig?.data?.config_id || 0, true)} onReject={onCloseVoiceModeDrawer} visible={enableVoiceNotes} imageUrl={agentData?.image_url || ""} tittleText={voiceModeConfig?.data?.heading || ''} subText={voiceModeConfig?.data?.description || ''} butttonCta={voiceModeConfigBtn_cta} footerTextCta={voiceModeFooter_cta}/>
          {showLowBalance && (low_balance_journey == 0 ? <AddCashDrawer onReject={onCloseAddCashDrawer} visible={showLowBalance}/> : (low_balance_journey == 1) ? <EnableVoiceNotesDrawer onBuy={()=>{setShowLowBalance(false), navigation.navigate(ROUTE_NAMES.ADD_FUNDS_SCREEN)}} onReject={onCloseAddCashDrawer} visible={showLowBalance} imageUrl={agentData?.image_url || ""} tittleText={t("chat.recharge_your_balance")} subText={t("chat.keep_receiving_voice_notes")} butttonCta={t("chat.deposit_now")} footerTextCta={""}/> : null)}
        </LinearGradient>
      </KeyboardAvoidingView>
    </View>
  );
};

const ToolTip = () => {
  const { t } = useTranslation();
  const isHindiEnabled = useAppSelector((state: RootState) => state.developerOptions.isHindiEnabled);
  const styles = useMemo(() => createStyles(), [isHindiEnabled]);
  return <View style={styles.toolTipContainer}>
    <Text style={styles.toolTipText}>{t('chat.send_voice_msg')}</Text>
    <View style={styles.tipStyle} />
  </View>
}

const createStyles = () => StyleSheet.create({
  container: {
    flex: 1,
  },
  chatList: {
    padding: 12,
  },
  gameMessage: {
    backgroundColor: palette.offWhiteTextInputColor,
    borderRadius: 7,
    paddingVertical: 3,
    paddingHorizontal: 8,
    alignSelf: "center",
    marginBottom: 20,
    marginTop: 10,
    flexDirection: "row",
    alignItems: "center",
    gap: 10
  },
  resultTextStyle: {
    color: palette.blackColor,
    fontSize: 12,
    fontFamily: fonts.semibold()
  },
  scoreTextStyle: {
    color: palette.blackColor,
    fontSize: 11,
    fontFamily: fonts.regular()
  },
  timeTextStyle: {
    color: palette.blackColor,
    fontSize: 10,
    fontFamily: fonts.regular()
  },
  toolTipContainer: {
    backgroundColor: "#7E7E7C",
    borderRadius: 8,
    padding: 7,
    position: "absolute",
    alignSelf: "flex-end",
    alignItems: "flex-end",
    right: 10,
    bottom: 80,
    zIndex: 1
  },
  toolTipText: {
    fontSize: 12,
    color: palette.whiteColor,
    fontWeight: "600"
  },
  tipStyle: {
    width: 10,
    height: 10,
    backgroundColor: "#7E7E7C",
    position: 'absolute',
    bottom: -5,
    right: 20,
    transform: [{ rotate: '45deg' }]
  }

});
