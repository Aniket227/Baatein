import { useMemo, useState } from "react";
import { BottomModalWithoutHeight } from "../../../components/common/bottom-modal-without-height";
import { palette } from "../../../theme/palette";
import { StyleSheet, Text, View } from "react-native";
import { ButtonWithImage } from "../../../components/common/button-with-image";
import { AppColors } from "../../../theme/colors";
import { Typography } from "../../../theme/typography";
import { useTranslation } from "react-i18next";
import FastImage from "@d11/react-native-fast-image";
import { ImageConstants } from "../../../constants/image-constants";
import { fonts } from "../../../utils/fonts";
import { RootState, useAppSelector } from "../../../store";

interface AgentInitiatedGamesProps {
    onPlay: () => void,
    onReject: () => void,
    imageUrl: string,
    userName: string,
    gameType: string,
    visible: any
}

export default function AgentInitiatedGames({ onPlay, onReject, imageUrl, userName, gameType, visible }: AgentInitiatedGamesProps) {
    const { t } = useTranslation()
    const [contentHeight, setContentHeight] = useState<number | undefined>(undefined)
    const isHindiEnabled = useAppSelector((state: RootState) => state.developerOptions.isHindiEnabled);
    const styles = useMemo(() => createStyles(), [isHindiEnabled]);
    return <BottomModalWithoutHeight gradientColor={[palette.whiteColor, palette.comingSoonGradient[2], palette.baateinThemeColor1]} gradientColorLocation={[0.8, 0.92, 1]} isVisible={visible} onCloseBottomModal={onReject} bottomModalStyle={{ height: contentHeight ? (contentHeight - 10) : '35%' }}>
        <View style={styles.containerStyle} onLayout={(e) => setContentHeight((e.nativeEvent.layout.height + 35))}>
            <FastImage source={{uri: imageUrl}} resizeMode="cover" style={styles.imageStyle} />
            <Text style={styles.headerText}>Let’s Play {gameType}?</Text>
            <Text style={styles.subHeaderText}>{userName} is inviting you to play {gameType}!</Text>
            <View style={styles.buttonsContainer}>
                <ButtonWithImage
                    touchEnabled={true}
                    buttonTitle={t('reject')}
                    containerStyle={styles.noContainerStyle}
                    onButtonPress={onReject}
                    buttonTitleStyle={styles.noTitleStyle} />
                <ButtonWithImage
                    touchEnabled={true}
                    buttonTitle={t('play')}
                    containerStyle={styles.yesContainerStyle}
                    onButtonPress={onPlay}
                    buttonTitleStyle={styles.yesTitleStyle} />
            </View>
        </View>
    </BottomModalWithoutHeight>
}
const createStyles = () => StyleSheet.create({
    imageStyle: {
        width: 140,
        height: 140,
        borderRadius: 70,
        position: "absolute",
        top: -90
    },
    containerStyle: {
        alignItems: "center",
        justifyContent: "center",
        paddingTop: 70
    },
    headerText: {
        fontSize: 22,
        fontFamily: fonts.semibold(),
        color: palette.blackColor,
        width: "90%",
        alignSelf: "center",
        textAlign: "center"
    },
    subHeaderText: {
        color: "#656565",
        fontSize: 14,
        fontFamily: fonts.medium(),
        width: "90%",
        alignSelf: "center",
        textAlign: "center",
    },
    buttonsContainer: {
        flexDirection: "row",
        justifyContent: 'space-between',
        width: "90%",
        marginVertical: 20,
    },
    noContainerStyle: {
        backgroundColor: palette.whiteColor,
        paddingVertical: 5,
        width: "45%",
        borderWidth: 1,
        borderRadius: 30,
        borderColor: "#DF3E5E",
        justifyContent: "center",
        alignItems: "center",
    },
    yesContainerStyle: {
        backgroundColor: AppColors.palette.purpleColor,
        paddingVertical: 5,
        width: "45%",
        borderWidth: 1,
        borderRadius: 30,
        borderColor: AppColors.palette.purpleColor,
        justifyContent: "center",
        alignItems: "center",
    },
    noTitleStyle: {
        color: "#DF3E5E",
        fontSize: 16,
        fontFamily: Typography.interSemiBold,
        paddingVertical: 8
    },
    yesTitleStyle: {
        color: AppColors.palette.whiteColor,
        fontSize: 16,
        fontFamily: Typography.interSemiBold,
        paddingVertical: 8,
        textAlign: "center"
    },
})