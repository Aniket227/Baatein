
import LottieView from "lottie-react-native";
import { StyleSheet, View, Image } from "react-native";
import React, { useEffect, useRef, useState } from "react";
import { useDispatch, useSelector, useStore } from "react-redux";
import BackgroundTimer from 'react-native-background-timer';
import database from '@react-native-firebase/database';
import Animated, {
    useSharedValue,
    useAnimatedStyle,
    withTiming,
    interpolate,
    Easing,
    withRepeat,
    runOnJS,
    cancelAnimation,
} from 'react-native-reanimated';

import { ImageConstants } from "../../../constants/image-constants";
import { DiceImages } from "./ludo-user-bottom-action";
import LudoSoundManager, { CricLudoSounds } from "../ludo-sound-manager";
import { PlayersPosition } from "../constants/constants";
import LudoSubscriptionManager from "../ludo-firebase-subscribers-manger";
import { classicLudoDiceRolledValue, cricLudoDiceRolledValue } from "../../../ludo/events/cric-ludo-events";
import { RootState } from "../../../store";
import { FIREBASE_RTDB_CONSTANTS } from "../../ludo-constants";
import { updateDiceValue, updateTurnEpochTimeLimit } from "../../redux/actions/ludo-game/ludoGameStore";
import { CL_EVENT_KEY } from "../../../services/analyticsService/cric-ludo-event-constants";
import { buyStarsLogService } from "../../../services/analyticsService";
import { palette } from "../../../theme/palette";


const AnimatedLottieView = Animated.createAnimatedComponent(LottieView);
const TimeDeltaTwo = 3.5
const MIN_DICE_ROLL_ANIMATION_DURATION = 1500;

