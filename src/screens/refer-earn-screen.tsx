import React, { useMemo } from 'react';
import { View, StyleSheet, Text } from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { BaateinHeader } from '../components/common/baatein-header';
import { palette } from '../theme/palette';
import FastImage from '@d11/react-native-fast-image';
import { ImageConstants } from '../constants/image-constants';
import { fonts } from '../utils/fonts';
import { RootState, useAppSelector } from '../store';


export const ReferEarnScreen = () => {
    const isHindiEnabled = useAppSelector((state: RootState) => state.developerOptions.isHindiEnabled);
    const styles = useMemo(() => createStyles(), [isHindiEnabled]);
    return (
        <View style={styles.container}>
            <BaateinHeader />
            <LinearGradient colors={palette.comingSoonGradient} style={styles.innerContainer}>
                <FastImage source={ImageConstants.COMING_SOON} resizeMode='cover' style={styles.imageStyle} />
                <Text style={styles.comingSoonText}>Coming Soon</Text>
            </LinearGradient>
        </View>
    );
};

const createStyles = () => StyleSheet.create({
    container: {
        flex: 1,
    },
    innerContainer: {
        flex: 1,
        alignItems: "center",
        justifyContent: "center",
    },
    comingSoonText: {
        color: palette.blackColor,
        fontSize: 16,
        fontFamily: fonts.semibold()
    },
    imageStyle: {
        width: "50%",
        height: "50%",
        borderRadius:200
    }
});



