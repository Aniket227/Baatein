import { FlatList, StyleSheet, Text, TouchableOpacity, View } from "react-native"
import { Header } from "../../components/common/header"
import LinearGradient from "react-native-linear-gradient"
import { palette } from "../../theme/palette"
import { useCallback, useMemo } from "react"
import { RootState, useAppSelector } from "../../store"
import { useTranslation } from "react-i18next"
import { fonts } from "../../utils/fonts"
import { Kundli } from "../../types/astroTypes"
import FastImage from "@d11/react-native-fast-image"
import { ImageConstants } from "../../constants/image-constants"
import { useNavigation } from "@react-navigation/native"
import { ROUTE_NAMES } from "../../navigation/constants"
const addKundli = {
    kundli_id: "-1",
    label: "",
    relation: "",
    gender: undefined,
    is_default: false,
    birth: undefined,
    notes: "",
    created_at: "",
    updated_at: "string"
}
export const ViewKundli = () => {
    const availableBalance = useAppSelector((s) => s.addCash.availableBalance)
    const { t } = useTranslation()
    const navigation = useNavigation()
    const isHindiEnabled = useAppSelector((state: RootState) => state.developerOptions.isHindiEnabled);
    const kundlies = useAppSelector((state: RootState) => state.astro?.kundlis)
    const kundliesWithAddBtn = useMemo(() => {
        const list = [...(kundlies || []), addKundli]; // always add button
        if (list.length % 2 !== 0) {
            list.push({ kundli_id: "placeholder" } as Kundli);
        }
        return list;
    }, [kundlies]);
    const styles = useMemo(() => createStyles(), [isHindiEnabled])

    const onGoBack = useCallback(() => {
        navigation.goBack()
    },[])

    const onEditKundli = useCallback((item: Kundli) => {
        navigation.navigate(ROUTE_NAMES?.EDIT_KUNDLI,{selectedItem: item})
    },[])

    const createNewKundli = useCallback(()=>{
        navigation.navigate(ROUTE_NAMES?.ASTRO_ONBOARDING_JOURNEY)
    },[])

    const KundliCard = ({ item, index, isAddKundli = false }: { item: Kundli, index: number, isAddKundli: boolean }) => {
        return <TouchableOpacity style={styles.kundliContainer} onPress={() => {isAddKundli ? createNewKundli() : onEditKundli(item)}}>
            {isAddKundli ? <View style={styles?.addKundliContainer}>
                <FastImage source={ImageConstants.ADD_ICON_GRAY} style={styles?.addIcon} resizeMode="contain" />
            </View> :
                <FastImage source={item?.kundli_image ? {uri: item?.kundli_image } : ImageConstants.KUNDLI} resizeMode="contain" style={styles?.kundliImage} />
            }
            <Text style={styles?.kundliText}>{item?.label || t("astro.add_kundli")}</Text>
        </TouchableOpacity>
    }

    return <View style={styles.container}>
        <Header availableBalance={availableBalance} title={t("astro.astrology")} showAddCoin={true} backButtonStyle={styles.backButtonStyle} showBackButton={true} containerStyle={styles.headerContainer} titleTextStyle={styles.titleTextStyle} onGoBack={onGoBack} />
        <LinearGradient colors={[palette.baateinThemeColor2, palette.whiteColor, palette.whiteColor, palette.baateinThemeColor2]} locations={[0, 0.1, .9, 1]} style={styles.subContainer}>
            <View style={styles.contentContainer}>
                <Text style={styles.headerTxt}>{t('astro.apki_kundli')}</Text>
                <FlatList
                    data={kundliesWithAddBtn}
                    numColumns={2}
                    contentContainerStyle={styles.gap}
                    showsVerticalScrollIndicator={false}
                    renderItem={({ item, index }) => {
                        const isAddKundli = item?.kundli_id === "-1";
                        const isPlaceholder = item?.kundli_id === "placeholder";
                        if (isPlaceholder) {
                            return <View style={styles.dummyContainer} />;
                        }
                        return (
                            <KundliCard
                                item={item}
                                index={index}
                                isAddKundli={isAddKundli}
                            />
                        );
                    }}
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
        padding: 5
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
        gap: 10
    },
    headerTxt: {
        fontFamily: fonts.medium(),
        color: palette.blackColor,
        fontSize: 18

    },
    kundliContainer: {
        flex: 1,
        borderWidth: 1,
        borderColor: "#C2BFBF",
        backgroundColor: "#F3F3F3",
        borderRadius: 8,
        paddingHorizontal: 10,
        paddingVertical: 15,
        gap: 10,
        marginHorizontal: 5,
        maxWidth: '48%',
    },
    kundliImage: {
        width: "100%",
        height: 100
    },
    kundliText: {
        color: palette.blackColor,
        fontSize: 20,
        fontFamily: fonts.regular(),
        textAlign: "center",
        width: "100%"
    },
    addKundliContainer: {
        alignSelf: "center",
        width: 80,
        height: 80,
        borderRadius: 50,
        backgroundColor: "#6AB461",
        borderWidth: 1,
        borderColor: "#797979",
        alignItems: "center",
        justifyContent: "center"
    },
    addIcon: {
        width: 40,
        height: 40
    },
    dummyContainer: {
        flex: 1,
        marginHorizontal: 5,
    }
});