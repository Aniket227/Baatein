import { useIsFocused } from '@react-navigation/core';
import isEmpty from 'lodash/isEmpty';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { FlatList, I18nManager, SafeAreaView, Text, TouchableOpacity, View } from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { isMenaApp } from '../../components/constants/Constants';
import TrumpCountdownTimer from '../../nativeComponents/common/trump-countdown-timer';
import { INormalTCContest } from '../../redux/actions';
import { RootState, useAppDispatch } from '../../store';
import { buyStarsLogService } from '../../services/analyticsService';
import { TC_V4_EVENT_KEY } from '../../services/analyticsService/trump-event-constants';
import { AppColors } from '../../theme/colors';
import { NormalTCPlayerStatCard } from '../common/normal-tc-player-stat-card';
import { UpdateCaptVCSelected } from '../normal-tc-redux/actions/normal-tc-static-data/normal-tc-static-data-action';
import { GameState, UserPosition } from '../normal-tc-redux/actions/type-definitions/normal-tc-game-state';
import { RealtimeDataAccessorService } from '../service/dataAccessorService';
import { styles } from './styles/normal-tc-captain-selection-component-styles';
import DeviceInfo from 'react-native-device-info';
import FastImage from '@d11/react-native-fast-image';
import { ImageConstants } from '../../constants/image-constants';

interface INormalTCCaptainSelectionComponent {

}


