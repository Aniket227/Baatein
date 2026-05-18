import { Image, StyleSheet, Text, View } from "react-native";
import FastImage from "@d11/react-native-fast-image";
import { useDispatch, useSelector } from "react-redux";
import { useTranslation } from "react-i18next";
import BackgroundTimer from 'react-native-background-timer';

import { AppColors } from "../../../../theme/colors";
import { ImageConstants } from "../../../../constants/image-constants";
import { BG_COLOR, PlayersPosition, USER_ID_COLOR } from "../../constants/constants";
import { Ludo_Token, Token_Game_State, User_Game_State } from '../../../redux/actions/ludo-game/ludo-actions-types';
import { useCallback, useEffect, useRef, useState } from "react";
import TournamentLudoSubscriptionManager from "../../tournament-ludo-firebase-subscribers-manager";
import { FIREBASE_RTDB_CONSTANTS } from "../../../ludo-constants";
import { User_Connectivity_State } from "../../../redux/actions/ludo-game/ludo-types";
import { palette } from "../../../../theme/palette";
import { FONT_WEIGHT, Typography } from "../../../../theme/typography";
import { SCREEN_HEIGHT } from "../../../../components/constants/Constants";
import { UserReaction } from "../../../../components/common/user-reactions";
import { resetCLUserReactions, updateCurrentTurn, updateUserTransferredPoints } from "../../../redux/actions/ludo-game/ludoGameStore";
import { RootState } from "../../../../store";
import LudoSubscriber from "../../ludo-firebase-subscriber";
import { TokenColours } from "../../components/cell/cell";
import { TourneyTokenComponent } from "../cric-ludo/tourney-cric-ludo-user-home-token";
import { DiceImages } from "../../components/ludo-user-bottom-action";
import { TourneyDiceLoader } from "../common/tourney-ludo-animated-dice";

const userSubscriptionNodes = [
  FIREBASE_RTDB_CONSTANTS.score,
  FIREBASE_RTDB_CONSTANTS.displayName,
  FIREBASE_RTDB_CONSTANTS.state,
  FIREBASE_RTDB_CONSTANTS.time_bank,
  FIREBASE_RTDB_CONSTANTS.turnsLeft,
  FIREBASE_RTDB_CONSTANTS.winnings,
  FIREBASE_RTDB_CONSTANTS.connectivity_state,
  FIREBASE_RTDB_CONSTANTS.tokensReachedHome,
  FIREBASE_RTDB_CONSTANTS.missedChance,
  FIREBASE_RTDB_CONSTANTS.transferredPoints,
  FIREBASE_RTDB_CONSTANTS.turnEpochTimeLimit,
  FIREBASE_RTDB_CONSTANTS.reaction
]

interface IClassicLudoUserHome {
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
      return ImageConstants.CLASSIC_BLUE_ICON;
    case TokenColours.GREEN:
      return ImageConstants.CLASSIC_GREEN_ICON;
    case TokenColours.RED:
      return ImageConstants.CLASSIC_RED_ICON;
    case TokenColours.YELLOW:
      return ImageConstants.CLASSIC_YELLOW_ICON;
  }
};

