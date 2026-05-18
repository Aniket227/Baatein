
import LottieView from "lottie-react-native";
import { StyleSheet, View, Animated, Easing, Image } from "react-native";
import React, { useEffect, useMemo, useRef, useState } from "react";
import { useDispatch, useSelector, useStore } from "react-redux";
import BackgroundTimer from 'react-native-background-timer';
import database from '@react-native-firebase/database';

import { ImageConstants } from "../../../../constants/image-constants";
import LudoSoundManager, { CricLudoSounds } from "../../ludo-sound-manager";
import { PlayersPosition } from "../../constants/constants";
import TournamentLudoSubscriptionManager from "../../tournament-ludo-firebase-subscribers-manager";
import { classicLudoDiceRolledValue, cricLudoDiceRolledValue } from "../../../../ludo/events/cric-ludo-events";
import { RootState } from "../../../../store";
import { FIREBASE_RTDB_CONSTANTS } from "../../../ludo-constants";
import { updateTurnEpochTimeLimit } from "../../../redux/actions/ludo-game/ludoGameStore";
import { DiceImages } from "../../components/ludo-user-bottom-action";


const AnimatedLottieView = Animated.createAnimatedComponent(LottieView);
const TimeDeltaTwo = 3.5

export const TourneyDiceLoader = ({ onComplete = () => { }, position, localMove, setLocalMove }: { onComplete?: () => void, position: PlayersPosition, localMove: string, setLocalMove: (localMove: string) => void }) => {
    const dispatch = useDispatch()
    const isClassicLudo = useSelector((state: RootState) => state.ludo.isClassicLudo)
    const timeLimit = useSelector((state: RootState) => state.ludo.playerMoveTimeLimit)
    const diceValue = useSelector((state: RootState) => state.ludo.diceValue)
    const gameId = useSelector((state: RootState) => state.ludo.gameId)
    const colour = useSelector((state: RootState) => state.ludo[position]?.colour)
    const userId = useSelector((state: RootState) => state.ludo[position]?.userId)
    const bottomUserId = useSelector((state: RootState) => state.ludo[PlayersPosition.bottom]?.userId)
    const ludoStore = useStore<RootState>()
    const turnEpochTimeLimit = useSelector((state: RootState) => state.ludo[position]?.turnEpochTimeLimit || 0)
    const move = useSelector((state: RootState) => state.ludo[position]?.move)
    const totalTimeBank = useSelector((state: RootState) => state.ludo.timeBankLimit)
    const userTimeBankLeft = useSelector((state: RootState) => state.ludo[position]?.timeBank || 0)
    const currentTurn = useSelector((state: RootState) => state.ludo.currentTurn)
    const currentRound = useSelector((state: RootState) => state.ludo.currentRound)
    const diceRollStatus = useSelector((state: RootState) => state.ludo.diceRollStatus)
    const myAuthId = useSelector((state: RootState) => state.user?.authUid)

    const ludo = useSelector((state: RootState) => state.ludo)

    const isMyTurn = currentTurn === myAuthId
    const animationProgress = useRef(new Animated.Value(0));

    const [warn, setWarning] = useState(false)
    const [rolling, setRolling] = useState(false)
    const [diceFaceValue, setDiceFaceValue] = useState<any>(null)

    const rollTimer = useRef<any>(null);
    const firstTimer = useRef<any>(null)
    const secondTimer = useRef<any>(null)
    const firstAnimation = useRef<any>(null)
    const secondAnimation = useRef<any>(null)

    const getTokenProgressFromIndex = (i: number) => {
        const currentState = ludoStore.getState().ludo[position]?.tokens
        let result = currentState[i]?.progress
        return result
    }

    useEffect(() => {
        if (turnEpochTimeLimit && !isNaN(turnEpochTimeLimit)) {
            setWarning(false)
            const currentTimeStamp = database().getServerTime().getTime();
            const timeRemainingForFirstAnimation = Math.min(timeLimit, (turnEpochTimeLimit - currentTimeStamp) / 1000)
            const runSecondAnimation = () => {
                const currentTimeStamp2 = database().getServerTime().getTime();
                const timeRemainingForSecondAnimation = Math.min(userTimeBankLeft, (turnEpochTimeLimit - currentTimeStamp2) / 1000)
                if (userTimeBankLeft) {
                    animationProgress.current.setValue(0);
                    animationProgress.current.setValue(1 - ((timeRemainingForSecondAnimation) / totalTimeBank));
                    secondAnimation.current = Animated.timing(animationProgress.current, {
                        toValue: 1,
                        duration: (timeRemainingForSecondAnimation + (timeRemainingForSecondAnimation / TimeDeltaTwo) || 0) * 1000,
                        easing: Easing.linear,
                        useNativeDriver: true,
                    }).start()
                }
            }
            if (timeRemainingForFirstAnimation > 0) {
                const firstAnimationTime = ((timeRemainingForFirstAnimation || 0) * 1000)
                animationProgress.current.setValue(1 - ((timeRemainingForFirstAnimation) / timeLimit))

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
                firstAnimation.current = Animated.timing(animationProgress.current, {
                    toValue: 1,
                    duration: firstAnimationTime,
                    easing: Easing.linear,
                    useNativeDriver: true,
                }).start(() => {
                    runSecondAnimation()
                    dispatch(updateTurnEpochTimeLimit({
                        position: position,
                        epochTimeLimit: 0
                    }))
                });
            }
            else {
                runSecondAnimation()
                dispatch(updateTurnEpochTimeLimit({
                    position: position,
                    epochTimeLimit: 0
                }))
            }
        }
        return () => {
            LudoSoundManager.getInstance().stopSound(CricLudoSounds.time_limit)
            LudoSoundManager.getInstance().stopSound(CricLudoSounds.extra_time_warning)
            BackgroundTimer.clearTimeout(firstTimer.current)
            BackgroundTimer.clearTimeout(secondTimer.current)
            firstAnimation.current?.stop()
            secondAnimation.current?.stop()
        };

    }, [turnEpochTimeLimit])

    useEffect(() => {
        if (diceRollStatus === 'DICE_ROLLED' && !isNaN(parseInt(diceValue))) {
            if (diceValueFetchTimer.current) {
                BackgroundTimer.clearInterval(diceValueFetchTimer.current)
            }
            diceValueFetchTimer.current = null
                setDiceFaceValue(diceValue)
                const timeAvailableInSeconds = Math.floor((turnEpochTimeLimit - database().getServerTime().getTime()) / 1000)
                if (isClassicLudo) {
                    classicLudoDiceRolledValue(gameId, diceValue, currentTurn, colour, currentRound, timeAvailableInSeconds)
                } else {
                    cricLudoDiceRolledValue(gameId, diceValue, currentTurn, colour, currentRound, timeAvailableInSeconds)
                }
                setRolling(false)
        }
    }, [diceValue, diceRollStatus])

    const diceValueFetchTimer = useRef<any>(null)

    useEffect(() => {
        if (localMove == 'DICE_ROLL') {
            TournamentLudoSubscriptionManager.getInstance().subscriptions[FIREBASE_RTDB_CONSTANTS.message]?.getValue()
            setRolling(true)
            const timeAvailableInSeconds = Math.floor((turnEpochTimeLimit - database().getServerTime().getTime()) / 1000)
            if (isClassicLudo) {
                classicLudoDiceRolledValue(gameId, 'DICE_ROLL', currentTurn, colour, currentRound, timeAvailableInSeconds)
            } else {
                cricLudoDiceRolledValue(gameId, 'DICE_ROLL', currentTurn, colour, currentRound, timeAvailableInSeconds)
            }
            rollTimer.current = BackgroundTimer.setTimeout(() => {
                // setRolling(false);
                setLocalMove('')
                TournamentLudoSubscriptionManager.getInstance().writeDiceRolledValue('DICE_ROLLED');
            }, 1500);
        }
    }, [localMove])


    useEffect(() => {
        if (currentTurn === userId) {
            TournamentLudoSubscriptionManager.getInstance().subscriptions[FIREBASE_RTDB_CONSTANTS.missedChance + '/' + userId]?.on()
            TournamentLudoSubscriptionManager.getInstance().subscriptions[FIREBASE_RTDB_CONSTANTS.time_bank + '/' + userId]?.getValue()
            TournamentLudoSubscriptionManager.getInstance().subscriptions[FIREBASE_RTDB_CONSTANTS.message]?.getValue()
        }
    }, [currentTurn])

    useEffect(() => {
        return () => {
            animationProgress.current.setValue(0)
            firstAnimation.current?.stop();
            secondAnimation.current?.stop();
        }
    }, [])

    const getDiceFaceImg = useMemo(() => {
        return (diceFaceValue ? ImageConstants[DiceImages[parseInt(diceFaceValue)]] : ImageConstants[DiceImages[0]])
    }, [diceFaceValue])

    const getLottieDiceLoader = useMemo(() => {
        return (isClassicLudo ? ImageConstants.LUDO_DICE_Y_T_LOADER : ImageConstants.LUDO_DICE_LOADER)
    }, [isClassicLudo])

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
                    key={'AnimatedDice' + position}
                    loop={false}
                    progress={animationProgress.current}
                    autoPlay={false}
                    style={styles.LottieViewStyle}
                    source={getLottieDiceLoader}
                />
            </View>
            {
                !rolling
                    ? <React.Fragment>
                        {
                            !rolling && isMyTurn
                                ? [<LudoTurnArrow key={'LudoTurnArrow'} />, <LudoTurnArrow isRight key={'LudoTurnArrow-isRight'} />]
                                : null
                        }
                        <Image
                            source={getDiceFaceImg}
                            style={styles.diceContainer}
                        />
                    </React.Fragment>
                    : <RollingDice />
            }
        </View>
    );
};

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
    const animation = useRef(new Animated.Value(0)).current;
    const imageRef = useRef(null);
    const loopAnimation = useRef<Animated.CompositeAnimation | null>(null);
    useEffect(() => {
        loopAnimation.current = Animated.loop(
            Animated.timing(animation, {
                toValue: 1,
                duration: 500,
                useNativeDriver: true,
            })
        );
        loopAnimation.current.start();
        return () => {
            loopAnimation.current?.stop();
            loopAnimation.current = null;
        };
    }, []);

    const animatedStyle = {
        transform: [
            isRight
                ? {
                    translateX: animation.interpolate({
                        inputRange: [0, 0.5, 1],
                        outputRange: [0, -20, 0],
                    })
                }
                : {
                    translateX: animation.interpolate({
                        inputRange: [0, 0.5, 1],
                        outputRange: [0, 20, 0],
                    })
                },
            { rotateZ: isRight ? '180deg' : '0deg' }
        ],
    };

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
        backgroundColor: '#FF3030'
    },
    greenOneBackGround: {
        backgroundColor: '#09b610'
    },
    greenTwoBackGround: {
        backgroundColor: 'rgb(40, 164, 40)'
    },
    LottieViewStyle: {
        width: "100%",
        height: "100%"
    }
});