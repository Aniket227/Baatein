import React, { useMemo } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image } from 'react-native';
import FastImage from '@d11/react-native-fast-image';
import { palette } from '../../../theme/palette';
import { ImageConstants } from '../../../constants/image-constants';
import { fonts } from '../../../utils/fonts';
import { RootState, useAppSelector } from '../../../store';
import { useTranslation } from 'react-i18next';
import { Astro } from '../../../types/astroTypes';

type Props = {
    expert: Astro | any;
    onPress?: (id: any) => void;
};

export const ExpertAstro = ({ expert, onPress }: Props) => {
    const isHindiEnabled = useAppSelector((state: RootState) => state.developerOptions.isHindiEnabled);
    const styles = useMemo(() => createStyles(), [isHindiEnabled]);
    const { t } = useTranslation()

    return (
        <TouchableOpacity
            onPress={() => onPress?.(expert)}
            style={styles.cardWrapper}
            activeOpacity={.9}>
            <View style={styles.flex}>
                <View style={styles.headerRow}>
                    <Text allowFontScaling={false} style={styles.onlineText}>{t('astro.online')}</Text>
                    {expert?.location ? (
                        <View style={styles.locationContainer}>
                            <Image source={ImageConstants.LOCATION_PIN} style={styles.locationIcon} />
                            <Text allowFontScaling={false} numberOfLines={1} ellipsizeMode="tail" style={styles.locationText}>{expert?.location}</Text>
                        </View>
                    ) : null}
                </View>

                <FastImage
                    source={{ uri: expert?.image_url || 'https://picsum.photos/seed/expert/200/200' }}
                    style={styles.image}
                />

                <View style={styles.content}>
                    <Text allowFontScaling={false} style={styles.name}>{`${expert.name}, ${expert?.age} ${t('astro.years')}`}</Text>
                    {expert?.tags?.length > 0 && <View style={styles.tagContainer}>
                        {expert?.tags?.map((item: string, index: number) => (
                            <Text key={index} allowFontScaling={false} style={styles.pill}>
                                {item}
                            </Text>
                        ))}
                    </View>}
                    {!!expert?.tag_line && <Text allowFontScaling={false} style={styles.subText}>{expert?.tag_line}</Text>}
                    <View style={styles.chatBubble}>
                        <View style={styles?.flexRow}>
                        <Image source={ImageConstants.ADD_COIN_ICON} style={styles.addCoin} />
                        <Text style={styles?.chatBtnText}>{t("astro.chat_now")}</Text>
                        </View>
                        <Image source={ImageConstants.MESSAGE_ICON} style={styles.chatIcon} />
                    </View>
                </View>
            </View>
        </TouchableOpacity>
    );
};

const createStyles = () => StyleSheet.create({
    cardWrapper: {
        width: '97%',
        flex: 1,
        backgroundColor: palette.whiteColor,
        borderRadius: 16,
        padding: 12,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.08,
        shadowRadius: 6,
        elevation: 3,
        marginVertical: 8,
        alignSelf: "center",
    },
    flex: {
        flex: 1
    },
    row: {
        flexDirection: 'row',
    },
    image: {
        width: '100%',
        height: 150,
        borderRadius: 12,
    },
    content: {
        flex: 1,
        paddingTop: 5
    },
    headerRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 3
    },
    onlineText: {
        color: palette.lightGreenTextColor,
        fontFamily: fonts.regular(),
        fontSize: 12,
    },
    locationContainer: {
        flexDirection: 'row',
        gap: 4,
        flex: 1,
        alignItems: "center",
        justifyContent: "flex-end",
    },
    locationIcon: {
        width: 14,
        height: 14,
        resizeMode: 'contain',
    },
    locationText: {
        fontSize: 12,
        color: palette.brownDarkColor,
        fontFamily: fonts.regular(),
    },
    name: {
        fontSize: 14,
        color: palette.brownDarkColor,
        fontFamily: fonts.semibold(),
    },
    pill: {
        alignSelf: 'flex-start',
        backgroundColor: palette.lightPurpleColor,
        color: palette.purpleColor,
        paddingHorizontal: 5,
        textAlign: "center",
        paddingVertical: 2,
        borderRadius: 6,
        fontFamily: fonts.semibold(),
        fontSize: 10,
    },
    subText: {
        color: palette.blackColor,
        fontFamily: fonts.medium(),
        fontSize: 10,
        marginTop: 4,
        flex: 1
    },
    flexRow: {
        flexDirection: "row",
        gap: 8
    },
    chatBubble: {
        width: "100%",
        borderRadius: 20,
        paddingVertical: 10,
        paddingHorizontal: 15,
        backgroundColor: palette.purpleColor,
        flexDirection: "row",
        alignItems: 'center',
        justifyContent: "space-between",
        gap: 10,
        marginTop: 10,
    },
    chatIcon: {
        width: 18,
        height: 18,
        resizeMode: 'contain',
        tintColor: palette.whiteColor,
    },
    addCoin: {
        width: 18,
        height: 18,
        resizeMode: 'contain',
    },
    tagContainer: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 6,
        marginTop: 6,
    },
    chatBtnText: {
        fontSize: 12,
        fontFamily: fonts?.semibold(),
        color: "#FDFCFF"
    }
});

export default ExpertAstro;


