import * as React from "react";
import { StyleSheet, View } from "react-native";

const Rejoin = () => {
  return <View style={styles.rejoinCtaChild} />;
};

const styles = StyleSheet.create({
  rejoinCtaChild: {
    position: "absolute",
    top: 0,
    left: 0,
    borderRadius: 4,
    backgroundColor: "#109c39",
    width: 212,
    height: 40,
  },
});

export default Rejoin;
