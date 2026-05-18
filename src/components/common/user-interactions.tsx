import { FlatList, Image, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { ImageConstants } from "../../constants/image-constants";
import React from "react";
import { useDispatch, useSelector } from "react-redux";
import { RootState } from "../../store";
import LinearGradient from "react-native-linear-gradient";
import { Emoji } from "../../ludo/redux/actions/ludo-game/ludo-actions-types";
import { SCREEN_HEIGHT, SCREEN_WIDTH } from "../constants/Constants";
import FastImage from "@d11/react-native-fast-image";
import { buyStarsLogService, CLICK_EVENT, EVENT_KEY, USER_INTERACTIONS_EVENT, USER_INTERACTIONS_KEY } from "../../services/analyticsService";
import { isEmpty } from "lodash";
import { useTranslation } from "react-i18next";
import { hideEmojiSelector } from "../../store/slices/emojiSlice";

export const UserInteractions: React.FC<any> = React.memo(({ onSubmit, otherProps }: { onSubmit: (emojiId: string, emoji?: Emoji) => void, otherProps: any }) => {
    const emojisData = useSelector((state: RootState) => state.emojis.reactions || [])
    const showSelector = useSelector((state: RootState) => state.emojis.showSelector)
    const dispatch = useDispatch()

    const {t} = useTranslation()

    const onEmojiSelect = (item: Emoji) => {
        onSubmit(item.id, item)
        const { tableId,
            gameType,
            currentRound,
            userId
        } = otherProps

        buyStarsLogService(
            CLICK_EVENT,
            {
                [USER_INTERACTIONS_EVENT.EMOJI_EVENT]: USER_INTERACTIONS_EVENT.EMOJI_CLICKED,
                [EVENT_KEY.PAGE_NAME_KEY]: gameType,
                [USER_INTERACTIONS_KEY.EMOJI_TYPE]: item.type,
                [USER_INTERACTIONS_KEY.GAME_ID]: tableId,
                [USER_INTERACTIONS_KEY.GAME_TYPE]: gameType,
                [USER_INTERACTIONS_KEY.CURRENT_ROUND]: currentRound,
                [USER_INTERACTIONS_KEY.USER_ID]: userId,
                [USER_INTERACTIONS_KEY.EMOJI_NAME]: item.id,
            }
        );
        dispatch(hideEmojiSelector())
    }

    const handleHideEmoji = () => {
        dispatch(hideEmojiSelector())
    }

    return <>
        {showSelector && !isEmpty(emojisData)
            ? <>
                <TouchableOpacity
                    style={[styles.zIndexStyle, StyleSheet.absoluteFill]}
                    onPress={handleHideEmoji}
                />
                <LinearGradient 
                    style={[styles.rectangleLineargradient, otherProps.gameType === "SC" ? styles.rectangleLineargradientBottom : styles.hcRectangleLineargradientBottom]} 
                    locations={[0, 0.99]} 
                    colors={otherProps.gameType === "SC" ? ['#322a26', '#1e1814'] : ['#3B5772', '#182C42']} 
                    useAngle={true} 
                    angle={180}
                >
                    <View style={styles.rowContainer}>
                        <Text style={styles.tapToReact}>{t('tap_to_react')}</Text>
                        <TouchableOpacity style={styles.tapToReactCross} onPress={handleHideEmoji} ><Image style={styles.cross} source={ImageConstants.TRANSPARENT_CROSS_ICON} /></TouchableOpacity>
                    </View>
                    <View style={styles.emojiContainer}>
                        {
                           !isEmpty(emojisData) ?
                             <FlatList
                                data={emojisData}
                                renderItem={({ item, index }: { item: Emoji, index: number }) => {
                                    return <TouchableOpacity key={item.id + index} onPress={() => onEmojiSelect(item)} >
                                        <FastImage style={styles.gifReaction} source={{ uri: item.uri, priority: 'high' }} />
                                    </TouchableOpacity>;
                                }}
                                keyExtractor={item => item.id}
                                numColumns={5}
                            />
                            : null
                        }
                    </View>
                </LinearGradient>
            </>
            : null
        }
    </>
});

// export const UserInteractionButton = React.memo(ReactionButton)

const styles = StyleSheet.create({
    zIndexStyle: { zIndex: 101 },
    emojiContainer: { flexDirection: 'row', justifyContent: 'center', margin: '5%' },
    cross: {
        width: 10,
        height: 10,
        alignSelf: 'center'
    },
    rowContainer: {
        paddingTop: '5%',
        marginHorizontal: '10%',
        alignItems: 'center',
        flexGrow: 1,
        width: '90%',
        justifyContent: 'space-between'
    },
    gifReaction: {
        width: 36,
        height: 36,
        margin: 8
    },
    tapToReact: {
        position: 'absolute',
        left: 0,
        bottom: 0,
        alignSelf: 'center',
        fontSize: 12,
        fontStyle: "italic",
        fontFamily: "Inter-Light",
        color: "#fee48c",
        textAlign: "left"
    },
    tapToReactCross: {
        position: 'absolute',
        right: 0,
        bottom: '30%',
        alignSelf: 'center',
    },
    rectangleLineargradient: {
        shadowColor: "rgba(0, 0, 0, 0.65)",
        shadowOffset: {
            width: 0,
            height: 0
        },
        right: SCREEN_WIDTH * 0.03,
        shadowRadius: 12.28,
        elevation: 12.28,
        shadowOpacity: 1,
        borderRadius: 8,
        borderStyle: "solid",
        borderWidth: 1,
        opacity: 0.94,
        position: 'absolute',
        zIndex: 102,
        justifyContent: "center",
        alignItems: "center",
        backgroundColor: "transparent",
    },
    rectangleLineargradientBottom: {
        bottom: SCREEN_HEIGHT * 0.1,
        borderColor: "rgba(190, 190, 190, 0.3)",
    },
    hcRectangleLineargradientBottom: {
        bottom: SCREEN_HEIGHT * 0.2,
        borderColor: "rgba(177, 195, 215, 0.30)",
    }
});
