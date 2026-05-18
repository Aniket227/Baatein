import React, { useEffect } from "react";
import { Image, StyleSheet, TouchableOpacity } from "react-native";
import { useDispatch, useSelector } from "react-redux";
import { ImageConstants } from "../../constants/image-constants";
import { RootState } from "../../store";
import { SCREEN_WIDTH } from "../constants/Constants";
import { buyStarsLogService, CLICK_EVENT, EVENT_KEY, USER_INTERACTIONS_EVENT, USER_INTERACTIONS_KEY } from "../../services/analyticsService";
import { LudoGameState } from "../../ludo/redux/actions/ludo-game/ludo-actions-types";
import { hideEmojiSelector, showEmojiSelector } from "../../store/slices/emojiSlice";

export const UserInteractionButton: React.FC<any> = ({ visible, otherProps }) => {
    const emojisData = useSelector((state: RootState) => state.emojis?.reactions || [])
    const showSelector = useSelector((state: RootState) => state.emojis?.showSelector)
    const dispatcher = useDispatch()

    useEffect(() => {
        return () => {
            dispatcher(hideEmojiSelector())
        }
    }, [])



    const onClick = () => {
        const { tableId,
            gameType,
            currentRound,
            userId
        } = otherProps

        buyStarsLogService(
            CLICK_EVENT,
            {
                [EVENT_KEY.PAGE_NAME_KEY]: gameType,
                [USER_INTERACTIONS_EVENT.EMOJI_EVENT]: USER_INTERACTIONS_EVENT.USER_INTERACTION_CLICKED,
                [USER_INTERACTIONS_KEY.GAME_ID]: tableId,
                [USER_INTERACTIONS_KEY.GAME_TYPE]: gameType,
                [USER_INTERACTIONS_KEY.CURRENT_ROUND]: currentRound,
                [USER_INTERACTIONS_KEY.USER_ID]: userId
            }
        );

        dispatcher(showEmojiSelector())

    }


    return <>
        {
            emojisData.length && visible && !showSelector
                ? <TouchableOpacity onPress={onClick} style={[styles.reactionButton, otherProps.gameType === "SC" ? styles.reactionButtonTop : styles.hcReactionButtonTop]}>
                    <Image 
                        style={styles.reactionIcon} 
                        source={otherProps.gameType === "SC" ? 
                                ImageConstants.USER_REACTION_BUTTON_PNG 
                            : otherProps.gameType === "CL" ?
                                ImageConstants.LUDO_USER_REACTION_BUTTON_PNG :
                            ImageConstants.HC_USER_REACTION_BUTTON_PNG} />
                </TouchableOpacity>
                : null
        }

    </>
}

// export const UserInteractionButton = React.memo(ReactionButton)

const styles = StyleSheet.create({
    reactionButton: {
        position: 'absolute',
        right: SCREEN_WIDTH * 0.03,
        zIndex: 100
    },
    reactionButtonTop: {
        top: "110%"
    },
    hcReactionButtonTop: {
        top: "0%"
    },
    reactionIcon: {
        width: 40,
        height: 40
    },
    cross: {
        width: 10,
        height: 10,
        alignSelf: 'center'
    },
    rowContainer: {
        marginTop: '5%',
        marginHorizontal: '10%',
        alignItems: 'center',
        flexGrow: 1,
        width: '90%',
        justifyContent: 'space-between'
    },
    gifReaction: {
        width: '40%',
        aspectRatio: 1,
        margin: 4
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
        bottom: '-24%',
        marginHorizontal: '10%',
        shadowRadius: 12.28,
        elevation: 12.28,
        shadowOpacity: 1,
        borderRadius: 8,
        borderStyle: "solid",
        borderColor: "rgba(190, 190, 190, 0.3)",
        borderWidth: 1,
        opacity: 0.94,
        position: 'absolute',
        zIndex: 102,
        backgroundColor: "transparent",
    }
});
