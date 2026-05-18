import React, { memo, useMemo } from 'react'
import { View, Text, StyleSheet, Image, TouchableOpacity, FlatList } from 'react-native'
import { palette } from '../../../theme/palette'
import { Agent, AgentV2 } from '../../../types/aiTypes'
import { ImageConstants } from '../../../constants/image-constants'
import { useTranslation } from 'react-i18next'
import { GradientBubble } from './GradientBubble'
import { fonts } from '../../../utils/fonts'
import { RootState, useAppSelector } from '../../../store'

interface ChooseOpponentListProps {
    agents: AgentV2[]
    onPressPlay: (agent: AgentV2) => void
}

export const ChooseOpponentList = memo(({ agents, onPressPlay }: ChooseOpponentListProps) => {
    const { t } = useTranslation();
    const isHindiEnabled = useAppSelector((state: RootState) => state.developerOptions.isHindiEnabled);
    const styles = useMemo(() => createStyles(), [isHindiEnabled]);

    const renderItem = ({ item }: { item: AgentV2 }) => (
        <View style={styles.itemRow}>
            <Image source={{ uri: item.image_url }} style={styles.avatar} />
            <View style={styles.rightContainer}>
                <View style={styles.infoBlock}>
                    <Text style={styles.onlineText}>{t('home.•_Online')}</Text>
                    <View style={styles.locationRow}>
                        <Image source={ImageConstants.LOCATION_PIN} style={styles.pinIcon} />
                        <Text style={styles.locationText}>{item.location}</Text>
                    </View>
                </View>
                <Text style={styles.nameText}>{item.name}, {item.age}</Text>
                <View style={styles.bubbleContainer}><GradientBubble gradientColor={[palette.purpleColorOpacity10, palette.transparent]} imagePath={ImageConstants.USER_ICON} text={item?.personality?.key_traits} /></View>
                <View style={styles.statusBlock}>
                    {/* <TouchableOpacity disabled={true} style={styles.playButton} activeOpacity={0.9}>
                        <Text style={styles.playText}>Coming Soon</Text>
                    </TouchableOpacity> */}
                    <TouchableOpacity style={styles.playButton} activeOpacity={0.9} onPress={() => onPressPlay(item )}>
                        <Text style={styles.playText}>{t('home.Play')}</Text>
                    </TouchableOpacity>
                </View>
            </View>
        </View>
    )

    const GradientSeparator = () => {
        return (
            <View style={styles.separator} />
        );
    };

    return (
        <>
            <Text style={styles.headerText}>{t('home.Choose_Opponent')}</Text>
            <FlatList
                data={agents}
                keyExtractor={(a) => a._id}
                renderItem={renderItem}
                ItemSeparatorComponent={() => <GradientSeparator />}
                showsVerticalScrollIndicator={false}
                contentContainerStyle={styles.listContent}
            />
        </>
    )
})

const createStyles = () => StyleSheet.create({
    headerText: {
        fontFamily: fonts.semibold(),
        fontSize: 18,
        color: '#401C7A',
        textAlign: 'center',
        marginTop: 8,
        marginBottom: 12
    },
    listContent: {
        paddingBottom: 16,
        paddingTop: 10,
        paddingHorizontal: 10
    },
    itemRow: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: palette.whiteColor,
        elevation: 5,
        borderRadius: 8,
        overflow: "hidden"
    },
    separator: {
        height: 12,
        width: "100%"
    },
    avatar: {
        width: '25%',
        height: '100%',
        backgroundColor: palette.whiteColor,
    },
    infoBlock: {
        flex: 1,
        justifyContent: "space-between",
        flexDirection: "row",
        paddingHorizontal: 12
    },
    nameText: {
        flex: 1,
        fontFamily: fonts.semibold(),
        fontSize: 16,
        color: palette.brownDarkColor,
        paddingHorizontal: 12
    },
    locationRow: {
        flexDirection: 'row',
        marginTop: 2
    },
    pinIcon: {
        width: 14,
        height: 14,
        marginRight: 6,
        resizeMode: 'contain'
    },
    locationText: {
        fontFamily: fonts.regular(),
        fontSize: 11,
        color: palette.blackColor
    },
    statusBlock: {
        alignItems: 'flex-end'
    },
    onlineText: {
        fontFamily: fonts.regular(),
        fontSize: 11,
        color: palette.lightGreenTextColor,
    },
    playButton: {
        // width: 90,
        backgroundColor: palette.purpleColor,
        paddingHorizontal: 18,
        paddingVertical: 5,
        borderTopLeftRadius: 20
    },
    playText: {
        fontFamily: fonts.semibold(),
        color: palette.whiteColor,
        fontSize: 14,
        textAlign: 'center'
    },
    bubbleContainer: {
        paddingLeft: 20,
        width: "90%"
    },
    rightContainer: {
        flex: 1,
        paddingTop: 12
    }
})


