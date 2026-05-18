import { useEffect, useMemo, useState } from "react";
import { Text, StyleSheet, View, Image, Pressable, TouchableOpacity } from "react-native";

import { ImageConstants } from "../../../constants/image-constants";
import LudoSubscriptionManager from "../ludo-firebase-subscribers-manger";
import { useDispatch, useSelector } from "react-redux";
import { Game_State, User_Game_State } from "../../redux/actions/ludo-game/ludo-actions-types";
import { DiceLoader } from "./ludo-animated-dice";
import { useTranslation } from "react-i18next";
import { MessageTokenColours, PlayersPosition } from "../constants/constants";
import LinearGradient from "react-native-linear-gradient";
import { FONT_WEIGHT } from "../../../theme/typography";
import FastImage from "@d11/react-native-fast-image";
import { AppColors } from "../../../theme/colors";
import { StackActions, useNavigation } from "@react-navigation/core";
import BackgroundTimer from 'react-native-background-timer';
import { UserInteractionButton } from "../../../components/common/user-interactions-button";
import { RootState } from "../../../store";
import { updateUserExtraRoll, updateUserMove } from "../../redux/actions/ludo-game/ludoGameStore";
import TournamentLudoSubscriptionManager from "../tournament-ludo-firebase-subscribers-manager";
import { TourneyDiceLoader } from "../ludo-tourney/common/tourney-ludo-animated-dice";
import { FIREBASE_RTDB_CONSTANTS } from "../../ludo-constants";
import LudoSubscriber from "../ludo-firebase-subscriber";
import { buyStarsLogService, CL_EVENT_KEY, CLICK_EVENT } from "../../../services/analyticsService";
// import Bugsnag from "@bugsnag/react-native";
import database from '@react-native-firebase/database';
import { palette } from "../../../theme/palette";
import { useContest } from "../../ludo_live/context/ContestContext";

const TournamentCurrentTurnSubscriptionNodes = [
    FIREBASE_RTDB_CONSTANTS.userTurn
]

interface LudoActionsComponentProps { }

