import { useTranslation } from "react-i18next";
import { Image, StyleSheet, Text, View } from "react-native";
import BackgroundTimer from 'react-native-background-timer';
import FastImage from "@d11/react-native-fast-image";
import { useDispatch, useSelector } from "react-redux";

import { useEffect, useRef, useState } from "react";
import { ImageConstants } from "../../../../constants/image-constants";
import { RootState } from "../../../../store";
import { buyStarsLogService } from "../../../../services/analyticsService";
import { CL_EVENT, CL_EVENT_KEY } from "../../../../services/analyticsService/cric-ludo-event-constants";
import { AppColors } from "../../../../theme/colors";
import { FONT_WEIGHT, Typography } from "../../../../theme/typography";
import { FIREBASE_RTDB_CONSTANTS } from "../../../ludo-constants";
import { Ludo_Token, Token_Game_State, User_Game_State } from '../../../redux/actions/ludo-game/ludo-actions-types';
import { User_Connectivity_State } from "../../../redux/actions/ludo-game/ludo-types";
import { updateCurrentTurn, updateUserTransferredPoints } from "../../../redux/actions/ludo-game/ludoGameStore";
import { TokenColours } from "../../components/cell/cell";
import { BG_COLOR, PlayersPosition, USER_ID_COLOR } from "../../constants/constants";
import LudoSubscriber from "../../ludo-firebase-subscriber";
import TournamentLudoSubscriptionManager from "../../tournament-ludo-firebase-subscribers-manager";
import { TourneyTokenComponent } from "./tourney-cric-ludo-user-home-token";

const userSubscriptionNodes = [
  FIREBASE_RTDB_CONSTANTS.score,
  FIREBASE_RTDB_CONSTANTS.displayName,
  FIREBASE_RTDB_CONSTANTS.state,
  FIREBASE_RTDB_CONSTANTS.turnsLeft,
  FIREBASE_RTDB_CONSTANTS.winnings,
  FIREBASE_RTDB_CONSTANTS.connectivity_state,
  FIREBASE_RTDB_CONSTANTS.tokensReachedHome,
  FIREBASE_RTDB_CONSTANTS.missedChance,
  FIREBASE_RTDB_CONSTANTS.transferredPoints
]

const isDiceRolledSubscriptionNodes = [
  FIREBASE_RTDB_CONSTANTS.diceRollStatus
]



interface ICricLudoUserHome {
  totalTokens?: number;
  position: PlayersPosition;
  isWinner?: boolean;
  userId: string;
  isUserTurn?: boolean
}

const StatsContainer = 'StatsContainer';
const DummyStatsContainer = 'DummyStatsContainer';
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


