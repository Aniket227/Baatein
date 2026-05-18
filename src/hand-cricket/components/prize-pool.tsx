import * as React from "react";
import { Image, StyleSheet, Text, View } from "react-native";
import { useSelector } from "react-redux";
import { ImageConstants } from "../../constants/image-constants";
import { RootState } from "../../store";

const PrizePool = () => {
  const prizePool = useSelector((state: RootState) => state.hcGameReducer.prizePool);
  return (
    prizePool > 0 ?
    <View style={styles.container}>
      <Image style={styles.imageStyle} source={ImageConstants.COINS_STACK} />
      <Text style={styles.prizePool100Container}>
        <Text style={styles.prizePool}>Prize Pool</Text>
        <Text style={styles.text}>
          <Text style={styles.text1}>{` `}</Text>
          <Text style={styles.text2}>₹{prizePool}</Text>
        </Text>
      </Text>
    </View> : null
    );
};

const styles = StyleSheet.create({
  imageStyle: {
    height: 16,
    width: 18,
    marginRight: 10
  },
  container: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#1B4B9B",
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderBottomLeftRadius: 5,
    borderBottomEndRadius: 5,
    borderTopLeftRadius: 18,
    borderTopRightRadius: 18,
    minWidth: 150,
    maxWidth: 200
  },
  prizePool: {
    fontSize: 11,
    fontFamily: "Inter-Regular"
  },
  text1: {
    fontWeight: "600",
    fontFamily: "Inter-SemiBold"
  },
  text2: {
    fontWeight: "700",
    fontFamily: "Inter-Bold"
  },
  text: {
    fontSize: 13
  },
  prizePool100Container: {
    color: "#fff",
    textAlign: "center"
  }
});

export default PrizePool;