export const LudoActionsComponent = (props: LudoActionsComponentProps) => {
    const { t } = useTranslation();
    const dispatch = useDispatch()
    const navigation = useNavigation()
    const isClassicLudo = useSelector((state: RootState) => state.ludo.isClassicLudo)
    const contest = useSelector((state: RootState) => state.ludo.contest) || useContest()?.contest;
    const currentTurn = useSelector((state: RootState) => state.ludo.currentTurn)
    const currentRound = useSelector((state: RootState) => state.ludo.currentRound)
    const diceValue = useSelector((state: RootState) => state.ludo.diceValue)
    const displayMessage = useSelector((state: RootState) => state.ludo[PlayersPosition.bottom]?.message)
    const isExtraRoll = useSelector((state: RootState) => state.ludo[PlayersPosition.bottom]?.extraRoll)
    const gamePlayState = useSelector((state: RootState) => state.ludo[PlayersPosition.bottom]?.state)
    const diceRollStatus = useSelector((state: RootState) => state.ludo.diceRollStatus)
    const gameId = useSelector((state: RootState) => state.ludo.gameId)
    const lowerUserId = useSelector((state: RootState) => state.ludo[PlayersPosition.bottom]?.userId);
    const colour = useSelector((state: RootState) => state.ludo[PlayersPosition.top]?.colour);
    const gameState = useSelector((state: RootState) => state.ludo.gameState)
    const turnsLeft = useSelector((state: RootState) => { return state.ludo[PlayersPosition.bottom]?.turnsLeft }) || 0
    const totalMoves = useSelector((state: RootState) => state.ludo.tipsData?.totalMoves) || 0
    const tournamentCurrentTurn = useSelector((state: RootState) => state.ludo.tournamentCurrentTurn)
    const turnEpochTimeLimit = useSelector((state: RootState) => state.ludo[PlayersPosition.bottom]?.turnEpochTimeLimit || 0)
    const myAuthId = useSelector((state: RootState) => state.user?.authUid)

    const { isTournament } = contest

    const [rollable, setRollable] = useState(false)
    const [showDisplayMessageComponent, setShowDisplayMessageComponent] = useState(true);
    const [localMove, setLocalMove] = useState('')

    useEffect(() => {
        if (isTournament) {
            TournamentLudoSubscriptionManager.getInstance().setUpUniqueSubscriptions()
        } else {
            LudoSubscriptionManager.getInstance().setUpUniqueSubscriptions()
        }
    }, [])

    useEffect(() => {
        if (currentTurn) {
            setRollable(true)
        }
    }, [currentTurn])

    useEffect(() => {
        if (isTournament && tournamentCurrentTurn) {
            const pathPrefix = TournamentLudoSubscriptionManager.getInstance().getGamePath()
            TournamentCurrentTurnSubscriptionNodes.forEach(leafNode => {
                const path = pathPrefix + FIREBASE_RTDB_CONSTANTS.tournamentGameplay + '/' + lowerUserId + leafNode + '/' + tournamentCurrentTurn
                new LudoSubscriber(leafNode + '/' + lowerUserId, path, TournamentLudoSubscriptionManager.getInstance().subscribeUserTurn(lowerUserId, PlayersPosition.bottom))
                TournamentLudoSubscriptionManager.getInstance().subscriptions[leafNode + '/' + lowerUserId]?.getValue()
            })
        }
    }, [tournamentCurrentTurn])

    const myTurn = myAuthId === currentTurn
    const message = useMemo(() => {
        const messageText = isExtraRoll
            ? `${t('extra_roll')}`
            : ''
        return messageText
            ? <View style={[styles.vectorParentPosition]}>
                <Image style={styles.vectorIcon} resizeMode="cover" source={ImageConstants.CL_MAGIC_ICON} />
                <Text style={[styles.messageText]}>{messageText}</Text>
                <Image style={[styles.vectorIcon, styles.vectorIconFlipped]} resizeMode="cover" source={ImageConstants.CL_MAGIC_ICON_FLIPPED} />
            </View>
            : null
    }, [isExtraRoll])

    const displayMessageComponent = useMemo(() => {
        return displayMessage && gamePlayState ? ProcessDisplayMessage(displayMessage.slice(), gamePlayState, t, navigation, isClassicLudo) : null;
    }, [displayMessage, gamePlayState])

    const displayTokenPressMessageComponent = useMemo(() => {
        const localDisplayMessage = `TOKEN_${colour} Tap on Red Tokens to check their points.`
        return localDisplayMessage && gamePlayState && !currentTurn && currentRound <= 0 ?
            ProcessDisplayMessage(localDisplayMessage.slice(), gamePlayState, t, navigation, isClassicLudo, currentTurn, currentRound, isTournament, colour)
            : null;
    }, [gamePlayState, colour])

    useEffect(() => {
        if (isExtraRoll || displayMessage) {
            setShowDisplayMessageComponent(true);
            BackgroundTimer.setTimeout(() => {
                setShowDisplayMessageComponent(false);
            }, 3500);
        }
    }, [isExtraRoll, displayMessage]);

    const rollDice = () => {
        try {
            const timeAvailableInSeconds = Math.floor((turnEpochTimeLimit - database().getServerTime().getTime()) / 1000)
            buyStarsLogService(CLICK_EVENT, {
                [CL_EVENT_KEY.GAME_ID]: gameId,
                reason: 'Clicking on Dice',
                diceRollStatus: diceRollStatus,
                currentRound: currentRound,
                isTournament: isTournament,
                localMove: localMove,
                timeAvailableInSeconds: timeAvailableInSeconds,
            });
            if (!isTournament && !diceValue) {
                setRollable(false)
                dispatch(updateUserMove({ position: PlayersPosition.bottom, move: '' }))
                LudoSubscriptionManager.getInstance().rollDice()
                LudoSubscriptionManager.getInstance().subscriptions[FIREBASE_RTDB_CONSTANTS.game_events + FIREBASE_RTDB_CONSTANTS.dice_roll]?.on()
            } else {
                setRollable(false)
                if (isTournament) {
                    setLocalMove('DICE_ROLL')
                    if (isExtraRoll) {
                        dispatch(updateUserExtraRoll({
                            position: PlayersPosition.bottom,
                            extraRoll: false
                        }))
                    }
                }
            }
        }
        catch (err) {
            // Bugsnag.notify(err)
        }
    }

    return (
        <View style={styles.frameParent}>
            {
                isTournament && !currentTurn && currentRound <= 0 ?
                    displayTokenPressMessageComponent
                    :
                    showDisplayMessageComponent && (currentTurn || gameState === Game_State.WINNINGS_DISTRIBUTED.toString())
                        ? isExtraRoll && message && currentTurn && gameState === Game_State.RUNNING.toString()
                            ? message
                            : displayMessageComponent
                        : null
            }
            {
                myTurn
                    ? <Pressable
                        disabled={!rollable}
                        onPress={rollDice}
                        style={styles.dicePressable}
                    >
                        <View style={styles.diceContainer}>
                            {isTournament ?
                                <TourneyDiceLoader key={lowerUserId + 'dice'} position={PlayersPosition.bottom} localMove={localMove} setLocalMove={setLocalMove} />
                                :
                                <DiceLoader key={lowerUserId + 'dice'} position={PlayersPosition.bottom} />
                            }

                        </View>
                    </Pressable>
                    : null
            }
            {
                myTurn && (
                    (isTournament && (rollable || localMove === 'DICE_ROLL')) ||
                    (!isTournament && !diceValue)
                ) ?<Text style={[styles.rollDice, !rollable ? styles.disabledRollDice : {}]}>{t('roll_dice')}</Text>
                    : null
            }
            {!isTournament && (gameId && (myTurn && diceValue) || (!myTurn && (lowerUserId || gameState === Game_State.RUNNING))) ?
                <View style={styles.userInteractionContainer}>
                    <UserInteractionButton
                        visible={(myTurn && diceValue) || !myTurn}
                        otherProps={{
                            tableId: gameId,
                            gameType: 'CL',
                            currentRound: (totalMoves - turnsLeft),
                            userId: lowerUserId
                        }}
                    />
                </View>
                : null}
        </View>
    );
};

