import database from '@react-native-firebase/database';
import { isEmpty } from "lodash";
import { useEffect, useState } from "react";
import { ImageBackground, StyleSheet, Text, View } from "react-native";
import BackgroundTimer from 'react-native-background-timer';
import LinearGradient from "react-native-linear-gradient";
import { useSelector } from "react-redux";
import { ImageConstants } from "../../constants/image-constants";
import { RootState } from "../../store";
import { getSecondsLeftTimedContests } from '../../utils/common';
import { useTranslation } from 'react-i18next';


const MatchingSide = () => {

  const contest = useSelector((state: RootState) => state.hcGameReducer.contest);
  const limit = useSelector((state: RootState) => state.hcGameReducer.limit);
  const agentData = useSelector((state: RootState) => state.hcGameReducer.agentData);
  const [dummyNumber, setDummyNumber] = useState<string>('844*****05');
  const [timeleft, setTimeLeft] = useState<number>(0);
  const {t} = useTranslation()

  function changeNumber() {
    const newRandomNumber = (getRandomIntString(6, 9) + getRandomIntString(0, 9) + getRandomIntString(0, 9))
      + '*****'
      + (getRandomIntString(0, 9) + getRandomIntString(0, 9))
    setDummyNumber(newRandomNumber)
  }

  useEffect(() => {
    if (limit === -1 && isEmpty(contest)) {
      return;
    }

    if (isEmpty(contest)) {
      return;
    }
    let timerRef1 = 0;
    let timerRef2 = 0;

    if (contest?.isTimed) {
      const secondsToAdd = getSecondsLeftTimedContests(contest?.timerModSecond)
      if (secondsToAdd > 0) {
        setTimeLeft(secondsToAdd);
      } else {
        setTimeLeft(contest?.timerModSecond);
      }
    } else {
      if (limit > 0) {
        const timeLeft = limit - database().getServerTime().getTime();
        setTimeLeft(Math.floor(timeLeft / 1000));
      } else {
        return;
      }
    }

    timerRef1 = BackgroundTimer.setInterval(() => {
      setTimeLeft((_timeleft: number) => {
        const newTimeLeft = _timeleft - 1
        if (newTimeLeft === 0 && timerRef1) {
          BackgroundTimer.clearInterval(timerRef1);
          BackgroundTimer.clearInterval(timerRef2);
        }

        return newTimeLeft;
      })
    }, 1000);

    timerRef2 = BackgroundTimer.setInterval(() => {
      changeNumber();
    }, 100);
    return () => {
      BackgroundTimer.clearInterval(timerRef1);
      BackgroundTimer.clearInterval(timerRef2);
    }
  }, [contest, limit]);

  return (
    <LinearGradient style={styles.matchingSide} locations={[0, 1]} colors={['#1a51ac', '#f05060']} useAngle={true} angle={180}>
      <Text style={[styles.matchingYouWith, styles.textFlexBox]}>{t('waiting_for_agent', { name: agentData.name })}</Text>
      {timeleft > 0 ? (
        <View style={styles.player2}>
          <ImageBackground style={styles.opponentIcon} resizeMode="cover" source={ImageConstants.HC_TIMER_VIEW} >
            <Text style={styles.timer}>{Math.ceil(timeleft)}</Text>
          </ImageBackground>
          <LinearGradient style={styles.gradientPhoneNumber} locations={[0, 1]} colors={['#F15060', '#AB4451']}>
            <Text style={[styles.text, styles.textFlexBox]}>{dummyNumber}</Text>
          </LinearGradient>
        </View>
      ) : null}
    </LinearGradient>);
};

const styles = StyleSheet.create({
  textFlexBox: {
    textAlign: "center",
    color: "#fff"
  },
  opponentIcon: {
    width: 92,
    height: 92,
    alignItems: 'center',
    justifyContent: 'center'
  },

  text: {
    fontSize: 14,
    fontWeight: "600",
    fontFamily: "Inter-SemiBold",
  },
  gradientPhoneNumber: {
    width: 124,
    height: 28,
    marginTop: 4,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: "white",
    alignItems: 'center',
    justifyContent: 'center'
  },
  player2: {
    alignItems: "center"
  },
  matchingYouWith: {
    fontSize: 24,
    fontWeight: "500",
    fontFamily: "Inter-Medium",
    marginTop: 16
  },
  matchingSide: {
    flex: 1,
    width: "100%",
    height: "100%",
    overflow: "hidden",
    justifyContent: "center",
    backgroundColor: "transparent",
    alignItems: "center"
  },
  timer: {
    fontSize: 40,
    letterSpacing: 2,
    paddingBottom: 6,
    fontFamily: "Anton-Regular",
    color: "#fff",
    textAlign: "center"
  }
});

export default MatchingSide;


export function getRandomIntString(min: number, max: number) {
  min = Math.ceil(min); // Round up the minimum value
  max = Math.floor(max); // Round down the maximum value

  // The maximum is exclusive and the minimum is inclusive
  return (Math.floor(Math.random() * (max - min + 1)) + min).toString();
}

export function getRandomInt(min: number, max: number) {

  // The maximum is exclusive and the minimum is inclusive
  return (Math.floor(Math.random() * (max - min + 1)) + min);
}