export const DiceLoader = React.memo((props: { onComplete?: () => void, position: PlayersPosition }) => {
    const dispatch = useDispatch()
    const isClassicLudo = useSelector((state: RootState) => state.ludo.isClassicLudo)
    const timeLimit = useSelector((state: RootState) => state.ludo.playerMoveTimeLimit)
    const diceValue = useSelector((state: RootState) => state.ludo.diceValue)
    const gameId = useSelector((state: RootState) => state.ludo.gameId)
    const colour = useSelector((state: RootState) => state.ludo[props.position]?.colour)
    const userId = useSelector((state: RootState) => state.ludo[props.position]?.userId)
    const bottomUserId = useSelector((state: RootState) => state.ludo[PlayersPosition.bottom]?.userId)
    const ludoStore = useStore<RootState>()
    const turnEpochTimeLimit = useSelector((state: RootState) => state.ludo[props.position]?.turnEpochTimeLimit || 0)
    const move = useSelector((state: RootState) => state.ludo[props.position]?.move)
    const totalTimeBank = useSelector((state: RootState) => state.ludo.timeBankLimit)
    const userTimeBankLeft = useSelector((state: RootState) => state.ludo[props.position]?.timeBank || 0)
    const currentTurn = useSelector((state: RootState) => state.ludo.currentTurn)
    const currentRound = useSelector((state: RootState) => state.ludo.currentRound)
    const authId = useSelector((state: RootState) => state.user?.authUid)


    const isMyTurn = currentTurn === authId
    const animationProgress = useSharedValue(0);

    const [warn, setWarning] = useState(false)
    const [rolling, setRolling] = useState(false)
    const [diceFaceValue, setDiceFaceValue] = useState<any>(null)

    const firstTimer = useRef<any>(null)
    const secondTimer = useRef<any>(null)
    const minRollTimer = useRef<any>(null);
    const minRollDurationCompleted = useRef(false);
    const receivedDiceValue = useRef<any>(null);

    const getTokenProgressFromIndex = (i: number) => {
        const currentState = ludoStore.getState().ludo[props.position]?.tokens
        let result = currentState[i]?.progress
        return result
    }
    

    useEffect(() => {
        if (turnEpochTimeLimit && !isNaN(turnEpochTimeLimit)) {
            const currentTimeStamp = database().getServerTime().getTime();
            const timeRemainingForFirstAnimation = Math.min(timeLimit, (turnEpochTimeLimit - currentTimeStamp) / 1000)

            const runSecondAnimation = () => {
                const currentTimeStamp2 = database().getServerTime().getTime();
                const timeRemainingForSecondAnimation = Math.min(userTimeBankLeft, (turnEpochTimeLimit - currentTimeStamp2) / 1000)
                if (userTimeBankLeft) {
                    const secondAnimattedStartingValue = 1 - (timeRemainingForSecondAnimation / totalTimeBank);
                    
                    // Step 1: Set the initial value
                    animationProgress.value = secondAnimattedStartingValue;
                    
                    // Step 2: Animate to 1 after a small delay to ensure the initial value is set
                    BackgroundTimer.setTimeout(() => {
                        animationProgress.value = withTiming(1, {
                            duration: (timeRemainingForSecondAnimation + (timeRemainingForSecondAnimation / TimeDeltaTwo) || 0) * 1000,
                            easing: Easing.linear,
                        });
                    }, 0);
                }
            }

            const handleFirstAnimationComplete = () => {
                runSecondAnimation();
                dispatch(updateTurnEpochTimeLimit({
                    position: props.position,
                    epochTimeLimit: 0
                }));
            };

            if (timeRemainingForFirstAnimation > 0) {
                const firstAnimationTime = ((timeRemainingForFirstAnimation || 0) * 1000)
                animationProgress.value = 1 - ((timeRemainingForFirstAnimation) / timeLimit)

                if (timeRemainingForFirstAnimation < 0.6 * timeLimit) {
                    setWarning(true)
                    LudoSoundManager.getInstance().playSound(CricLudoSounds.time_limit)
                }
                else {
                    firstTimer.current = BackgroundTimer.setTimeout(() => {
                        setWarning(true)
                        LudoSoundManager.getInstance().playSound(CricLudoSounds.time_limit)
                    }, firstAnimationTime * 0.6)
                }
                animationProgress.value = withTiming(1, {
                    duration: firstAnimationTime,
                    easing: Easing.linear,
                }, (finished) => {
                    if (finished) {
                        runOnJS(handleFirstAnimationComplete)();
                    }
                });
            }
            else {
                runSecondAnimation()
                dispatch(updateTurnEpochTimeLimit({
                    position: props.position,
                    epochTimeLimit: 0
                }))
            }
        }
        return () => {
            LudoSoundManager.getInstance().stopSound(CricLudoSounds.time_limit)
            LudoSoundManager.getInstance().stopSound(CricLudoSounds.extra_time_warning)
            BackgroundTimer.clearTimeout(firstTimer.current)
            BackgroundTimer.clearTimeout(secondTimer.current)
            cancelAnimation(animationProgress);
            animationProgress.value = 0;
        };

    }, [turnEpochTimeLimit])

    useEffect(() => {
        if (!isNaN(parseInt(diceValue))) {
            receivedDiceValue.current = diceValue;
            if (minRollDurationCompleted.current) {
                LudoSubscriptionManager.getInstance().subscriptions[FIREBASE_RTDB_CONSTANTS.game_events + FIREBASE_RTDB_CONSTANTS.dice_roll]?.off()
                setDiceFaceValue(diceValue)
                const timeAvailableInSeconds = Math.floor((turnEpochTimeLimit - database().getServerTime().getTime()) / 1000)
                if (isClassicLudo) {
                    classicLudoDiceRolledValue(gameId, diceValue, currentTurn, colour, currentRound, timeAvailableInSeconds)
                } else {
                    cricLudoDiceRolledValue(gameId, diceValue, currentTurn, colour, currentRound, timeAvailableInSeconds)
                }
                setRolling(false)
            }
        }
    }, [diceValue])

    useEffect(() => {
        if (move == 'DICE_ROLL') {
            LudoSubscriptionManager.getInstance().subscriptions[FIREBASE_RTDB_CONSTANTS.message]?.getValue()
            LudoSubscriptionManager.getInstance().subscriptions[FIREBASE_RTDB_CONSTANTS.game_events + FIREBASE_RTDB_CONSTANTS.dice_roll]?.on()
            setRolling(true)
            minRollDurationCompleted.current = false;
            receivedDiceValue.current = null;
            minRollTimer.current = BackgroundTimer.setTimeout(() => {
                minRollDurationCompleted.current = true;
                if (receivedDiceValue.current !== null) {
                    LudoSubscriptionManager.getInstance().subscriptions[FIREBASE_RTDB_CONSTANTS.game_events + FIREBASE_RTDB_CONSTANTS.dice_roll]?.off()
                    setDiceFaceValue(receivedDiceValue.current)
                    const timeAvailableInSeconds = Math.floor((turnEpochTimeLimit - database().getServerTime().getTime()) / 1000)
                    if (isClassicLudo) {
                        classicLudoDiceRolledValue(gameId, receivedDiceValue.current, currentTurn, colour, currentRound, timeAvailableInSeconds)
                    } else {
                        cricLudoDiceRolledValue(gameId, receivedDiceValue.current, currentTurn, colour, currentRound, timeAvailableInSeconds)
                    }
                    setRolling(false)
                }
            }, MIN_DICE_ROLL_ANIMATION_DURATION);
            const timeAvailableInSeconds = Math.floor((turnEpochTimeLimit - database().getServerTime().getTime()) / 1000)
            if (isClassicLudo) {
                classicLudoDiceRolledValue(gameId, 'DICE_ROLL', currentTurn, colour, currentRound, timeAvailableInSeconds)
            } else {
                cricLudoDiceRolledValue(gameId, 'DICE_ROLL', currentTurn, colour, currentRound, timeAvailableInSeconds)
            }
        }
        else if (move !== '' && !!move && !isNaN(parseInt(move)) && move !== 'DICE_ROLL') {
            LudoSubscriptionManager.getInstance().subscriptions[FIREBASE_RTDB_CONSTANTS.missedChance + '/' + userId]?.off()
            BackgroundTimer.clearTimeout(firstTimer.current)
            BackgroundTimer.clearTimeout(secondTimer.current)
            BackgroundTimer.clearTimeout(minRollTimer.current);
            animationProgress.value = 0;
            LudoSoundManager.getInstance().stopSound(CricLudoSounds.time_limit)
            const timeAvailableInSeconds = Math.floor((turnEpochTimeLimit - database().getServerTime().getTime()) / 1000)
            buyStarsLogService(CL_EVENT_KEY.STAT_SELECTED, {
                ludoTokenSelected: move,
                timeLeft: timeAvailableInSeconds,
                isSelectionAllowed: false,
                innings: null,
                currentRound: currentRound,
                tableId: gameId,
                colour,
                userId
            })
        }
    }, [move])


    useEffect(() => {
        if (currentTurn === userId) {
            LudoSubscriptionManager.getInstance().subscriptions[FIREBASE_RTDB_CONSTANTS.game_events + FIREBASE_RTDB_CONSTANTS.dice_roll]?.off()
            LudoSubscriptionManager.getInstance().subscriptions[FIREBASE_RTDB_CONSTANTS.missedChance + '/' + userId]?.on()
            LudoSubscriptionManager.getInstance().subscriptions[FIREBASE_RTDB_CONSTANTS.time_bank + '/' + userId]?.getValue()
            LudoSubscriptionManager.getInstance().subscriptions[FIREBASE_RTDB_CONSTANTS.turnEpochTimeLimit + '/' + userId]?.getValue()
            LudoSubscriptionManager.getInstance().subscriptions[FIREBASE_RTDB_CONSTANTS.message]?.getValue()
            LudoSubscriptionManager.getInstance().subscriptions[FIREBASE_RTDB_CONSTANTS.extraRoll]?.getValue()
        }
    }, [currentTurn])

    useEffect(() => {
        dispatch(updateDiceValue(0))
        return () => {
            animationProgress.value = 0
            // Note: withTiming doesn't have a stop method, but we can reset the value
            BackgroundTimer.clearTimeout(minRollTimer.current);
        }
    }, [])

    return (
        <View style={styles.rectangleView} >
            <View style={[
                styles.coloredBackGround,
                warn
                    ? styles.redBackGround
                    : isClassicLudo
                        ? styles.greenTwoBackGround
                        : styles.greenTwoBackGround
            ]} >
                <AnimatedLottieView
                    key={'AnimatedDice' + props.position}
                    loop={false}
                    progress={animationProgress}
                    autoPlay={false}
                    style={{
                        width: '100%',
                        height: '100%',
                    }}
                    source={isClassicLudo ? ImageConstants.LUDO_DICE_Y_T_LOADER : ImageConstants.LUDO_DICE_LOADER}
                />
            </View>
            {
                !rolling
                    ? <React.Fragment>
                        {
                            !rolling && !diceValue && isMyTurn
                                ? [<LudoTurnArrow key={'LudoTurnArrow'} />, <LudoTurnArrow isRight key={'LudoTurnArrow-isRight'} />]
                                : null
                        }
                        <Image
                            source={diceFaceValue ? ImageConstants[DiceImages[parseInt(diceFaceValue)]] : ImageConstants[DiceImages[0]]}
                            style={styles.diceContainer}
                        />
                    </React.Fragment>
                    : <RollingDice />
            }
        </View>
    );
});

