import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { View, StyleSheet, Text, Image, ImageBackground, TouchableOpacity } from 'react-native';
import BackgroundTimer from 'react-native-background-timer';

import { SCREEN_HEIGHT, SCREEN_WIDTH } from '../../../components/constants/Constants';
import { Game_State } from '../../redux/actions/ludo-game/ludo-actions-types';
import LottieView from 'lottie-react-native';
import { ImageConstants } from '../../../constants/image-constants';
import {
    classicLudoGameEnd,
    classicLudoMatchMaking,
    cricLudoGameEnd,
    cricLudoMatchMaking,
} from '../../../ludo/events/cric-ludo-events';
import { CLGameScreenStates, useCLGamePLayTabNavigation } from './cric-ludo-gameplay-lobby';
import { CricLudoTipView } from './cric-ludo-tips';
import { useTranslation } from 'react-i18next';
import { AppColors } from '../../../theme/colors';
import { FONT_WEIGHT } from '../../../theme/typography';
import { palette } from '../../../theme/palette';
import { fetchWalletBalance } from '../../../store/slices/walletSlice';
import { buyStarsLogService } from '../../../services/analyticsService';
import { StackActions, useNavigation, useRoute } from '@react-navigation/core';
import { resetLudoGameState } from '../../redux/actions/ludo-game/ludoGameStore';
import LudoSubscriptionManager from '../ludo-firebase-subscribers-manger';
import { RootState } from '../../../store';
import { FIREBASE_RTDB_CONSTANTS } from '../../ludo-constants';
import { PlayersPosition } from '../constants/constants';
import { CL_GAME_STATE } from '../constants/constants';
import { CL_EVENT, CL_EVENT_KEY } from '../../../services/analyticsService/cric-ludo-event-constants';
import { getSecondsLeftTimedContests } from '../../../utils/common';
import { useContest } from '../../ludo_live/context/ContestContext';
import Animated from 'react-native-reanimated';
const { cric_ludo, matchmaking, legacyGameState, gameUpdates, users } = FIREBASE_RTDB_CONSTANTS
/**
 * Screen Width 360 units
 * Screen Height 780 units
 * Board Width 342.45
 */

const AnimatedLottieView = Animated.createAnimatedComponent(LottieView)

export enum LudoBoardType {
    '2P' = '2-Players',
    '3P' = '3-Players',
    '4P' = '4-Players'
}

interface CricLudoMatchmakingScreenProps {
    isSecondTimer?: boolean;
    isLiveGame?: boolean;
    isChatWithLudo?: boolean
    agentData?: any
}

