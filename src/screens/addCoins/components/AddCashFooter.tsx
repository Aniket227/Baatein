import { StyleSheet, Text, View } from "react-native";
import { palette } from "../../../theme/palette";
import FastImage from "@d11/react-native-fast-image";
import { ImageConstants } from "../../../constants/image-constants";
import { useTranslation } from "react-i18next";

export default function AddCashFooter() {
    const { t } = useTranslation()
    return <View style={styles.containerStyle}>
        <Text allowFontScaling={false} style={styles?.footerText}>{t("addCash.pay_securely_using")}</Text>
        <FastImage source={ImageConstants.PAYMENT_PROVIDERS} resizeMode="contain" style={styles?.imageStyle} />
    </View>
}
const styles = StyleSheet.create({
    containerStyle: {
        paddingVertical: 15,
        paddingHorizontal: 10,
        backgroundColor: palette.whiteColor,
        gap: 5,
        alignItems: "center",
        elevation: 10
    },
    footerText: {
        color: "#999999",
        fontSize: 10,
        fontFamily: "Poppins-SemiBold",
        textAlign: "center"
    },
    imageStyle: {
        width: "65%",
        height: 30
    }
})