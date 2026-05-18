import { useEffect, useMemo, useState } from "react";
import { Text, StyleSheet, View, Image, Pressable } from "react-native";

import { ImageConstants } from "../../../constants/image-constants";
import { useDispatch, useSelector } from "react-redux";
import { useTranslation } from "react-i18next";
import { FONT_WEIGHT } from "../../../theme/typography";
import { AppColors } from "../../../theme/colors";
import { useNavigation } from "@react-navigation/core";
import BackgroundTimer from 'react-native-background-timer';
import { RootState } from "../../../store";
import { updateUserExtraRoll, updateUserMove } from "../../redux/actions/ludo-game/ludoGameStore";
import { FIREBASE_RTDB_CONSTANTS } from "../../ludo-constants";
import { buyStarsLogService, CL_EVENT_KEY, CLICK_EVENT } from "../../../services/analyticsService";
import database from '@react-native-firebase/database';
import { palette } from "../../../theme/palette";
import { useContest } from "../../ludo_live/context/ContestContext";
import LudoSubscriptionManager from "../../cric_ludo/ludo-firebase-subscribers-manger";
import { DiceLoader } from "../../cric_ludo/components/ludo-animated-dice";
import { MessageTokenColours, PlayersPosition } from "../../cric_ludo/constants/constants";
import { TourneyDiceLoader } from "../../cric_ludo/ludo-tourney/common/tourney-ludo-animated-dice";
import { fonts } from "../../../utils/fonts";
import { useAppSelector } from "../../../store";

interface LudoActionsComponentProps { }

export const DiceIndicator = (props: LudoActionsComponentProps) => {
    const { t } = useTranslation();
    const dispatch = useDispatch()
    const contest = useSelector((state: RootState) => state.ludo.contest) || useContest()?.contest;
    const currentTurn = useSelector((state: RootState) => state.ludo.currentTurn)
    const currentRound = useSelector((state: RootState) => state.ludo.currentRound)
    const diceValue = useSelector((state: RootState) => state.ludo.diceValue)
    const displayMessage = useSelector((state: RootState) => state.ludo[PlayersPosition.bottom]?.message)
    const isExtraRoll = useSelector((state: RootState) => state.ludo[PlayersPosition.bottom]?.extraRoll)
    const diceRollStatus = useSelector((state: RootState) => state.ludo.diceRollStatus)
    const gameId = useSelector((state: RootState) => state.ludo.gameId)
    const lowerUserId = useSelector((state: RootState) => state.ludo[PlayersPosition.bottom]?.userId);
    const turnEpochTimeLimit = useSelector((state: RootState) => state.ludo[PlayersPosition.bottom]?.turnEpochTimeLimit || 0)
    const myAuthId = useSelector((state: RootState) => state.userRegister.userData?.userId)
    const turnsLeft = useSelector((state: RootState) => { return state.ludo[PlayersPosition.bottom]?.turnsLeft })
    const { isTournament } = contest
    const isHindiEnabled = useAppSelector((state: RootState) => state.developerOptions.isHindiEnabled);
    const styles = useMemo(() => createStyles(), [isHindiEnabled]);

    const [rollable, setRollable] = useState(false)
    const [showDisplayMessageComponent, setShowDisplayMessageComponent] = useState(true);
    const [localMove, setLocalMove] = useState('')

    useEffect(() => {
            LudoSubscriptionManager.getInstance().setUpUniqueSubscriptions()
    }, [])

    useEffect(() => {
        if (currentTurn) {
            setRollable(true)
        }
    }, [currentTurn])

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
            {myTurn && <Text style={styles.yourTurnText}>{message ? message : t('your_turn')}</Text>}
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
                            <View style={styles.turnLeftContainer}>
                                <Text style={styles.turnKeyText}>{t('turns_left')}</Text>
                                <Text style={styles.turnText}>{turnsLeft}</Text>
                            </View>
                        </View>
                    </Pressable>
                    : null
            }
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

const createStyles = () => StyleSheet.create({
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
        alignItems: 'center'
    },
    dicePressable: {
        marginTop: '10%',
        alignSelf: 'center',
        width: '50%',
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
    },
    turnLeftContainer: {
        flexDirection: "row",
        gap: 5,
        alignSelf:"center"
    },
    turnKeyText: {
        fontSize: 11,
        fontFamily: fonts.regular(),
        color: palette.whiteColor
    },
    turnText: {
        fontSize: 12,
        fontFamily: fonts.medium(),
        color: palette.ludoFooterGreen
    },
    yourTurnText: {
        marginTop: 4,
        backgroundColor: '#5C6F84',
        fontFamily: fonts.semibold(),
        paddingHorizontal: 6,
        paddingVertical: 2,
        color: palette.whiteColor,
        fontSize: 12,
        marginBottom: 5,
        borderRadius: 6
    }
});