const CricLudoMatchmakingScreen: React.FC<CricLudoMatchmakingScreenProps> = (props) => {
    const { t } = useTranslation();
    const tabNavigation = useCLGamePLayTabNavigation();
    const navigator = useNavigation();
    const dispatch = useDispatch();
    const route = useRoute()


    const matchmakingScreenTimerValue = useSelector((state: RootState) => state.ludo.matchmakingScreenTimerValue);
    const contest = useSelector((state: RootState) => state.ludo.contest) || useContest()?.contest;
    const gameState = useSelector((state: RootState) => state.ludo.gameState);
    const gameId = useSelector((state: RootState) => state.ludo.gameId);
    const isClassicLudo = useSelector((state: RootState) => { return state.ludo?.isClassicLudo })
    const clVersion = useSelector((state: RootState) => state.clAllContests.clVersion);
    const prizePool = useSelector((state: RootState) => state.ludo.prizePool);
    const matchMakingId = useSelector((state: RootState) => state.ludo.matchMakingId)
    const gameCurrentState = useSelector((state: RootState) => state.ludo?.legacyGameState);
    const totalWickets = useSelector((state: RootState) => state.ludo?.tipsData?.totalWickets);
    const upperUserId = useSelector((state: RootState) => state.ludo[PlayersPosition.top]?.userId);
    const bottomUserId = useSelector((state: RootState) => state.ludo[PlayersPosition.bottom]?.userId);


    const [timerValue, setTimerValue] = useState<null | number>(null)
    const [visibility, setVisibility] = useState(false)
    const [noOpponentsMatched, setNoOpponentsMatched] = useState(false);

    useEffect(() => {
        setVisibility(true)
        return () => {
            if (visibility === true) {
                buyStarsLogService(CL_EVENT.JOIN_FAILED_POP_UP, {
                    custom: true,
                    reason: 'CricLudoMatchmakingScreen data error',
                    matchmakingScreenTimerValue,
                    contest,
                    gameState,
                    gameId,
                    isClassicLudo,
                    clVersion,
                    prizePool,
                    matchMakingId,
                    gameCurrentState,
                    totalWickets,
                    upperUserId,
                    bottomUserId
                })
            }
        }
    }, [])

    useEffect(() => {
        if (tabNavigation.activeTab === CLGameScreenStates.GAMEPLAY && (matchmakingScreenTimerValue || contest?.isTimed)) {
            setVisibility(true)
            if (timerValue == null) {
                if (contest?.isTimed) {
                    const secondsToAdd = getSecondsLeftTimedContests(contest?.timerModSecond)
                    if (secondsToAdd > 0) {
                        setTimerValue(secondsToAdd);
                    } else {
                        setTimerValue(contest?.timerModSecond);
                    }
                }
                else if (matchmakingScreenTimerValue !== null) {
                    setTimerValue(Math.floor(matchmakingScreenTimerValue / 1000))
                }
            }

        }
        else {
            setTimerValue(null)
        }
    }, [tabNavigation.activeTab, matchmakingScreenTimerValue, contest])



    useEffect(() => {
        if (gameId && gameState === Game_State.INITIALISED) {
            cricLudoMatchMaking(contest, matchMakingId, gameState, gameId)
            LudoSubscriptionManager.getInstance().setUpInitialConfigData(gameId)
        }
        else if (gameState === Game_State.READY) {
            setTimerValue(3)
            if (gameId) {
                cricLudoMatchMaking(contest, matchMakingId, gameState, gameId)
                setNoOpponentsMatched(false)
            }
        }
        else if (gameState === Game_State.RUNNING) {
            if (!bottomUserId) {
                LudoSubscriptionManager.getInstance().setUpInitialUsersData(gameId)
            }
            setVisibility(false)
            setNoOpponentsMatched(false)
        }
        else if (gameState === Game_State.FINISHED) {
            setVisibility(false)
            setNoOpponentsMatched(false)
            if (isClassicLudo || clVersion === "LUDO_V2") {
                classicLudoGameEnd(contest)
            } else {
                cricLudoGameEnd(contest)
            }
        }
        else if (gameState === Game_State.WINNINGS_DISTRIBUTED) {
            LudoSubscriptionManager.getInstance().subscriptions[(FIREBASE_RTDB_CONSTANTS.winnings + '/' + bottomUserId)]?.getValue()
            LudoSubscriptionManager.getInstance().subscriptions[(FIREBASE_RTDB_CONSTANTS.winnings + '/' + upperUserId)]?.getValue()
        }
    }, [gameState, gameId])




    const timer = useCallback(() => {
        return timerValue !== null
            ? <Timer props={props} key={'timerValue-' + timerValue} timerValue={timerValue} />
            : null
    }, [timerValue])

    useEffect(() => {
        if (!gameState && !props?.isSecondTimer && contest && matchMakingId) {
            if (isClassicLudo || clVersion === "LUDO_V2") {
                classicLudoMatchMaking(contest, matchMakingId)
            } else {
                cricLudoMatchMaking(contest, matchMakingId, false, -1, route?.key)
            }
        }
    }, [contest, matchMakingId])

    useEffect(() => {
        if (gameCurrentState === CL_GAME_STATE.abandoned) {
            setNoOpponentsMatched(true)
        }
    }, [gameCurrentState])

    useEffect(() => {
        if (visibility == false && gameId) {
            buyStarsLogService(CL_EVENT_KEY.CAPTAIN_PAGE_LOADED, {
                [CL_EVENT_KEY.TYPE]: CL_EVENT.MATCH_MAKING_HIDDEN,
                [CL_EVENT_KEY.GAME_ID]: gameId
            });
            for (let userId of [upperUserId, bottomUserId]) {
                for (let i = 0; i < (totalWickets || 0); i++) {
                    LudoSubscriptionManager.getInstance().subscriptions[FIREBASE_RTDB_CONSTANTS.progress + i + userId]?.getValue()
                    LudoSubscriptionManager.getInstance().subscriptions[FIREBASE_RTDB_CONSTANTS.state + i + userId]?.getValue()
                }
            }
        }
    }, [visibility])

    const getGameEventParams = useCallback(() => {
        return {
            [CL_EVENT_KEY.PRIZE_POOL]: prizePool,
            [CL_EVENT_KEY.GAME_ID]: gameId
        };
    }, [prizePool, gameId])

    const quitGame = () => {
        setNoOpponentsMatched(false)
        dispatch(fetchWalletBalance(false));
        buyStarsLogService(CL_EVENT.CL_EXIT_TO_LOBBY_FROM_GAMEPLAY_SCREEN, {
            ...getGameEventParams(),
        });
        dispatch(resetLudoGameState({ rejoin: false }))
        LudoSubscriptionManager.getInstance().reset()
        navigator.dispatch(StackActions.pop(1))
    };

    const hideLoaderForLiveGame = props?.isLiveGame && gameState === Game_State.INITIALISED;
    return (
        visibility
            ?
            <ImageBackground
                source={isClassicLudo ? ImageConstants.CLASSIC_LUDO_GAME_PLAY_BG : ImageConstants.CL_GAME_PLAY_BG}
                style={[styles.container, props?.isChatWithLudo ? styles.justifyCenter : null]}
            >
                {noOpponentsMatched ?
                    <View style={styles.abandonedContainer}>
                        <Text style={styles.searchingText} adjustsFontSizeToFit numberOfLines={3}>{t('ludo_opponent_not_matched')}</Text>
                        <View style={styles.actionButtonContainer}>
                            <TouchableOpacity onPress={quitGame} style={styles.touchableOpacityStyle}>
                                <View style={[styles.rejoinContainer]}>
                                    <Text style={styles.joinStyle}>{t('exit_to_lobby')}</Text>
                                </View>
                            </TouchableOpacity>
                        </View>
                    </View>
                    :
                    <>
                        {
                            hideLoaderForLiveGame
                                ? null
                                : <View style={[styles.countDownContainer, timerValue == 0 ? styles.centerJustify : {}]}>
                                    {
                                        timerValue == 0
                                            ? <Image style={styles.failedIcon} source={ImageConstants.CL_MM_FAILED} />
                                            : <AnimatedLottieView key={'ludoMM'} style={[props.isChatWithLudo ? styles.loader : styles.fullScreenLoader]} source={ImageConstants.LUDO_MM_LOADER} autoPlay loop />
                                    }
                                </View>
                        }
                        {timer()}
                        {
                            props?.isLiveGame
                                ? null
                                : !timerValue
                                    ? <Text allowFontScaling={false} style={styles.waitingForPlayer}>{t('waiting_for_agent', { name: props?.agentData?.name })}</Text>
                                    : gameState === Game_State.READY
                                        ? <Text allowFontScaling={false} style={styles.waitingForPlayer}>{t('starting_your_game_with') + props?.agentData?.name}</Text>
                                        : timerValue >= 0
                                            ? <Text allowFontScaling={false} style={styles.waitingForPlayer}>{t('waiting_for_agent', { name: props?.agentData?.name })}</Text>
                                                : timerValue >= 0
                                                    ? <Text allowFontScaling={false} style={props.isChatWithLudo ? styles.chatWaitingForPlayer : styles.waitingForPlayer}>{t('ludo_waiting_for_players')}</Text>
                                                    : <Text allowFontScaling={false} style={styles.noPlayersAvailable}>{t('ludo_matchmaking_failed')}</Text>
                        }
                        {/* <CricLudoTipView /> */}
                    </>
                }
            </ImageBackground >
            : null
    );
};

