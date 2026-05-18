import { useEffect, useState } from "react";
import { Alert, BackHandler, Linking, PermissionsAndroid, Platform } from "react-native";
import BackgroundTimer from 'react-native-background-timer';
import RNFS from "react-native-fs";
import Sound, { RecordBackType } from "react-native-nitro-sound";
import { ROUTE_NAMES } from "../../../navigation/constants";
import { buyStarsLogService, CHAT_SCREEN_WIDGETS, CLICK_EVENT, EVENT_KEY } from "../../../services/analyticsService";
import { uploadAudio } from "../../../utils/s3-file-uploader";

const formatDuration = (seconds: number) => {
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs < 10 ? "0" : ""}${secs}`;
};

export const useAudioRecording = (onSendAudio: (audioUrl: string, duration: string) => void) => {
  const [isRecordingAudio, setIsRecordingAudio] = useState<boolean>(false);
  const [recordingFilePath, setRecordingFilePath] = useState<string | undefined>();
  const [isAudioPlaying, setIsAudioPlaying] = useState(false);
  const [recordedMillis, setRecordedMillis] = useState<number | undefined>(0);
  const [playingMessageId, setPlayingMessageId] = useState<string | undefined>();
  const [recordingStopped, setRecordingStopped] = useState(false);
  const [recordingDuration, setRecordingDuration] = useState<string>('');
  const [meteringValue, setMeteringValue] = useState<number | undefined>(0);
  const [showToolTip, setShowToolTip] = useState(true);

  const onStartRecording = async () => {
    setShowToolTip(false);
    buyStarsLogService(CLICK_EVENT, {
      [EVENT_KEY.PAGE_NAME_KEY]: ROUTE_NAMES.CHAT_SCREEN,
      [EVENT_KEY.WIDGET_NAME_KEY]: CHAT_SCREEN_WIDGETS.START_RECORDING_BUTTON,
    });

    if (Platform.OS === 'android') {
      const granted = await PermissionsAndroid.request(
        PermissionsAndroid.PERMISSIONS.RECORD_AUDIO,
        {
          title: 'Audio Recording Permission',
          message: 'This app needs access to your microphone to record audio.',
          buttonNeutral: 'Ask Me Later',
          buttonNegative: 'Cancel',
          buttonPositive: 'OK',
        }
      );
      if (granted !== PermissionsAndroid.RESULTS.GRANTED) {
        resetAudioState();
        Alert.alert("Microphone Permission Needed", "This permission is required to record audio for this feature.", [{
          text: "Open Settings",
          onPress: () => {
            Linking.openSettings();
          },
        }], { cancelable: true });
        return;
      }
    }

    Sound.addRecordBackListener((e: RecordBackType) => {
      setMeteringValue(e.currentMetering);
      setRecordingDuration(formatDuration(((e?.recordSecs || 0) / 1000)));
      setRecordedMillis(e?.recordSecs);
    });

    const filePath = `${RNFS.CachesDirectoryPath}/record${Date.now()}.m4a`;
    const path = await Sound.startRecorder(filePath, undefined, true);
    setRecordingFilePath(path);
    setIsRecordingAudio(true);
  };

  const onStopRecording = async () => {
    const result = await Sound.stopRecorder();
    setRecordingFilePath(result);
    Sound.removeRecordBackListener();
    setRecordingStopped(true);
    return result;
  };

  const startPlayback = async (audioUrl?: string) => {
    const source = audioUrl?.trim() || recordingFilePath?.trim();
    if (!source) {
      return;
    }
    try {
      await Sound.startPlayer(source);
      setIsAudioPlaying(true);
      setPlayingMessageId(audioUrl);
      Sound.addPlayBackListener((e) => {
        setRecordingDuration(formatDuration((e.currentPosition) / 1000));
      });

      Sound.addPlaybackEndListener(() => {
        setIsAudioPlaying(false);
        setPlayingMessageId(undefined);
        Sound.removePlayBackListener();
        Sound.removePlaybackEndListener();
      });
    } catch (err) {
      console.error('Failed to start playback', err);
      setIsAudioPlaying(false);
      setPlayingMessageId(undefined);
    }
  };

  const stopPlayback = async () => {
    try {
      await Sound.stopPlayer();
      Sound.removePlayBackListener();
      Sound.removePlaybackEndListener();
      setIsAudioPlaying(false);
      setPlayingMessageId(undefined);
    } catch (err) {
      console.error('Failed to stop playback', err);
      setIsAudioPlaying(false);
      setPlayingMessageId(undefined);
    }
  };

  const deleteRecording = async () => {
    try {
      if (isAudioPlaying) {
        await Sound.stopPlayer();
        Sound.removePlayBackListener();
        Sound.removePlaybackEndListener();
        setIsAudioPlaying(false);
        setPlayingMessageId(undefined);
      }
      if (!recordingStopped) {
        await Sound.stopRecorder();
        Sound.removeRecordBackListener();
      }
      setIsRecordingAudio(false);

      if (recordingFilePath) {
        const exists = await RNFS.exists(recordingFilePath);
        if (exists) {
          await RNFS.unlink(recordingFilePath);
        }
      }

      setRecordingFilePath(undefined);
      setRecordingStopped(false);
      setRecordingDuration("0:00");
      setMeteringValue(0);
    } catch (e) {
    }
  };

  const resetAudioState = async () => {
    try {
      // Stop playback if running
      try { await Sound.stopPlayer(); } catch { }
      try { Sound.removePlayBackListener(); } catch { }
      try { Sound.removePlaybackEndListener(); } catch { }

      // Stop recording if running
      try { await Sound.stopRecorder(); } catch { }
      try { Sound.removeRecordBackListener(); } catch { }

      // Delete temp file
      if (recordingFilePath) {
        const exists = await RNFS.exists(recordingFilePath);
        if (exists) await RNFS.unlink(recordingFilePath);
      }

      // Reset states
      setIsRecordingAudio(false);
      setRecordingStopped(false);
      setRecordingFilePath(undefined);
      setIsAudioPlaying(false);
      setPlayingMessageId(undefined);
      setRecordingDuration("0:00");
      setMeteringValue(0);
    } catch (e) {
    }
  };

  const handleStopAndSend = async () => {
    buyStarsLogService(CLICK_EVENT, {
      [EVENT_KEY.PAGE_NAME_KEY]: ROUTE_NAMES.CHAT_SCREEN,
      [EVENT_KEY.WIDGET_NAME_KEY]: CHAT_SCREEN_WIDGETS.SEND_RECORDING_BUTTON,
    });
    let filePath = recordingFilePath;
    if (!recordingStopped) {
      filePath = await onStopRecording();
    }
    setIsRecordingAudio(false);
    if (filePath) {
      const resp = await uploadAudio(filePath);
      const audioFilePath = `https://baatein-audio-recording.s3.ap-south-1.amazonaws.com/${resp.url}`;
      const formatedDuration = formatDuration((recordedMillis || 0) / 1000);
      onSendAudio(audioFilePath, formatedDuration);
      setRecordingStopped(false);
    }
  };

  useEffect(() => {
    const backHandler = BackHandler.addEventListener('hardwareBackPress', () => {
      onStopRecording();
      return false;
    });
    const timer = BackgroundTimer.setTimeout(() => {
      setShowToolTip(false);
    }, 60000);
    return () => {
      backHandler.remove();
      BackgroundTimer.clearTimeout(timer);
    };
  }, []);

  useEffect(() => {
    return () => { resetAudioState(); };
  }, []);

  return {
    isRecordingAudio,
    recordingFilePath,
    isAudioPlaying,
    playingMessageId,
    recordingStopped,
    recordingDuration,
    meteringValue,
    showToolTip,
    recordedMillis,
    onStartRecording,
    onStopRecording,
    startPlayback,
    stopPlayback,
    deleteRecording,
    resetAudioState,
    handleStopAndSend,
    setShowToolTip,
  };
};

