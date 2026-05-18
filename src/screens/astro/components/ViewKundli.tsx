import LinearGradient from "react-native-linear-gradient"
import { palette } from "../../../theme/palette"
import { StyleSheet, Text, TouchableOpacity, View } from "react-native"
import { useCallback, useMemo } from "react"
import { fonts } from "../../../utils/fonts"
import { useTranslation } from "react-i18next"
import { ButtonWithImage } from "../../../components/common/button-with-image"
import { ImageConstants } from "../../../constants/image-constants"
import { RootState, useAppSelector } from "../../../store"
import FastImage from "@d11/react-native-fast-image"
import { useNavigation } from "@react-navigation/native"
import { ROUTE_NAMES } from "../../../navigation/constants"

export const ViewKundli = () => {
    const kundlies = useAppSelector((s) => s.astro?.kundlis)
    const { t } = useTranslation()
    const navigation = useNavigation()
    const isHindiEnabled = useAppSelector((state: RootState) => state.developerOptions.isHindiEnabled);
    const styles = useMemo(() => createStyles(), [isHindiEnabled]);

    const onViewKundlis = useCallback(()=>{
        navigation.navigate(ROUTE_NAMES.ASTRO_VIEW_KUNDLI)
    },[navigation])

    if (kundlies?.length == 0) return null

    return <LinearGradient colors={["#FFF7E5", palette.whiteColor, "#EFE8FC"]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={styles.mainContainer}>
        <FastImage
            source={ImageConstants.KUNDLI}
            style={styles.kundliImage}
            resizeMode="contain"
        />
        <View style={styles.flex}>

            <Text style={styles.textStyle}>
                {t('astro.apni_kundli_dekhen')}
            </Text>
        </View>
        <TouchableOpacity onPress={onViewKundlis}>
            <Text style={styles.viewBtnText}>{t('astro.view_edit')}</Text>
        </TouchableOpacity>
    </LinearGradient>
}

const createStyles = () => StyleSheet.create({
    mainContainer: {
        flexDirection: "row",
        alignItems: "center",
        paddingVertical: 5,
        paddingHorizontal: 8,
        zIndex: 1,
        width: "100%",
        alignSelf: "center",
        borderRadius: 9,
        borderWidth: 2,
        borderColor: palette.whiteColor,
        elevation: 10,
        gap: 5,
        marginTop: 10
    },
    textStyle: {
        fontSize: 14,
        fontFamily: fonts.semibold(),
        color: "#525251",
    },
    flex: {
        flex: 1
    },
    viewBtnText: {
        fontSize: 12,
        fontFamily: fonts.semibold(),
        color: palette.purpleColor,
        lineHeight: 18,
        textDecorationLine: "underline"
    },
    imageStyle: {
        width: 12,
        height: 12,
        resizeMode: "contain"
    },
    kundliImage: {
        width: 50,
        height: 35,
    }
})