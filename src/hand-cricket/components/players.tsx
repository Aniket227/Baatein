import { firebase } from "@react-native-firebase/auth";
import { isEmpty } from "lodash";
import { useCallback, useEffect, useMemo } from "react";
import { Image, ImageBackground, StyleSheet, Text, View } from "react-native";
import LinearGradient from "react-native-linear-gradient";
import { useDispatch, useSelector } from "react-redux";
import { SCREEN_WIDTH } from "../../components/constants/Constants";
import { ImageConstants } from "../../constants/image-constants";
import { RootState } from "../../store";
import { AppColors } from "../../theme/colors";
import { FONT_WEIGHT, Typography } from "../../theme/typography";
import { Overs } from "./overs";
interface PlayerProps {
  isYou: boolean;
}

export const Player = (props: PlayerProps) => {
  const myAuthId = useSelector((state: RootState) => state.user.authUid);
  const score = useSelector((state: RootState) => state.hcGameReducer.score);
  const ballbyBallData = useSelector((state: RootState) => state.hcGameReducer.ballByBallData);
  const bowlingBallByBallData = useSelector((state: RootState) => state.hcGameReducer.bowlingBallByBallData);
  const contest = useSelector((state: RootState) => state.hcGameReducer.contest);
  const currentBatsman = useSelector((state: RootState) => state.hcGameReducer.currentBatsman);
  const opponentUserId = useSelector((state: RootState) => state.hcGameReducer.opponentUserId);
  const currentRound = useSelector((state: RootState) => state.hcGameReducer.currentRound);
  const powerplayData = useSelector((state: RootState) => state.hcGameReducer.powerplayData);
  const users = useSelector((state: RootState) => state.hcGameReducer.users) || {};
  const playerUserId = props.isYou ? myAuthId : opponentUserId;
  const currentOver = Math.ceil(currentRound / 6);
  const rules = useSelector((state: RootState) => state.hcGameReducer.rules);


  const getRuns = useMemo(() => {
    if (!score || isEmpty(playerUserId) || isEmpty(score) || isEmpty(score[playerUserId || ''])) {
      return 0;
    }
    const runs = score[playerUserId].runs;
    return runs;
  }, [score, playerUserId]);

  const wicketIcons = useCallback(() => {
    if (rules?.wickets < 2) return null
    return (new Array(rules?.wickets || 0).fill(null)).map((nullVariable, index) => <Image
      key={'wicketIcon' + index}
      source={(score || {})[playerUserId]?.outs - index >= 1 ? ImageConstants.HC_RED_WICKETS : ImageConstants.HC_BLUE_WICKETS
      }
      style={[styles.wicketIcons, props.isYou ? styles.wicketIconsGapRight : styles.wicketIconsGapLeft]}
    />
    )
  }, [(score || {})[playerUserId]?.outs]);

  const getMissedChancesUI = () => {
    return (
      <View style={styles.missedChancesContainer}>
        <View>
          <Text style={styles.turnMissed}>Turn</Text>
          <Text style={styles.turnMissed}>Missed</Text>
        </View>
        <View style={styles.turnMissedFirstContainer}>
          <Text style={styles.turnMissedFirst}>1st</Text>
        </View>
        <View style={score && score[playerUserId]?.missedChances > 1 ? styles.turnMissedActiveGameOverColorContainer : styles.turnMissedGameOverContainer}>
          <Text style={score && score[playerUserId]?.missedChances > 1 ? styles.turnMissedActiveGameOverColor : styles.turnMissedGameOver}>{`Game\nOver`}</Text>
        </View>
      </View>
    )
  }

  const lastWicketAlert = (rules?.wickets - (score || {})[playerUserId]?.outs === 1) ? 'Last wicket!' : rules?.wickets + ' Wickets'
  const showWickets = playerUserId === currentBatsman && rules?.wickets > 1
  return props.isYou
    ? (
      <View style={styles.mainContainer}>
        <View style={styles.upperContainer}>
          {
            showWickets
              ? <View style={styles.wicketsContainerLeft}>
                <Text style={styles.wicketAlert}>
                  {lastWicketAlert}
                </Text>
                <View style={styles.wicketIconsLeft}>
                  {wicketIcons()}
                </View>
              </View>
              : null
          }
          <ImageBackground source={ImageConstants.HC_NAME_TAG_BLUE} style={styles.avatarLabel}>
            <Text style={[styles.textTypo2]}>You</Text>
            {
              !isEmpty(currentBatsman)
                ? <Image
                  resizeMode="stretch"
                  source={currentBatsman === myAuthId ? ImageConstants.HC_BATTING : ImageConstants.HC_BOWLING}
                  style={[currentBatsman === myAuthId ? [styles.scoreBat,{right:-4}] : styles.scoreBowl, {
                    transform: [
                      { scaleX: -1 }
                    ]
                  }]} />
                : null
            }
          </ImageBackground>
          <LinearGradient style={[styles.blueAvatar, getRuns ? { justifyContent: 'center' } : {}]} locations={[-110, 1]} colors={['rgba(71, 124, 227, 1)', 'rgba(39, 68, 125, 1)']} useAngle={true} angle={180} >
            {getRuns
              ? <Text style={styles.textTypo1}>{`${getRuns}\n`}
                <Text style={styles.runsTypo1}>Runs</Text>
              </Text>
              : <Image source={ImageConstants.HC_PLAYER_BLUE} />
            }
          </LinearGradient>
        </View>
        <View style={styles.lowerContainer}>
          {currentBatsman === myAuthId && <Overs isBatting={currentBatsman === myAuthId} ballsCount={contest?.totalRounds || 0} currentBall={currentRound <= 6 ? currentRound : ((currentRound % 6) + 1)} currentOver={currentOver} ballsDataArray={!isEmpty(ballbyBallData) && !isEmpty(ballbyBallData[playerUserId]) ? ballbyBallData[playerUserId] : []} powerplayBalls={powerplayData ? powerplayData[playerUserId] : {}} />}
          {currentBatsman != myAuthId && <Overs  isBatting={currentBatsman === myAuthId} ballsCount={contest?.totalRounds || 0} currentBall={currentRound <= 6 ? currentRound : ((currentRound % 6) + 1)} currentOver={currentOver} ballsDataArray={!isEmpty(bowlingBallByBallData) && !isEmpty(bowlingBallByBallData[playerUserId]) ? bowlingBallByBallData[playerUserId] : []} powerplayBalls={powerplayData ? powerplayData[playerUserId] : {}} />}
          {/* {roundStatus === HC_ROUND_STATE.results.toString() && roundMoves && roundMoves[myAuthId] === 0 ? <Image source={ImageConstants.HC_MISSED} style={styles.missedImageStyle} resizeMode="contain" /> : null} */}
          {score && score[playerUserId]?.missedChances > 0 ? getMissedChancesUI() : null}
        </View>
      </View >
    )
    : (
      <View style={styles.mainContainer}>
        <View style={styles.upperContainer}>
          {showWickets
            ? <View style={styles.wicketsContainerRight}>
              <Text style={styles.wicketAlert}>
                {lastWicketAlert}
              </Text>
              <View style={styles.wicketIconsRight}>
                {wicketIcons()}
              </View>
            </View>
            : null
          }
          <ImageBackground source={ImageConstants.HC_NAME_TAG_RED} style={styles.avatarLabelRight}>
            <Text style={[styles.textTypo2]}>{users[opponentUserId]?.displayName}</Text>
            {
              !isEmpty(currentBatsman)
                ? <Image
                  resizeMode="stretch"
                  source={currentBatsman === myAuthId ? ImageConstants.HC_BOWLING : ImageConstants.HC_BATTING}
                  style={currentBatsman === myAuthId ? [styles.scoreBowl, {
                    left: -2
                  }] : [styles.scoreBat, {
                    left:-4
                  }]} />
                : null
            }
          </ImageBackground>
          <LinearGradient style={[styles.redAvatar, getRuns ? { justifyContent: 'center' } : {}]} locations={[-110, 1]} colors={['rgba(241, 80, 96, 1)', 'rgba(183, 45, 63, 1)']} useAngle={true} angle={180} >
            {getRuns
              ? <Text style={styles.textTypo1}>{`${getRuns}\n`}
                <Text style={styles.runsTypo1}>Runs</Text>
              </Text>
              : <Image style={{ width: 30, height: 38 }} source={ImageConstants.HC_PLAYER_RED} />
            }
          </LinearGradient>
        </View>
        <View style={styles.lowerContainer}>
          {currentBatsman == playerUserId && <Overs isBatting={currentBatsman == playerUserId} isRightSideView ballsCount={contest?.totalRounds || 0} currentBall={currentRound <= 6 ? currentRound : ((currentRound % 6) + 1)} currentOver={currentOver} ballsDataArray={!isEmpty(ballbyBallData) && !isEmpty(ballbyBallData[playerUserId]) ? ballbyBallData[playerUserId] : []} powerplayBalls={powerplayData ? powerplayData[playerUserId] : {}} />}
          {currentBatsman !== playerUserId && <Overs isBatting={currentBatsman == playerUserId} isRightSideView ballsCount={contest?.totalRounds || 0} currentBall={currentRound <= 6 ? currentRound : ((currentRound % 6) + 1)} currentOver={currentOver} ballsDataArray={!isEmpty(bowlingBallByBallData) && !isEmpty(bowlingBallByBallData[playerUserId]) ? bowlingBallByBallData[playerUserId] : []} powerplayBalls={powerplayData ? powerplayData[playerUserId] : {}} />}
          {/* {roundStatus === HC_ROUND_STATE.results.toString() && roundMoves && roundMoves[opponentUserId] === 0 ? <Image source={ImageConstants.HC_MISSED} style={styles.missedImageStyle} resizeMode="contain" /> : null} */}
          {score && score[playerUserId]?.missedChances > 0 ? getMissedChancesUI() : null}
        </View>
      </View>
    )
}

