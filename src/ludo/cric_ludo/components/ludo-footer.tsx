import React, { useEffect, useRef, useState } from "react";
import { Text, StyleSheet, View, TouchableOpacity } from "react-native";
import { useDispatch, useSelector } from "react-redux";
import BackgroundTimer from 'react-native-background-timer';
import database from '@react-native-firebase/database';

import { useTranslation } from "react-i18next";

import { PlayersPosition } from "../constants/constants";
import LudoSoundManager, { CricLudoSounds } from "../ludo-sound-manager";
import { scale360Width } from "../../../utils/normalize-styles";
import FastImage from "@d11/react-native-fast-image";
import { ImageConstants } from "../../../constants/image-constants";
import { RootState } from "../../../store";
import { palette } from "../../../theme/palette";
import LudoSubscriptionManager from "../ludo-firebase-subscribers-manger";
import { FIREBASE_RTDB_CONSTANTS } from "../../ludo-constants";
import TournamentLudoSubscriptionManager from "../tournament-ludo-firebase-subscribers-manager";
import { useContest } from "../../ludo_live/context/ContestContext";
import { setPlayGameSound } from "../../../store/slices";

interface LudoFooterProps {
    onToggleShowGamesRulesCarousel?: Function
}


export const LudoFooter = (props: LudoFooterProps) => {
    const dispatch = useDispatch()
    const { t } = useTranslation();
    const turnsLeft = useSelector((state: RootState) => { return state.ludo[PlayersPosition.bottom]?.turnsLeft })
    const myUserId = useSelector((state: RootState) => { return state.ludo[PlayersPosition.bottom]?.userId })
    const timeBank = useSelector((state: RootState) => { return state.ludo[PlayersPosition.bottom]?.timeBank })
    const turnEpochTimeLimit = useSelector((state: RootState) => state.ludo[PlayersPosition.bottom]?.turnEpochTimeLimit)
    const liveGameInfo = useSelector((state: RootState) => state.ludoLiveGame.liveGameInfo);
    const currentTurn = useSelector((state: RootState) => state.ludo.currentTurn)
    const contest = useSelector((state: RootState) => state.ludo.contest) || useContest()?.contest;

    const { isTournament } = contest

    const playGameSound: boolean = useSelector((state: RootState) => state.commonConfig?.playGameSound);


    const [extraTime, updateExtraTime] = useState(timeBank || 0)
    const [extraTimeWarning, showExtraTimeWarning] = useState(false)

    useEffect(() => {
        if(isTournament && currentTurn == 'NA'){
            TournamentLudoSubscriptionManager.getInstance().subscriptions[FIREBASE_RTDB_CONSTANTS.time_bank + '/' + myUserId]?.getValue()
            BackgroundTimer.clearTimeout(localExtraTimerRef.current);
            localExtraTimerRef.current = null
            keepClockRunningRef.current = false
            showExtraTimeWarning(false)
            LudoSoundManager.getInstance().stopSound(CricLudoSounds.extra_time_warning)
            extraTimeSoundPLayingRef.current = false
        }else if(!isTournament && currentTurn == 'NA') {
            LudoSubscriptionManager.getInstance().subscriptions[FIREBASE_RTDB_CONSTANTS.time_bank + '/' + myUserId]?.getValue()
            BackgroundTimer.clearTimeout(localExtraTimerRef.current);
            localExtraTimerRef.current = null
            keepClockRunningRef.current = false
            showExtraTimeWarning(false)
            LudoSoundManager.getInstance().stopSound(CricLudoSounds.extra_time_warning)
            extraTimeSoundPLayingRef.current = false
        }
    }, [currentTurn])

    useEffect(() => {
        if (turnEpochTimeLimit && timeBank && timeBank > 0) {
            const timeStampToStartClock = turnEpochTimeLimit - (timeBank * 1000)
            const currentTimeStamp = database().getServerTime().getTime();
            localExtraTimerRef.current = BackgroundTimer.setTimeout(() => {
                updateExtraTime(extraTime - 1)
                keepClockRunningRef.current = true
            }, timeStampToStartClock - currentTimeStamp)
        }
    }, [turnEpochTimeLimit])

    const localExtraTimerRef = useRef(null)
    const extraTimeSoundPLayingRef = useRef(false)
    const keepClockRunningRef = useRef(false)

    useEffect(() => {
        if (extraTime >= 0 && keepClockRunningRef.current) {
            const extraTimeSound = LudoSoundManager.getInstance().soundRefs.get(CricLudoSounds.extra_time_warning)
            if (!extraTimeSoundPLayingRef.current) {
                extraTimeSoundPLayingRef.current = true
                if (playGameSound) {
                    extraTimeSound?.play()
                }
            }
            showExtraTimeWarning(true)
            localExtraTimerRef.current = BackgroundTimer.setTimeout(() => {
                if (localExtraTimerRef.current) {
                    updateExtraTime(extraTime - 1)
                }
            }, 1000)
        }
    }, [extraTime])

    useEffect(() => {
        updateExtraTime(timeBank ? Math.max(0, timeBank) : 0);
    }, [timeBank])

    const onGameRulesPress = () => {
        if (props.onToggleShowGamesRulesCarousel) {
                props.onToggleShowGamesRulesCarousel();
        }
    }

    const handleSoundPlay = () => {
        if (playGameSound) {
            dispatch(setPlayGameSound(false))
        } else {
            dispatch(setPlayGameSound(true))
        }
    }

    const extraTimeTextStyle = React.useMemo(() => [styles.extraTime60Container, styles.extraTime], []);

    const extraTimeValueTextStyle = React.useMemo(() => [styles.extraTime60Container, styles.textTypo, extraTimeWarning ? styles.extraTimeWarning : {}], []);

    const turnsLeftTextStyle = React.useMemo(() => [styles.turnsLeft32Container, styles.turnsLeft], []);

    const turnsLeftValueTextStyle = React.useMemo(() => [styles.turnsLeft32Container, styles.textTypo, turnsLeft && turnsLeft <= 3 ? styles.extraTimeWarning : {}], [turnsLeft]);

    return (
        <View style={styles.extraTime60Parent}>
            <TouchableOpacity style={styles.bottomSecondContainer} onPress={handleSoundPlay}>
                {playGameSound ?
                    <FastImage source={ImageConstants.HC_SOUND_ON} resizeMode={FastImage.resizeMode.contain} style={styles.soundStyle} />
                    :
                    <FastImage source={ImageConstants.HC_SOUND_OFF} resizeMode={FastImage.resizeMode.contain} style={styles.soundStyle} />
                }
            </TouchableOpacity>
            <View style={styles.leftContainer}>
                <Text style={extraTimeTextStyle}>{t('extra_time')} </Text>
                <Text style={extraTimeValueTextStyle}>{extraTime >= 0 ? Math.floor(extraTime) : 0}</Text>
            </View>
            <View style={styles.middleContainer}>
                <Text style={turnsLeftTextStyle}>{t('turns_left')}</Text>
                <Text style={turnsLeftValueTextStyle}> {turnsLeft}</Text>
            </View>
            {
                liveGameInfo
                    ? <View style={[styles.middleContainer]}>
                        <Text style={[styles.turnsLeft32Container, styles.turnsLeft]}>{t('live_game')} </Text>
                        <Text style={[styles.turnsLeft32Container, styles.textTypo]}>{liveGameInfo}</Text>
                    </View>
                    : null
            }
        </View >
    );
};

