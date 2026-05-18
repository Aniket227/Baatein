import { StackActions, useNavigation } from "@react-navigation/core";
import LottieView from "lottie-react-native";
import { useEffect, useState } from "react";
import { Image, StyleSheet, Text, View } from "react-native";
import BackgroundTimer from 'react-native-background-timer';
import LinearGradient from "react-native-linear-gradient";
import * as Progress from 'react-native-progress';
import { useSelector } from "react-redux";
import { SCREEN_HEIGHT, SCREEN_WIDTH } from "../../components/constants/Constants";
import { ImageConstants } from "../../constants/image-constants";
import { RootState, useAppDispatch } from "../../store";
import { AppColors } from "../../theme/colors";
import { HC_GAME_STATE } from "../action/hc-game-action-types";
import { fetchWalletBalance } from "../../store/slices/walletSlice";

export const Messaging = () => {
  const authUid = useSelector((state: RootState) => state.user.authUid);
  const gameState = useSelector((state: RootState) => state.hcGameReducer.gameState);
  const currentRound = useSelector((state: RootState) => state.hcGameReducer.currentRound);
  const currentBatsman = useSelector((state: RootState) => state.hcGameReducer.currentBatsman);
  const powerplayData = useSelector((state: RootState) => state.hcGameReducer.powerplayData);

  const myBatting = currentBatsman === authUid

  const getTableFilledState = () => {
    return (
      <Text style={styles.opponentMatched}>{`Opponent\nMatched`}</Text>
    );
  }

  const getTossState = () => {
    return (
      <View style={styles.container}>
        <Image source={ImageConstants.HC_TOSS_TITLE} style={styles.tossTitle} resizeMode="contain" />
        <View style={styles.batbowlContainer}>
          <LottieView source={ImageConstants.HC_TOSS} style={styles.tossGif} resizeMode="contain" autoPlay loop />
        </View>
      </View>
    );
  }

  const renderBasedOnState = () => {
    switch (gameState) {
      case HC_GAME_STATE.tableFilled:
        return getTableFilledState();
      case HC_GAME_STATE.toss:
        return getTossState();
      case HC_GAME_STATE.finished:
      case HC_GAME_STATE.winningDisbursed:
        return <GameOverComponent />
      case HC_GAME_STATE.running:
        const currentBall = currentRound <= 6 ? currentRound : ((currentRound % 6) + 1)
        const currentOver = Math.ceil(currentRound / 6);
        const isPowerPlayBall = powerplayData && currentBatsman ? (powerplayData[currentBatsman] || {})[currentOver] === currentBall : false

        return isPowerPlayBall
          ? (
            <>
              {
                myBatting
                  ? <Image source={ImageConstants.HC_2X_ROUND} style={styles.image2x} resizeMode="contain" />
                  : <Image source={ImageConstants.HC_2X_ROUND_OPPONENT} style={styles.image2x} resizeMode="contain" />
              }
            </>
          )
          : null
      default:
        return null;
    }
  }
  return renderBasedOnState();
}

const GameOverComponent = () => {
  const navigation = useNavigation();
  // const dispatch = useDispatch();
  const dispatch = useAppDispatch();
  const [progress, setProgress] = useState(0.1);
  const users = useSelector((state: RootState) => state.hcGameReducer.users);
  const gameState = useSelector((state: RootState) => state.hcGameReducer.gameState);
  const { authUid } = useSelector((state: RootState) => state.user);

  useEffect(() => {
    if (progress < 1) {
      const timerRef = BackgroundTimer.setTimeout(() => {
        setProgress((_progress: number) => {
          const newProgress = _progress + 0.1
          if (newProgress >= 1 && timerRef && (!isNaN(users?.[authUid]?.winnings || gameState === HC_GAME_STATE.winningDisbursed))) {
            BackgroundTimer.clearTimeout(timerRef)
            dispatch(fetchWalletBalance(false));
          }
          return newProgress
        })
      }, 100)
    }
  }, [progress, users?.[authUid]?.winnings, gameState])


  return <View style={styles.rectangleView} >
    <Image source={ImageConstants.HC_GAME} style={styles.imageGame} />
    <Image source={ImageConstants.HC_OVER} style={styles.imageOver} />
    <View style={{ marginTop: 30, height: 8, width: SCREEN_WIDTH * 0.56 }}>
      <LinearGradient style={styles.timerPosition} locations={[0, 1]} colors={['#febb31', '#fb7201']} useAngle={true} angle={90} />
      <Progress.Bar
        borderColor={AppColors.palette.transparent}
        color={'#e8e8e8'}
        height={8}
        style={{ height: 8, width: SCREEN_WIDTH * 0.56, transform: [{ scaleX: -1 }] }}
        progress={1 - progress}
        unfilledColor={AppColors.palette.transparent}
        width={SCREEN_WIDTH * 0.56}
      />
      <Text style={styles.calculatingWinnings}>Calculating winnings</Text>
    </View>
  </View>
}

const styles = StyleSheet.create({
  calculatingWinnings: {
    marginTop: 5,
    fontSize: 12,
    fontWeight: "700",
    fontFamily: "Inter-Bold",
    color: "rgba(255, 255, 255, 0.7)",
    textAlign: "center",
    width: 256
  },
  timerPosition: {
    height: 8,
    borderRadius: 8,
    position: 'absolute',
    left: 0,
    width: SCREEN_WIDTH * 0.56
  },
  container: {
    width: "100%",
    alignItems: "center"
  },
  opponentMatched: {
    fontSize: 24,
    fontWeight: "600",
    fontFamily: "Inter-SemiBold",
    color: "#fff",
    textAlign: "center"
  },
  battingIcon: {
    height: 217,
    minWidth: 120,
    marginLeft: -70
  },
  tossGif: {
    width: "100%",
    height: 220,
    alignSelf: "center"
  },
  bowlingIcon: {
    height: 70,
    width: 70,
    borderRadius: 35,
    borderWidth: 3,
    borderColor: "white"
  },
  batbowlContainer: {
    flexDirection: "row",
    width: "100%",
    alignItems: "center",
    marginTop: 10
  },
  tossTitle: {
    width: 115,
    height: 49
  },
  rectangleView: {
    backgroundColor: "#1c52ac",
    width: "100%",
    height: SCREEN_HEIGHT * 0.3,
    marginTop: '10%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  image2x: { width: 265, height: 96 },
  imageGame: { width: '41.6%', height: 57, },
  imageOver: { width: '38.6%', height: 58, }

});
