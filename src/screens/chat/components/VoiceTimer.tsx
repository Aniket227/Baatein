import React, { useEffect, useMemo, useRef, useState } from "react";
import { View, Text, StyleSheet } from "react-native";
import { Typography } from "../../../theme/typography";
import { useAppDispatch } from "../../../store";
import { setVoiceModeData } from "../../../store/slices";

interface Props {
  voice_timer_start_time_with_buffer: number; // start timestamp (seconds)
  current_ts: number; // server timestamp (seconds)
  voiceModeEnabled?: boolean
}

export const VoiceTimer: React.FC<Props> = ({
  voice_timer_start_time_with_buffer,
  current_ts,
  voiceModeEnabled
}) => {
  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const dispatch = useAppDispatch()
  const [elapsed, setElapsed] = useState(0);

  useEffect(() => {
    if (!voiceModeEnabled) {
      if (intervalRef.current) {
        dispatch(setVoiceModeData(undefined))
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
      setElapsed(0);
      return;
    }
    if (!voice_timer_start_time_with_buffer || !current_ts) return;

    // Sync device time with server time
    const serverNowMs = current_ts * 1000;
    const localNowMs = Date.now();
    const serverOffset = localNowMs - serverNowMs;

    const updateTimer = () => {
      const adjustedNow = Date.now() - serverOffset;
      const adjustedNowSeconds = Math.floor(adjustedNow / 1000);

      const newElapsed =
        adjustedNowSeconds - voice_timer_start_time_with_buffer;

      setElapsed(newElapsed > 0 ? newElapsed : 0);
    };

    updateTimer();

    if (intervalRef.current) {
      clearInterval(intervalRef.current);
    }

    intervalRef.current = setInterval(updateTimer, 1000);

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [voice_timer_start_time_with_buffer, current_ts, voiceModeEnabled]);

  const formattedTime = useMemo(() => {
    const mins = Math.floor(elapsed / 60);
    const secs = elapsed % 60;

    return `${mins.toString().padStart(2, "0")}:${secs
      .toString()
      .padStart(2, "0")}`;
  }, [elapsed]);

  if(!voiceModeEnabled) return

  return (
    <View style={styles.container}>
      <Text style={styles.text}>{formattedTime}</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: "#B4BDB699",
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
  },
  text: {
    fontSize: 14,
    lineHeight: 16,
    fontFamily: Typography.poppinsMedium,
    color: "#0C7645",
  },
});