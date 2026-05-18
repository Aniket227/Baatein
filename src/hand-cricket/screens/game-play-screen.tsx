import { StackActions, useNavigation } from "@react-navigation/core";
import { debounce, isEmpty } from "lodash";
import LottieView from "lottie-react-native";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { BackHandler, Image, ImageBackground, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { useSelector } from "react-redux";
import { SCREEN_HEIGHT, SCREEN_WIDTH } from "../../components/constants/Constants";
import { ImageConstants } from "../../constants/image-constants";
import { useNetworkInfo } from "../../hooks/useNetworkInfo";
import KeepAwake from '../../native-modules/keep-awake';
import { buyStarsLogService } from "../../services/analyticsService/buy-stars-analytics-service";
import { HC_EVENT } from "../../services/analyticsService/hc-event-constants";
import { RootState, useAppDispatch } from "../../store";
import { AppColors } from "../../theme/colors";
import { FONT_WEIGHT, Typography } from "../../theme/typography";
// import GameplayIssuePopUp, { ISSUE_TYPE } from "../../trump/components/table/game-play-issue-popup";
import GamesExitPopup from "../../components/common/games-exit-popup";
import GamesResultsScreen from "../../components/common/games-winner-screen";
import { UserInteractions } from "../../components/common/user-interactions";
import { UserReaction } from "../../components/common/user-reactions";
import LudoSoundManager from '../../ludo/cric_ludo/ludo-sound-manager';
import { ROUTE_NAMES } from "../../navigation/constants";
import { fetchWalletBalance } from "../../store/slices/walletSlice";
import { palette } from "../../theme/palette";
import { GAME_TYPES } from "../../types/gameTypes";
import { isAndroid } from "../../utils/common";
import { fetchHCAllContests, hcJoinContest } from "../action/hc-contest-action";
import { HCContest } from "../action/hc-contest-action-types";
import { resetGame, resetHCUserReactions, resetSelectedNumberCount, setAgentData, setRoundStatus } from "../action/hc-game-action";
import { HC_GAME_STATE, HC_ROUND_STATE } from "../action/hc-game-action-types";
import MatchingSide, { getRandomInt } from "../components/match-making";
import { Messaging } from "../components/messaging";
import { PlayerMove } from "../components/player-move";
import { Player } from "../components/players";
import Balls from "../components/powerplay-balls";
import { PowerplayImage } from "../components/powerplay-image";
import PrizePool from "../components/prize-pool";
import { HcTips } from "../components/tips";
import { HCGameSubscriber } from "../subscriber/game-subscriber";
import { HCMatchMakingService } from "../subscriber/match-making-service";
import { HCRealtimeDataAccessorService } from "../subscriber/real-time-data-service";
import { HandCricketSounds } from "../utility/sound-utility";
// import { SUPPORTED_BOTTOM_TABS } from "../../redux/actions/common-config/common-config-action-types";

const inningsEndL12 = ['hand-cricket.innings_end_l12_1', 'hand-cricket.innings_end_l12_2'];
const inningsEndG12 = ['hand-cricket.innings_end_g12_1', 'hand-cricket.innings_end_g12_2'];

const target = ['hand-cricket.target_1', 'hand-cricket.target_2', 'hand-cricket.target_3'];

interface GameplayInterface {
  isChatGameplay: boolean;
  conversationId: string;
  comingFrom: string
}

export const GamePlayScreen = ({ isChatGameplay, conversationId, comingFrom }: GameplayInterface) => {

  const dispatch = useAppDispatch();
  const navigation = useNavigation();
  const { t } = useTranslation();
  const myAuthId = useSelector((state: RootState) => state.user.authUid);

  const matchMakingId = useSelector((state: RootState) => state.hcGameReducer.matchMakingId);
  const gameId = useSelector((state: RootState) => state.hcGameReducer.gameId);
  const gameState = useSelector((state: RootState) => state.hcGameReducer.gameState);
  const currentInnings = useSelector((state: RootState) => state.hcGameReducer.currentInnings);
  const currentRound = useSelector((state: RootState) => state.hcGameReducer.currentRound);
  const currentBatsman = useSelector((state: RootState) => state.hcGameReducer.currentBatsman);
  const roundMoves = useSelector((state: RootState) => state.hcGameReducer.roundMoves);
  const users = useSelector((state: RootState) => state.hcGameReducer.users);
  const scores = useSelector((state: RootState) => state.hcGameReducer.score);
  const rules = useSelector((state: RootState) => state.hcGameReducer.rules);
  const contest = useSelector((state: RootState) => state.hcGameReducer.contest);
  const opponentUserId = useSelector((state: RootState) => state.hcGameReducer.opponentUserId);
  const roundStatus = useSelector((state: RootState) => state.hcGameReducer.roundStatus);
  const userReaction = useSelector((state: RootState) => state.hcGameReducer.reactions[myAuthId]);
  const opponentUserReaction = useSelector((state: RootState) => state.hcGameReducer.reactions[opponentUserId]);
  const agentData = useSelector((state: RootState) => state.hcGameReducer.agentData)
  const [showExitPopup, setShowExitPopup] = useState(false);
  const [showAbandonPopup, setShowAbandonPopup] = useState(false);
  const [showDisconnectedPopup, setShowDisconnectedPopup] = useState(false);
  const [playerData, setPlayerData] = useState<any>()
  const { isConnected, isInternetReachable, networkStrength } = useNetworkInfo();
  const gameContest = useRef<HCContest | undefined>(contest);

  const memoizedImageStyle = useMemo(() => (isChatGameplay ? [styles.chatImageStyle, { right: -25 }] : styles.imageStyle), [isChatGameplay])
  const memoizedOpponentUserContainer = useMemo(() => (isChatGameplay ? { ...styles.opponentUserContainer, justifyContent: "flex-start" } : styles.opponentUserContainer), [isChatGameplay])
  const memoizedOpponentPlayerDetailsContainer = useMemo(() => (isChatGameplay ? styles.chatOpponentPlayerDetailsContainer : styles.opponentPlayerDetailsContainer), [isChatGameplay])
  const memoizedMyImageStyle = useMemo(() => (isChatGameplay ? [styles.chatImageStyle, { left: -25 }] : styles.imageStyle), [isChatGameplay])
  const memoizedMyUserContainer = useMemo(() => (isChatGameplay ? { ...styles.myUserContainer, justifyContent: "flex-start" } : styles.myUserContainer), [isChatGameplay])
  const memoizedMyPlayerDetailsContainer = useMemo(() => (isChatGameplay ? styles.chatMyPlayerDetailsContainer : styles.myPlayerDetailsContainer), [isChatGameplay])

  const debounceConnectionStateUpdate = debounce(() => {
    if (!isConnected || !isInternetReachable) {
      setShowDisconnectedPopup(true);
    } else {
      setShowDisconnectedPopup(false);
    }
  }, 2000);

  const onReturn = () => {
    buyStarsLogService(HC_EVENT.TC_EXIT_TO_LOBBY_FROM_WINNER_SCREEN);
    dispatch(resetGame());
    if (comingFrom == "GameTab") {
      navigation?.replace(ROUTE_NAMES.CHAT_SCREEN, {
        conversation_id: conversationId,
        agent_id: agentData._id,
        agentData: agentData
      })
    } else {
      navigation.dispatch(StackActions.pop(1))
    }
  }

  const onPlayAgain = async () => {
    const agent = agentData
    buyStarsLogService(HC_EVENT.REGOIN_CLICKED);
    dispatch(resetGame());
    dispatch(setAgentData(agent))
    const joinData = await dispatch(hcJoinContest({
      contestId: null,
      agentId: agent._id,
      userId: myAuthId || '',
      conversation_id: conversationId,
      gameType: "HAND_CRICKET",
      tcVersion: "HAND_CRICKET"
    }))
    HCGameSubscriber.subscribeChatSummary(joinData?.data.contestInstanceId || '', conversationId);
    navigation.dispatch(StackActions.replace(ROUTE_NAMES.CHAT_GAMEPLAY_SCREEN, { conversationId: conversationId, agentData: agentData, agentId: agentData._id, contestInstanceId: joinData?.data?.contestInstanceId, gameType: GAME_TYPES.HAND_CRICKET, comingFrom: comingFrom }));
  }


  useEffect(() => {
    const getPlayerData = async () => {
      const players = await HCRealtimeDataAccessorService.getUsersData()
      setPlayerData(players)
    }
    if (gameState === HC_GAME_STATE.finished) {
      getPlayerData()
      buyStarsLogService(HC_EVENT.GAME_END, {
        entryFees: contest?.entryFee
      });
    }
    if (gameState === HC_GAME_STATE.toss) {
      LudoSoundManager.getInstance()?.playSound(HandCricketSounds.toss);
      dispatch(resetSelectedNumberCount())
    }
    if (gameState === HC_GAME_STATE.abandoned) {
      setShowAbandonPopup(true);
    } else {
      setShowAbandonPopup(false);
    }
  }, [gameState]);

  useEffect(() => {
    if (contest) {
      gameContest.current = contest;
    }
  }, [contest]);

  useEffect(() => {
    if (matchMakingId > 0) {
      HCMatchMakingService.matchMakingInitializer(matchMakingId);
      buyStarsLogService(HC_EVENT.GAME_STARTED, {
        entryFees: contest?.entryFee
      });
    }
  }, [matchMakingId]);

  const reactionComponent = useCallback(() => {
    return userReaction && roundMoves && !isNaN(roundMoves[opponentUserId]) && !isNaN(roundMoves[myAuthId])
      ? <UserReaction
        key={userReaction}
        reaction={userReaction}
        onFinish={() => dispatch(resetHCUserReactions(myAuthId))}
        otherProps={{
          tableId: gameId,
          gameType: 'HC',
          currentRound,
          emojiId: userReaction,
          userId: currentBatsman
        }}
      />
      : null
  }, [userReaction, roundMoves, opponentUserId, myAuthId])

  const opponentReactionComponent = useCallback(() => {
    return opponentUserReaction && roundMoves && !isNaN(roundMoves[opponentUserId]) && !isNaN(roundMoves[myAuthId])
      ? <UserReaction
        key={opponentUserReaction}
        reaction={opponentUserReaction}
        onFinish={() => dispatch(resetHCUserReactions(opponentUserId))}
        otherProps={{
          tableId: gameId,
          gameType: 'HC',
          currentRound,
          emojiId: opponentUserReaction,
          userId: currentBatsman
        }}
      />
      : null
  }, [opponentUserReaction, roundStatus])

  const renderMyUserContainer = () => {
    const showMyHand = gameState !== HC_GAME_STATE.powerplay.toString() && gameState !== HC_GAME_STATE.toss.toString() && gameState !== HC_GAME_STATE.inningsChanged.toString() && gameState !== HC_GAME_STATE.finished.toString() && gameState !== HC_GAME_STATE.winningDisbursed.toString()
    return (
      <View style={memoizedMyUserContainer}>
        {reactionComponent()}
        {
          gameState !== HC_GAME_STATE.powerplay
            ? (
              <View style={memoizedMyPlayerDetailsContainer}>
                <Player isYou />
              </View>
            )
            : null
        }
        {
          showMyHand
            ? roundStatus === HC_ROUND_STATE.results.toString() && roundMoves && !isNaN(roundMoves[myAuthId])
              ?
              <>
                <Image
                  resizeMode='contain'
                  source={ImageConstants['HC_BLUE_' + roundMoves[myAuthId]]}
                  style={memoizedMyImageStyle}
                />
              </>
              :
              <LottieView
                style={memoizedMyImageStyle}
                source={ImageConstants.HC_BLUE_BREATHING}
                autoPlay loop
              />
            : null
        }
      </View>
    );
  }

  const renderOpponentContainer = () => {
    return (
      <View style={memoizedOpponentUserContainer}>
        {opponentReactionComponent()}
        {gameState === HC_GAME_STATE.initialized || gameState === HC_GAME_STATE.start ? <MatchingSide /> : null}
        {gameState !== HC_GAME_STATE.powerplay && gameState !== HC_GAME_STATE.initialized && gameState !== HC_GAME_STATE.start && gameState !== HC_GAME_STATE.abandoned ? (
          <View style={memoizedOpponentPlayerDetailsContainer}>
            <Player isYou={false} />
          </View>
        ) : null}
        {
          gameState === HC_GAME_STATE.tableFilled || gameState === HC_GAME_STATE.running
            ? roundStatus === HC_ROUND_STATE.results.toString() && roundMoves && !isNaN(roundMoves[opponentUserId])
              ? <Image
                resizeMode='contain'
                source={ImageConstants['HC_RED_' + roundMoves[opponentUserId]]}
                style={memoizedImageStyle}
              />
              : <LottieView
                source={ImageConstants.HC_RED_BREATHING}
                style={memoizedImageStyle}
                autoPlay loop
              />
            : null
        }
      </View>
    )
  }

  const renderPrizePool = () => {
    return (
      <View style={styles.prizePoolContainer}>
        <PrizePool />
      </View>
    );
  }

  const renderMessaging = () => {
    return (
      <View style={styles.messagingContainer}>
        <Messaging />
      </View>
    );
  }

  const renderPowerplay = () => {
    return (
      gameState === HC_GAME_STATE.powerplay ? (
        <View style={styles.powerplayContainer}>
          <PowerplayImage />
          <Balls onPowerPlayBallsSubmit={async (selectedPowerplayBalls: Map<number, number>) => { await HCRealtimeDataAccessorService.setPowerplayBalls(selectedPowerplayBalls) }} />
        </View>
      ) : null
    )
  }

  const renderPlayerMove = () => {
    const isNewGameVariantEnabled = ((rules?.maxCountPerNumber && rules?.maxCountPerNumber > 0) ? true : false)
    return (
      gameState === HC_GAME_STATE.running ? (
        <PlayerMove maxCountPerNumber={rules?.maxCountPerNumber} isNewVariantEnabled={isNewGameVariantEnabled} onNumberSelected={async (numberSelected: number) => {
          dispatch(setRoundStatus(HC_ROUND_STATE.user_submitting.toString()));
          const response = await HCRealtimeDataAccessorService.setUserRoundAnswer(currentInnings, currentRound, numberSelected);
          if (isEmpty(response)) {
            dispatch(setRoundStatus(HC_ROUND_STATE.new_round.toString()));
          }
        }} />
      ) : null
    )
  }

  const renderTips = () => {
    return (
      gameState === HC_GAME_STATE.initialized ? (
        <HcTips />
      ) : null
    )
  }

  const renderGameUpdates = useCallback(() => {
    const tossOver = !isEmpty(currentBatsman) && gameState === HC_GAME_STATE.toss;
    const inningsEnded = gameState === HC_GAME_STATE.inningsChanged;
    const myBatting = currentBatsman === myAuthId
    const preText = t('hand-cricket.you_are');
    const highlighted = myBatting ? t('hand-cricket.batting') : t('hand-cricket.bowling');
    const postText = tossOver ? t('hand-cricket.first') : t('hand-cricket.now');

    let getSubMessage
    if (!(!tossOver && inningsEnded)) {
      getSubMessage = '';
    } else {
      const score = !isEmpty(scores) && !isEmpty(users)
        ? scores[Object.keys(users).filter(id => id !== currentBatsman)[0]]?.runs
        : 0

      const totalBalls = rules?.balls || 6;
      if (myBatting) {
        getSubMessage = t(target[getRandomInt(0, target.length)], { runs: Number(score) + 1, balls: totalBalls });
      } else {
        if (Number(score) <= 12) {
          getSubMessage = t(inningsEndL12[getRandomInt(0, inningsEndL12.length)], { runs: score });
        }
        getSubMessage = t(inningsEndG12[getRandomInt(0, inningsEndG12.length)], { runs: score });
      }
    }

    const getTossMessage = () => {
      if (!rules) {
        return '';
      }
      return myBatting ? 'You get ' + rules?.balls + ' balls to score runs.\nYou will be out if you loose ' + rules.wickets + ' wickets'
        : 'You get ' + rules?.balls + ' balls to take wickets.\nTry to take ' + rules?.wickets + ' wickets as early as possible';
    }

    return tossOver || inningsEnded
      ? (
        <>
          <View style={styles.bowling}>
            {currentRound < 6 && inningsEnded ? <Image source={ImageConstants.HC_BOWLED} style={styles.bowled} resizeMode="contain" /> : null}
            {!isEmpty(currentBatsman)
              ? myBatting
                ? <Image style={isChatGameplay ? styles.chatBattingIconChild : styles.battingIconChild} resizeMode="cover" source={ImageConstants.HC_BATTING} />
                : <View style={styles.bowlingIcon}>
                  <Image style={styles.bowlingIconChild} resizeMode="cover" source={ImageConstants.HC_BOWLING} />
                </View>
              : null
            }
            <Text style={styles.youAreBowlingContainer}>
              <Text style={styles.youAre}>{preText}{'\n'}</Text>
              <Text style={styles.bowling1}>{highlighted}</Text>
              <Text style={styles.youAre}> {postText}{'\n'}</Text>
              {getSubMessage ? <Text style={styles.youScored11}>{getSubMessage}</Text> : null}
            </Text>
            {
              gameState === HC_GAME_STATE.toss && currentBatsman && !isChatGameplay
                ? <Text style={isChatGameplay ? styles.chatTossMessage : styles.tossMessage} numberOfLines={2}>{getTossMessage()}</Text>
                : null
            }
          </View>
        </>
      )
      : null
  }, [rules, scores, currentBatsman, users, gameState, myAuthId]);

  useEffect(
    () => {
      // Sounds Setup
      const soundsManager: LudoSoundManager = LudoSoundManager.getInstance()
      HCSounds.forEach((soundFile: any) => {
        soundsManager.setupSoundFile(soundFile)
      })
      const backHandler = BackHandler.addEventListener('hardwareBackPress', () => {
        setShowExitPopup(true);
        return true;
      });
      if (isAndroid()) KeepAwake.activate();
      return () => {
        HCSounds.forEach((soundFile: any) => {
          soundsManager.releaseSoundFile(soundFile)
        })
        resetGame()
        dispatch(fetchHCAllContests(false));
        backHandler.remove();
        if (isAndroid()) {
          KeepAwake.deactivate();
        }
      }
    }, []);


  const onExit = () => {
    dispatch(fetchWalletBalance(false));
    resetGame();
    navigation.dispatch(StackActions.pop(1));
  }

  const onEmojiSelect = (emojiId: string) => {
    HCRealtimeDataAccessorService.setUserReaction(emojiId)
  }

  useEffect(() => {
    if (opponentUserId && gameId) {
      HCGameSubscriber.subscribeUserReactions(opponentUserId, gameId)
    }
  }, [opponentUserId, gameId])

  useEffect(() => {
    if (myAuthId && gameId) {
      HCGameSubscriber.subscribeUserReactions(myAuthId, gameId)
    }
  }, [myAuthId, gameId])

  const quitGame = () => {
    buyStarsLogService(HC_EVENT.TC_EXIT_TO_LOBBY_FROM_GAMEPLAY_SCREEN);
    dispatch(resetGame());
    navigation.dispatch(StackActions.pop(1))
  };

  return (
    <ImageBackground source={ImageConstants.HC_GAME_BG} style={styles.imageContainer}>
      {gameState == HC_GAME_STATE.winningDisbursed ?
        <GamesResultsScreen agentData={agentData} gameType={GAME_TYPES.HAND_CRICKET} gradientColor={palette.handCricketWinnerScreen} players={playerData} onReturn={onReturn} onPlayAgain={onPlayAgain} containerStyle={{ justifyContent: "start" }} />
        :
        !showAbandonPopup && !showDisconnectedPopup ? (
          <View style={styles.viewContainer}>
            {renderMyUserContainer()}
            {renderOpponentContainer()}
            {/* {renderPrizePool()} */}
            {renderMessaging()}
            {renderPowerplay()}
            {renderGameUpdates()}
            {renderPlayerMove()}
            {renderTips()}
          </View>
        ) : null}
      <UserInteractions
        onSubmit={onEmojiSelect}
        otherProps={{
          tableId: gameId,
          gameType: 'HC',
          currentRound,
          userId: currentBatsman
        }}
      />
      {showExitPopup && gameState !== HC_GAME_STATE.finished ? <GamesExitPopup showExitPopup={showExitPopup} updateShowExit={setShowExitPopup} onExit={quitGame} /> : null}
      {/* {showExitPopup && gameState !== HC_GAME_STATE.finished ? <HCExit showExitPopup={showExitPopup} updateShowExit={setShowExitPopup} gameId={gameId} /> : null} */}
      {/* <NetworkStrengthIndicator positionStyle={styles.positionStyle} gameId={gameId} warnUser /> */}
      {/* {showDisconnectedPopup
        ? <View style={styles.gamePlayIssuePopupContainer}>
          <GameplayIssuePopUp issueType={ISSUE_TYPE.DISCONNECTED} />
        </View>
        : null
      } */}
      {
        showAbandonPopup
          ? (
            <View style={styles.gamePlayIssuePopupContainer}>
              <View style={styles.abandonedContainer}>
                <Text style={styles.searchingText}>{t('opponent_not_matched')}</Text>
                <View style={styles.actionButtonContainer}>
                  <TouchableOpacity onPress={onExit} style={styles.touchableOpacityStyle}>
                    <View style={[styles.rejoinContainer]}>
                      <Text style={styles.joinStyle}>Exit to Lobby</Text>
                    </View>
                  </TouchableOpacity>
                </View>
              </View>
            </View>
          )
          : null
      }
    </ImageBackground>
  );
}

export const styles = StyleSheet.create({
  imageContainer: {
    flex: 1
  },
  searchingText: {
    fontSize: 16,
    fontWeight: FONT_WEIGHT.BOLD,
    color: AppColors.palette.whiteColor,
    textAlign: 'center'
  },
  crossImage: {
    height: 24,
    width: 24,
    resizeMode: "contain"
  },
  viewContainer: {
    flex: 1,
    height: "100%",
    width: "100%",
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center"
  },
  crossButtonStyle: {
    color: "#1E3458",
    fontSize: 16,
    textAlign: "center",
    fontWeight: FONT_WEIGHT.EXTRA_BOLD,
    fontFamily: Typography.interExtraBold
  },
  crossButtonContainer: {
    position: "absolute",
    top: 0,
    left: 0,
    marginTop: 20,
    marginLeft: 20,
    width: 26,
    height: 26,
    alignItems: "center",
    justifyContent: "center"
  },
  prizePoolContainer: {
    position: "absolute",
    top: 0,
    left: 0,
    width: "100%",
    marginTop: 35,
    alignItems: "center"
  },
  myUserContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: 'flex-start',
    height: "100%",
    width: "100%"
  },
  opponentUserContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "flex-end",
    alignContent: "flex-end",
    height: "100%"
  },
  myPlayerDetailsContainer: {
    position: "absolute",
    top: 0,
    left: 0,
    marginLeft: 10,
    marginTop: 20,
    overflow: 'visible'
  },
  chatMyPlayerDetailsContainer: {
    marginLeft: 10,
    marginTop: 20,
    overflow: 'visible'
  },
  opponentPlayerDetailsContainer: {
    position: "absolute",
    top: 0,
    right: 0,
    marginRight: 10,
    marginTop: 20
  },
  chatOpponentPlayerDetailsContainer: {
    marginRight: 10,
    marginTop: 20
  },
  imageStyle: {
    height: SCREEN_HEIGHT * 0.34,
    width: 0.46 * SCREEN_WIDTH
  },
  messagingContainer: {
    position: "absolute",
    top: 0,
    right: 0,
    left: 0,
    width: "100%",
    alignItems: "center",
    marginTop: 100
  },
  bowlingIconChild: {
    borderRadius: 50,
    borderWidth: 4,
    borderColor: 'white',
    position: "absolute",
    height: "100%",
    top: "0%",
    right: "0%",
    bottom: "0%",
    left: "0%",
    maxWidth: "100%",
    overflow: "hidden",
    maxHeight: "100%",
    width: "100%"
  },
  battingIconChild: {
    overflow: 'visible',
    position: "absolute",
    left: '0%',
    height: 140,
    width: 140
  },
  chatBattingIconChild: {
    overflow: 'visible',
    position: "absolute",
    left: '0%',
    height: 90,
    width: 90
  },
  bowlingIcon: {
    width: 67,
    height: 67,
    overflow: 'visible'
  },
  youAre: {
    fontFamily: "Inter-Regular"
  },
  bowling1: {
    textTransform: "uppercase",
    fontWeight: "900",
    fontFamily: "Inter-Black"
  },
  youAreBowlingContainer: {
    fontSize: 24,
    lineHeight: 27,
    color: "#fff",
    textAlign: "left",
    textShadowColor: "#5f80b2",
    textShadowOffset: {
      width: 0,
      height: 2
    },
    textShadowRadius: 4,
    marginLeft: 31,
    marginRight: 4
  },
  bowling: {
    overflow: 'visible',
    position: 'absolute',
    bottom: '14%',
    backgroundColor: "#1c52ac",
    height: 95,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: 'center',
    width: "100%",
  },
  youScored11: {
    fontSize: 16,
    fontWeight: "600",
    fontFamily: "Inter-SemiBold",
    color: "#99bfff",
    textAlign: "left",
  },
  chatImageStyle: {
    height: SCREEN_HEIGHT * 0.24,
    width: 0.46 * SCREEN_WIDTH,
  },
  tossMessage: {
    fontSize: 14,
    fontWeight: "600",
    fontFamily: "Inter-SemiBold",
    color: AppColors.palette.offGreyColor,
    textAlign: "center",
    paddingHorizontal: 30,
    marginTop: 20,
    position: 'absolute',
    bottom: -40,
    left: 0,
    width: "100%"
  },
  chatTossMessage: {
    fontSize: 14,
    fontWeight: "600",
    fontFamily: "Inter-SemiBold",
    color: AppColors.palette.offGreyColor,
    textAlign: "center",
    paddingHorizontal: 30,
    marginTop: 20,
    position: 'absolute',
    bottom: -60,
    left: 0,
    width: "100%"
  },
  bowled: {
    width: SCREEN_WIDTH * 0.44,
    height: SCREEN_HEIGHT * 0.21,
    position: 'absolute',
    overflow: 'visible',
    bottom: '100%'
  },
  powerplayContainer: { justifyContent: "center", alignItems: "center", width: "100%", height: "100%", position: "absolute", top: 0, left: 0 },
  gamePlayIssuePopupContainer: {
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: "50%",
    position: "absolute",
    zIndex: 1000,
    width: "100%",
  },
  abandonedContainer: {
    width: SCREEN_WIDTH * 0.4,
    backgroundColor: AppColors.palette.blueButton,
    borderRadius: 10,
    paddingVertical: 10
  },
  actionButtonContainer: {
    flexDirection: 'row',
    backgroundColor: AppColors.palette.transparent,
    marginTop: "12%",
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  touchableOpacityStyle: {
    marginTop: 10,
    flex: 1,
  },
  rejoinContainer: {
    backgroundColor: AppColors.palette.greenBadgeColor,
    paddingVertical: 8,
    paddingHorizontal: 4,
    alignSelf: 'center',
    justifyContent: 'center',
    borderRadius: 4,
    width: '90%',
  },
  joinStyle: {
    color: AppColors.palette.whiteColor,
    fontWeight: FONT_WEIGHT.SEMI_BOLD,
    fontSize: 12,
    alignSelf: 'center',
  },
  positionStyle: {
    position: 'absolute',
    right: "2%",
    top: "2%"
  }
});


const HCSounds = [
  HandCricketSounds.click,
  HandCricketSounds.out,
  HandCricketSounds.clapping,
  HandCricketSounds.timer_red,
  HandCricketSounds.toss,
  HandCricketSounds.select
]