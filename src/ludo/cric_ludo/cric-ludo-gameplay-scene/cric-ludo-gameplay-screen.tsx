import React, { JSX, useCallback, useEffect, useRef, useState } from 'react';

import { useTranslation } from 'react-i18next';
import BackgroundTimer from 'react-native-background-timer';
import { useSelector, useDispatch } from 'react-redux';
import { SCREEN_HEIGHT, SCREEN_WIDTH, SYMBOLS } from '../../../components/constants/Constants';
import { Image, ImageBackground, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { ImageConstants } from '../../../constants/image-constants';
import KeepAwake from '../../../native-modules/keep-awake';
import { AppColors } from '../../../theme/colors';
import { palette } from '../../../theme/palette';
import { FONT_WEIGHT, Typography } from '../../../theme/typography';
import { isAndroid } from '../../../utils/common';
import { LudoFooter } from '../components/ludo-footer';
import { LudoActionsComponent } from '../components/ludo-user-bottom-action';
import { PlayersPosition } from '../constants/constants';
import { CLGameScreenStates, useCLGamePLayTabNavigation, useCLRulesPopup } from './cric-ludo-gameplay-lobby';
import CricLudoMatchmakingScreen from './cric-ludo-matchmaking-screen';
import CricLudo2PGameBoard from './ludo-2p-board';
import { styles as matchmakingStyles } from './cric-ludo-matchmaking-screen';
import LudoSubscriptionManager from '../ludo-firebase-subscribers-manger';
import { UserInteractions } from '../../../components/common/user-interactions';
import { RootState } from '../../../store';
import { FIREBASE_RTDB_CONSTANTS } from '../../ludo-constants';
import { updateGameId, resetMatchmakingId } from '../../redux/actions/ludo-game/ludoGameStore';
import { useVoiceChat } from '../../hooks/useVoiceChat';
import FastImage from '@d11/react-native-fast-image';

import TournamentLudoMatchmakingScreen from './tournament-ludo-matchmaking-screen';
import TournamentLudoSubscriptionManager from '../tournament-ludo-firebase-subscribers-manager';
import GameStartTransitionScreen from './tourney-transition-game-play-screen';
import { Game_State } from '../../redux/actions/ludo-game/ludo-actions-types';
import { isEmpty } from 'lodash';
import { NetworkAndErrorIndicators } from '../components/NetworkAndErrorIndicators';
import AnimatedToken from '../components/cell/AnimatedToken';
import { CellsManager } from './ludo-cells-manager';
import { useContest } from '../../ludo_live/context/ContestContext';
import { SafeAreaView } from 'react-native-safe-area-context';
const { legacyGameState } = FIREBASE_RTDB_CONSTANTS
/**
 * Screen Width 360 units
 * Screen Height 780 units
 * Board Width 342.45
 */

export enum LudoBoardType {
  '2P' = '2-Players',
  '3P' = '3-Players',
  '4P' = '4-Players'
}

const DelayInWinersScreenDisplay = 5000;

interface Message {
  priority: number;
  content: JSX.Element;
}

interface CricLudoGameplayScreenProps {
  gameId?: string | null;
  isChatWithLudo?: boolean;
  agentData?: any
}

const CricLudoGameplayScreenComponent: React.FC<CricLudoGameplayScreenProps> = (props) => {
  const { t } = useTranslation()
  const dispatch = useDispatch();
  const tabNavigation = useCLGamePLayTabNavigation()
  const prizePool = useSelector((state: RootState) => state.ludo.prizePool);
  const contest = useSelector((state: RootState) => state.ludo.contest) || useContest()?.contest;
  const refundScoreThreshold = useSelector((state: RootState) => state.ludo.refundScoreThreshold);
  const entryFee = useSelector((state: RootState) => state.ludo.entryFee);
  const gameState = useSelector((state: RootState) => state.ludo.gameState);
  const lowerUserId = useSelector((state: RootState) => state.ludo[PlayersPosition.bottom]?.userId);
  const lowerUserWinnings = useSelector((state: RootState) => state.ludo[PlayersPosition.bottom]?.winnings);
  const isClassicLudo = useSelector((state: RootState) => { return state.ludo?.isClassicLudo })
  const turnsLeft = useSelector((state: RootState) => { return state.ludo[PlayersPosition.bottom]?.turnsLeft }) || 0
  const userScore = useSelector((state: RootState) => { return state.ludo[PlayersPosition.bottom]?.runs }) || 0
  const gameId = useSelector((state: RootState) => state.ludo.gameId)
  const newHighScoreSet = useSelector((state: RootState) => state.ludo.newHighScoreSet)
  const tournamentHighestScore = useSelector((state: RootState) => state.ludo.tournamentHighestScore)
  const totalMoves = useSelector((state: RootState) => state.ludo.tipsData?.totalMoves) || 0
  const messageDelayBetween = useSelector((state: RootState) => state.ludo?.messageDelayBetween) || 0
  const messageDisplayDuration = useSelector((state: RootState) => state.ludo?.messageDisplayDuration) || 0
  const liveMessagePriority = useSelector((state: RootState) => state.ludo?.liveMessagePriority)

  const { setShowGamesCarousel, rulesVisible } = useCLRulesPopup();
  const [mountNetworkIndicator, setMountNetworkIndicator] = useState(true);
  const [showTourneyAnimation, setShowTourneyAnimation] = useState(false);
  const [currentMessage, setCurrentMessage] = useState<Message | null>(null);
  const [isInCooldown, setIsInCooldown] = useState(false);
  const [floatingTokenData, setFloatingTokenData] = useState<{
    path: { x: number; y: number }[];
    tokenColour: any;
  } | null>(null);

  const { score: highestScore, displayName } = tournamentHighestScore

  const displayTimerRef = useRef<number | null>(null);
  const delayTimerRef = useRef<number | null>(null);

  const propGameId = props.gameId;

  const defaultMessage = (
    <View style={styles.headerContainer}>
      <Image style={styles.iconStyle} source={ImageConstants.CL_POOL_PRIZE} />
      <Text style={styles.text}>{t('price-pool')}</Text>
      <Text style={styles.prizeText}>{SYMBOLS.RUPEES}{prizePool}</Text>
    </View>
  );

  let newMessages: Message[] = [];
  const onMoveEndRef = useRef<() => void>();

  const handleMoveEnd = useCallback(() => {
    if (onMoveEndRef.current) {
      onMoveEndRef.current();
    }
    setFloatingTokenData(null);
  }, []);

  useEffect(() => {
    CellsManager.getInstance().startFloatingTokenAnimation = (path: any, tokenColour: any, onMoveEnd: any) => {
      setFloatingTokenData({ path: [...path], tokenColour });
      onMoveEndRef.current = onMoveEnd;
    };
    return () => {
      CellsManager.getInstance().startFloatingTokenAnimation = () => { };
    };
  }, []);

  useEffect(() => {
    if (!contest?.isTournament || !lowerUserId || isInCooldown) return;

    newMessages = [
      {
        priority: 0,
        content: (
          <View style={styles.tourneyHeaderContainer}>
            <Image style={styles.iconStyle} resizeMode="contain" source={ImageConstants.TOURNEY_HIGH_SCORE_ICON} />
            <Text style={[styles.instantRefund, styles.marginRight4]}>{userScore}</Text>
            <Text style={styles.targetScore}>{t('tourney_cl_msg.you_scored_high')}</Text>
          </View>
        )
      },
      {
        priority: 1,
        content: (
          <View style={styles.tourneyHeaderContainer}>
            <Image style={styles.iconStyle} resizeMode="contain" source={ImageConstants.TOURNEY_HIGH_SCORE_ICON} />
            <Text style={[styles.instantRefund, styles.marginRight4]}>{highestScore}</Text>
            <Text style={styles.targetScore}>{t('tourney_cl_msg.new_high_score', { displayName })}</Text>
          </View>
        )
      },
      {
        priority: 2,
        content: (
          <View style={styles.tourneyHeaderContainer}>
            <Image style={styles.iconStyle} resizeMode="contain" source={ImageConstants.TOURNEY_FLASH_ICON} />
            <Text style={styles.targetScore}>{t('tourney_cl_msg.target_score', { refundScoreThreshold })}</Text>
            <Text style={styles.instantRefund}>{t('tourney_cl_msg.instant_refund', { thresholdRefundAmount: contest?.thresholdRefundAmount || 0 })}</Text>
          </View>
        )
      },
      {
        priority: 3,
        content: (
          <View style={styles.tourneyHeaderContainer}>
            <Image style={styles.iconStyle} resizeMode="contain" source={ImageConstants.TOURNEY_HIGH_SCORE_ICON} />
            <Text style={[styles.instantRefund, styles.marginRight4]}>{highestScore}</Text>
            <Text style={styles.targetScore}>{t('tourney_cl_msg.high_score', { displayName })}</Text>
          </View>
        )
      }
    ]

    if (liveMessagePriority > -1) {
      const fetchedMessages: Message = newMessages.filter((msg) => msg.priority === liveMessagePriority)[0]
      setCurrentMessage(fetchedMessages);
      return;
    }

    if (newHighScoreSet) {
      setCurrentMessage(newMessages[1]);
      return;
    }

    if (liveMessagePriority === -1) {
      setCurrentMessage(null);
      return;
    }

    return () => {
      newMessages = [];
      setCurrentMessage(null);
    }
  }, [userScore, newHighScoreSet, liveMessagePriority]);

  useEffect(() => {
    return () => {
      if (displayTimerRef.current) {
        BackgroundTimer.clearTimeout(displayTimerRef.current);
        displayTimerRef.current = null;
      }
      if (delayTimerRef.current) {
        BackgroundTimer.clearTimeout(delayTimerRef.current);
        delayTimerRef.current = null;
      }
    };
  }, []);

  useEffect(() => {
    if (isInCooldown) return;

    if (!isInCooldown && currentMessage?.content) {
      displayTimerRef.current = BackgroundTimer.setTimeout(() => {

        setCurrentMessage(null);
        displayTimerRef.current = null;

        setIsInCooldown(true);

        delayTimerRef.current = BackgroundTimer.setTimeout(() => {
          delayTimerRef.current = null;
          setIsInCooldown(false);
        }, messageDelayBetween);
      }, messageDisplayDuration);
    }
  }, [currentMessage, currentMessage?.content, isInCooldown]);

  useEffect(() => {
    if (gameState === Game_State.RUNNING) {
      setShowTourneyAnimation(true)
    }
  }, [gameState])

  // Voice chat functionality
  const { handleToggleMute } = useVoiceChat();
  const voiceChat = useSelector((state: RootState) => state.ludoLiveGame.voiceChat);

  const setUpGameplay = (gameId: string) => {
    dispatch(updateGameId(gameId))
    LudoSubscriptionManager.getInstance().setupLegacyGameStateSub(gameId as unknown as string)
    dispatch(resetMatchmakingId())
  }

  useEffect(() => {
    console.log("CricLudoGameplayScreenComponent setUpGameplay", propGameId);
    if (propGameId) {
      setUpGameplay(propGameId)
    }
  }, [propGameId])

  useEffect(() => {
    if ((lowerUserWinnings || lowerUserWinnings === 0) && !isNaN(lowerUserWinnings) && tabNavigation.setIndex) {
      const timer = BackgroundTimer.setTimeout(() => {
        BackgroundTimer.clearTimeout(timer)
        tabNavigation.setIndex(CLGameScreenStates.RESULT)
        if (contest?.isTournament) {
          TournamentLudoSubscriptionManager.getInstance().subscriptions[legacyGameState]?.getValue()
          TournamentLudoSubscriptionManager.getInstance().subscriptions[FIREBASE_RTDB_CONSTANTS.game_state]?.off()
          TournamentLudoSubscriptionManager.getInstance()?.reset()
        } else {
          LudoSubscriptionManager.getInstance().subscriptions[legacyGameState]?.getValue()
          LudoSubscriptionManager.getInstance().subscriptions[FIREBASE_RTDB_CONSTANTS.game_state]?.off()
          LudoSubscriptionManager.getInstance()?.reset()
        }
      }, DelayInWinersScreenDisplay)
    }
    if (contest?.isTournament && !isNaN(lowerUserWinnings)) {
      setMountNetworkIndicator(false)
      TournamentLudoSubscriptionManager.getInstance().subscriptions[FIREBASE_RTDB_CONSTANTS.message]?.getValue()
    }
    if (!contest?.isTournament && lowerUserWinnings && !isNaN(lowerUserWinnings)) {
      setMountNetworkIndicator(false)
      LudoSubscriptionManager.getInstance().subscriptions[FIREBASE_RTDB_CONSTANTS.message]?.getValue()
    }
    else {
      setMountNetworkIndicator(true)
    }
  }, [lowerUserWinnings])

  useEffect(() => {
    if (isAndroid()) KeepAwake.activate();
    return () => {
      if (isAndroid()) KeepAwake.deactivate();
    }
  }, [])

  const onToggleShowGamesRulesCarousel = useCallback(() => {
    setShowGamesCarousel(!rulesVisible);
  }, [rulesVisible])

  const onEmojiSelect = useCallback((emojiId: string) => {
    if (!contest?.isTournament) {
      LudoSubscriptionManager.getInstance().setUserReaction(emojiId);
    }
  }, [contest?.isTournament])

  const handleMuteToggle = () => {
    try {
      handleToggleMute();
    } catch (error) {
      console.error('Failed to toggle mute:', error);
    }
  }


  return (
    <ImageBackground
      source={propGameId ? ImageConstants.CLASSIC_LUDO_GAME_PLAY_BG : (isClassicLudo ? ImageConstants.CLASSIC_LUDO_GAME_PLAY_BG : ImageConstants.CL_GAME_PLAY_BG)}
      style={styles.container}>
      {!isEmpty(contest) ?
        <SafeAreaView style={styles.safeAreaContainer}>
          <View style={props.isChatWithLudo ? styles.fullScreenContainer : styles.upperContainer}>
            {
              lowerUserId
                ? <CricLudo2PGameBoard isChatWithLudo={props?.isChatWithLudo} />
                : null
            }
          </View>
          {!props?.isChatWithLudo && <View style={styles.loweContainer}>
            {lowerUserId ? <LudoActionsComponent /> : null}
            {lowerUserId ? <LudoFooter onToggleShowGamesRulesCarousel={onToggleShowGamesRulesCarousel} /> : null}
          </View>}
          {
            !lowerUserId
              ? <Text style={[matchmakingStyles.waitingForPlayer, styles.placeholderText]}>{t('searching_for_a_game')}</Text>
              : null
          }
          {/* {
            lowerUserId
              ? contest?.isTournament
                ? currentMessage && !isInCooldown
                  ? currentMessage.content
                  : null
                : !!propGameId
                  ? null
                  : defaultMessage
              : null
          } */}
          <NetworkAndErrorIndicators gameId={gameId} mountNetworkIndicator={mountNetworkIndicator} />
          {
            lowerUserId && voiceChat?.isInitialized && voiceChat?.isJoined
              ? <View style={styles.voiceChatContainer}>
                <TouchableOpacity
                  onPress={handleMuteToggle}
                  style={styles.micButton}
                  activeOpacity={0.7}
                  accessibilityLabel={voiceChat.isMuted ? 'Unmute microphone' : 'Mute microphone'}
                  accessibilityRole="button"
                >
                  {
                    voiceChat?.isMuted
                      ? <FastImage source={ImageConstants.LL_MUTED} resizeMode={'contain'} style={styles.micIcon} />
                      : <FastImage source={ImageConstants.LL_UNMUTED} resizeMode={'contain'} style={styles.micIcon} />
                  }
                </TouchableOpacity>
              </View>
              : null
          }
          {contest?.isTournament ? <TournamentLudoMatchmakingScreen /> : <CricLudoMatchmakingScreen isChatWithLudo={props.isChatWithLudo} agentData={props.agentData} isLiveGame={!!propGameId} />}
          {contest?.isTournament && showTourneyAnimation ? <GameStartTransitionScreen /> : null}
          <UserInteractions
            onSubmit={onEmojiSelect}
            otherProps={{
              tableId: gameId,
              gameType: 'CL',
              currentRound: (totalMoves - turnsLeft),
              userId: lowerUserId
            }}
          />
        </SafeAreaView>
        : null
      }
      {floatingTokenData && (
        <View style={StyleSheet.absoluteFill} pointerEvents="none">
          <AnimatedToken
            isClassicLudo={isClassicLudo}
            path={floatingTokenData.path}
            tokenColour={floatingTokenData.tokenColour}
            onMoveEnd={handleMoveEnd}
          />
        </View>
      )}
    </ImageBackground>

  );
};

const styles = StyleSheet.create({
  gamePlayIssuePopupContainer: {
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1000,
    backgroundColor: palette.ludoOverlay,
    top: 0,
    bottom: 0,
    left: 0,
    right: 0,
    position: 'absolute',
  },
  container: {
    height: "100%",
    width: "100%",
    // maxWidth: SCREEN_HEIGHT * 0.5,
    alignItems: 'center',
  },
  safeAreaContainer: { flex: 1 },
  upperContainer: { flex: 0.74, width: SCREEN_WIDTH, paddingHorizontal: 9, justifyContent: 'flex-end' },
  fullScreenContainer: { flex: .9, width: SCREEN_WIDTH, paddingHorizontal: 9, justifyContent: 'flex-end'},
  loweContainer: { flex: 0.26, width: SCREEN_WIDTH, alignItems: 'center', justifyContent: 'center' },
  positionStyle: {
    position: 'absolute',
    right: "2%",
    top: "2%",
    zIndex: 2000
  },
  controlsContainer: {
    width: "100%",
    marginTop: '2.5%'
  },
  placeholderText: { position: 'absolute', alignSelf: 'center', top: '45%' },
  headerContainer: {
    position: 'absolute',
    alignSelf: 'center',
    backgroundColor: palette.ludoGameplayBg,
    borderRadius: 20,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    top: '2.8%',
    paddingHorizontal: 10,
  },
  tourneyHeaderContainer: {
    position: 'absolute',
    alignSelf: 'center',
    backgroundColor: palette.ludoGameplayBg,
    borderRadius: 20,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    top: '10%',
    paddingHorizontal: 10,
  },
  iconStyle: {
    height: 17,
    width: 17
  },
  targetScore: { color: AppColors.palette.whiteColor, fontFamily: Typography.interExtraBold, fontSize: 12, fontWeight: FONT_WEIGHT.EXTRA_BOLD },
  instantRefund: { color: palette.ludoInstantRefund, fontFamily: Typography.interExtraBold, fontSize: 12, fontWeight: FONT_WEIGHT.EXTRA_BOLD, marginLeft: 4 },
  prizeContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'flex-end',
  },
  text: {
    fontSize: 11,
    color: AppColors.palette.whiteColor,
    fontWeight: FONT_WEIGHT.NORMAL,
    marginHorizontal: 6
  },
  prizeText: {
    fontSize: 13,
    color: AppColors.palette.whiteColor,
    fontWeight: FONT_WEIGHT.BOLD,
    paddingVertical: 2
  },
  micIcon: {
    width: SCREEN_HEIGHT * 0.03,
    aspectRatio: 1
  },
  micButton: {
    shadowColor: palette.ludoGameplayShadow,
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  voiceChatContainer: {
    position: 'absolute',
    left: 10,
    zIndex: 999,
    bottom: '10.7%',
  },
  marginRight4: {
    marginRight: 4
  },
});
export default CricLudoGameplayScreenComponent;
