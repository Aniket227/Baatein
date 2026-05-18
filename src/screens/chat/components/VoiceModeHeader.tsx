import { StyleSheet, Switch, Text, View } from "react-native"
import { palette } from "../../../theme/palette"
import { useCallback, useState } from "react"
import FastImage from "@d11/react-native-fast-image"
import { ImageConstants } from "../../../constants/image-constants"
import { VoiceTimer } from "./VoiceTimer"
import { useSelector } from "react-redux"
import { RootState } from "../../../store"
import { CustomSwitch } from "../../../components/common/custom-switch"
import { useTranslation } from "react-i18next"

interface VoiceModeHeaderProps {
    toggleSwitch: () => void;
    isEnabled: boolean
}

export const VoiceModeHeader = ({ toggleSwitch, isEnabled }: VoiceModeHeaderProps) => {
    const voiceModeEnabled = useSelector((state: RootState) => state?.ai?.voice_mode)
    const voiceModeData = useSelector((state: RootState) => state?.ai?.voiceModeData)
    const { t } = useTranslation()
    return <View style={styles.containerStyle}>
        <View style={styles.imgContainer}>
            <FastImage source={ImageConstants.SOUND_ICON_BLACK} resizeMode="contain" style={styles.imageStyle} />
            <Text allowFontScaling={false} style={styles.textStyle}>
                {t("chat.voiceMode")}
            </Text>
            {voiceModeData?.voice_mode == true &&
                <VoiceTimer voiceModeEnabled={voiceModeEnabled} voice_timer_start_time_with_buffer={voiceModeData?.voice_timer_start_time_with_buffer || 0} current_ts={voiceModeData?.current_ts || 0} />
            }
        </View>
        <View style={styles.imgContainer}>
            <Text style={styles.switchText}>{t("chat.off")}</Text>
            <CustomSwitch value={isEnabled} onToggle={toggleSwitch} />
            <Text style={styles.switchText}>{t("chat.on")}</Text>
        </View>
    </View>
}
const styles = StyleSheet.create({
    containerStyle: {
        flexDirection: "row",
        paddingVertical: 10,
        paddingHorizontal: 10,
        justifyContent: "space-between",
        width: "100%",
        backgroundColor: palette.whiteColor,
        borderTopWidth: 1.5,
        borderColor: "#B4BDB6",
        // marginTop: 2,
        elevation: 10
    },
    textStyle: {
        fontSize: 13,
        fontFamily: "Poppins-SemiBold",
        color: palette.blackColor
    },
    imgContainer: {
        flexDirection: "row",
        alignItems: "center",
        gap: 5
    },
    imageStyle: {
        width: 25,
        height: 25
    },
    switchText: {
        color: "#545353",
        fontSize: 10,
        fontFamily: "Poppins-Medium"
    }
})