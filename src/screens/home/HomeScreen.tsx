import {  useState, useEffect, useMemo, useCallback } from 'react';
import { View, StyleSheet, ScrollView, ImageBackground, Image, Text, KeyboardAvoidingView, Modal, ToastAndroid, PermissionsAndroid, Alert, Linking } from 'react-native';
import { useFocusEffect, useIsFocused, useNavigation, useRoute } from '@react-navigation/native';
import { palette } from '../../theme/palette';
import { ProfileCardsGrid } from './components/ProfileCardsGrid';
import { ImageConstants } from '../../constants/image-constants';
import { BottomModalWithoutHeight } from '../../components/common/bottom-modal-without-height';
import { ButtonWithImage } from '../../components/common/button-with-image';
import { isAndroid } from '../../utils/common';
import { ROUTE_NAMES } from '../../navigation/constants';
import { BaateinHeader } from '../../components/common/baatein-header';
import FastImage from '@d11/react-native-fast-image';
import { RootState, useAppDispatch, useAppSelector } from '../../store';
import { fetchActiveChats, selectAgents, selectConversations, selectExpertAgents, selectMessagesByConversation } from '../../store/slices/aiSlice';
import { fetchAgents } from '../../store/slices/aiSlice';
import { Agent, AgentV2 } from '../../types/aiTypes';
import { Api } from '../../services/api/Api';
import { useSelector } from 'react-redux';
import { useTranslation } from 'react-i18next';
import { buyStarsLogService, CLICK_EVENT, EVENT_KEY, HOME_SCREEN_WIDGETS, PAGE_VISITED_EVENT } from '../../services/analyticsService';
import { CustomTabs } from '../../components/common/CustomTabs';
import { ExpertAi } from './components/ExpertAi';
import { GamesGrid } from './components/GamesGrid';
import { ChooseOpponentList } from './components/ChooseOpponentList';
import { GradientBubble } from './components/GradientBubble';
import { hcJoinContest } from '../../hand-cricket/action/hc-contest-action';
import LudoSubscriptionManager from '../../ludo/cric_ludo/ludo-firebase-subscribers-manger';
import { GAME_TYPES } from '../../types/gameTypes';
import { setAgentData } from '../../hand-cricket/action/hc-game-action';
import { joinContestNormalTC, setShowReviewModal, updateNewUser } from '../../store/slices';
import { HCGameSubscriber } from '../../hand-cricket/subscriber/game-subscriber';
import PlaystoreReviewPopup from '../../components/common/playstore-review-popup';
import { getBuildNumber } from 'react-native-device-info';
import NewUpdate from '../../components/common/new-update';
import { getRecentStories } from '../../store/slices/storiesSlice';
import CameraPicker from '../chat/components/CameraPicker';
import { clearTempCameraFile, uploadImage } from '../../utils/s3-file-uploader';
import { Camera } from 'react-native-vision-camera';
import { fonts } from '../../utils/fonts';
import { getAddCashWallet } from '../../store/slices/addCashSlice';
import { setInternalUser } from '../../store/slices/developerOptionsSlice';
import { fetchAbExpConfig, fetchTabsAbExpConfig } from '../../store/slices/abExpConfigSlice';
import { AstroOnboarding } from '../astro/AstroOnboarding';
import { fetchAstrologer, fetchKundlis } from '../../store/slices/astroSlice';
import { ViewKundli } from '../astro/components/ViewKundli';

const HOME_TAB_KEY_BY_SLUG: Record<string, string> = {
  'live-chat': '1',
  'astro': '2',
  'experts': '3',
  'games': '4',
};

type TabItem = {
  key: string;
  entityName: string;
  label: string;
  icon: any;
  gradientColors: string[];
  tag?: {
    label: string;
    backgroundColor: string;
  };
};


