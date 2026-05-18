import { useState } from "react"
import { BottomModalWithoutHeight } from "../../../components/common/bottom-modal-without-height"
import { palette } from "../../../theme/palette"
import { StyleSheet, Text, View } from "react-native"
import FastImage from "@d11/react-native-fast-image"
import { AppColors } from "../../../theme/colors"
import { Typography } from "../../../theme/typography"
import { ImageConstants } from "../../../constants/image-constants"
import { ButtonWithImage } from "../../../components/common/button-with-image"

interface EnableVoiceNotesDrawerProps {
    visible: boolean
    imageUrl: string;
    tittleText: string;
    subText: string;
    butttonCta: string;
    footerTextCta?: string ;
    onReject: ()=>void;
    onBuy: ()=>void
}

export const EnableVoiceNotesDrawer = ({visible, imageUrl, tittleText, subText, butttonCta, footerTextCta, onReject, onBuy}:EnableVoiceNotesDrawerProps) => {
    const [contentHeight, setContentHeight] = useState<number | undefined>(undefined)
    return <BottomModalWithoutHeight gradientColor={[palette.whiteColor, palette.whiteColor]} gradientColorLocation={[0.8, 1]} isVisible={visible} onCloseBottomModal={onReject} bottomModalStyle={{ height: contentHeight ? (contentHeight) : '35%' }}>
        <View style={styles.containerStyle} onLayout={(e) => setContentHeight((e.nativeEvent.layout.height + 35))}>
            <FastImage source={{uri: imageUrl}} resizeMode="cover" style={styles.imageStyle} />
            <View style={styles?.headerContainer}>
                <FastImage source={ImageConstants?.SOUND_ICON_BLACK} resizeMode="contain" style={styles?.iconStyle}/>
                <Text style={styles.headerText}>{tittleText}</Text>
            </View>
            <Text style={styles.subHeaderText}>{subText}</Text>
            <View style={styles?.buttonsContainer}>
            <ButtonWithImage onButtonPress={onBuy} touchEnabled={true} buttonTitle={butttonCta} buttonTitleStyle={styles.yesTitleStyle} containerStyle={styles.yesContainerStyle}/>
            {footerTextCta && <Text style={styles.footerText}>{footerTextCta}</Text>}
            </View>
        </View>
    </BottomModalWithoutHeight>
}
const styles = StyleSheet.create({
    imageStyle: {
        width: 120,
        height: 120,
        borderRadius: 70,
        position: "absolute",
        top: -90
    },
    containerStyle: {
        alignItems: "center",
        justifyContent: "center",
        paddingTop: 50
    },
    headerContainer: {
        flexDirection: "row",
        alignItems: "center",
        gap: 4,
        width: "90%",
        justifyContent: "center"
    },
    iconStyle: {
        width: 25,
        height: 25
    },
    headerText: {
        fontSize: 22,
        fontFamily: Typography?.poppinsBold,
        color: palette.blackColor,
    },
    subHeaderText: {
        color: "#656565",
        fontSize: 14,
        fontFamily: Typography.poppinsMedium,
        width: "90%",
        alignSelf: "center",
        textAlign: "center",
        marginTop: 10
    },
    buttonsContainer: {
        width: "80%",
        marginVertical: 20,
        alignItems: "center",
        gap: 3
    },
    yesContainerStyle: {
        backgroundColor: AppColors.palette.purpleColor,
        paddingVertical: 5,
        width: "100%",
        borderWidth: 1,
        borderRadius: 30,
        borderColor: AppColors.palette.purpleColor,
        justifyContent: "center",
        alignItems: "center",
    },
    yesTitleStyle: {
        color: AppColors.palette.whiteColor,
        fontSize: 16,
        fontFamily: Typography.interSemiBold,
        paddingVertical: 8,
        textAlign: "center"
    },
    footerText: {
        fontSize: 13,
        fontFamily: Typography.interRegular,
        color: "#413F3F"
    }
})