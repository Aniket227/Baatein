import * as React from "react";
import { Image, StyleSheet, Text, View } from "react-native";
import { ImageConstants } from "../../constants/image-constants";
import { useSelector } from "react-redux";
import { RootState } from "../../store";

export const PowerplayImage = () => {
  const ballsCount = useSelector((state: RootState) => state.hcGameReducer.contest?.totalRounds) || 0;
  const overs = ballsCount / 6;

  return (
    <View style={styles.powerPlayText}>
      <Image style={styles.vectorIcon} resizeMode="cover" source={ImageConstants.POWER_PLAY} />
      <Text style={[styles.selectABall, styles.xRunsTypo]} adjustsFontSizeToFit>Select {overs > 1 ? "a Ball from each over" : "a Ball"} for</Text>
      <Text style={[styles.xRuns, styles.xRunsTypo]}>2X Runs</Text>
    </View>);
};

const styles = StyleSheet.create({
  xRunsTypo: {
    marginTop: 4,
    textShadowRadius: 4,
    textShadowOffset: {
      width: 0,
      height: 2
    },
    textShadowColor: "#5f80b2",
    textAlign: "center",
    color: "#fff",
    fontSize: 25
  },
  vectorIcon: {
    width: 199,
    height: 114
  },
  selectABall: {
    fontFamily: "Inter-Regular"
  },
  xRuns: {
    fontWeight: "700",
    fontFamily: "Inter-Bold"
  },
  powerPlayText: {
    width: "100%",
    alignItems: "center"
  }
});