export const DiceImages: string[] = [
    'DICE_PLACEHOLDER',
    'DICE_ONE',
    'DICE_TWO',
    'DICE_THREE',
    'DICE_FOUR',
    'DICE_FIVE',
    'DICE_SIX'
]

const ColorToLogo = (position: string) => {
    switch (position) {
        case MessageTokenColours.TOKEN_BLUE:
            return ImageConstants.CL_BLUE_ICON;
        case MessageTokenColours.TOKEN_GREEN:
            return ImageConstants.CL_GREEN_ICON;
        case MessageTokenColours.TOKEN_RED:
            return ImageConstants.CL_RED_ICON;
        case MessageTokenColours.TOKEN_YELLOW:
            return ImageConstants.CL_YELLOW_ICON;
    }
};

const ClassicColorToLogo = (position: string) => {
    switch (position) {
        case MessageTokenColours.TOKEN_BLUE:
            return ImageConstants.CLASSIC_BLUE_ICON;
        case MessageTokenColours.TOKEN_GREEN:
            return ImageConstants.CLASSIC_GREEN_ICON;
        case MessageTokenColours.TOKEN_RED:
            return ImageConstants.CLASSIC_RED_ICON;
        case MessageTokenColours.TOKEN_YELLOW:
            return ImageConstants.CLASSIC_YELLOW_ICON;
    }
};

const colors = ["TOKEN_GREEN", "TOKEN_YELLOW", "TOKEN_RED", "TOKEN_BLUE"];
const specialText = "__";

