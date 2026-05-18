import LinearGradient from "react-native-linear-gradient";
import { Header } from "../../components/common/header";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { palette } from "../../theme/palette";
import { useTranslation } from "react-i18next";
import { useNavigation } from "@react-navigation/native";
import { useMemo, useState } from "react";
import { RootState, useAppDispatch, useAppSelector } from "../../store";
import { changeAppLanguage } from "../../locales/i18n";
import { setIsHindiEnabled } from "../../store/slices/developerOptionsSlice";
import { fonts } from "../../utils/fonts";

function ChangeLanguage() {
    const { t } = useTranslation();
    const navigation = useNavigation();
    const dispatch = useAppDispatch();
    const isHindiEnabled = useAppSelector((state: RootState) => state.developerOptions.isHindiEnabled);
    const styles = useMemo(() => createStyles(), [isHindiEnabled]);
    const onGoBack = () => {
        navigation.goBack()
    }
    const [selected, setSelected] = useState<"en" | "hi">(isHindiEnabled ? "hi" : "en");

    const setLanguage = (lang: "en" | "hi") => {
        changeAppLanguage(lang)
        dispatch(setIsHindiEnabled(lang === "hi"))
        navigation.goBack()
    }

    const renderOption = (
        label: string,
        value: "en" | "hi"
    ) => {
        const isSelected = selected === value;

        return (
            <TouchableOpacity
                style={styles.optionContainer}
                onPress={() => setSelected(value)}
                activeOpacity={0.8}
            >
                <View style={styles.radioOuter}>
                    {isSelected && <View style={styles.radioInner} />}
                </View>
                <Text style={styles.optionText}>{label}</Text>
            </TouchableOpacity>
        );
    };
    return (
        <View style={styles.screen}>
            <Header title={t('tab.language')} backButtonStyle={styles.backButtonStyle} showBackButton={true} containerStyle={styles.headerContainer} titleTextStyle={styles.titleTextStyle} onGoBack={onGoBack} />
            <LinearGradient colors={[palette.whiteColor, palette.peachYellowColor]} style={styles.gradient}>
                <View style={styles.container}>
                    {/* Title */}
                    <Text style={styles.title}>Select your Language</Text>
                    <View style={styles.divider} />
                    <Text style={styles.title}>अपनी भाषा चुनो</Text>

                    {/* Options */}
                    <View style={styles.optionMainContainer}>
                        {renderOption("English", "en")}
                        {renderOption("हिंदी", "hi")}
                    </View>

                    {/* Submit Button */}
                    <TouchableOpacity style={styles.button} activeOpacity={0.8} onPress={() => setLanguage(selected)}   >
                        <Text style={styles.buttonText}>{t('translation.submit')}</Text>
                    </TouchableOpacity>
                </View>
            </LinearGradient>
        </View>
    )
}

const createStyles = () => StyleSheet.create({
    screen: {
        flex: 1,
        backgroundColor: palette.whiteColor
    },
    gradient: {
        flex: 1
    },
    backButtonStyle: {
        width: 18,
        height: 18,
        marginRight: 10
    },
    headerContainer: {
        backgroundColor: palette.whiteColor,
        width: "100%",
        overflow: "visible",
        paddingVertical: 15,
        paddingHorizontal: 20,
        elevation: 5,
    },
    titleTextStyle: {
        fontSize: 16,
        fontFamily: fonts.semibold(),
        color: palette.blackColor
    },
    container: {
        flex: 1,
        paddingHorizontal: 20,
        paddingTop: 60,
    },
    title: {
        fontSize: 22,
        textAlign: "center",
        fontFamily: fonts.bold(),
        color: palette.blackColor,
    },
    divider: {
        height: 1,
        backgroundColor: "#B7B6B6",
        marginVertical: 10,
    },
    optionMainContainer: {
        marginVertical: 30
    },
    optionContainer: {
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: "#5B19DD21",
        paddingHorizontal: 16,
        paddingVertical: 10,
        borderRadius: 14,
        marginBottom: 16,
        borderWidth: .5,
        borderColor: palette.whiteColor
    },
    optionText: {
        flex: 1,
        fontSize: 16,
        marginLeft: 12,
        color: "#333",
        fontFamily: fonts.semibold(),
    },
    radioOuter: {
        width: 24,
        height: 24,
        borderRadius: 12,
        borderWidth: 2,
        borderColor: "#000",
        alignItems: "center",
        justifyContent: "center",
    },
    radioInner: {
        width: 12,
        height: 12,
        borderRadius: 6,
        backgroundColor: "#000",
    },
    button: {
        paddingVertical: 14,
        borderRadius: 10,
        alignItems: "center",
        backgroundColor: palette.purpleColor,
        alignSelf: "center",
        width: "60%"
    },
    buttonText: {
        color: palette.whiteColor,
        fontSize: 18,
        fontFamily: fonts.semibold(),
        lineHeight: 24
    },
});

export default ChangeLanguage;   