const styles = StyleSheet.create({
  avatarLabel: { width: 107, height: 20, marginLeft: '20%', marginBottom: 4, justifyContent: 'center', overflow: 'visible' },
  avatarLabelRight: { width: 107, height: 20, marginLeft: '13%', marginBottom: 4, justifyContent: 'center', overflow: 'visible' },
  blueAvatar: {
    alignItems: 'center',
    justifyContent: 'flex-end',
    height: 45,
    width: 45,
    borderRadius: 22.5,
    borderWidth: 1,
    borderColor: "white",
    position: 'absolute',
    left: 0,
    top: 0,
  },
  redAvatar: {
    alignItems: 'center',
    justifyContent: 'flex-end',
    height: 45,
    width: 45,
    borderRadius: 22.5,
    borderWidth: 1,
    borderColor: "white",
    position: 'absolute',
    right: 0,
    top: 0
  },
  upperContainer: { height: 46, justifyContent: 'flex-end', overflow: 'visible' },
  lowerContainer: { marginTop: 5 },
  mainContainer: { width: 0.4 * SCREEN_WIDTH, overflow: 'visible' },
  scoreBat: { height: 40, width: 35, position: 'absolute', top: '-75%' },
  scoreBowl: {
    height: 15,
    width: 15,
    position: 'absolute',
    right: -2,
    borderRadius: 30,
    borderWidth: 1.5,
    borderColor: 'white',
  },
  textTypo2: {
    width: '100%',
    marginLeft: 20,
    color: "#fff",
    fontFamily: "Inter-SemiBold",
    fontWeight: "600",
    fontSize: 10,
  },
  battingIconPosition: {
    height: 40,
    width: 35,
    left: 110,
    top: 6,
    position: "absolute"
  },
  player1IconPosition: {
    height: 45,
    width: 45,
    left: 0,
    top: 0,
    position: "absolute"
  },
  runsTypo: {
    top: 32,
    textTransform: "uppercase",
    fontSize: 7,
    textAlign: "center",
    fontFamily: "Inter-SemiBold",
    fontWeight: "600",
    position: "absolute"
  },
  textTypo: {
    fontFamily: "Inter-Bold",
    fontWeight: "700",
    fontSize: 9,
    left: 7,
    textAlign: "center",
    zIndex: 1,
    color: "#fff",
    position: "absolute"
  },
  playerLayout: {
    height: 73,
    width: 144
  },
  containerLayout: {
    borderRadius: 4,
    left: 0,
    top: 0,
    height: 20,
    width: 107,
    position: "absolute"
  },
  bowlingIconPosition: {
    height: 15,
    width: 15,
    left: 120,
    top: 24,
    position: "absolute"
  },
  runsContainerLayout: {
    zIndex: 0,
    height: 45,
    width: 45
  },
  textTypo1: {
    textAlign: "center",
    fontSize: 18,
    color: "#fff",
    fontFamily: "Inter-SemiBold",
    fontWeight: "600"
  },
  runsTypo1: {
    textTransform: "uppercase",
    fontSize: 7,
    textAlign: "center",
    color: "#fff",
    fontFamily: "Inter-SemiBold",
    fontWeight: "600"
  },
  singleIconPosition: {
    height: 39,
    width: 29,
    left: 8,
    top: 7,
    position: "absolute"
  },
  overSpaceBlock: {
    marginTop: 8,
    flexDirection: "row"
  },
  ball1ContainerLayout: {
    width: 20,
    zIndex: 0,
    height: 20
  },
  wPosition: {
    left: 5,
    fontFamily: "Inter-Bold",
    fontWeight: "700",
    fontSize: 9,
    top: 5,
    textAlign: "center",
    zIndex: 1,
    color: "#fff",
    position: "absolute"
  },
  text: {
    left: 20,
    textAlign: "left"
  },
  player1PhNumber: {
    top: 22,
    left: 29,
    height: 20,
    width: 107,
    position: "absolute"
  },
  battingIconLeft: {
    display: "none"
  },
  player1Runs: {
    top: 8,
    alignItems: "center",
    zIndex: 1,
    left: 13,
    position: "absolute"
  },
  player1IconWithRuns: {
    flexDirection: "row"
  },
  runs1: {
    color: "#30549a",
    left: 13,
    top: 32
  },
  player1IconNoRuns: {
    display: "none"
  },
  player11: {
    height: 46,
    width: 144
  },
  text2: {
    top: 5,
    fontFamily: "Inter-Bold",
    fontWeight: "700",
    fontSize: 9,
    left: 7
  },
  ball2: {
    marginLeft: 4
  },
  text5: {
    display: "none",
    fontFamily: "Inter-Bold",
    fontWeight: "700",
    fontSize: 9,
    left: 7,
    top: 6
  },
  player2PhContainer: {
    transform: [
      {
        rotate: "180deg"
      }
    ]
  },
  text7: {
    left: 84,
    textAlign: "right",
    transform: [
      {
        rotate: "180deg"
      }
    ]
  },
  bowlingIcon1: {
    transform: [
      {
        rotate: "180deg"
      }
    ],
    display: "none"
  },
  battingIconLeft1: {
    transform: [
      {
        rotate: "180deg"
      }
    ]
  },
  player2RunsContainer: {
    transform: [
      {
        rotate: "180deg"
      }
    ]
  },
  text8: {
    transform: [
      {
        rotate: "180deg"
      }
    ]
  },
  runs2: {
    transform: [
      {
        rotate: "180deg"
      }
    ]
  },
  player2RunsContainer1: {
    transform: [
      {
        rotate: "180deg"
      }
    ]
  },
  singlePlayerIcon1: {
    transform: [
      {
        rotate: "180deg"
      }
    ]
  },
  runs3: {
    left: 33,
    color: "#b72d3f",
    transform: [
      {
        rotate: "180deg"
      }
    ]
  },
  ball1Container1: {
    transform: [
      {
        rotate: "180deg"
      }
    ]
  },
  ball2Container1: {
    transform: [
      {
        rotate: "180deg"
      }
    ]
  },
  ball3Container1: {
    transform: [
      {
        rotate: "180deg"
      }
    ]
  },
  ball4Container1: {
    transform: [
      {
        rotate: "180deg"
      }
    ]
  },
  w1: {
    display: "none"
  },
  ball5Container1: {
    transform: [
      {
        rotate: "180deg"
      }
    ]
  },
  ball6Container1: {
    transform: [
      {
        rotate: "180deg"
      }
    ]
  },
  player2Over: {
    justifyContent: "flex-end",
    transform: [
      {
        rotate: "180deg"
      }
    ]
  },
  player2: {
    marginLeft: 48,
    transform: [
      {
        rotate: "180deg"
      }
    ]
  },
  players: {
    flex: 1,
    width: "100%",
    justifyContent: "center",
    flexDirection: "row"
  },
  missedImageStyle: {
    width: 69,
    height: 20,
    marginTop: 5,
    alignSelf: "center"
  },
  wicketsContainerLeft: { position: 'absolute', left: '33%', top: '-32%' },
  wicketsContainerRight: { position: 'absolute', right: '33%', top: '-32%' },
  wicketAlert: {
    fontSize: 10,
    fontWeight: "600",
    fontFamily: "Inter-SemiBold",
    color: '#fff'
  },
  wicketIconsLeft: { flexDirection: 'row' },
  wicketIconsRight: { flexDirection: 'row', justifyContent: 'flex-end' },
  wicketIcons: { height: 16, width: 16 },
  wicketIconsGapRight: { marginRight: 4 },
  wicketIconsGapLeft: {
    marginLeft: 4
  },
  turnMissed: {
    fontSize: 10,
    fontWeight: FONT_WEIGHT.SEMI_BOLD,
    fontFamily: Typography.interSemiBold,
    color: AppColors.palette.lightBlack,
    textAlign: "left"
  },
  turnMissedFirstContainer: {
    height: 28,
    width: 28,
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
    height: 28,
    width: 28,
    borderRadius: 14,
    borderColor: AppColors.palette.transparent,
    backgroundColor: AppColors.palette.gainsboroColor,
    justifyContent: "center",
    alignItems: "center"
  },
  turnMissedGameOver: {
    fontSize: 7,
    fontWeight: FONT_WEIGHT.SEMI_BOLD,
    fontFamily: Typography.interSemiBold,
    color: AppColors.palette.lightBlack,
    textAlign: "center",
  },
  turnMissedActiveGameOverColorContainer: {
    height: 28,
    width: 28,
    borderRadius: 14,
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
    backgroundColor: AppColors.palette.whiteColor,
    borderRadius: 4,
    paddingVertical: 8,
    paddingHorizontal: 8,
    justifyContent: "space-between",
    marginHorizontal: 3,
    marginVertical: 5,
    flexDirection: "row",
    alignItems: "center"
  }
});