export const NormalTCCaptainSelectionComponent: React.FC<INormalTCCaptainSelectionComponent> = () => {

    const { t } = useTranslation();
    // const dispatch = useDispatch();
    const dispatch = useAppDispatch()
    const { gameState, users = {} } = useSelector((state: RootState) => state.nTCLiveGameReducer);
    const { captVCSelected, tableId } = useSelector((state: RootState) => state.nTCStaticDataReducer);
    const isCaptAllowed = useSelector((state: RootState) => state.nTCStaticDataReducer.isCaptAllowed);
    const isViceCaptAllowed = useSelector((state: RootState) => state.nTCStaticDataReducer.isViceCaptAllowed);
    const { contestPlayers } = useSelector((state: RootState) => state.normalTCPlayerCardsData);
    const { contestId, contestDetail } = useSelector((state: RootState) => state.normalTCMatchMakingData);
    const { normalTCAllContests, normalTCSelectedFormatId } = useSelector((state: RootState) => state.normaTCAllContests);
    const isReclickDisable = useRef(false);
    const isFocused = useIsFocused();
    useEffect(() => {
        if (isFocused) {
            isReclickDisable.current = false;
        }
    }, [isFocused])

    // const contest = useMemo(() => {
    //     if (contestId) {
    //         const contestCategoryIds = Object.keys(normalTCAllContests[normalTCSelectedFormatId]);
    //         for (var i = 0; i < contestCategoryIds.length; i++) {
    //             const contests: INormalTCContest[] = normalTCAllContests[normalTCSelectedFormatId][contestCategoryIds[i]];
    //             if (!isEmpty(contests)) {
    //                 for (var j = 0; j < contests.length; j++) {
    //                     if (contests[j].contestId.toString() === contestId) {
    //                         return contests[j];
    //                     }
    //                 }
    //             }
    //         }
    //     }
    //     return undefined;
    // }, [contestId, normalTCAllContests, normalTCSelectedFormatId]);

    const [isCaptSelected, setIsCaptSelected] = useState(false)
    const [captId, setCaptId] = useState("")
    const [vCaptId, setVCaptId] = useState("")

    const timerDuration = (contestDetail?.captainTimer || 60000) / 1000;
    const players = users[UserPosition.right]?.players || [];
    const userId = users[UserPosition.right]?.userId || "";


    const handlePress = () => {
        if (isReclickDisable.current) {
            return
        }
        isReclickDisable.current = true
        buyStarsLogService(TC_V4_EVENT_KEY.CAPTAIN_SELECTED, {
            gameId: tableId,
            captain: captId,
            vc: vCaptId,
            contestId: contestId
        });
        RealtimeDataAccessorService.setUserCaptain(tableId, userId, captId);
        RealtimeDataAccessorService.setUserViceCaptain(tableId, userId, vCaptId)
        dispatch(UpdateCaptVCSelected(true))
    }

    const handleTimerEnd = () => {
        RealtimeDataAccessorService.setUserCaptain(tableId, userId, captId);
        RealtimeDataAccessorService.setUserViceCaptain(tableId, userId, vCaptId)
        dispatch(UpdateCaptVCSelected(true))
    };

    useEffect(() => {
        dispatch(UpdateCaptVCSelected(false))
    }, [])

    const renderItem = ({ item }: any) => {
        const playerInfo = contestPlayers[item];
        if (isEmpty(playerInfo)) {
            return null;
        }
        return <NormalTCPlayerStatCard
            playerInfo={playerInfo}
            playerId={item}
            captVCSelected={captVCSelected}
            updateCaptSelection={setIsCaptSelected}
            updateCaptId={setCaptId}
            updateVCaptId={setVCaptId}
            captId={captId}
            vCaptId={vCaptId}
        />;
    };

    const isRTL = I18nManager.getConstants().isRTL;

    const isButtonDisabled: boolean = isCaptAllowed ? isViceCaptAllowed ? (!captId || !vCaptId) : !captId : false

    return (
        gameState === GameState.captainSelection && !isEmpty(players) ?
            <View style={styles.mainContainer}>
                <View >
                    <View style={styles.headerTextContainer}>
                        <Text style={styles.headerText}>{isCaptAllowed && isViceCaptAllowed ? t('choose_capatin_vc') : t('choose_only_capatin')}</Text>
                        <View style={styles.captVCContainer}>
                            <View style={styles.captVCIndividualContainer}>
                                <Text style={styles.multiplerText}>{t('3x_multiplier')}</Text>
                                <Text style={styles.captainText}>{t('captain_text').toUpperCase()}</Text>
                                {/* <Text style={[styles.selectedPlayer, { opacity: captId ? 1 : 0.4 }]}>{captId ? t(contestPlayers[captId]?.playerName) : t('select_text')}</Text> */}
                            </View>
                            {isViceCaptAllowed ? 
                                <View style={styles.captVCIndividualContainer}>
                                    <Text style={styles.multiplerText}>{t('2x_multiplier')}</Text>
                                    <Text style={styles.captainText}>{t('vice_captain_text').toUpperCase()}</Text>
                                    {/* <Text style={[styles.selectedPlayer, { opacity: vCaptId ? 1 : 0.4 }]}>{vCaptId ? t(contestPlayers[vCaptId]?.playerName) : t('select_text')}</Text> */}
                                </View>
                            : null}
                        </View>

                    </View>

                    {/* <View>
                        <View style={captVCSelected ? styles.waitingProgressBar : styles.progressBar}>
                            <ProgressBar duration={timerDuration} onTimerEnd={handleTimerEnd} />
                        </View>
                    </View> */}
                </View>
                {!isEmpty(players) ?
                    <>
                        <FlatList
                            data={players}
                            horizontal
                            renderItem={renderItem}
                            keyExtractor={(item) => item}
                            contentContainerStyle={styles.flatlistContainer}
                        />
                    </> : null
                }
                {<View style={styles.footerContainer}>
                    <Text style={[styles.scrollText, { color: isMenaApp ? '#BCB0D3' : '#C5935E' }]}>
                        {captVCSelected ? t('opponent_selection_waiting') : 
                            isCaptAllowed && isViceCaptAllowed ? t('scroll_horizontal') : t('scroll_horizontal_only_capt')}
                    </Text>
                    {!captVCSelected ? <TouchableOpacity
                        disabled={isButtonDisabled}
                        style={[styles.buttonContainer, {
                            backgroundColor: isMenaApp ? '#0F9B3A' : '#fee794',
                        }, isCaptAllowed && !captId ? isViceCaptAllowed && !vCaptId ? { opacity: 0.5 } : { opacity: 0.5 } : {}]}
                        onPress={handlePress}
                    >
                        <Text style={[styles.buttonText]}>{t('confirm_text').toUpperCase()}</Text>
                        <FastImage source={isRTL ? ImageConstants.CONFIRM_ARROW_LEFT : ImageConstants.CONFIRM_ARROW_RIGHT} style={styles.confirmArrow} resizeMode='contain'/>
                    </TouchableOpacity> : null}
                    <Text style={styles.roundStartsText}>
                        <Text>{t('round_starts_text') + '  '}
                        </Text>
                        <TrumpCountdownTimer
                            style={styles.timerStyle}
                            nativeStyle={{}}
                            duration={timerDuration && timerDuration > 0 ? timerDuration : 0}
                            startTimer={timerDuration && timerDuration > 0 ? true : false}
                            onCountdownDone={handleTimerEnd}
                            showTimer={true}
                            useNative={false}
                            postText={t('seconds_short')}
                        />
                    </Text>
                </View>}
            </View>
            : null
    )
}