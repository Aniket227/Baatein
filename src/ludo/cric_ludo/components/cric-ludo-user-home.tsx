import { Image, StyleSheet, Text, View } from "react-native";
import FastImage from "@d11/react-native-fast-image";
import { useDispatch, useSelector } from "react-redux";
import { useTranslation } from "react-i18next";
import BackgroundTimer from 'react-native-background-timer';

import { AppColors } from "../../../theme/colors";
import { ImageConstants } from "../../../constants/image-constants";
import { BG_COLOR, PlayersPosition, USER_ID_COLOR } from "../constants/constants";
import { Ludo_Token, Token_Game_State, User_Game_State } from '../../redux/actions/ludo-game/ludo-actions-types';
import { useCallback, useEffect, useRef, useState } from "react";
import LudoSubscriptionManager from "../ludo-firebase-subscribers-manger";
import { FIREBASE_RTDB_CONSTANTS } from "../../ludo-constants";
import { TokenColours } from "./cell/cell";
import { TokenComponent } from "./cric-ludo-user-home-token";
import { DiceLoader } from "./ludo-animated-dice";
import { User_Connectivity_State } from "../../redux/actions/ludo-game/ludo-types";
import { palette } from "../../../theme/palette";
import { FONT_WEIGHT, Typography } from "../../../theme/typography";
import { DiceImages } from "./ludo-user-bottom-action";
import { UserReaction } from "../../../components/common/user-reactions";
import { resetCLUserReactions } from "../../redux/actions/ludo-game/ludoGameStore";
import { RootState } from "../../../store";
import LudoSubscriber from "../ludo-firebase-subscriber";
import { buyStarsLogService } from "../../../services/analyticsService";
import { CL_EVENT, CL_EVENT_KEY } from "../../../services/analyticsService/cric-ludo-event-constants";
import LudoLiveVoiceIndicator from "../../ludo_live/components/LudoLiveVoiceIndicator";

const userSubscriptionNodes = [
  FIREBASE_RTDB_CONSTANTS.score,
  FIREBASE_RTDB_CONSTANTS.state,
  FIREBASE_RTDB_CONSTANTS.time_bank,
  FIREBASE_RTDB_CONSTANTS.turnsLeft,
  FIREBASE_RTDB_CONSTANTS.winnings,
  FIREBASE_RTDB_CONSTANTS.move,
  FIREBASE_RTDB_CONSTANTS.connectivity_state,
  FIREBASE_RTDB_CONSTANTS.tokensReachedHome,
  FIREBASE_RTDB_CONSTANTS.missedChance,
  FIREBASE_RTDB_CONSTANTS.turnEpochTimeLimit,
  FIREBASE_RTDB_CONSTANTS.reaction
]

interface ICricLudoUserHome {
  totalTokens?: number;
  position: PlayersPosition;
  isWinner?: boolean;
  userId: string;
  isUserTurn?: boolean
}

const StatsContainer = 'StatsContainer';
const userIDContainer = 'UserIDContainer';

const description = (position: string) => {
  switch (position) {
    case TokenColours.BLUE:
      return ImageConstants.CL_BLUE_ICON;
    case TokenColours.GREEN:
      return ImageConstants.CL_GREEN_ICON;
    case TokenColours.RED:
      return ImageConstants.CL_RED_ICON;
    case TokenColours.YELLOW:
      return ImageConstants.CL_YELLOW_ICON;
  }
};


