import React, { useEffect, useRef, useState } from 'react';
import { Text, TextStyle, ViewStyle } from 'react-native';
import NativeCountdownTimerView from '../CountdownTimer';
import { isAndroid } from '../../utils/common';

interface ITrumpCountdownTimer {
  onCountdownDone: () => void;
  style: TextStyle;
  nativeStyle: ViewStyle;
  duration: number;
  startTimer: boolean;
  showTimer: boolean;
  useNative?: boolean;
  postText?: string;
}

export default function TrumpCountdownTimer(props: ITrumpCountdownTimer) {
  const { onCountdownDone, style, duration, startTimer, nativeStyle, showTimer, useNative = true, postText } = props;
  const timer = useRef<NodeJS.Timer | undefined>(undefined);
  const [timeLeft, setTimeLeft] = useState<number>(duration);

  useEffect(() => {
    setTimeLeft(duration);
  }, [duration]);

  useEffect(() => {
    if (!isAndroid() || !useNative) {
      if (startTimer && duration > 0) {
        if (timer.current) clearInterval(timer.current);
        timer.current = setInterval(() => {
          if (timeLeft <= 0) {
            clearInterval(timer.current);
            onCountdownDone();
          } else setTimeLeft((prev) => prev - 1);
        }, 1000);
      }
    }
    return () => {
      clearInterval(timer.current);
    };
  }, [startTimer, duration, useNative, timeLeft]);

  return isAndroid() && useNative ? (
    <NativeCountdownTimerView style={nativeStyle} duration={duration} startTimer={startTimer} onCountdownDone={onCountdownDone} />
  ) : showTimer ? (
    <Text style={style}>{`${timeLeft}${postText || ' SEC'}`}</Text>
  ) : null;
}
