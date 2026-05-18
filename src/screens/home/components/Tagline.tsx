import { StyleSheet, Text, TouchableOpacity, View } from "react-native"
// import LinearGradient from "react-native-linear-gradient"
import { palette } from "../../../theme/palette"
import { ImageConstants } from "../../../constants/image-constants"
import FastImage from "@d11/react-native-fast-image"
import LottieView from "lottie-react-native"
import { fonts } from "../../../utils/fonts"
import { useCallback, useMemo } from "react"
import { RootState, useAppSelector } from "../../../store"

interface TaglineInterface {
    index: number;
    tagline: string;
    soundPlayingAgentId?: string;
    pauseSound: () => void;
    playSound: (audioUrl: string | null | undefined, agent_id: string) => void;
    audioUrl?: string | null;
    agent_id: string;
    isUserTapPlayButton: boolean
}
export const Tagline = ({ tagline, soundPlayingAgentId, pauseSound, playSound, audioUrl, agent_id, index, isUserTapPlayButton }: TaglineInterface) => {
    const isHindiEnabled = useAppSelector((state: RootState) => state.developerOptions.isHindiEnabled);
    const styles = useMemo(() => createStyles(), [isHindiEnabled]);

    const playAgentSound = useCallback(() => {
        if (soundPlayingAgentId == agent_id) {
            pauseSound();
        } else if (audioUrl?.trim()) {
            playSound(audioUrl, agent_id);
        }
    }, [soundPlayingAgentId, agent_id, audioUrl, pauseSound, playSound])

    return <TouchableOpacity onPress={playAgentSound} style={styles.bubbleContainer}>
        {/* <LinearGradient
            colors={[palette.lavenderLightBlue, palette.lavenderLightBlue, palette.transparent, palette.transparent]}
            locations={[0, 0.5, 0.5, 1]}
            start={{ x: 1, y: 0 }}
            end={{ x: 0, y: 1 }}
            style={[styles.receivedTail]}
        /> */}
        <View style={styles.btnContainer}><FastImage source={ImageConstants.PLAY} style={styles.playButton} /></View>
        {(soundPlayingAgentId == agent_id) ? <LottieView source={ImageConstants.AUDIO_LOADER} style={styles.audioAnimation} resizeMode="cover" autoPlay/> : <Text allowFontScaling={false} style={styles.textStyle}>{tagline}</Text>}
        {(isUserTapPlayButton == false && index == 0 )&& <View style={[styles.pointerContainer]}>
            <LottieView source={ImageConstants.HAND_POINTER} resizeMode='contain' style={styles.pointer} autoPlay />
        </View>}
    </TouchableOpacity>

}

const createStyles = () => StyleSheet.create({
    bubbleContainer: {
        backgroundColor: palette.lavenderLightBlue,
        borderRadius: 8,
        flexDirection: "row",
        paddingVertical: 8,
        paddingHorizontal: 8,
        marginLeft: 15,
        paddingLeft: 20,
        flex: 1
    },
    btnContainer: {
        position: "absolute",
        left: -20,
        alignSelf: "center",
        marginTop: 5,
    },
    playButton:{
        width:40,
        height: 40,
    },
    receivedTail: {
        width: 15,
        height: 20,
        left: -10,
        position: "absolute",
        borderTopLeftRadius: 3
    },
    textStyle: {
        fontSize: 11,
        fontFamily: fonts.semibold(),
        color: palette.blackColor
    },
    audioAnimation: {
        height: 35,
        width: '80%',
    },
  pointerContainer: {
    position: "absolute",
    left: -20,
    top: 15
  },
  pointer: {
    width: 60,
    height: 60
  }
})