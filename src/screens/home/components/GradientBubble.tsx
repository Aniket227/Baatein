import React, { useMemo } from 'react'
import { Image, ImageSourcePropType, StyleSheet, Text } from "react-native"
import LinearGradient from "react-native-linear-gradient"
import { palette } from "../../../theme/palette"
import { fonts } from '../../../utils/fonts'
import { RootState, useAppSelector } from '../../../store'

interface Props {
    gradientColor: Array<string>,
    text: string,
    imagePath: ImageSourcePropType
}
export const GradientBubble = ({ text, gradientColor, imagePath }: Props) => {
    const isHindiEnabled = useAppSelector((state: RootState) => state.developerOptions.isHindiEnabled);
    const styles = useMemo(() => createStyles(), [isHindiEnabled]);
    return <LinearGradient start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} colors={gradientColor || [palette.transparent, palette.transparent]} style={styles.textBubble}>
        <Image source={imagePath} style={styles.userIcon} />
        <Text allowFontScaling={false} style={styles.bubbleText} numberOfLines={2}>{text || ''}</Text>
    </LinearGradient>
}
const createStyles = () => StyleSheet.create({
    textBubble: {
        flexDirection: 'row',
        alignItems: 'center',
        borderRadius: 5,
        paddingVertical: 6,
        marginBottom: 6,
    },
    bubbleText: {
        flex: 1,
        fontSize: 10,
        color: palette.blackColor,
        fontFamily: fonts.regular()
    },
    userIcon: {
        width: 15,
        height: 15,
        left: -7,
        resizeMode: 'contain'
    }
})