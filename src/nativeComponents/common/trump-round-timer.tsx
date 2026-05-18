import React from 'react';
import { StyleSheet, Text, View, ViewStyle } from 'react-native';
import NativeTimerView from '../../nativeComponents/TimerView';
import { isAndroid } from '../../utils/common';
import { CountdownCircleTimer } from 'react-native-countdown-circle-timer';
import { palette } from '../../theme/palette';
import { FONT_WEIGHT } from '../../theme/typography';

interface ITrumpRoundTimer {
  duration: number;
  startTimer: boolean;
  nativeStyle: ViewStyle;
  onTimerEnd: () => void;
  onTimerRed?: () => void;
}

export default function TrumpRoundTimer(props: ITrumpRoundTimer) {
  const { duration, nativeStyle, onTimerEnd, onTimerRed, startTimer } = props;
  return isAndroid() ? (
    <CountdownCircleTimer
      size={40}
      strokeWidth={3}
      trailColor={palette.transparent}
      rotation="counterclockwise"
      isPlaying={startTimer}
      duration={duration}
      colors={['#F7B801', '#A30000', '#A30000']}
      colorsTime={[duration, 5, 0]}
      onComplete={onTimerEnd}
      onUpdate={(remainingTime: number) => {
        if (remainingTime === 5) onTimerRed && onTimerRed();
      }}
    >
      {({ remainingTime, color }) => <Text style={[styles.timerTextStyle, { color: color }]}>{remainingTime}</Text>}
    </CountdownCircleTimer>
  ) : (
    <NativeTimerView
      duration={duration}
      startTimer={startTimer}
      style={nativeStyle}
      onTimerEnd={onTimerEnd}
      onTimerRed={onTimerRed}
    />
  );
}

const styles = StyleSheet.create({
  timerTextStyle: {
    fontSize: 15,
    fontWeight: FONT_WEIGHT.SEMI_BOLD,
  },
});
