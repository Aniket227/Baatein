import React, { useEffect, useRef, useState } from 'react';
import { Text, TextStyle, ViewStyle } from 'react-native';
import { isAndroid } from '../../utils/common';
import { getTimeLeft } from '../../utils/fantasy-utitlity';
// import NativeMatchTimerView from 'match-timer-view/js/RTNMatchTimerViewNativeComponent';
import NativeMatchTimerHeaderView from '../MatchTimerHeader';
import isEmpty from 'lodash/isEmpty';

interface IMatchTimer {
  onCountdownDone?: () => void;
  matchDateTime: string;
  nativeStyle?: ViewStyle;
  style?: TextStyle;
  isHeader?: boolean;
  isPnw?: boolean;
  isRefreshTimer?: boolean;
  showNative?: boolean;
  textColor?: string
  onClick?: Function;
  onTimeLeftCallback?: (timeLeft: number) => void;
  enableEverySecondUpdate?: boolean
}

export default function MatchTimer(props: IMatchTimer) {
  const { matchDateTime = undefined, onCountdownDone, style, isHeader, nativeStyle, isPnw, isRefreshTimer, showNative = true, textColor = "#666666", onTimeLeftCallback, enableEverySecondUpdate } = props;
  const [timeText, setTimeText] = useState<string>('');
  const timer = useRef<NodeJS.Timeout | undefined>(undefined);

  useEffect(() => {
    if (matchDateTime) {
      if (!isAndroid() || !showNative) {
        const { interval, showTimer, formattedTime } = getTimeLeft(matchDateTime, 60, false, isHeader, isRefreshTimer);
        if (showTimer) {
          if (timer.current) clearTimeout(timer.current);
          if (interval) {
            setTimeText(formattedTime);
            timer.current = setInterval(() => {
              const { formattedTime, shouldTimerStop } = getTimeLeft(matchDateTime, 60, false, false, isRefreshTimer);
              setTimeText(formattedTime);
              if (shouldTimerStop) {
                onCountdownDone && onCountdownDone();
                clearInterval(timer.current);
              }
            }, interval);
          }
        } else {
          setTimeText(formattedTime);
        }
      }
    }

    return () => {
      if (timer.current) clearTimeout(timer.current);
    };
  }, [matchDateTime]);

  const onClick = () => {
    if (props.onClick) {
      props.onClick();
    }
  }

  return isAndroid() && showNative ? (
    isHeader ? (
      <NativeMatchTimerHeaderView
        onCountdownDone={onCountdownDone}
        matchDateTime={
          matchDateTime && !isEmpty(matchDateTime) ? matchDateTime?.slice(0, matchDateTime?.length - 3) + matchDateTime?.slice(matchDateTime?.length - 2) : null
        }
        style={nativeStyle}
      />
    ) : (
      <></>
      // <NativeMatchTimerView
      //   onCountdownDone={onCountdownDone}
      //   matchDateTime={
      //     matchDateTime && !isEmpty(matchDateTime) ? matchDateTime.slice(0, matchDateTime.length - 3) + matchDateTime.slice(matchDateTime.length - 2) : null
      //   }
      //   onTimeLeftCallback={onTimeLeftCallback}
      //   enableEverySecondUpdate={enableEverySecondUpdate}
      //   style={nativeStyle}
      //   isPnw={isPnw}
      //   textColor={textColor}
      //   onClick={onClick}
      // />
    )
  ) : (
    <Text style={style}>{timeText}</Text>
  );
}