const TourneyCricLudoUserHome: React.FC<ICricLudoUserHome> = ({ position, userId }) => {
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
  const transferredPoints = useSelector((state: RootState) => state.ludo[position]?.transferredPoints)
  const displayName = position === PlayersPosition.bottom
    ? t('you')
    : useSelector((state: RootState) => state.ludo[position]?.displayName)
  const tokens = useSelector((state: RootState) => state.ludo[position]?.tokens || [])
  const startMainLinePoistion = useSelector((state: RootState) => state.ludo[position]?.startMainLinePoistion || [])
  const gameId = useSelector((state: RootState) => state.ludo.gameId);

  const [showMissedChance, setShowMissedChance] = useState(false)
  const [showHomeRuns, setShowHomeRuns] = useState<any>(false)
  const [showPoints, setShowPoints] = useState<any>(false)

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
        else {
          TournamentLudoSubscriptionManager.getInstance().subscriptions[leafNode + '/' + userId]?.getValue()
        }
      })
      isDiceRolledSubscriptionNodes.forEach(leafNode => {
        const path = pathPrefix + leafNode
        new LudoSubscriber(leafNode + '/' + userId, path, TournamentLudoSubscriptionManager.getInstance().subscribeDiceAndTokenValue(leafNode))
        TournamentLudoSubscriptionManager.getInstance().subscriptions[leafNode + '/' + userId]?.on()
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
      if(missedChance >= 1){
        dispatch(updateCurrentTurn("NA"))
      }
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
        TournamentLudoSubscriptionManager.getInstance().subscriptions[FIREBASE_RTDB_CONSTANTS.time_bank + '/' + userId]?.getValue()
        TournamentLudoSubscriptionManager.getInstance().subscriptions[FIREBASE_RTDB_CONSTANTS.turnsLeft + '/' + userId]?.getValue()
          TournamentLudoSubscriptionManager.getInstance().subscriptions[FIREBASE_RTDB_CONSTANTS.missedChance + '/' + userId]?.off()
        }, 4000);
      }
    }
  }, [missedChance])

  const wickets = tokens?.filter(t => t.state === Token_Game_State.OUT).length

  useEffect(() => {
      if (transferredPoints) {
        setShowPoints(true)
        BackgroundTimer.setTimeout(() => {
          setShowPoints(false)
          dispatch(updateUserTransferredPoints({ position, transferredPoints: 0 }))
        }, 2700)
      }
  }, [transferredPoints])

  return (
    <View style={[styles.container, { backgroundColor: BG_COLOR[colour] }]}>
      {position === PlayersPosition.bottom ?
        <View style={styles[position + StatsContainer]}>
          {
            showPoints ? 
              <View style={[styles.homeBonusContainer, position === PlayersPosition.top ? styles.homeBonusContainerRight : styles.homeBonusContainerLeft]} >
                <Text style={styles.homeRuns}>{transferredPoints > 0 ? `+${transferredPoints}` : `${transferredPoints}`}</Text>
              </View>
            : null
          }
          <Text style={styles.runText}>{runs}/{wickets}</Text>
          <View style={styles.bottomStatContainer}>
            {
              tokens.map((token: Ludo_Token, index: number) => {
                return <TourneyTokenComponent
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
      :
          <View style={styles.fullSizeCentered}>
            <View style={styles[position + DummyStatsContainer]}>
              <View style={styles.bottomStatContainer}>
                {
                  tokens.map((token: Ludo_Token, index: number) => {
                    return <TourneyTokenComponent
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
            <FastImage source={description(colour)} resizeMode={'contain'} style={styles.dummyPlayerIcon} />
          </View>
      }
      {position === PlayersPosition.bottom ? 
        <View key={'seat' + position} style={[styles.seat, styles[position]]}>
          <FastImage source={description(colour)} resizeMode={'contain'} style={styles.playerIcon} />
        </View>
      : null}
      {position === PlayersPosition.bottom ? 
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
      : null}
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
    backgroundColor: "#1FAF59",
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
    backgroundColor: AppColors.palette.whiteColor,
    borderRadius: 4
  },
  bottomStatsContainer: {
    marginTop: "25%",
    alignItems: 'center',
    width: "100%",
    marginHorizontal: 11,
  },
  topDummyStatsContainer: {
    width: "100%",
    alignItems: 'center'
  },
  runText: {
    fontSize: 27,
    textTransform: "uppercase",
    fontFamily: "Anton-Regular",
    color: "#1a314d",
    textAlign: "center",
  },
  runs: {
    fontSize: 11,
    textTransform: "uppercase",
    fontWeight: "600",
    fontFamily: "Inter-SemiBold",
    color: "#1a314d",
    textAlign: "center",
    marginBottom: 8,
  },
  bottomStatContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingHorizontal: '5%',
    width: '100%',
    alignItems: 'center',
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
  dummyPlayerIcon: {
    height: "50%",
    width: "50%",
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
    color: "#fff",
    textAlign: "center"
  },
  fullSizeCentered: {
    width: "100%",
    height: "100%",
    justifyContent: 'center',
    alignItems: 'center'
  }
});

export default TourneyCricLudoUserHome