const RollingDice = React.memo(() => {
    useEffect(() => {
        LudoSoundManager.getInstance().playSound(CricLudoSounds.dice_roll)
        return () => {
            LudoSoundManager.getInstance().stopSound(CricLudoSounds.dice_roll)
        }
    }, [])
    return <AnimatedLottieView style={styles.diceContainer} speed={2} source={ImageConstants.LUDO_DICE_ROLL} autoPlay loop/>
});

export const LudoTurnArrow = React.memo(({ isRight = false }: any) => {
    const animation = useSharedValue(0);
    const imageRef = useRef(null);

    const animatedStyle = useAnimatedStyle(() => {
        return {
            transform: [
                isRight
                    ? {
                        translateX: interpolate(animation.value, [0, 0.5, 1], [0, -20, 0]),
                    }
                    : {
                        translateX: interpolate(animation.value, [0, 0.5, 1], [0, 20, 0]),
                    },
                { rotateZ: isRight ? '180deg' : '0deg' }
            ],
        };
    });

    useEffect(() => {
        animation.value = withRepeat(
            withTiming(1, {
                duration: 500,
            }),
            -1, // Infinite loop
            false // Don't reverse
        );
        return () => {
            cancelAnimation(animation);
            animation.value = 0;
        };
    }, []);

    return (
        <Animated.Image
            key={'LudoTurnArrow' + isRight ? '-Right' : ''}
            ref={imageRef}
            style={[!isRight ? styles.turnArrow : styles.turnArrowRight, animatedStyle]}
            source={ImageConstants.CL_TURN}
        />
    );
});

const styles = StyleSheet.create({
    turnArrow: { height: '40%', width: '40%', position: 'absolute', top: '25%', left: '-85%' },
    turnArrowRight: { height: '40%', width: '40%', position: 'absolute', top: '25%', right: '-85%' },
    rectangleView: {
        shadowColor: "#999",
        shadowOffset: {
            width: 0,
            height: 0
        },
        shadowRadius: 10,
        elevation: 10,
        shadowOpacity: 1,
        borderRadius: 8,
        borderStyle: "solid",
        width: '100%',
        height: '100%',
        justifyContent: "center",
        alignItems: "center"
    },
    diceContainer: {
        alignSelf: 'center',
        width: '82%',
        height: '82%',
        position: 'absolute',
        borderWidth: 0.5
    },
    coloredBackGround: {
        width: '100%',
        borderRadius: 8,
        height: '100%'
    },
    redBackGround: {
        backgroundColor: palette.red
    },
    greenOneBackGround: {
        backgroundColor: palette.parrotGreen1
    },
    greenTwoBackGround: {
        backgroundColor: palette.parrotGreen2
    }


});