import { StyleSheet, Text, View } from "react-native"
import { Header } from "../../components/common/header"
import LinearGradient from "react-native-linear-gradient"
import { palette } from "../../theme/palette"
import { useMemo } from "react"
import { RootState, useAppSelector } from "../../store"
import { useTranslation } from "react-i18next"
import { fonts } from "../../utils/fonts"
import { useNavigation, useRoute } from "@react-navigation/native"
import { Kundli } from "../../types/astroTypes"
import FastImage from "@d11/react-native-fast-image"
import { ImageConstants } from "../../constants/image-constants"
import { EditItem } from "./components/EditItem"
import { ButtonWithImage } from "../../components/common/button-with-image"
import { ROUTE_NAMES } from "../../navigation/constants"

export const EditKundli = () => {
    const params = useRoute()?.params
    const selectedKundli: Kundli = params?.selectedItem
    const availableBalance = useAppSelector((s) => s.addCash.availableBalance)
    const { t } = useTranslation()
    const navigation = useNavigation()
    const isHindiEnabled = useAppSelector((state: RootState) => state.developerOptions.isHindiEnabled);
    const styles = useMemo(() => createStyles(), [isHindiEnabled])

    const onGoBack = () => {
        navigation?.goBack()
    }

    const onEditDetails = () => {
        navigation?.navigate(ROUTE_NAMES.ASTRO_ONBOARDING_JOURNEY, { selectedItem: selectedKundli })
    }

    return <View style={styles.container}>
        <Header availableBalance={availableBalance} title={t("astro.astrology")} showAddCoin={true} backButtonStyle={styles.backButtonStyle} showBackButton={true} containerStyle={styles.headerContainer} titleTextStyle={styles.titleTextStyle} onGoBack={onGoBack} />
        <LinearGradient colors={[palette.baateinThemeColor2, palette.whiteColor, palette.whiteColor, palette.baateinThemeColor2]} locations={[0, 0.1, .9, 1]} style={styles.subContainer}>
            <View style={styles.contentContainer}>
                <Text style={styles.headerTxt}>{t('astro.name_kundli', { name: selectedKundli?.label })}</Text>
                <FastImage source={selectedKundli?.kundli_image ? {uri: selectedKundli?.kundli_image } :ImageConstants?.KUNDLI} resizeMode="contain" style={styles?.kundliImage} />
                <EditItem text={t('astro.DOB_Date') + selectedKundli.birth?.date} />
                <EditItem text={t('astro.DOB_Time') + selectedKundli.birth?.time} />
                <EditItem text={t('astro.Place_Of_Birth', { place: selectedKundli.birth?.place })} />
                <ButtonWithImage
                    touchEnabled={true}
                    buttonTitle={t('astro.edit_Details')}
                    buttonTitleStyle={styles.buttonText}
                    containerStyle={styles.buttonContainer}
                    leftImageStyle={styles.leftImgStyle}
                    leftImageSource={ImageConstants.EDIT_ICON_GREEN}
                    onButtonPress={onEditDetails}
                />
            </View>
        </LinearGradient>
    </View>
}

const createStyles = () => StyleSheet.create({
    container: {
        flex: 1,
    },
    subContainer: {
        flex: 1,
        padding: 10
    },
    gap: {
        gap: 10
    },
    headerContainer: {
        backgroundColor: palette.whiteColor,
        width: "100%",
        overflow: "visible",
        paddingVertical: 15,
        paddingHorizontal: 20,
        elevation: 5,
    },
    headerText: {
        color: palette.navyBlue,
        fontSize: 28,
        fontFamily: "Poppins-SemiBold",
        textAlign: "center",
        marginVertical: 12
    },
    titleTextStyle: {
        fontSize: 16,
        fontFamily: fonts.semibold(),
        color: palette.blackColor
    },
    backButtonStyle: {
        width: 18,
        height: 18,
        marginRight: 10
    },
    bestValuePack: {
        width: "60%",
        height: 30,
        alignSelf: "center",
        marginVertical: 10
    },
    contentContainer: {
        flex: 1,
        paddingHorizontal: 8,
        gap: 15
    },
    headerTxt: {
        fontFamily: fonts.medium(),
        color: palette.blackColor,
        fontSize: 18
    },
    kundliImage: {
        width: "100%",
        height: "40%"
    },
    buttonText: {
        fontSize: 18,
        color: palette.whiteColor,
        fontFamily: fonts.semibold(),
        lineHeight: 22,
    },
    buttonContainer: {
        flexDirection: "row",
        gap: 5,
        backgroundColor: palette.purpleColor,
        borderRadius: 10,
        paddingHorizontal: 20,
        paddingVertical: 10,
        alignSelf: "center",
        alignItems: "center"
    },
    leftImgStyle: {
        width: 25,
        height: 25,
        resizeMode: "contain"
    }
});