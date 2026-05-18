import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import LinearGradient from "react-native-linear-gradient";
import { palette } from "../../../theme/palette";
import FastImage from "@d11/react-native-fast-image";
import { ImageConstants } from "../../../constants/image-constants";
import VoiceRecordWave from "./VoiceRecordWave";
import { useTranslation } from "react-i18next";

interface VoiceModeRecordingProps {
    setIsKeyboardModeEnabled: (enabled: boolean) => void;
    isRecordingAudio: boolean;
    onStartRecording: () => void;
    onStopRecording: () => void;
    onStopSendRecording: () => void;
    metering?: number;
    recordingDuration: string;
    recordingStopped: boolean;
    startPlayback: (audioUrl?: string) => void;
    isAudioPlaying: boolean;
    stopPlayback: () => void;
    deleteRecording: () => void
}

export const VoiceModeRecording = (props: VoiceModeRecordingProps) => {
    const { t } = useTranslation()
    const { setIsKeyboardModeEnabled, isRecordingAudio, onStartRecording, onStopRecording, onStopSendRecording, metering, recordingDuration, startPlayback, isAudioPlaying, stopPlayback, deleteRecording, recordingStopped } = props;
    const onChangeMode = () => {
        if(isRecordingAudio) {
            onStopRecording()
        }
        setIsKeyboardModeEnabled(prev => !prev)
    }
    return (
        <LinearGradient style={styles.containerStyle} colors={[palette.baateinThemeColor1, palette.baateinThemeColor2]}>
            {isRecordingAudio ?
                <View style={styles.mainContainer}>
                    <View style={styles.subContainerStyle}>
                        <View style={styles.recordingContainer}>
                            {recordingStopped && <TouchableOpacity onPress={() => isAudioPlaying ? stopPlayback() : startPlayback()}><FastImage source={isAudioPlaying ? ImageConstants.PAUSE_ICONS : ImageConstants.PLAY_ICONS} resizeMode="contain" style={styles.pauseImageStyle} /></TouchableOpacity>}
                            <View style={styles.flex1}>
                                <Text style={styles.durationText}>{recordingDuration}</Text>
                                <VoiceRecordWave metering={metering} />
                            </View>
                            <TouchableOpacity onPress={deleteRecording}><FastImage source={ImageConstants.DELETE_ICON} resizeMode="contain" style={styles.pauseImageStyle} /></TouchableOpacity>
                        </View>
                        {!recordingStopped && <TouchableOpacity style={styles.playPauseContainer} onPress={onStopRecording}><FastImage resizeMode='contain' source={ImageConstants.STOP_ICON} style={styles.imageStyle} /></TouchableOpacity>}
                    </View>
                    <View style={styles.micContainer}>
                        <TouchableOpacity style={styles.micBtn} onPress={onStopSendRecording}>
                            <FastImage source={ImageConstants.MESSAGE_SEND_ICON} resizeMode="contain" style={styles.micIcon} />
                        </TouchableOpacity>
                        <Text allowFontScaling={false} style={styles.recordText}>{t('chat.send_voice_note')}</Text>
                    </View>
                </View> : <View style={styles.micContainer}>
                    <TouchableOpacity style={styles.micBtn} onPress={onStartRecording}>
                        <FastImage source={ImageConstants.MIC_ICON} resizeMode="contain" style={styles.micIcon} />
                    </TouchableOpacity>
                    <Text allowFontScaling={false} style={styles.recordText}>{t('chat.record_voice_note')}</Text>
                </View>}
                <TouchableOpacity style={styles.keyboardContainer} onPress={onChangeMode}>
                    <FastImage source={ImageConstants.KEYBOARD_ICON} resizeMode="contain" style={styles.keyboardIcon} />
                </TouchableOpacity>
        </LinearGradient>
    );
};
const styles = StyleSheet.create({
    containerStyle: {
        paddingVertical: 10,
        paddingHorizontal: 15,
        alignItems: "center",
        justifyContent: "center",
    },
    micContainer: {
        alignItems: "center",
        justifyContent: "center",
    },
    micBtn: {
        width: 50,
        height: 50,
        borderRadius: 50,
        backgroundColor: palette.purpleColor,
        justifyContent: "center",
        alignItems: "center",
    },
    micIcon: {
        width: 25,
        height: 25
    },
    recordText: {
        color: palette.blackColor,
        fontSize: 12,
        fontFamily: "Poppins-Regular",
        marginTop: 5,
        textAlign: "center"
    },
    mainContainer: {
        alignItems: "center",
        gap: 10
    },
    subContainerStyle: {
        flexDirection: "row",
        alignItems: "center",
        gap: 10,
        marginVertical: 15
    },
    recordingContainer: {
        flex: 1,
        backgroundColor: palette.whiteColor,
        borderRadius: 50,
        paddingVertical: 7,
        paddingHorizontal: 12,
        flexDirection: "row",
        gap: 5,
        alignItems: "center",
        justifyContent: "center"
    },
    flex1: {
        flex: 1,
        alignItems: "center",
        flexDirection: "row",
        justifyContent: "center"
    },
    durationText: {
        color: "#5C5E66",
        fontSize: 14,
        lineHeight: 14,
        textAlignVertical: "center",
        fontFamily: "Poppins-Medium",
        marginRight: 10
    },
    imageStyle: {
        height: 15,
        width: 15
    },
    playPauseContainer: {
        width: 35,
        height: 35,
        alignItems: "center",
        justifyContent: "center",
        alignSelf: "center",
        borderRadius: 50,
        backgroundColor: palette.redColor
    },
    pauseImageStyle: {
        height: 20,
        width: 20
    },
    keyboardContainer: {
        position: "absolute",
        right: 10,
        bottom: 10
    },
    keyboardIcon: {
        width: 35,
        height: 35,
    }
});