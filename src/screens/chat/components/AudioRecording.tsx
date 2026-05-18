import React, { useMemo } from "react";
import { StyleSheet, Text, Touchable, TouchableOpacity, View } from "react-native";
import LinearGradient from "react-native-linear-gradient";
import { palette } from "../../../theme/palette";
import FastImage from "@d11/react-native-fast-image";
import { ImageConstants } from "../../../constants/image-constants";
import VoiceRecordWave from "./VoiceRecordWave";
import { fonts } from "../../../utils/fonts";
import { RootState, useAppSelector } from "../../../store";

interface AudioRecordingProps {
    onStopRecording: () => void;
    onStopSendRecording: () => void;
    metering?: number;
    recordingDuration: string;
    recordingStopped: boolean;
    startPlayback: (audioUrl?:string) => void;
    isAudioPlaying: boolean;
    stopPlayback: () => void;
    deleteRecording: () => void
}
export default function AudioRecording({ onStopRecording, metering, recordingDuration, recordingStopped, onStopSendRecording, startPlayback, deleteRecording, isAudioPlaying, stopPlayback }: AudioRecordingProps) {
    const isHindiEnabled = useAppSelector((state: RootState) => state.developerOptions.isHindiEnabled);
    const styles = useMemo(() => createStyles(), [isHindiEnabled]);
    return <LinearGradient style={styles.containerStyle} colors={[palette.baateinThemeColor1, palette.baateinThemeColor2]}>
        <View style={styles.subContainerStyle}>
            <View style={styles.recordingContainer}>
                {recordingStopped && <TouchableOpacity onPress={()=>isAudioPlaying ? stopPlayback() : startPlayback()}><FastImage source={isAudioPlaying ? ImageConstants.PAUSE_ICONS : ImageConstants.PLAY_ICONS} resizeMode="contain" style={styles.pauseImageStyle} /></TouchableOpacity>}
                <View style={styles.flex1}>
                    <Text style={styles.durationText}>{recordingDuration}</Text>
                    <VoiceRecordWave metering={metering} />
                </View>
                <TouchableOpacity onPress={deleteRecording}><FastImage source={ImageConstants.DELETE_ICON} resizeMode="contain" style={styles.pauseImageStyle} /></TouchableOpacity>
            </View>
            <TouchableOpacity style={styles.sendBtn} onPress={onStopSendRecording}>
                <FastImage source={ImageConstants.MESSAGE_SEND_ICON} resizeMode="contain" style={styles.imageStyle} />
            </TouchableOpacity>
        </View>
        {!recordingStopped && <TouchableOpacity style={styles.playPauseContainer} onPress={onStopRecording}><FastImage resizeMode='contain' source={ImageConstants.STOP_ICON} style={styles.imageStyle}/></TouchableOpacity>}
    </LinearGradient>
}
const createStyles = () => StyleSheet.create({
    containerStyle: {
        paddingVertical: 10,
        paddingHorizontal: 15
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
    pauseImageStyle: {
        height: 20,
        width: 20
    },
    imageStyle: {
        height: 15,
        width: 15
    },
    sendBtn: {
        width: 40,
        height: 40,
        borderRadius: 50,
        backgroundColor: "#5B19DD",
        justifyContent: "center",
        alignItems: "center",
    },
    durationText: {
        color: "#5C5E66",
        fontSize: 14,
        lineHeight: 14,
        textAlignVertical: "center",
        fontFamily: fonts.medium(),
        marginRight: 10
    },
    playPauseContainer:{
        width: 35,
        height: 35,
        alignItems: "center",
        justifyContent: "center",
        alignSelf: "center",
        borderRadius: 50,
        backgroundColor: palette.redColor
    }
})