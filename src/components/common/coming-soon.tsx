import React, { useMemo } from 'react';
import { View, StyleSheet, Text } from 'react-native';
import FastImage from '@d11/react-native-fast-image';
import { palette } from '../../theme/palette';
import { ImageConstants } from '../../constants/image-constants';
import { fonts } from '../../utils/fonts';
import { RootState, useAppSelector } from '../../store';
import { useTranslation } from 'react-i18next';


export const ComingSoon = () => {
    const isHindiEnabled = useAppSelector((state: RootState) => state.developerOptions.isHindiEnabled);
    const styles = useMemo(() => createStyles(), [isHindiEnabled]);
    const { t } = useTranslation();
    return (
        <View style={styles.container}>
            <FastImage source={ImageConstants.COMING_SOON} resizeMode='cover' style={styles.imageStyle} />
            <Text style={styles.comingSoonText}>{t("coming_soon")}</Text>
        </View>
    );
};

const createStyles = () => StyleSheet.create({
    container: {
        flex: .8,
        alignItems: "center",
        justifyContent: "center",
    },
    comingSoonText: {
        color: palette.blackColor,
        fontSize: 16,
        fontFamily: fonts.semibold()
    },
    imageStyle: {
        width: 200,
        height: 150,
    }
});



