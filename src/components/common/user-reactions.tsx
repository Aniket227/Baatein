import { Animated, Image, StyleSheet } from "react-native";
import React, { useEffect, useRef } from "react";
import { useSelector } from "react-redux";
import { RootState } from "../../store";
import { buyStarsLogService, CLICK_EVENT, EVENT_KEY, USER_INTERACTIONS_EVENT, USER_INTERACTIONS_KEY } from "../../services/analyticsService";
import { Emoji } from "../../ludo/redux/actions/ludo-game/ludo-actions-types";
import { SCREEN_HEIGHT } from "../constants/Constants";

export const UserReaction: React.FC<any> = ({ reaction, onFinish, otherProps }) => {
    const animatedValue = useRef(new Animated.Value(0)).current;
    const springToMiddleRef = useRef<ReturnType<typeof setTimeout> | null>(null);
    const isMountedRef = useRef(true);

    const emojisData = useSelector((state: RootState) => state.emojis.reactions || [])
    const selectedEmoji = emojisData.find((e:any) => reaction && e.id === reaction)

    useEffect(() => {
        const { tableId,
            gameType,
            currentRound,
            emojiId,
            userId
        } = otherProps

        const emoji: Emoji | undefined = emojisData.find((e) => e.id === emojiId)

        if (emoji) {
            buyStarsLogService(
                CLICK_EVENT,
                {
                    [USER_INTERACTIONS_EVENT.EMOJI_EVENT]: USER_INTERACTIONS_EVENT.EMOJI_RENDERED,
                    [EVENT_KEY.PAGE_NAME_KEY]: gameType,
                    [USER_INTERACTIONS_KEY.EMOJI_TYPE]: emoji.type,
                    [USER_INTERACTIONS_KEY.GAME_ID]: tableId,
                    [USER_INTERACTIONS_KEY.GAME_TYPE]: gameType,
                    [USER_INTERACTIONS_KEY.CURRENT_ROUND]: currentRound,
                    [USER_INTERACTIONS_KEY.USER_ID]: userId,
                    [USER_INTERACTIONS_KEY.EMOJI_NAME]: emoji.id,
                }
            );
        }
        return () => {
            animeRef.current?.stop()
        }
    }, [])

    const animeRef = useRef<any>(null);
    useEffect(() => {
        isMountedRef.current = true;
        const springToMiddle = () => {
            animeRef.current = Animated.spring(animatedValue, {
                toValue: 0.5,
                useNativeDriver: true,
                stiffness: 100,
                damping: 100,
                mass: 1,
            }).start(() => {
                if (!isMountedRef.current) return;
                animeRef.current?.stop();
                springToMiddleRef.current = setTimeout(springAway, 1800);
            });
        };

        const springAway = () => {
            animeRef.current = Animated.spring(animatedValue, {
                toValue: 1,
                useNativeDriver: true,
                stiffness: 100,
                damping: 50,
                mass: 1,
            }).start(() => {
                if (!isMountedRef.current) return;
                animatedValue.setValue(0);
                animeRef.current?.stop();
                animeRef.current = null;
                if (onFinish) {
                    onFinish();
                }
            });
        };

        if (reaction && selectedEmoji?.uri) {
            animeRef.current?.stop();
            animatedValue.setValue(0);
            springToMiddle();
        }

        return () => {
            isMountedRef.current = false;
            animeRef.current?.stop();
            animeRef.current = null;
            if (springToMiddleRef.current) {
                clearTimeout(springToMiddleRef.current);
                springToMiddleRef.current = null;
            }
        };
    }, [reaction, selectedEmoji?.uri]);

    const translateY = animatedValue.interpolate({
        inputRange: [0, 0.5, 1],
        outputRange: otherProps.gameType === "CL" ? otherProps.position === "bottom" ? [0, -SCREEN_HEIGHT * 0.23, -SCREEN_HEIGHT * 0.46] : [SCREEN_HEIGHT * 0.16, SCREEN_HEIGHT * 0.32, SCREEN_HEIGHT * 0.48] : [200, 0, -200]
    });
    const opacity = animatedValue.interpolate({
        inputRange: [0, 0.5, 1],
        outputRange: [0, 1, 0]
    });

    return selectedEmoji?.uri
        ? <Animated.View
            style={[
                styles.animatedContainer,
                otherProps.gameType === "CL" ? styles.clAnimatedContainerBottom : styles.emptyStyle,
                {
                    transform: [{ translateY }],
                    opacity: opacity
                },
                otherProps.gameType === "SC" ? styles.animatedContainerBottom : styles.hcAnimatedContainerBottom
            ]}
        >
            <Image style={styles.gifReaction} source={{ uri: selectedEmoji?.uri }} />
        </Animated.View>
        : null
}

// export const UserInteractionButton = React.memo(ReactionButton)

const styles = StyleSheet.create({
    animatedContainer: {
        width: '25%',
        aspectRatio: 1,
        alignItems: 'center',
        justifyContent: 'center',
        position: 'absolute',
        alignSelf: 'center',
        zIndex: 100
    },
    clAnimatedContainerBottom: {
        width: "100%"
    },
    animatedContainerBottom: {
        bottom: "110%"
    },
    hcAnimatedContainerBottom: {
        bottom: "70%"
    },
    gifReaction: {
        width: '100%',
        aspectRatio: 1
    },
    emptyStyle: {}
});