const CricLudoUserHome: React.FC<ICricLudoUserHome> = ({ position, userId }) => {
  const { t } = useTranslation();

  const dispatch = useDispatch()

  const currentTurn = useSelector((state: RootState) => state.ludo.currentTurn)
  const tokensReachedHome = useSelector((state: RootState) => state.ludo[position]?.tokensReachedHome)
  const homeRuns = useSelector((state: RootState) => state.ludo.tipsData?.homeRun)
  const diceValue = useSelector((state: RootState) => state.ludo.diceValue)
  const isWinner = useSelector((state: RootState) => state.ludo[position]?.isWinner)
  const gamePlayState = useSelector((state: RootState) => state.ludo[position]?.state)
  const connectivityState = useSelector((state: RootState) => state.ludo[position]?.connectivityState)
  const thisUserId = useSelector((state: RootState) => state.ludo[position]?.userId)
  const colour = useSelector((state: RootState) => state.ludo[position]?.colour)
  const runs = useSelector((state: RootState) => state.ludo[position]?.runs)
  const missedChance = useSelector((state: RootState) => state.ludo[position]?.missedChance)
  const displayName = position === PlayersPosition.bottom
    ? t('you')
    : useSelector((state: RootState) => state.ludo[position]?.displayName)
  const tokens = useSelector((state: RootState) => state.ludo[position]?.tokens || [])
  const startMainLinePoistion = useSelector((state: RootState) => state.ludo[position]?.startMainLinePoistion || [])
  const reaction = useSelector((state: RootState) => state.ludo[position]?.reaction);
  const gameId = useSelector((state: RootState) => state.ludo.gameId);
  const totalMoves = useSelector((state: RootState) => state.ludo.tipsData?.totalMoves) || 0
  const turnsLeft = useSelector((state: RootState) => state.ludo[position]?.turnsLeft) || 0
  const authId = useSelector((state: RootState) => state.user?.authUid)


  const sessionId = useSelector((state: RootState) => state.ludoLiveGame?.sessionId)
  const isLiveLudoGame = !!sessionId

  const [showMissedChance, setShowMissedChance] = useState(false)
  const [showDiceValue, setShowDiceValue] = useState<any>(null)
  const [showHomeRuns, setShowHomeRuns] = useState<any>(false)



  const showDiceLoader = currentTurn !== LudoSubscriptionManager.myAuthId && currentTurn == userId
  useEffect(() => {
    if (currentTurn && diceValue) {
      if (currentTurn === thisUserId && currentTurn !== authId && diceValue) {
        setShowDiceValue(diceValue)
      }
      else {
        setShowDiceValue(null)
      }
    }
    if (currentTurn && !diceValue) {
      setShowDiceValue(null)
    }
  }, [currentTurn, diceValue])

  useEffect(() => {
    if (tokensReachedHome) {
      setShowHomeRuns(true)
      BackgroundTimer.setTimeout(() => {
        setShowHomeRuns(false)
      }, 3500)
    }
  }, [tokensReachedHome])


  const disabledMessage = gamePlayState === User_Game_State.TIME_OVER
    ? t('time_over')
    : connectivityState === User_Connectivity_State.DISCONNECTED
      ? t('disconnected')
      : tokens.filter(token => token.state === Token_Game_State.OUT).length === tokens.length
        ? t('wickets_out')
        : null

  useEffect(() => {
    const pathPrefix = LudoSubscriptionManager.getInstance().getGamePath()
    userSubscriptionNodes.forEach(leafNode => {
      const path = leafNode === FIREBASE_RTDB_CONSTANTS.winnings
        ? pathPrefix + leafNode + '/' + userId
        : pathPrefix + '/' + userId + leafNode
      new LudoSubscriber(leafNode + '/' + userId, path, LudoSubscriptionManager.getInstance().subscribeUserValue(leafNode, position))
      if (leafNode === FIREBASE_RTDB_CONSTANTS.reaction || leafNode === FIREBASE_RTDB_CONSTANTS.move || leafNode === FIREBASE_RTDB_CONSTANTS.score) {
        LudoSubscriptionManager.getInstance().subscriptions[leafNode + '/' + userId]?.on()
      }
      else {
        LudoSubscriptionManager.getInstance().subscriptions[leafNode + '/' + userId]?.getValue()
      }
    })
    return () => {
      if (timerRef.current) {
        BackgroundTimer.clearTimeout(timerRef.current)
        timerRef.current = null
      }
    }

  }, [])

  const timerRef = useRef<any>(null)
  useEffect(() => {
    if (missedChance) {
      setShowMissedChance(true)
      buyStarsLogService(CL_EVENT.SHOW_DECK_AUTO, {
        [CL_EVENT_KEY.TYPE]: CL_EVENT.Missed_chance,
        [CL_EVENT_KEY.MISSED_CHANCE_NO]: missedChance,
        [CL_EVENT_KEY.GAME_ID]: gameId,
        [CL_EVENT_KEY.USER_ID]: userId
      })
      timerRef.current = BackgroundTimer.setTimeout(() => {
        BackgroundTimer.clearTimeout(timerRef.current)
        setShowMissedChance(false)
        timerRef.current = null
        LudoSubscriptionManager.getInstance().subscriptions[FIREBASE_RTDB_CONSTANTS.time_bank + '/' + userId]?.getValue()
        LudoSubscriptionManager.getInstance().subscriptions[FIREBASE_RTDB_CONSTANTS.turnsLeft + '/' + userId]?.getValue()
        LudoSubscriptionManager.getInstance().subscriptions[FIREBASE_RTDB_CONSTANTS.missedChance + '/' + userId]?.off()
      }, 4000);
    }
  }, [missedChance])

  const wickets = tokens?.filter(t => t.state === Token_Game_State.OUT).length

  const reactionComponent = useCallback(() => {
    return reaction
      ? <UserReaction
        key={reaction}
        reaction={reaction}
        onFinish={() => dispatch(resetCLUserReactions({ position, reaction: "" }))}
        otherProps={{
          tableId: gameId,
          gameType: 'CL',
          currentRound: (totalMoves - turnsLeft),
          emojiId: reaction,
          userId,
          position
        }}
      />
      : null
  }, [reaction, userId])

  return (
    <View style={[styles.container, { backgroundColor: disabledMessage ? palette.lsDfaultPipName : BG_COLOR[colour] }]}>
      <View style={styles[position + StatsContainer]}>
        {
          showHomeRuns
            ? <View style={[styles.homeBonusContainer, position === PlayersPosition.top ? styles.homeBonusContainerRight : styles.homeBonusContainerLeft]} >
              <Text style={styles.homeRuns}>+{homeRuns}</Text>
            </View>
            : null
        }
        <Text style={styles.runText}>{runs}/{wickets}</Text>
        <Text style={styles.runs}>{(t("runs"))}</Text>
        <View style={styles.bottomStatContainer}>
          {
            tokens.map((token: Ludo_Token, index: number) => {
              return <TokenComponent
                key={'User_Ludo_Token' + index}
                totalNumberOfTokens={tokens.length}
                token={token}
                userId={userId}
                index={index + ''}
                userPosition={position}
                startPosition={startMainLinePoistion}
                colour={colour}
              />
            })
          }
        </View>
      </View>
      <View key={'seat' + position} style={[styles.seat, styles[position]]}>
        {
          isLiveLudoGame
            ? <LudoLiveVoiceIndicator
              colour={colour}
              position={position}
              thisUserId={thisUserId}
            />
            : showDiceLoader
              ? <DiceLoader key={userId + 'dice'} position={position} />
              : showDiceValue
                ? <FastImage
                  source={ImageConstants[DiceImages[parseInt(showDiceValue)]]}
                  style={[styles.staticDice]}
                />
                : <>
                  <FastImage source={description(colour)} resizeMode={'contain'} style={styles.playerIcon} />
                </>

        }
        {reactionComponent()}
        {isWinner ? <FastImage source={ImageConstants.CL_WINNER_ICON} resizeMode={'contain'} style={styles.winnerIcon} /> : null}
      </View>
      <View style={[styles[position + userIDContainer], !isLiveLudoGame ? { backgroundColor: disabledMessage ? palette.gray : USER_ID_COLOR[colour] } : {}]}>
        {!isLiveLudoGame && <Text style={styles[position + "Text"]}>{disabledMessage || displayName}</Text>}
        {
          showMissedChance && !isLiveLudoGame
            ? <View style={styles[position + 'MissedChanceContainer']}>
              <Image source={ImageConstants.CL_MISSED_CHANCE} resizeMode="stretch" style={styles[position + 'MissedChanceIcon']} />
              <View style={styles[position + 'MissedChanceContainerInner']} >
                <View>
                  <Text style={styles.turnMissed}>{'Turn\nMissed'}</Text>
                </View>
                <View style={styles.turnMissedFirstContainer}>
                  <Text style={styles.turnMissedFirst}>1st</Text>
                </View>
                <View style={missedChance && missedChance > 1 ? styles.turnMissedActiveGameOverColorContainer : styles.turnMissedGameOverContainer}>
                  <Text adjustsFontSizeToFit style={missedChance && missedChance > 1 ? styles.turnMissedActiveGameOverColor : styles.turnMissedGameOver}>{`Game\nOver`}</Text>
                </View>
              </View>
            </View>
            : null

        }
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    height: "99%",
    width: "100%",
    alignItems: 'center',
    borderRadius: 5,
  },
  topBgColor: {
    backgroundColor: palette.parrotlightGreen,
  },
  bottomBgColor: {
    backgroundColor: AppColors.palette.blueBorderColor,
  },
  leftBgColor: {

  },
  rightBgColor: {

  },
  topBottomContainer: {
    alignItems: 'center',
    marginBottom: 8
  },
  topStatsContainer: {
    marginTop: "30%",
    alignItems: 'center',
    width: "100%",
    marginHorizontal: 11,
  },
  bottomStatsContainer: {
    marginTop: "15%",
    alignItems: 'center',
    width: "100%",
    marginHorizontal: 11,
  },
  runText: {
    fontSize: 27,
    textTransform: "uppercase",
    fontFamily: "Anton-Regular",
    color: palette.ludoDarkBlueText,
    textAlign: "center",
  },
  runs: {
    fontSize: 11,
    textTransform: "uppercase",
    fontWeight: "600",
    fontFamily: "Inter-SemiBold",
    color: palette.ludoDarkBlueText,
    textAlign: "center",
    marginBottom: 8,
  },
  bottomStatContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingHorizontal: '5%',
    width: '100%',
    alignItems: 'center'
  },
  redCircle: {
    backgroundColor: AppColors.palette.redColor,
    borderRadius: 50,
    borderWidth: 1,
    borderColor: AppColors.palette.whiteColor
  },
  seat: {
    position: 'absolute',
    height: "30%",
    aspectRatio: 1,
    overflow: 'visible'
  },
  top: {
    alignSelf: 'center',
    bottom: "85%",
    right: 0,
    zIndex: 1
  },
  bottom: {
    alignSelf: 'center',
    justifyContent: 'flex-start',
    top: "85%",
    left: 0,
    zIndex: 1
  },
  wicketIcon: {
    aspectRatio: 1
  },
  playerIcon: {
    height: "100%",
    width: "100%",
    overflow: 'visible'
  },
  diceContainer: {
    width: '100%',
    aspectRatio: 1,
    borderRadius: 10,
    justifyContent: "center",
    alignItems: "center"
  },
  staticDice: {
    width: '95%',
    aspectRatio: 1,
    borderRadius: 4,
    justifyContent: "center",
    alignItems: "center",
    alignSelf: 'center'
  },
  winnerIcon: {
    position: 'absolute',
    height: 36,
    width: 28,
    top: '-50%',
    alignSelf: 'center'
  },
  topUserIDContainer: {
    position: 'absolute',
    justifyContent: 'center',
    width: "80%",
    height: "13%",
    left: 0,
    top: 0,
    borderTopLeftRadius: 4
  },
  bottomUserIDContainer: {
    position: 'absolute',
    justifyContent: 'center',
    width: "80%",
    height: "13%",
    bottom: 0,
    right: 0,
    borderBottomRightRadius: 4
  },
  topText: {
    fontSize: 9,
    fontWeight: "600",
    fontFamily: "Inter-SemiBold",
    color: palette.whiteColor,
    textAlign: 'center',
    marginRight: "25%"
  },
  bottomText: {
    fontSize: 9,
    fontWeight: "600",
    fontFamily: "Inter-SemiBold",
    color: palette.whiteColor,
    textAlign: 'left',
    marginLeft: "28%"
  },
  winnerIconContainer: {
    top: "-40%",
    zIndex: 2000
  },
  bottomMissedChanceIcon: { height: '100%', width: '100%', position: 'absolute' },
  topMissedChanceIcon: { height: '100%', width: '100%', position: 'absolute', transform: [{ rotateX: '180deg' }, { rotateY: '180deg' }] },
  bottomMissedChanceContainerInner: { flex: 1, marginTop: '4.5%', paddingHorizontal: '5%', flexDirection: 'row', justifyContent: 'space-around', alignItems: 'center' },
  topMissedChanceContainerInner: { flex: 1, marginBottom: '4.5%', paddingHorizontal: '5%', flexDirection: 'row', justifyContent: 'space-around', alignItems: 'center' },
  bottomMissedChanceContainer: { flexDirection: 'row', width: '118%', height: '170%', position: 'absolute', top: '220%', right: '5%', zIndex: 100, justifyContent: 'space-between' },
  topMissedChanceContainer: { flexDirection: 'row', width: '118%', height: '170%', position: 'absolute', zIndex: 100, bottom: '220%', left: '5%', justifyContent: 'space-between' },
  turnMissed: {
    fontSize: 10,
    fontWeight: FONT_WEIGHT.SEMI_BOLD,
    fontFamily: Typography.interSemiBold,
    color: AppColors.palette.lightBlack,
    textAlign: "left"
  },
  turnMissedFirstContainer: {
    height: '85%',
    aspectRatio: 1,
    borderRadius: 14,
    borderColor: AppColors.palette.transparent,
    alignContent: "center",
    justifyContent: "center",
    backgroundColor: AppColors.palette.turnMissedBg
  },
  turnMissedFirst: {
    fontSize: 14,
    fontWeight: FONT_WEIGHT.SEMI_BOLD,
    fontFamily: Typography.interSemiBold,
    color: AppColors.palette.whiteColor,
    textAlign: "center"
  },
  turnMissedGameOverContainer: {
    height: '85%',
    aspectRatio: 1,
    borderRadius: 12,
    borderColor: AppColors.palette.transparent,
    backgroundColor: AppColors.palette.gainsboroColor,
    justifyContent: "center",
    alignItems: "center"
  },
  turnMissedGameOver: {
    fontSize: 8,
    fontWeight: FONT_WEIGHT.SEMI_BOLD,
    fontFamily: Typography.interSemiBold,
    color: AppColors.palette.lightBlack,
    textAlign: "center",
  },
  turnMissedActiveGameOverColorContainer: {
    height: '85%',
    aspectRatio: 1,
    borderRadius: 12,
    borderColor: AppColors.palette.transparent,
    backgroundColor: AppColors.palette.turnMissedBg,
    justifyContent: "center",
    alignItems: "center"
  },
  turnMissedActiveGameOverColor: {
    fontSize: 7,
    fontWeight: FONT_WEIGHT.SEMI_BOLD,
    fontFamily: Typography.interSemiBold,
    color: AppColors.palette.whiteColor,
    textAlign: "center",
  },
  missedChancesContainer: {
    borderRadius: 4,
    justifyContent: "space-between",
    flexDirection: "row",
    alignItems: "center"
  },
  homeBonusContainer: {
    backgroundColor: palette.midnightBlue,
    width: '20%',
    aspectRatio: 1,
    position: 'absolute',
    top: '16%',
    borderRadius: 500,
    alignItems: "center",
    justifyContent: "center",
  },
  homeBonusContainerLeft: {
    left: '9%'
  },
  homeBonusContainerRight: {
    right: '9%'
  },
  homeRuns: {
    fontSize: 10,
    fontWeight: "700",
    fontFamily: Typography.interBlack,
    color: palette.whiteColor,
    textAlign: "center"
  }
});

export default CricLudoUserHome
