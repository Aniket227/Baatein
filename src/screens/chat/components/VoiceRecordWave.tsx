import React, { useEffect } from "react";
import { View, StyleSheet } from "react-native";
import Animated, {
  SharedValue,
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  Easing,
  withRepeat,
  withSequence,
  cancelAnimation,
} from "react-native-reanimated";
import { palette } from "../../../theme/palette";

const BAR_COUNT = 30;
const MAX_HEIGHT = 28;
const MAX_BAR_HEIGHT = MAX_HEIGHT * 0.9; // Max full bar height
const MIN_HEIGHT = 4;
const BAR_WIDTH = 2.5;
const DOT_SIZE = 2.5;
const SPACING = 2;
const BAR_TRANSITION_DURATION = 100;

export default function VoiceRecordWave({ metering }: { metering?: number }) {
  // Single shared values for bar heights (avoids calling useSharedValue in a loop - fixes connectAnimatedNodes crash)
  const fromHeights = useSharedValue<number[]>(Array.from({ length: BAR_COUNT }, () => MIN_HEIGHT));
  const toHeights = useSharedValue<number[]>(Array.from({ length: BAR_COUNT }, () => MIN_HEIGHT));
  const transitionProgress = useSharedValue(1);
  const pulse = useSharedValue(1);

  useEffect(() => {
    pulse.value = withRepeat(
      withSequence(
        withTiming(1.4, { duration: 1000, easing: Easing.inOut(Easing.ease) }),
        withTiming(1, { duration: 1000, easing: Easing.inOut(Easing.ease) })
      ),
      -1,
      false
    );
    return () => {
      cancelAnimation(pulse);
      cancelAnimation(transitionProgress);
    };
  }, []);

  useEffect(() => {
    if (metering === undefined || metering === null) return;

    let rawHeight = MIN_HEIGHT;
    if (metering > -70) {
      const normalized = (metering + 70) / 64;
      rawHeight = MIN_HEIGHT + normalized * (MAX_BAR_HEIGHT - MIN_HEIGHT);
    }

    const oldTo = toHeights.value;
    fromHeights.value = oldTo;
    toHeights.value = [...oldTo.slice(1), rawHeight];
    transitionProgress.value = 0;
    transitionProgress.value = withTiming(1, {
      duration: BAR_TRANSITION_DURATION,
      easing: Easing.out(Easing.quad),
    });
  }, [metering]);

  return (
    <View style={styles.container}>
      <View style={styles.barsContainer}>
        {Array.from({ length: BAR_COUNT }, (_, index) => (
          <CenteredBar
            key={index}
            index={index}
            fromHeights={fromHeights}
            toHeights={toHeights}
            transitionProgress={transitionProgress}
            pulse={pulse}
          />
        ))}
      </View>
    </View>
  );
}

const CenteredBar = ({
  index,
  fromHeights,
  toHeights,
  transitionProgress,
  pulse,
}: {
  index: number;
  fromHeights: SharedValue<number[]>;
  toHeights: SharedValue<number[]>;
  transitionProgress: SharedValue<number>;
  pulse: SharedValue<number>;
}) => {
  const animatedStyle = useAnimatedStyle(() => {
    const from = fromHeights.value[index] ?? MIN_HEIGHT;
    const to = toHeights.value[index] ?? MIN_HEIGHT;
    const fullHeight = from + (to - from) * transitionProgress.value;
    const isSilent = fullHeight <= MIN_HEIGHT + 1;
    const displayHeight = isSilent ? MIN_HEIGHT * pulse.value : fullHeight;
    const halfHeight = displayHeight / 2;

    return {
      height: displayHeight,
      width: isSilent ? DOT_SIZE : BAR_WIDTH,
      borderRadius: isSilent ? DOT_SIZE / 2 : 1.5,
      marginHorizontal: SPACING / 2,
      marginTop: halfHeight,
      marginBottom: halfHeight,
      backgroundColor: palette.purpleColor,
    };
  });

  return <Animated.View style={[styles.barWrapper, animatedStyle]} />;
};

const styles = StyleSheet.create({
  container: {
    height: MAX_HEIGHT,
    justifyContent: "center",
  },
  barsContainer: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",         // Align all bars to center vertically
    justifyContent: "center",
    paddingHorizontal: 8,
  },
  barWrapper: {
    backgroundColor: "transparent",
  },
});