const Timer = ({ timerValue, props }: { timerValue: boolean, props: any }) => {
    const timeoutRef: any | null = useRef(null)
    const [tValue, update] = useState(timerValue)

    useEffect(() => {
        timeoutRef.current = BackgroundTimer.setTimeout(() => {
            update(value => {
                if (value === tValue)
                    return tValue - 1
                else return value
            })
        }, 1000);
    }, [tValue])

    useEffect(() => () => {
        BackgroundTimer.clearTimeout(timeoutRef.current)
    }, [])

    return <Text style={props.isChatWithLudo ? styles.chatCountDown : styles.countDown}>{tValue !== null
        ? tValue > 0
            ? tValue
            : 0
        : ""}</Text>

}

export const styles = StyleSheet.create({
    abandonedContainer: {
        top: SCREEN_HEIGHT * 0.45,
        width: "70%"
    },
    actionButtonContainer: {
        flexDirection: 'row',
        backgroundColor: AppColors.palette.transparent,
        marginTop: "6%",
        alignItems: 'center',
        justifyContent: 'space-between',
    },
    touchableOpacityStyle: {
        flex: 1,
    },
    searchingText: {
        fontSize: 16,
        fontWeight: FONT_WEIGHT.BOLD,
        color: palette.whiteColor,
        textAlign: 'center',
        lineHeight: 20,
    },
    rejoinContainer: {
        backgroundColor: AppColors.palette.greenBadgeColor,
        paddingVertical: 8,
        paddingHorizontal: 4,
        alignSelf: 'center',
        justifyContent: 'center',
        borderRadius: 4,
        width: '90%',
    },
    joinStyle: {
        color: AppColors.palette.whiteColor,
        fontWeight: FONT_WEIGHT.SEMI_BOLD,
        fontSize: 12,
        alignSelf: 'center',
    },
    container: {
        position: 'absolute',
        top: 0,
        left: 0,
        height: '100%',
        width: SCREEN_WIDTH,
        alignItems: 'center',
        zIndex: 1000
    },
    justifyCenter: {
        justifyContent: 'center'
    },
    countDownContainer: {
        marginTop: '7%',
        width: '59%',
        padding: 10
    },
    countDown: {
        fontSize: 90,
        textTransform: "uppercase",
        fontFamily: "Anton-Regular",
        color: palette.ludoMatchmakingText,
        textAlign: "center",
        width: 106
    },
    chatCountDown: {
        fontSize: 70,
        textTransform: "uppercase",
        fontFamily: "Anton-Regular",
        color: palette.ludoMatchmakingText,
        textAlign: "center",
        width: 106
    },
    waitingForPlayer: {
        fontSize: 20,
        fontWeight: "700",
        fontFamily: "Inter-Bold",
        color: palette.whiteColor,
        textAlign: "center",
        width: 254
    },
    chatWaitingForPlayer: {
        fontSize: 14,
        fontWeight: "700",
        fontFamily: "Inter-Bold",
        color: palette.whiteColor,
        textAlign: "center",
        width: 254
    },
    noPlayersAvailable: {
        fontSize: 20,
        fontWeight: "700",
        fontFamily: "Inter-Bold",
        color: palette.whiteColor,
        textAlign: "center",
        width: 314
    },
    loader: {
        aspectRatio: 1,
        width: '70%',
        alignSelf: "center",
        marginTop: '17%'
    },
    fullScreenLoader: {
        aspectRatio: 1,
        width: '100%',
        alignSelf: "center",
        marginTop: '17%'
    },
    failedIcon: {
        height: '30%',
        width: '100%',
    },
    centerJustify: {
        justifyContent: 'center'
    }
});

export default React.memo(CricLudoMatchmakingScreen);


