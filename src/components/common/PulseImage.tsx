import React, { useEffect } from 'react';
import Animated, {
    useSharedValue,
    useAnimatedStyle,
    withRepeat,
    withTiming,
    interpolate,
    cancelAnimation,
    Easing,
} from 'react-native-reanimated';
import FastImage from '@d11/react-native-fast-image';
import { ImageConstants } from '../../constants/image-constants';
import { StyleSheet } from 'react-native';

const AnimatedFastImage = Animated.createAnimatedComponent(FastImage);

export const AnimatedMic = ({ isActive }: { isActive: boolean }) => {
    const progress = useSharedValue(0);

    useEffect(() => {
        cancelAnimation(progress);

        if (isActive) {
            progress.value = 0;
            progress.value = withRepeat(
                withTiming(1, {
                    duration: 800,
                    easing: Easing.inOut(Easing.ease),
                }),
                -1,
                true
            );
        } else {
            progress.value = withTiming(0, { duration: 200 });
        }

        return () => {
            cancelAnimation(progress);
        };
    }, [isActive]);

    const animatedStyle = useAnimatedStyle(() => {
        const opacity = interpolate(progress.value, [0, 1], [0.6, 1]);

        return {
            opacity,
        };
    });

    return (
        <AnimatedFastImage
            source={ImageConstants.MIC_ICON_GRAY}
            resizeMode="contain"
            style={[styles.micIconStyle, animatedStyle]}
        />
    );
};

const styles = StyleSheet.create({
    micIconStyle: {
        width: 20,
        height: 20,
        alignSelf: 'center',
        marginBottom: 5,
        paddingHorizontal: 20
    },
});