export const ProcessDisplayMessage = (displayMessage: string, gamePlayState: User_Game_State, translator: any, navigation: any, isClassicLudo: boolean, currentTurn?: '' | null, currentRound?: number, isTournament?: boolean, colour?: string) => {

    let children: any[] = []
    for (let child of displayMessage.split('\n')) {
        let colorFound: any = null
        for (let color of colors) {
            if (child?.includes(color)) {
                colorFound = color
            }
        }
        if (colorFound) {
            const texts = child.split(colorFound)
            texts.splice(1, 0,
                <View>
                    <FastImage source={isClassicLudo ? ClassicColorToLogo(colorFound) : ColorToLogo(colorFound)}
                        resizeMode={'contain'}
                        style={isClassicLudo ? styles.PlayerTurnIconClassic : styles.PlayerTurnIcon}
                    />
                </View>
            )
            children.push([...texts])
        }
        else {
            children.push(child)
        }
    }
    let formattedString: any[] = []
    formattedString = children.map(elements => {
        let child: any[] = []
        if (elements?.includes && elements?.includes(specialText)) {
            const subTexts: any = []
            let subString = elements
            let occurance = 0
            do {
                const splits = subString.split(specialText, 2)
                subTexts.push(splits[0])
                if (occurance % 2 == 0) {
                    subTexts.push(<Text style={[styles.otherMessageText, styles.offRedText]}>{splits[1]}</Text>)
                }
                else {
                    subTexts.push(<Text style={[styles.otherMessageText]}>{splits[1]}</Text>)
                }
                subString = subString.replace(splits[0], '')
                subString = subString.replace(specialText, '')
                subString = subString.replace(splits[1], '')
                occurance++
            }
            while (subString?.includes(specialText))
            if (subString) {
                subTexts.push(subString)
            }
            child = subTexts
        }
        else if (Array.isArray(elements)) {
            for (let text of [...elements.filter((_child: any) => !!_child)]) {
                if (text?.includes) {
                    if (text?.includes && text?.includes(specialText)) {
                        const subTexts: any = []
                        let subString = text
                        let occurance = 0
                        do {
                            const splits = subString.split(specialText, 2)
                            subTexts.push(splits[0])
                            if (occurance % 2 == 0) {
                                subTexts.push(<Text style={[styles.otherMessageText, styles.offRedText]}>{splits[1]}</Text>)
                            }
                            else {
                                subTexts.push(splits[1])
                            }
                            subString = subString.replace(splits[0], '')
                            subString = subString.replace(specialText, '')
                            subString = subString.replace(splits[1], '')
                            occurance++
                        }
                        while (subString?.includes(specialText))
                        if (subString) {
                            subTexts.push(subString)
                        }
                        child = [...child, ...subTexts]
                    }
                    else child = [...child, <Text style={styles.otherMessageText}>{text}</Text>]
                }
                else child = [...child, text]
            }
        }
        else child.push(<Text style={styles.otherMessageText}>{elements}</Text>)
        return child
    })

    return (formattedString?.length
        ? isTournament && !currentTurn && currentRound <= 0 ?
            <View style={[styles.tourneyVectorParentPosition]}>
                <View>
                    <FastImage
                        source={ColorToLogo(`TOKEN_${colour}`)}
                        resizeMode={'contain'}
                        style={styles.tourneyPlayerTurnIcon}
                    />
                </View>
                <View style={styles.tourneyCenteredTextRowContainer}>
                    <Text style={styles.tourneyOtherMessageText}>Tap on Red Tokens to check their points.</Text>
                </View>
            </View>
            :
            <View style={styles.messageContainer}>
                <LinearGradient
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 0 }}
                    colors={[
                        palette.ludoTransparent,
                        '#0f243b',
                        '#0f243b',
                        palette.ludoTransparent,
                    ]}
                    locations={[0, 0.2, 0.8, 1]}
                    style={styles.gradientContainer}
                >
                    <View style={styles.otherMessageContainer}>
                        {
                            formattedString.length
                                ? formattedString.map((textComponents, index) => {
                                    return <View style={styles.centeredTextRowContainer} key={'cl-message-component-' + index}>
                                        {textComponents}
                                    </View>
                                })
                                : null
                        }
                    </View>
                </LinearGradient>
                {
                    gamePlayState === User_Game_State.TIME_OVER
                        ?
                        <View style={styles.freeActionButtonContainer}>
                            <TouchableOpacity onPress={() => {
                                navigation.dispatch(StackActions.pop(1))
                            }} style={styles.touchableOpacityStyle}>
                                <View style={[styles.rejoinContainer]}>
                                    <Text style={styles.joinStyle}>{translator('return_to_lobby')}</Text>
                                </View>
                            </TouchableOpacity>
                        </View>
                        : null
                }
            </View>
        : null
    )
};

