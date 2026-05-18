import React from 'react'
import { scale360Width } from '../../utils/normalize-styles'
import { Text, TextStyle, ViewStyle } from 'react-native'
import LinearGradient from 'react-native-linear-gradient'
import { useTranslation } from 'react-i18next'
import { FONT_WEIGHT } from '../../theme/typography'
import { palette } from '../../theme/palette'

interface INormalTcCaptainComponent {
    isCap: boolean,
    iconStyle?: ViewStyle,
    textStyle?: TextStyle
}

export default function NormalTcCaptainComponent(props: INormalTcCaptainComponent) {
    const { isCap, iconStyle, textStyle } = props
    const colors = isCap ? ['#FFDD63', '#B79B50', '#926D4C'] : ['#FFDD63', '#B79B50', '#926D4C']
    const locations = [0, 0.28, 1]
    const { t } = useTranslation();

    return (
        <LinearGradient locations={locations} colors={colors} useAngle={true} angle={180} style={[styles.coinStyle, iconStyle || {}]}>
            <Text style={[styles.radioTextStyle, textStyle || {}]}  >
                {isCap ? t('captain_short') : t('vice_captain_short')}
            </Text>
        </LinearGradient>
    )
}

const styles = {
    coinStyle: {
        height: scale360Width(20),
        width: scale360Width(20),
        alignItems: 'center',
        justifyContent: 'center',
        borderRadius: scale360Width(10),
        marginHorizontal: scale360Width(5)
    },
    radioTextStyle: {
        fontSize: 10,
        color: palette.whiteColor,
        fontWeight: FONT_WEIGHT.BOLD,
    },
}
