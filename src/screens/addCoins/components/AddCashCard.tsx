import LinearGradient from "react-native-linear-gradient";
import { palette } from "../../../theme/palette";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import GradientText from "../../../components/common/gradient-text";
import { useTranslation } from "react-i18next";
import { Typography } from "../../../theme/typography";

interface AddCashProps {
    tileId: string;
    pay: number;
    get: number;
    offer: string | null;
    payNow: ( tileId: string, amount: number)=>void
}

export default function AddCashCard({ pay, get, offer, payNow, tileId }: AddCashProps) {
    const { t } = useTranslation()
    return <LinearGradient colors={[palette.whiteColor, palette.peachYellowColor]} style={styles.containerStyle}>
        <LinearGradient start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} colors={offer ? [palette.offerGradient1, palette.offerGradient2, palette.offerGradient1] : [palette.transparent, palette.transparent, palette.transparent]} style={styles?.offerContainer}>
            <Text style={styles?.offerText}>{offer ? offer : ''}</Text>
        </LinearGradient>
        <Text style={styles?.getText}>{t("addCash.get")}</Text>
        <GradientText
            text={`\u20B9${get}`}
            colors={[palette.purpleColor, palette.brownColor]}
            direction="top-bottom"
            style={styles.getValue}
        />
        <View style={styles?.footerContainer}>
            <Text style={styles?.getText}>{t("addCash.by_paying")}</Text>
            <TouchableOpacity style={styles?.buttonStyle} onPress={()=>payNow(tileId, pay)}>
                <Text style={styles?.buttonText}>₹{pay}</Text>
            </TouchableOpacity>
        </View>
    </LinearGradient>
}

const styles = StyleSheet.create({
    containerStyle: {
        borderWidth: 1,
        borderRadius: 15,
        borderColor: palette.addCashBorder,
        flex: 1,
        overflow: "hidden",
        alignItems: "center",
        marginBottom: 10
    },
    offerContainer: {
        paddingVertical: 1,
        paddingHorizontal: 8,
        width: "100%"
    },
    getText: {
        color: "#AAA28C",
        fontSize: 10,
        fontFamily: "Poppins-SemiBold",
        marginTop: 10,
        lineHeight: 10
    },
    getValue: {
        fontSize: 24,
        fontFamily: Typography.poppinsBold,
        lineHeight: 24
    },
    offerText: {
        color: "#6E4548",
        fontSize: 12,
        fontFamily: "Poppins-SemiBold",
        textAlign: "center"
    },
    footerContainer: {
        marginVertical: 10,
        width: "100%",
        alignItems: "center",
        gap: 3
    },
    buttonStyle: {
        borderRadius: 50,
        backgroundColor: palette?.purpleColor,
        paddingVertical: 4,
        paddingHorizontal: 10,
        width: "90%",
        alignSelf: "center"
    },
    buttonText: {
        color: palette?.whiteColor,
        fontSize: 14,
        fontFamily: "Poppins-SemiBold",
        textAlign: "center"
    }
})