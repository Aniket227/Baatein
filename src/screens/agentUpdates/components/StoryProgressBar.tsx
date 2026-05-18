import React from "react";
import { View, StyleSheet } from "react-native";
import Animated, { useAnimatedStyle } from "react-native-reanimated";
import { palette } from "../../../theme/palette";

interface Props {
  index: number;
  currentIndex: number;
  progress: any;
}

export const StoryProgressBar = ({ index, currentIndex, progress }: Props) => {
  const animatedStyle = useAnimatedStyle(() => {
    if (index < currentIndex) {
      return { width: "100%" };
    }
    if (index === currentIndex) {
      return { width: `${progress.value * 100}%` };
    }
    return { width: "0%" };
  });

  return (
    <View style={styles.track}>
      <Animated.View style={[styles.fill, animatedStyle]} />
    </View>
  );
};

const styles = StyleSheet.create({
  track: {
    flex: 1,
    height: 3,
    backgroundColor: "#FFFFFF4D",
    borderRadius: 2,
    overflow: "hidden",
  },
  fill: {
    height: "100%",
    backgroundColor: palette.whiteColor,
  },
});