const styles = StyleSheet.create({
    textTypo: {
        color: palette.ludoFooterGreen,
        fontFamily: "Inter-Bold",
        fontWeight: "700"
    },
    extraTime: {
        color: palette.whiteColor,
    },
    extraTimeWarning: {
        alignSelf: 'center',
        color: palette.ludoFooterRed,
        fontFamily: "Inter-Regular",
        fontSize: 15
    },
    leftContainer: {
        flexDirection: 'row',
        alignItems: "center",
        flex: 1,
        justifyContent: 'center',
        marginLeft: scale360Width(22),
    },
    extraTime60Container: {
        textAlign: "center",
        fontSize: 11,
    },
    turnsLeft: {
        color: palette.whiteColor,
    },
    turnsLeft32Container: {
        textAlign: "center",
        fontSize: 11,
    },
    middleContainer: {
        flexDirection: 'row',
        alignItems: "center",
        flex: 1,
        justifyContent: 'center',
        marginRight: scale360Width(22)
    },
    gameRules: {
        textAlign: "left",
        width: 66,
        fontFamily: "Inter-Bold",
        fontWeight: "700",
        // color: palette.ludoFooterWhite,
        alignItems: "center",
        display: "flex",
        fontSize: 11,
    },
    frameChild: {
        width: 10,
        height: 10,
        marginRight: 3
    },
    gameRulesParent: {
        flex: 1,
        justifyContent: 'center',
        flexDirection: 'row',
        alignItems: 'center'
    },
    extraTime60Parent: {
        position: "absolute",
        bottom: scale360Width(4),
        left: 0,
        height: 26,
        flexDirection: 'row',
        justifyContent: "space-around",
        width: "100%",
    },
    bottomSecondContainer: { position: 'absolute', justifyContent: 'center', alignItems: 'center', left: scale360Width(28), bottom: scale360Width(1) },
    soundStyle: { width: 20, height: 24 },
});