export const HomeScreen = () => {
  const { t } = useTranslation();
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const dispatch = useAppDispatch();
  const isHindiEnabled = useAppSelector((state: RootState) => state.developerOptions.isHindiEnabled);
  const styles = useMemo(() => createStyles(), [isHindiEnabled]);
  const agents = useAppSelector(selectAgents) ?? [];
  const expertAgents = useAppSelector(selectExpertAgents) ?? [];
  const [chatModalVisible, setChatModalVisible] = useState(false);
  const [selectedAgent, setSelectedAgent] = useState<any>()
  const { userData, isNewUser } = useSelector((state: RootState) => { return state.userRegister })
  const [contentHeight, setContentHeight] = useState<any>()
  const routeTabSlug = useMemo(() => {
    const tab = (route?.params as { tab?: string } | undefined)?.tab;
    return tab?.toLowerCase();
  }, [route?.params]);
  const [selectedTab, setSelectedTab] = useState<string>('1');
  const [drawerType, setDrawerType] = useState<string>('');
  const [showGamesSheet, setShowGamesSheet] = useState(false);
  const [selectedGameType, setSelectedGameType] = useState<string>('');
  const [showUpdatePopup, setShowUpdatePopup] = useState(false)
  const [showCameraPicker, setShowCameraPicker] = useState(false)
  const internalUsers = useAppSelector((state: RootState) => state.remoteConfig.internalUsers);
  const userId = useSelector((state: RootState)=>state?.userRegister?.userData?.userId)
  const tabsConfig = useSelector((state: RootState)=> state?.abExp?.tabsConfig) ?? [];
  const availableBalance = useSelector((state: RootState)=>state.addCash.availableBalance)
  const {reviewPopupMessageThreshold, minVersion, updateText, forceUpdate, isStoryEnabled} = useSelector((state: RootState)=>state.remoteConfig)
  const conversations = useAppSelector(selectConversations) ?? [];
  const messagesByConversation = useAppSelector(selectMessagesByConversation);
  const isFocused = useIsFocused();
  const tabs = useMemo<TabItem[]>(() => {
    const localTabs: TabItem[] = [
      {
        key: '1',
        entityName: 'LIVECHAT',
        label: t('home.Live_Chat'),
        icon: ImageConstants.LIVE_CHAT_ICON,
        gradientColors: [palette.royalPink, palette.cosmicPurple],
      },
      {
        key: '2',
        entityName: 'ASTRO',
        label: t('home.Astro'),
        icon: ImageConstants.ASTRO,
        gradientColors: [
          palette.lavenderLightBlue,
          palette.cosmicPurple,
        ],
      },
      {
        key: '4',
        entityName: 'GAMES',
        label: t('home.Games'),
        icon: ImageConstants.GAMES_ICON,
        gradientColors: [
          palette.lavenderLightBlue,
          palette.peachOrange,
        ],
      },
    ];

    return localTabs?.filter(tab => {
      const apiTab = tabsConfig?.find(
        item => item?.EntityName === tab.entityName,
      );

      if (!apiTab) return true;

      if (apiTab?.status === 'INACTIVE') return false;
      return true;
    });
  }, [tabsConfig, t]);


  const openChatModal = (selectedAgentId: string) => {
    buyStarsLogService(CLICK_EVENT, {
      [EVENT_KEY.PAGE_NAME_KEY]: ROUTE_NAMES.HOME_SCREEN,
      [EVENT_KEY.WIDGET_NAME_KEY]: HOME_SCREEN_WIDGETS.HOME_AGENT_CARD,
    })
    const filteredAgent = agents.filter(item => item._id == selectedAgentId)
    setSelectedAgent(filteredAgent[0])
    setChatModalVisible(true)
  }

  useFocusEffect(useCallback(() => {
    dispatch(fetchActiveChats({ userId: userId || '' }))
  }, []))

  useFocusEffect(useCallback(() => {
    if(reviewPopupMessageThreshold > 0){
    const hasLongChat = Object.values(messagesByConversation).some(
      (messages) => messages && messages.length > reviewPopupMessageThreshold
    );
    if (hasLongChat) {
      dispatch(setShowReviewModal(true));
    }
    }
  }, [messagesByConversation, dispatch, reviewPopupMessageThreshold]))

  useEffect(() => {
    if(isNewUser == true && agents.length > 0){
      const agent = agents?.[0]
      dispatch(updateNewUser(false))
      navigateToChatScreen(agent._id)
    }
  }, [isNewUser, agents])

  useEffect(() => {
    if (userId && internalUsers?.includes(userId)) {
      dispatch(setInternalUser(true))
    }
    dispatch(fetchKundlis(userId || ""))
  }, [internalUsers, userId]) 

  const navigateToChatScreen = async (aiAgentId: string) => {
    buyStarsLogService(CLICK_EVENT, {
      [EVENT_KEY.PAGE_NAME_KEY]: ROUTE_NAMES.HOME_SCREEN,
      [EVENT_KEY.WIDGET_NAME_KEY]: HOME_SCREEN_WIDGETS.HOME_OVERLAY_START_CHAT_BUTTON,
    })
    const payload = {
      user_id: userData?.userId || '',
      agent_id: aiAgentId,
      profile_id: aiAgentId
    }

    const conversationIdResponse = await Api.createConversationId(payload)
    setChatModalVisible(false)
    navigation.navigate(ROUTE_NAMES.CHAT_SCREEN, { conversation_id: conversationIdResponse.data.conversation_id, agent_id: aiAgentId, agentData: selectedAgent })
  }

  useEffect(() => {
    if (!routeTabSlug) {
      return;
    }
    const nextTab = HOME_TAB_KEY_BY_SLUG[routeTabSlug];
    if (nextTab) {
      setSelectedTab(nextTab);
    }
  }, [routeTabSlug]);

useEffect(() => {
  const params = route.params;

  if (!params?.gameType || !params?.agentId) return;
  if (!agents || agents.length === 0) return; 

  const agent = agents?.find((item) => item._id === params.agentId);
  if (!agent) {
    return;
  }
  setSelectedGameType(params.gameType);
  onPlayGamePress(agent, params.gameType);
  navigation.setParams({
    gameType: undefined,
    agentId: undefined,
  });

}, [route?.params, agents]);


  useEffect(() => {
    buyStarsLogService(PAGE_VISITED_EVENT, {
      [EVENT_KEY.PAGE_NAME_KEY]: ROUTE_NAMES.HOME_SCREEN,
    });
    const currentVersion = getBuildNumber()
    if((Number(currentVersion) < minVersion) && isFocused){
      setShowUpdatePopup(true)
    }
  }, [isFocused,userId, minVersion]);

  useEffect(() => {
    dispatch(fetchTabsAbExpConfig())
    dispatch(fetchAgents());
    dispatch(fetchAstrologer("astrologer"))
    dispatch(getAddCashWallet())
    dispatch(fetchAbExpConfig())
  }, [])

  useEffect(() => {
    dispatch(fetchAgents());
  }, [isHindiEnabled])

  useFocusEffect(useCallback(() => {
    if (isStoryEnabled == true) {
      dispatch(getRecentStories((userId || '')))
    }
  }, [isStoryEnabled, userId]))

  const onExpertAiPress = (selectedExpertId: string) => {
    buyStarsLogService(CLICK_EVENT, {
      [EVENT_KEY.PAGE_NAME_KEY]: ROUTE_NAMES.HOME_SCREEN,
      [EVENT_KEY.WIDGET_NAME_KEY]: HOME_SCREEN_WIDGETS.HOME_EXPERT_AI_CARD,
    })
    const filteredExpertAgent = expertAgents?.find(item => item._id === selectedExpertId);
    setDrawerType('expertAi')
    setSelectedAgent(filteredExpertAgent);
    setChatModalVisible(true)
  }

  const onTabSelect = (key: string) => {
    setSelectedTab(key);
    buyStarsLogService(CLICK_EVENT, {
      [EVENT_KEY.PAGE_NAME_KEY]: ROUTE_NAMES.HOME_SCREEN,
      [EVENT_KEY.WIDGET_NAME_KEY]: HOME_SCREEN_WIDGETS.HOME_TABS,
      [EVENT_KEY.TAB_INDEX]: key,
    });
  };

  const onPressGame = (gameId: string) => {
    buyStarsLogService(CLICK_EVENT, {
      [EVENT_KEY.PAGE_NAME_KEY]: ROUTE_NAMES.HOME_SCREEN,
      [EVENT_KEY.WIDGET_NAME_KEY]: HOME_SCREEN_WIDGETS.GAMES_CARD,
      [EVENT_KEY.GAME_TYPE]: gameId,
    });
    setSelectedGameType(gameId);
    setShowGamesSheet(true);
  }

  const onPlayGamePress = async (agent: AgentV2, game?: string) => {
    const gameType = game || selectedGameType
    if(gameType == undefined || gameType?.length == 0) return 
    buyStarsLogService(CLICK_EVENT, {
      [EVENT_KEY.PAGE_NAME_KEY]: ROUTE_NAMES.HOME_SCREEN,
      [EVENT_KEY.WIDGET_NAME_KEY]: HOME_SCREEN_WIDGETS.START_GAME_BUTTON,
      [EVENT_KEY.GAME_TYPE]: gameType,
      [EVENT_KEY.USER_ID]: userId,
    });
    dispatch(setAgentData(agent))
    const getConversationId = async () => {
      const payload = {
        user_id: userData?.userId || '',
        agent_id: agent._id,
        profile_id: agent._id
      }
      const conversationIdResponse = await Api.createConversationId(payload)
      return conversationIdResponse.data.conversation_id
    }
    const conversationId = await getConversationId();
    if (gameType == GAME_TYPES.HAND_CRICKET) {
      const joinData = await dispatch(hcJoinContest({
        contestId: null,
        agentId: agent._id,
        userId: userId || '',
        conversation_id: conversationId,
        gameType: gameType,
        tcVersion: GAME_TYPES.HAND_CRICKET
      }))
      HCGameSubscriber.subscribeChatSummary(joinData?.data.contestInstanceId || '', conversationId);
      navigation.navigate(ROUTE_NAMES.CHAT_GAMEPLAY_SCREEN, { conversationId: conversationId, agentData: agent, agentId: agent._id, contestInstanceId: joinData?.data.contestInstanceId, gameType: GAME_TYPES.HAND_CRICKET, comingFrom: "GameTab" })
    } else if (gameType == GAME_TYPES.CLASSIC_LUDO || gameType == GAME_TYPES.CRIC_LUDO) {
      const isClassicLudo = gameType == GAME_TYPES.CLASSIC_LUDO
      let propsData = {
        conversationId,
        agentData: agent,
        agentId: agent._id
      }
      LudoSubscriptionManager.getInstance().handleJoinChatLudo(
        isClassicLudo ? GAME_TYPES.CLASSIC_LUDO : GAME_TYPES.CRIC_LUDO,
        true,  //coming from games tab
        propsData,
        null,
        `${userId}`,
        { agentId: agent._id, version: gameType == GAME_TYPES.CLASSIC_LUDO ? "LUDO_V2" : "LUDO_V1" },
        false,
        () => {
        }
      );
    } else if (gameType == "TRUMP_CARD") {
      const joinData = await dispatch(joinContestNormalTC({
        contestId: null,
        agentId: agent._id,
        userId: userId || '',
        conversation_id: conversationId,
        gameType: gameType,
        tcVersion: "HAND_CRICKET",
        conversationId: conversationId
      }))
      
      navigation.navigate(ROUTE_NAMES.CHAT_GAMEPLAY_SCREEN, { conversationId: conversationId, agentData: agent, agentId: agent._id, contestInstanceId: joinData?.payload?.data?.contestInstanceId, gameType: GAME_TYPES.STAT_CLASH, comingFrom: "GameTab" })
    }
    setSelectedGameType('')
    setShowGamesSheet(false)
  }

  const agentsWithUnread = useMemo(() => {
    if (!agents?.length) return [];

    return agents?.map((agent) => {
      const match = conversations?.find(
        (c) => c?.agent_id === agent?._id
      );

      return {
        ...agent,
        unreadMessages: match?.unread_count ?? 0,
      };
    });
  }, [agents, conversations]);

  const onImagePress = async () => {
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

  const uploadImageStory = useCallback(async (imageUri: string, type?: string, caption?: string) => {
    const resp = await uploadImage(imageUri, type);
    console.log("uploadImage", resp)
        if (resp.submitStatus === 'SUCCESS') {
          if (!type) {
            await clearTempCameraFile(imageUri);
          }
        }
    const imageFilePath = `https://baatein-audio-recording.s3.ap-south-1.amazonaws.com/${resp.url}`
    const payload = {
      user_id: userId || '',
      content_type: "image",
      content: {
        media_url: imageFilePath || '',
        text: caption
      },
      visibility: 'public'
    }
    try {
      const response = await Api.uploadStories(payload)
      console.log("uploadImage", response)
      if (response.data?.ok) {
        dispatch(getRecentStories((userId || '')))
        ToastAndroid.showWithGravity(
          'Story Uploaded Sucessfully',
          ToastAndroid.LONG,
          ToastAndroid.CENTER,
        );
      }
    } catch (err) {
      console.log("uploadImage", err)
    }
  }, [])

  const bgGradient = useMemo(()=>{
    return ((selectedTab == '3') ? ImageConstants.ASTRO_GRADIENT_BG_IMAGE : ImageConstants.GRADIENT_BG_IMAGE)
  },[selectedTab])

  return (
    <View style={styles.container}>
      <BaateinHeader showAddCoin={true} availableBalance={availableBalance} />
      <ImageBackground source={bgGradient} style={styles.container}>
        <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
          <CustomTabs
            items={tabs}
            selectedKey={selectedTab}
            onSelect={onTabSelect}
          />
          {selectedTab === '1' && (
            <>
              {/* <LanguagePicker /> */}
              <ProfileCardsGrid
                items={(agentsWithUnread.length ? agentsWithUnread?.map((a, idx) => ({
                  _id: a?._id,
                  index: idx,
                  imageUrl: a?.image_url,
                  status: t('home.Online'),
                  location: a?.location,
                  name: a?.name,
                  age: `${a.age ?? ''}`,
                  key_traits: a?.personality?.key_traits,
                  likes: a?.personality?.core_interests,
                  unreadMessages: a?.unreadMessages,
                  tag_line: a?.tag_line,
                  audioUrl: a?.audioUrl
                })) : [])}
                setShowCameraPicker={onImagePress}
                openChatModal={openChatModal}
                moveToChatScreen={navigateToChatScreen}
              />
            </>
          )}
          {selectedTab === '2' && <View style={styles.flex}>
            <ViewKundli />
            <AstroOnboarding />
          </View>}
          {selectedTab === '4' && (
            <GamesGrid onPressGame={onPressGame} />
          )}
        </ScrollView>
        <KeyboardAvoidingView
          keyboardVerticalOffset={isAndroid() ? 120 : 0}
          enabled
          behavior={isAndroid() ? 'height' : 'padding'}>
          <BottomModalWithoutHeight gradientColor={[palette.whiteColor, palette.comingSoonGradient[2], palette.baateinThemeColor1]} gradientColorLocation={[0.8, 0.92, 1]} isVisible={chatModalVisible} onCloseBottomModal={() => {setChatModalVisible(false),setDrawerType('')}} bottomModalStyle={{ height: contentHeight ? (contentHeight - 10) : '35%' }}>
            <View style={styles.card} onLayout={(e) => setContentHeight(e.nativeEvent.layout.height)}>
              <View style={styles.imageWrapper}>
                <FastImage
                  source={{ uri: (selectedAgent?.image_url) }}
                  style={styles.profileImage}
                />
                <View style={styles.statusBadge}>
                  <Text style={styles.statusText}>{t('home.Online')}</Text>
                </View>
              </View>
              <Text style={styles.name}>{selectedAgent?.name}</Text>
              {drawerType != 'expertAi' && <Text style={styles.subText}>📍 {selectedAgent?.location}</Text>}
              {drawerType === 'expertAi' && <View>
                <Text style={styles.expertText}>{selectedAgent?.tagging}</Text>
                {selectedAgent?.description && <Text style={styles.expertDescription}>{selectedAgent?.description}</Text>}
                </View>}
              <View style={styles.interestsWrapper}>
                {drawerType != 'expertAi' && <>
                {selectedAgent?.personality?.key_traits && <GradientBubble gradientColor={[palette.purpleColorOpacity10, palette.purpleColorOpacity10]} imagePath={ImageConstants.USER_ICON} text={selectedAgent?.personality?.key_traits}/>}
                {selectedAgent?.personality?.core_interests &&<GradientBubble gradientColor={[palette.pinkOpacity10, palette.pinkOpacity10]} imagePath={ImageConstants.HEART_ICON} text={selectedAgent?.personality?.core_interests}/>}
                </>}
              </View>
              <ButtonWithImage leftImageStyle={styles.leftImageStyle} leftImageSource={ImageConstants.MESSAGE_ICON} touchEnabled={true} buttonTitle={t('home.Start_Chat')} containerStyle={styles.primaryBtn} buttonTitleStyle={styles.btnText} onButtonPress={() => navigateToChatScreen((selectedAgent?._id || ''))} />
            </View>
          </BottomModalWithoutHeight>
        </KeyboardAvoidingView>
      </ImageBackground>
      {showGamesSheet && (
        <KeyboardAvoidingView
          keyboardVerticalOffset={isAndroid() ? 120 : 0}
          enabled
          behavior={isAndroid() ? 'height' : 'padding'}>
          <BottomModalWithoutHeight
            gradientColor={[palette.whiteColor, palette.comingSoonGradient[2], palette.baateinThemeColor1]}
            isVisible={showGamesSheet}
            onCloseBottomModal={() => setShowGamesSheet(false)}
            bottomModalStyle={{ height: '80%' }}>
            <ChooseOpponentList
              agents={agents}
              onPressPlay={onPlayGamePress}
            />
          </BottomModalWithoutHeight>
        </KeyboardAvoidingView>
      )}
      <PlaystoreReviewPopup/>
      {showCameraPicker && (
        <Modal visible={showCameraPicker} onRequestClose={() => setShowCameraPicker(false)}>
          <View style={styles.container}>
            <CameraPicker
              from={ROUTE_NAMES?.HOME_SCREEN}
              onClose={() => setShowCameraPicker(false)}
              onMediaSelected={(uri, type?: string, caption?: string) => {
                setShowCameraPicker(false);
                uploadImageStory(uri, type, caption);
              }}
            />
          </View>
        </Modal>
      )}
      {showUpdatePopup && <NewUpdate showUpdatePopup={showUpdatePopup} isForceUpdate={forceUpdate} setShowUpdatePopup={setShowUpdatePopup} updateText={updateText}/>}
    </View>
  );
};

const createStyles = () => StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: palette.whiteColor
  },
  content: {
    overflow: "visible",
    flex: 1
  },

  imageWrapper: {
    alignItems: "center",
  },
  profileImage: {
    width: 100,
    height: 100,
    borderRadius: 50,
    borderWidth: 4,
    borderColor: palette.whiteColor,
    backgroundColor: palette.whiteColor
  },
  statusBadge: {
    backgroundColor: "#1DB954",
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 15,
    position: "absolute",
    bottom: -10,
  },
  statusText: {
    color: palette.whiteColor,
    fontSize: 12,
    fontWeight: "600",
  },
  card: {
    width: "60%",
    top: - 70,
    alignItems: "center",
    alignSelf: "center",
    marginBottom: 10,
  },
  name: {
    fontSize: 24,
    color: palette.blackColor,
    fontFamily: fonts.semibold(),
    marginTop: 10,
    textAlign: "center"

  },
  subText: {
    fontSize: 14,
    fontFamily: "BreeSerif-Regular",
    color: palette.brownDarkColor,
    marginTop: 4,
  },
  interestsWrapper: {
    width: "100%",
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 5,
    marginTop: 10,
    alignItems: "center",
    justifyContent: "center"
  },
  tag: {
    backgroundColor: palette.whiteColor,
    borderWidth: .5,
    borderColor: palette.peachOrange,
    borderRadius: 12,
    paddingHorizontal: 8,
    paddingVertical: 3,
    color: "#663E1E",
    fontSize: 9,
    fontFamily: fonts.semibold(),
    alignSelf: "center"
  },
  leftImageStyle: {
    width: 15,
    height: 15,
    resizeMode: "contain"
  },
  primaryBtn: {
    marginTop: 15,
    width: "100%",
    backgroundColor: palette.purpleColor,
    paddingVertical: 16,
    borderRadius: 30,
    alignItems: "center",
    flexDirection: "row",
    gap: 10,
    justifyContent: "center"
  },
  btnText: {
    color: palette.whiteColor,
    fontSize: 16,
    fontFamily: fonts.semibold()
  },
  placeholderContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 40,
  },
  placeholderImage: {
    width: 140,
    height: 140,
    resizeMode: 'contain',
    marginBottom: 12,
  },
  placeholderText: {
    fontFamily: fonts.semibold(),
    fontSize: 14,
    color: palette.brownDarkColor,
  },
  expertText:{
    color: palette.purpleColor,
    fontFamily: fonts.semibold(),
    fontSize: 12,
    borderRadius:6,
    backgroundColor: palette.lightPurpleColor,
    paddingHorizontal:5,
    paddingVertical:2,
    alignSelf: "center",
    marginBottom: 2
  },
  expertDescription: {
    color: palette.blackColor,
    fontFamily: fonts.medium(),
    fontSize: 12
  },
  flex: {
    flex: 1,
    paddingHorizontal: 10
  }
});


