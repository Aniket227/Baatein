import React, { useMemo } from 'react';
import { View, StyleSheet, Text } from 'react-native';
import { ButtonWithImage } from '../../../components/common/button-with-image';
import { useTranslation } from 'react-i18next';
import { fonts } from '../../../utils/fonts';
import { palette } from '../../../theme/palette';
import { RootState, useAppSelector } from '../../../store';
import FastImage from '@d11/react-native-fast-image';
import { Astro } from '../../../types/astroTypes';
import { ImageConstants } from '../../../constants/image-constants';

interface Props {
    agent: Astro;
    chatNow: () => void
}

export const AstroCard: React.FC<Props> = ({ agent, chatNow }) => {
    const { t } = useTranslation();
    const isHindiEnabled = useAppSelector((state: RootState) => state.developerOptions.isHindiEnabled);
    const styles = useMemo(() => createStyles(), [isHindiEnabled]);
    const agentImage = useMemo(() => {
        return { uri: agent?.image_url }
    }, [agent])

    return (
        <View style={styles.mainContainer}>
            <FastImage source={agentImage} style={styles?.agentImg} />
            <View style={styles.flex}>
                <Text style={styles.onlineText}>{t('astro.online')}</Text>
                <Text style={styles.headerText}>{agent?.name}</Text>
                <Text style={styles.tagline}>{agent?.tagging}</Text>
            </View>
            <ButtonWithImage
                touchEnabled={true}
                buttonTitle={t('astro.chat_now')}
                imageSource={ImageConstants.MESSAGE_ICON}
                imageStyle={styles.msgImgStyle}
                containerStyle={styles.chatBtnContainer}
                onButtonPress={chatNow}
                buttonTitleStyle={styles.chatBtnText} />
        </View>
    );
};

const createStyles = () => StyleSheet.create({
    mainContainer: {
        flexDirection: "row",
        backgroundColor: palette.whiteColor,
        borderRadius: 8,
        elevation: 10,
        zIndex: 1,
        padding: 10,
        gap: 8,
        alignItems: "center"
    },
    agentImg: {
        width: "18%",
        height: 50,
        borderRadius: 8
    },
    flex: {
        flex: 1,
    },
    headerText: {
        fontFamily: fonts.semibold(),
        fontSize: 12,
        color: palette.blackColor
    },
    onlineText: {
        fontFamily: fonts.regular(),
        fontSize: 9,
        color: palette.lightGreenTextColor
    },
    tagline: {
        fontFamily: fonts.regular(),
        fontSize: 9,
        color: palette.purpleColor,
        backgroundColor: palette.lightPurpleColor,
        borderRadius: 4,
        paddingHorizontal: 4,
        alignSelf: "flex-start"
    },
    subHeaderText: {
        fontFamily: fonts.regular(),
        fontSize: 14,
        lineHeight: 20,
        color: palette.blackColor
    },
    chatBtnContainer: {
        width: '30%',
        backgroundColor: palette.purpleColor,
        paddingVertical: 7,
        justifyContent: "center",
        alignItems: "center",
        borderRadius: 50,
        flexDirection: "row",
    },
    chatBtnText: {
        fontSize: 12,
        fontFamily: fonts.semibold(),
        color: "#FDFCFF",
        marginRight: 7,
        maxWidth: "95%"
    },
    msgImgStyle: {
        width: 15,
        height: 14,
    }
});