import { DimensionValue, FlatList, Linking, StyleSheet, Text, View } from "react-native";
import { palette } from "../../theme/palette";
import { BottomModalWithoutHeight } from "./bottom-modal-without-height";
import FastImage from "@d11/react-native-fast-image";
import { ImageConstants } from "../../constants/image-constants";
import { ButtonWithImage } from "./button-with-image";
import { AppColors } from "../../theme/colors";
import { Typography } from "../../theme/typography";
import { useTranslation } from "react-i18next";
import { useCallback, useMemo, useState } from "react";
import { fonts } from "../../utils/fonts";
import { RootState, useAppSelector } from "../../store";
import { useFocusEffect } from "@react-navigation/native";

interface NewUpdateProps {
    showUpdatePopup: boolean;
    setShowUpdatePopup: (val: boolean) => void;
    updateText: string[];
    isForceUpdate: string
}
export default function NewUpdate({ setShowUpdatePopup, showUpdatePopup, updateText, isForceUpdate }: NewUpdateProps) {
    const { t } = useTranslation()
    const [contentHeight, setContentHeight] = useState<DimensionValue>('40%')
    const isHindiEnabled = useAppSelector((state: RootState) => state.developerOptions.isHindiEnabled);
    const styles = useMemo(() => createStyles(), [isHindiEnabled]);

    const onDoItLater = () => {
        setShowUpdatePopup(false)
    }
    const onUpdateNow = () => {
        Linking.openURL('https://play.google.com/store/apps/details?id=com.baatein.ai')
    }

    const shouldGoBack = useMemo(() => ((isForceUpdate == 'true') ? false : true), [isForceUpdate])

    const onCloseModal = () => {
        if (shouldGoBack) {
            setShowUpdatePopup(false)
        }
    }

    const renderItem = ({ item }: any) => (
        <View style={styles.row}>
            <Text style={styles.textStyle}>{'\u2022'}</Text>
            <Text style={styles.textStyle}>{item}</Text>
        </View>
    );

    return <BottomModalWithoutHeight
        shouldCloseOnOverlayPress={shouldGoBack}
        closeOnPressBack={shouldGoBack}
        draggable={shouldGoBack}
        gradientColor={[palette.whiteColor, palette.comingSoonGradient[2], palette.baateinThemeColor1]}
        isVisible={showUpdatePopup}
        onCloseBottomModal={onCloseModal}
        bottomModalStyle={{ height: contentHeight }}>
        <View style={styles.container} onLayout={(e) => setContentHeight(e.nativeEvent.layout.height + 30)}>
            <Text style={styles.headerText}>New Update Available</Text>
            <FastImage source={ImageConstants.UPDATE_IMAGE} resizeMode="contain" style={styles.imageStyle} />
            <View style={{ width: "100%" }}>
                <FlatList
                    data={updateText}
                    keyExtractor={(item) => item}
                    renderItem={renderItem}
                    contentContainerStyle={styles.releaseNotesContainer}
                    showsVerticalScrollIndicator={false}
                />
            </View>
            <View style={styles.buttonsContainer}>
                {(shouldGoBack) && <ButtonWithImage
                    touchEnabled={true}
                    buttonTitle={t('home.Do_It_Later')}
                    containerStyle={styles.noContainerStyle}
                    onButtonPress={onDoItLater}
                    buttonTitleStyle={styles.noTitleStyle} />}
                <ButtonWithImage
                    touchEnabled={true}
                    buttonTitle={t('home.Update_Now')}
                    containerStyle={[styles.yesContainerStyle, { width: shouldGoBack ? "45%" : '100%' }]}
                    onButtonPress={onUpdateNow}
                    buttonTitleStyle={styles.yesTitleStyle} />
            </View>
        </View>
    </BottomModalWithoutHeight>
}

const createStyles = () => StyleSheet.create({
    imageStyle: {
        width: 220,
        height: 200
    },
    container: {
        alignItems: "center",
        justifyContent: "center"
    },
    releaseNotesContainer: {
        // width: "85%",
        alignSelf: "center"
    },
    headerText: {
        fontSize: 24,
        fontFamily: fonts.semibold(),
        color: palette.blackColor
    },
    textStyle: {
        color: palette.blackColor,
        fontSize: 15,
        fontFamily: fonts.semibold()
    },
    buttonsContainer: {
        flexDirection: "row",
        justifyContent: 'space-between',
        width: "90%",
        marginVertical: 20,
    },
    noContainerStyle: {
        backgroundColor: palette.whiteColor,
        width: "45%",
        borderWidth: 1,
        borderRadius: 30,
        borderColor: AppColors.palette.purpleColor,
        justifyContent: "center",
        alignItems: "center",
        height: 40
    },
    yesContainerStyle: {
        backgroundColor: AppColors.palette.purpleColor,
        width: "45%",
        borderWidth: 1,
        borderRadius: 30,
        borderColor: AppColors.palette.purpleColor,
        justifyContent: "center",
        alignItems: "center",
    },
    noTitleStyle: {
        color: AppColors.palette.purpleColor,
        fontSize: 16,
        fontFamily: Typography.interSemiBold,
        paddingVertical: 8
    },
    yesTitleStyle: {
        color: AppColors.palette.whiteColor,
        fontSize: 16,
        fontFamily: fonts.semibold(),
        paddingVertical: 8,
        textAlign: "center"
    },
    row: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        marginBottom: 6,
        gap: 10
    },
})