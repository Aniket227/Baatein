import { useEffect, useRef, useState } from "react";
import { Image, ImageBackground, StyleSheet, Text, View } from "react-native";
import BackgroundTimer from 'react-native-background-timer';
import { useSelector } from "react-redux";
import { ImageConstants } from "../../constants/image-constants";
import { RootState } from "../../store";


const gameTips = [
  { title: "Match Rules", description: "Toss will decide who bats & bowls first" },
  { title: "Match Rules", description: "Both players will get X balls & Y Wickets when batting" },
  { title: "Winner", description: "Player who scores the most runs, wins the game!" }
];

const gameTipsPowerplay = [
  { title: "Match Rules", description: "Toss will decide who bats & bowls first" },
  { title: "Match Rules", description: "Both players will get X balls & Y Wickets when batting" },
  { title: "TIP", description: "Choose the Power-play Ball strategically, to maximise your runs" },
  { title: "Winner", description: "Player who scores the most runs, wins the game!" }
];

export const HcTips = () => {

  const rules = useSelector((state: RootState) => state.hcGameReducer.rules);
  const [tip, setTip] = useState<{ title: string, description: string } | undefined>(undefined);
  const totalTime = useRef<number>(0);

  useEffect(() => {
    let intervalId = 0
    if (rules) {
      intervalId = BackgroundTimer.setInterval(() => {
        totalTime.current = totalTime.current + 1;
        const caseVal = totalTime.current % 10
        switch (caseVal) {
          case 1:
            setTip(!rules.isPowerPlayContest ? gameTips[0] : gameTipsPowerplay[0]);
            break;
          case 4:
            let newTip = !rules.isPowerPlayContest ? gameTips[1] : gameTipsPowerplay[1];
            newTip.description = newTip.description.replace("X", rules.balls);
            newTip.description = newTip.description.replace("Y", rules.wickets);
            setTip(newTip);
            break;
          case 7:
            setTip(!rules.isPowerPlayContest ? gameTips[2] : gameTipsPowerplay[2]);
            break;
          case 9:
            if (rules.isPowerPlayContest) {
              setTip(gameTipsPowerplay[3]);
            }
            break;
        }
      }, 1000);
    }
    return () => {
      BackgroundTimer.clearInterval(intervalId);
    }
  }, [rules, totalTime.current])



  return (
    tip && rules ? (
      <View style={styles.groupParent}>
        <View style={styles.groupChild}>
          <ImageBackground
            style={styles.groupItem}
            resizeMode="cover"
            source={ImageConstants.HC_TIPS_RECT} >
            <View style={styles.rectangleGroup}>
              <Image style={styles.groupIcon} resizeMode="contain" source={ImageConstants.HC_TIPS} />
              <Text style={styles.winningTips}>{tip?.title}</Text>
            </View>
          </ImageBackground>
          <View style={[styles.rectangleGroup, styles.rectangleGroupFlexStart]}>
            <Text style={[styles.onePlayerWill, styles.winningTipsTypo]}> {tip?.description}</Text>
          </View>
        </View>
      </View>
    ) : null
  );
};

const styles = StyleSheet.create({
  winningTipsTypo: {
    textAlign: "left",
    fontFamily: "Inter-SemiBold",
    fontWeight: "600",
  },
  winningTipsPosition: {
    height: "100%"
  },
  groupChild: {
    shadowColor: "rgba(0, 0, 0, 0.25)",
    shadowOffset: {
      width: 0,
      height: 4
    },
    height: 52,
    width: '99%',
    shadowRadius: 4,
    elevation: 4,
    shadowOpacity: 1,
    borderRadius: 8,
    flexDirection: 'row',
    backgroundColor: "#1a51ac"
  },
  groupItem: {
    width: 94,
    height: 52,
    alignItems: 'center',
    justifyContent: 'center'
  },
  onePlayerWill: {
    fontSize: 13,
    color: "#fff",
    height: 34,
  },
  groupInner: {
    height: "120%",
    width: "121.31%",
    borderRadius: 6,
    backgroundColor: "#055ab0",
    display: "none",
  },
  groupIcon: {
    height: 20,
    width: 14,
    maxWidth: "100%",
    overflow: "hidden",
    maxHeight: "100%"
  },
  tips: {
  },
  winningTips: {
    width: 44,
    marginLeft: 3,
    flexWrap: 'wrap',
    fontSize: 11,
    color: "#055ab0",
    textAlign: "left",
    fontFamily: "Inter-SemiBold",
    fontWeight: "600",

  },
  rectangleGroup: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row'
  },
  rectangleGroupFlexStart: {
    justifyContent: 'flex-start'
  },
  groupWrapper: {
    height: "48.08%",
    width: "18.37%",
    backgroundColor: 'pink'
  },
  groupParent: {
    bottom: 14,
    height: '10%',
    width: "95%",
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    position: "absolute",
  }
});

