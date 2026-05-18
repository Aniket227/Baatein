import React, { useMemo } from "react";
import { View, Text, StyleSheet } from "react-native";
import { fonts } from "../../../utils/fonts";
import { RootState, useAppSelector } from "../../../store";

export const ChatDateDivider = ({ date }:any) => {
const isHindiEnabled = useAppSelector((state: RootState) => state.developerOptions.isHindiEnabled);
const styles = useMemo(() => createStyles(), [isHindiEnabled]);
return (
  <View style={styles.container}>
    <Text style={styles.text}>{date}</Text>
  </View>
);
};

const createStyles = () => StyleSheet.create({
  container: {
    alignItems: "center",
    marginVertical: 10,
  },
  text: {
    backgroundColor: "#B4BDB680",
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 7,
    fontSize: 12,
    color: "#00000099",
    fontFamily: fonts.semibold()
  },
});