const styles = StyleSheet.create({
    vectorParentPosition: {
        position: 'absolute',
        alignSelf: 'center',
        top: "11%",
        height: 27,
        paddingHorizontal: 6,
        flexDirection: "row",
        borderRadius: 4,
        justifyContent: "center",
        alignItems: "center"
    },
    tourneyVectorParentPosition: {
        position: 'absolute',
        alignSelf: 'center',
        top: "11%",
        width: "40%",
        backgroundColor: palette.darkestGray,
        paddingHorizontal: 6,
        flexDirection: "row",
        borderRadius: 8,
        justifyContent: 'space-between',
        alignItems: "center",
        paddingVertical: 4
    },
    messageText: {
        textAlign: "center",
        color: palette.whiteColor,
        fontSize: 15,
        textTransform: "uppercase",
        fontWeight: "600",
        fontFamily: "Inter-SemiBold"
    },
    vectorIcon: {
        marginRight: 6,
        width: 12,
        height: 15
    },
    vectorIconFlipped: {
        marginLeft: 6,
        marginRight: 0
    },
    frameChild: {
        width: 60,
        height: 60
    },
    rollDice: {
        marginTop: '40%',
        alignSelf: 'center',
        position: 'absolute',
        fontWeight: "900",
        fontFamily: "Inter-Black",
        fontSize: 14,
        color: palette.whiteColor,
    },
    rollDiceDisabled: {
        color: palette.lightSteelBlue
    },
    frameParent: {
        flex: 1,
        width: "100%",
        alignItems: 'center',
    },
    dicePressable: {
        marginTop: '20%',
        position: 'absolute',
        alignSelf: 'center',
        width: '16.7%',
        aspectRatio: 1,
    },
    diceContainer: {
        width: '100%',
        aspectRatio: 1,
        borderRadius: 10,
        justifyContent: "center",
        alignItems: "center"
    },
    freeActionButtonContainer: {
        flexDirection: 'row',
        backgroundColor: AppColors.palette.transparent,
        marginTop: 21,
        alignItems: 'center',
        justifyContent: 'space-between',
    },
    touchableOpacityStyle: {
        flex: 1,
    },
    rejoinContainer: {
        backgroundColor: AppColors.palette.greenBadgeColor,
        paddingVertical: 12,
        alignSelf: 'center',
        justifyContent: 'center',
        borderRadius: 4,
        width: '60%',
    },
    joinStyle: {
        color: AppColors.palette.whiteColor,
        fontWeight: '600',
        fontSize: 14,
        alignSelf: 'center',
    },
    messageContainer: {
        width: '100%',
        position: 'absolute',
        alignSelf: 'center',
        top: '9%',
    },
    gradientContainer: {
        width: '100%',
        flexDirection: 'row',
        flexWrap: 'wrap',
        justifyContent: 'center',
        alignItems: 'center',
        paddingTop: 4,
        paddingHorizontal: 20,
    },
    centeredTextRowContainer: {
        flexDirection: 'row', marginBottom: 5
    },
    tourneyCenteredTextRowContainer: {
        flexDirection: 'row',
        marginBottom: 2,
        paddingHorizontal: 6,
        justifyContent: 'flex-start',
        alignItems: 'center'
    },
    otherMessageText: {
        fontSize: 14,
        fontWeight: FONT_WEIGHT.BOLD,
        fontFamily: "Inter-SemiBold",
        color: palette.whiteColor
    },
    tourneyOtherMessageText: {
        fontSize: 12,
        fontWeight: FONT_WEIGHT.BOLD,
        fontFamily: "Inter-SemiBold",
        color: palette.whiteColor
    },
    PlayerTurnIcon: {
        marginTop: "10%",
        width: 16,
        height: 16
    },
    PlayerTurnIconClassic: {
        marginTop: "10%",
        width: 20,
        height: 20
    },
    otherMessageContainer: {
        justifyContent: "center",
        alignItems: "center"
    },
    userInteractionContainer: { position: 'absolute', top: "44%", right: 16, justifyContent: 'center' },
    tourneyPlayerTurnIcon: {
        marginTop: "10%",
        width: 22,
        height: 22,
        left: -2
    },
    disabledRollDice: {
        color: "#61748b"
    },
    offRedText: {
        color: palette.offRed
    }
});