const TourneyClassicLudoUserHome: React.FC<IClassicLudoUserHome> = ({ position, userId }) => {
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
  const detlaRuns = useSelector((state: RootState) => state.ludo[position]?.deltaRuns)
  const transferredPoints = useSelector((state: RootState) => state.ludo[position]?.transferredPoints)
  const missedChance = useSelector((state: RootState) => state.ludo[position]?.missedChance)
  const displayName = position === PlayersPosition.bottom
    ? t('you')
    : useSelector((state: RootState) => state.ludo[position]?.displayName)
  const tokens = useSelector((state: RootState) => state.ludo[position]?.tokens || [])
  const startMainLinePoistion = useSelector((state: RootState) => state.ludo[position]?.startMainLinePoistion || [])
  const move = useSelector((state: RootState) => state.ludo[position]?.move)
  const reaction = useSelector((state: RootState) => state.ludo[position]?.reaction)
  const turnsLeft = useSelector((state: RootState) => state.ludo[position]?.turnsLeft) || 0
  const gameId = useSelector((state: RootState) => state.ludo.gameId);
  const totalMoves = useSelector((state: RootState) => state.ludo.tipsData?.totalMoves) || 0
  const myAuthId = useSelector((state: RootState) => state.user?.authUid)

  const [showMissedChance, setShowMissedChance] = useState(false)
  const [showDiceValue, setShowDiceValue] = useState<any>(null)
  const [showHomeRuns, setShowHomeRuns] = useState<any>(false)
  const [showPoints, setShowPoints] = useState<any>(false)
  const [showScores, setShowScores] = useState<any>(false)

  const showDiceLoader = currentTurn !== myAuthId && currentTurn == userId

  useEffect(() => {
    if (runs) {
      setShowScores(true)
      BackgroundTimer.setTimeout(() => {
        setShowScores(false)
      }, 2700)
    }
  }, [runs])

  useEffect(() => {
    if (tokensReachedHome) {
      setShowHomeRuns(true)
      BackgroundTimer.setTimeout(() => {
        setShowHomeRuns(false)
      }, 2700)
    }
  }, [tokensReachedHome])

  useEffect(() => {
    if (transferredPoints) {
      setShowPoints(true)
      BackgroundTimer.setTimeout(() => {
        setShowPoints(false)
        dispatch(updateUserTransferredPoints({ position, transferredPoints: 0 }))
      }, 2700)
    }
  }, [transferredPoints])


  const disabledMessage = gamePlayState === User_Game_State.TIME_OVER
    ? t('time_over')
    : connectivityState === User_Connectivity_State.DISCONNECTED
      ? t('disconnected')
      : tokens.filter(token => token.state === Token_Game_State.OUT).length === tokens.length
        ? t('wickets_out')
        : null

  useEffect(() => {
    if(position === PlayersPosition.bottom){
      const pathPrefix = TournamentLudoSubscriptionManager.getInstance().getGamePath()
      userSubscriptionNodes.forEach(leafNode => {
        const path = leafNode === FIREBASE_RTDB_CONSTANTS.winnings
          ? pathPrefix + leafNode + '/' + userId
          : pathPrefix + '/' + userId + leafNode
        new LudoSubscriber(leafNode + '/' + userId, path, TournamentLudoSubscriptionManager.getInstance().subscribeUserValue(leafNode, position))
        if (leafNode === FIREBASE_RTDB_CONSTANTS.reaction || leafNode === FIREBASE_RTDB_CONSTANTS.score || leafNode === FIREBASE_RTDB_CONSTANTS.transferredPoints) {
          TournamentLudoSubscriptionManager.getInstance().subscriptions[leafNode + '/' + userId]?.on()
        }
        else TournamentLudoSubscriptionManager.getInstance().subscriptions[leafNode + '/' + userId]?.getValue()
      })
    }
    return () => {
      if (timerRef.current) {
        BackgroundTimer.clearTimeout(timerRef.current)
        timerRef.current = null
      }
    }

  }, [])

  const timerRef = useRef<any>(null)
  useEffect(() => {
    if(position === PlayersPosition.bottom){
      if (missedChance) {
        setShowMissedChance(true)
        if(missedChance >= 1){
          dispatch(updateCurrentTurn("NA"))
        }
        TournamentLudoSubscriptionManager.getInstance().subscriptions[FIREBASE_RTDB_CONSTANTS.time_bank + '/' + userId]?.getValue()
        TournamentLudoSubscriptionManager.getInstance().subscriptions[FIREBASE_RTDB_CONSTANTS.missedChance + '/' + userId]?.off()
        timerRef.current = BackgroundTimer.setTimeout(() => {
          setShowMissedChance(false)
          timerRef.current = null
          }, 4000);
      }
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

  const scoreMessage: number | string = detlaRuns > 0 ? `+${detlaRuns}` : `${detlaRuns}`
  const homeDeltaRuns: number = detlaRuns - homeRuns;

  return (
    <View style={[styles.container, { backgroundColor: disabledMessage ? palette.lsDfaultPipName : BG_COLOR[colour] }]}>
      <View style={styles[position + StatsContainer]}>
        {
          showHomeRuns || showPoints
            ? <View style={[styles.homeBonusContainer, position === PlayersPosition.top ? styles.homeBonusContainerRight : styles.homeBonusContainerLeft]} >
              {showHomeRuns ?
                <Text style={styles.homeRuns}>+{`${homeRuns}`}</Text>
                :
                <Text style={styles.homeRuns}>{transferredPoints > 0 ? `+${transferredPoints}` : `${transferredPoints}`}</Text>
              }
            </View>
            : null
        }
        {showScores && (transferredPoints !== detlaRuns)
          ? showHomeRuns
            ? homeDeltaRuns > 0
              ? <View style={[styles.scoreContainer, position === PlayersPosition.top ? styles.scoreContainerRight : styles.scoreContainerLeft]} >
                <Text style={styles.homeRuns}>+{`${homeDeltaRuns}`}</Text>
              </View>
              : null
            : detlaRuns !== 0
              ? <View style={[styles.scoreContainer, position === PlayersPosition.top ? styles.scoreContainerRight : styles.scoreContainerLeft]} >
                <Text style={styles.homeRuns}>{scoreMessage}</Text>
              </View>
              : null
          : null
        }
        <Text style={styles.runText}>{runs}</Text>
        <Text style={styles.runs}>{(t("score"))}</Text>
        <View style={styles.bottomStatContainer}>
          {
            tokens.map((token: Ludo_Token, index: number) => {
              return <TourneyTokenComponent key={'User_Ludo_Token' + index} totalNumberOfTokens={tokens.length} token={token} userId={userId} index={index + ''} userPosition={position} startPosition={startMainLinePoistion} colour={colour} />
            })
          }
        </View>
      </View>
      <View key={'seat' + position} style={[styles.seat, styles[position]]}>
        {
          showDiceLoader
            ? <TourneyDiceLoader key={userId + 'dice'} position={position} />
            : showDiceValue
              ? <FastImage
                source={ImageConstants[DiceImages[parseInt(showDiceValue)]]}
                style={[styles.staticDice]}
              />
              : <>
                {reactionComponent()}
                <FastImage source={description(colour)} resizeMode={'contain'} style={styles.playerIcon} />
              </>
        }
        {isWinner ? <FastImage source={ImageConstants.CL_WINNER_ICON} resizeMode={'contain'} style={styles.winnerIcon} /> : null}
      </View>
      <View style={[styles[position + userIDContainer], { backgroundColor: disabledMessage ? '#878787' : USER_ID_COLOR[colour] }]}>
        <Text style={styles[position + "Text"]}>{disabledMessage || displayName}</Text>
        {
          showMissedChance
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
    backgroundColor: palette.ludoUserHomeGreen,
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
    marginTop: SCREEN_HEIGHT * 0.06,
    alignItems: 'center',
    justifyContent: 'center',
    width: "66%",
    aspectRatio: 1,
    borderRadius: 99,
    backgroundColor: AppColors.palette.whiteColor,
    // padding: 4
    // shadowColor: "#000",
    // shadowOffset: { width: 0, height: 2 },
    // shadowOpacity: 0.2,
    // shadowRadius: 4,
    // elevation: 5,
  },
  bottomStatsContainer: {
    marginTop: SCREEN_HEIGHT * 0.04,
    alignItems: 'center',
    justifyContent: 'center',
    width: "66%",
    aspectRatio: 1,
    borderRadius: 99,
    backgroundColor: AppColors.palette.whiteColor,
  },
  runText: {
    fontSize: 27,
    textTransform: "uppercase",
    fontFamily: "Anton-Regular",
    color: palette.ludoUserHomeText,
    textAlign: "center",
  },
  runs: {
    fontSize: 11,
    textTransform: "uppercase",
    fontWeight: "600",
    fontFamily: "Inter-SemiBold",
    color: palette.ludoUserHomeText,
    textAlign: "center",
    marginBottom: 8,
  },
  bottomStatContainer: {
    width: 0,
    height: 0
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
    bottom: "83%",
    right: -6,
    zIndex: 1
  },
  bottom: {
    alignSelf: 'center',
    justifyContent: 'flex-start',
    top: "83%",
    left: -4,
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
    top: '-40%',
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
    color: "#fff",
    textAlign: 'center',
    marginRight: "25%"
  },
  bottomText: {
    fontSize: 9,
    fontWeight: "600",
    fontFamily: "Inter-SemiBold",
    color: "#fff",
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
    backgroundColor: '#23374C',
    width: '24%',
    aspectRatio: 1,
    position: 'absolute',
    top: '40%',
    borderRadius: 500,
    alignItems: "center",
    justifyContent: "center",
  },
  scoreContainer: {
    backgroundColor: '#23374C',
    aspectRatio: 1,
    position: 'absolute',
    top: '12%',
    width: "24%",
    borderRadius: 500,
    alignItems: "center",
    justifyContent: "center",
  },
  homeBonusContainerLeft: {
    left: '-10%'
  },
  homeBonusContainerRight: {
    right: "-10%"
  },
  scoreContainerLeft: {
    left: '-3%'
  },
  scoreContainerRight: {
    right: "-3%"
  },
  homeRuns: {
    fontSize: 10,
    fontWeight: "700",
    fontFamily: Typography.interBlack,
    color: "#fff",
    textAlign: "center"
  }
});

export default TourneyClassicLudoUserHome
