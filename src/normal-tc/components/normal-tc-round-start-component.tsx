import database from '@react-native-firebase/database';
import isEmpty from 'lodash/isEmpty';
import React, { useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ImageBackground, Text, View } from 'react-native';
import FastImage from '@d11/react-native-fast-image';
import { useSelector } from 'react-redux';
import { isMenaApp } from '../../components/constants/Constants';
import { ImageConstants } from '../../constants/image-constants';
// import { INormalTCContest } from '../../redux/actions';
import { RootState } from '../../store';
import { scale360Width } from '../../utils/normalize-styles';
import NormalTcCaptainComponent from '../common/normal-tc-captain-coin';
import NormalTCPlayingUsersInfo from '../common/normal-tc-playing-users-info';
import ProgressBar from '../common/progress-bar';
import { GameState, ROUND_STATE, UserPosition } from '../normal-tc-redux/actions/type-definitions/normal-tc-game-state';
import NormalTCUsersCard from './normal-tc-users-card';
import { styles } from './styles/normal-tc-round-start-component-styles';
import DeviceInfo from 'react-native-device-info';
import { buyStarsLogService } from '../../services/analyticsService';
import { TC_V4_EVENT_KEY } from '../../services/analyticsService/trump-event-constants';
import { INormalTCContest } from '../../types/hcTypes';
import { SafeAreaView } from 'react-native-safe-area-context';

interface INormalTCRoundStartComponent {

}


export const NormalTCRoundStartComponent: React.FC<INormalTCRoundStartComponent> = () => {

    const { gameState, users, currentRound, currentRoundState, leftUserRoundMoveScore, rightUserRoundMoveScore } = useSelector((state: RootState) => state.nTCLiveGameReducer);
    const user = !isEmpty(users) ? users[UserPosition.right] : undefined;
    const { statSelected } = useSelector((state: RootState) => state.nTCStaticDataReducer);
    const tableId = useSelector((state: RootState) => state.nTCStaticDataReducer.tableId);

    const { contestId } = useSelector((state: RootState) => state.normalTCMatchMakingData);
    const { normalTCAllContests, normalTCSelectedFormatId } = useSelector((state: RootState) => state.normaTCAllContests);
    const [timerEnd, setTimerEnd] = useState(false);
    const [timeLeft, setTimeLeft] = useState(0)

    // const contest = useMemo(() => {
    //     if (contestId) {
    //         const contestCategoryIds = Object.keys(normalTCAllContests[normalTCSelectedFormatId]);
    //         for (var i = 0; i < contestCategoryIds.length; i++) {
    //             const contests: INormalTCContest[] = normalTCAllContests[normalTCSelectedFormatId][contestCategoryIds[i]];
    //             if (!isEmpty(contests)) {
    //                 for (var j = 0; j < contests.length; j++) {
    //                     if (contests[j].contestId === contestId) {
    //                         return contests[j];
    //                     }
    //                 }
    //             }
    //         }
    //     }
    //     return undefined;
    // }, [contestId, normalTCAllContests, normalTCSelectedFormatId]);

    const { t } = useTranslation()

    useEffect(() => {
        if(currentRoundState === ROUND_STATE.PLAYERS_REVEALED ){
            const timeLeft = users[UserPosition.right]?.limit ? users[UserPosition.right]?.limit - database().getServerTime().getTime() : 0;
            setTimeLeft(Math.floor(timeLeft/1000))
            buyStarsLogService(TC_V4_EVENT_KEY.STAT_SELECTED, {
                  timeLeft: Math.floor(timeLeft/1000),
                  currentRound: currentRound,
                  gameId: tableId
            })
        }
        if (currentRoundState === ROUND_STATE.NEW_ROUND || currentRoundState === ROUND_STATE.PLAYERS_REVEALED || currentRoundState === ROUND_STATE.SUBMISSION_MADE) {
            setTimerEnd(false);
        } else {
            setTimerEnd(true);
        }
    }, [currentRoundState, users, users[UserPosition.right]?.limit, currentRound, tableId])

    const handleTimerEnd = () => {
        setTimerEnd(true);
    }

    const showMyCardOnly = currentRoundState === ROUND_STATE.EMPTY || currentRoundState === ROUND_STATE.NEW_ROUND || currentRoundState === ROUND_STATE.PLAYERS_REVEALED

    const { opponentRoundScore, myRoundScore } = useMemo(() => {
        const isRightRevealed = currentRoundState === ROUND_STATE.WINNER_DECLARED_RIGHT || currentRoundState === ROUND_STATE.WINNER_DECLARED_LEFT || currentRoundState === ROUND_STATE.WINNER_DECLARED
        const isLeftRevealed = currentRoundState === ROUND_STATE.WINNER_DECLARED_LEFT || currentRoundState === ROUND_STATE.WINNER_DECLARED

        return {
            opponentRoundScore: isLeftRevealed && leftUserRoundMoveScore?.statSelected != rightUserRoundMoveScore?.statSelected ? (leftUserRoundMoveScore?.leftMoveScore || 0) + (leftUserRoundMoveScore?.rightUserMoveScore || 0) : isRightRevealed ? (leftUserRoundMoveScore?.rightUserMoveScore || 0) : 0,
            myRoundScore: isLeftRevealed && leftUserRoundMoveScore?.statSelected != rightUserRoundMoveScore?.statSelected ? (rightUserRoundMoveScore?.leftMoveScore || 0) + (rightUserRoundMoveScore?.rightUserMoveScore || 0) : isRightRevealed ? (rightUserRoundMoveScore?.rightUserMoveScore || 0) : 0
        }
    }, [leftUserRoundMoveScore, rightUserRoundMoveScore, currentRoundState])

    const noStatStyle = [styles.noStatText, { color: isMenaApp ? '#BCB0D3' : '#9B7347' }]
    return (
        gameState === GameState.captainSelected || gameState === GameState.running ?
            <View>
                <View style={styles.userInfoContainer}>
                    <NormalTCPlayingUsersInfo users={users} />
                </View>
                <View>
                    {(currentRoundState === ROUND_STATE.PLAYERS_REVEALED && (user?.isCaptain || user?.isViceCaptain || user?.isOppositePlayerCaptain || user?.isOppositePlayerVC)) && 
                    <View style={styles.capVCContainer}>
                        {((currentRoundState === ROUND_STATE.PLAYERS_REVEALED
                        ) &&
                            (user?.isCaptain
                                || user?.isViceCaptain
                                || user?.isOppositePlayerCaptain
                                || user?.isOppositePlayerVC)) ?
                            <View>

                                {user?.isCaptain ?
                                    <View style={styles.capTextContatiner}>
                                        <Text style={styles.capVCText}>{t('your')}</Text>
                                        <NormalTcCaptainComponent isCap={true} />
                                        <Text style={styles.capVCText}>{`${t('card')}`}</Text>
                                        <Text style={styles.capVCText}>{`(${t('3x_multiplier')})`}</Text>
                                    </View>
                                    : user?.isViceCaptain ?
                                        <View style={styles.capTextContatiner}>
                                            <Text style={styles.capVCText}>{t('your')}</Text>
                                            <NormalTcCaptainComponent isCap={false} />
                                            <Text style={styles.capVCText}>{`${t('card')}`}</Text>
                                            <Text style={styles.capVCText}>{`(${t('2x_multiplier')})`}</Text>
                                        </View>
                                        : null}
                                {user?.isOppositePlayerCaptain ?
                                    <View style={styles.capTextContatiner}>
                                        <Text style={styles.capVCText}>{t('opponents')}</Text>
                                        <NormalTcCaptainComponent isCap={true} />
                                        <Text style={styles.capVCText}>{`${t('card')}`}</Text>
                                        <Text style={styles.capVCText}>{`(${t('3x_multiplier')})`}</Text>
                                    </View>
                                    : user?.isOppositePlayerVC ?
                                        <View style={styles.capTextContatiner}>
                                            <Text style={styles.capVCText}>{t('opponents')}</Text>
                                            <NormalTcCaptainComponent isCap={false} />
                                            <Text style={styles.capVCText}>{`${t('card')}`}</Text>
                                            <Text style={styles.capVCText}>{`(${t('2x_multiplier')})`}</Text>
                                        </View>
                                        : null}
                            </View>
                            : null}
                    </View >}
                    <View style={styles.progressContainer}>
                        {currentRoundState === ROUND_STATE.PLAYERS_REVEALED || currentRoundState === ROUND_STATE.SUBMISSION_MADE ?
                            timeLeft > 0 ? <ProgressBar duration={timeLeft} onTimerEnd={handleTimerEnd} comingFrom={"round"} /> : null
                            :
                            <View style={styles.scoreWheelsContainer}>
                                <View style={styles.scoreWheelIndividialContainer}>
                                    {opponentRoundScore ? <ImageBackground source={ImageConstants.NORMAL_TC_POINTS_WHEEL} style={styles.scoreWheenBg}>
                                        <Text style={styles.scoreWheelText}>{`+${opponentRoundScore}\n`}<Text style={styles.scoreWheelSmall}>{t('points')}</Text></Text>
                                    </ImageBackground> : null}
                                </View>
                                <View style={styles.scoreWheelIndividialContainer}>
                                    {myRoundScore ? <ImageBackground source={ImageConstants.NORMAL_TC_POINTS_WHEEL} style={styles.scoreWheenBg} resizeMode='contain'>
                                        <Text style={styles.scoreWheelText}>{`+${myRoundScore}\n`}<Text style={styles.scoreWheelSmall}>{t('points')}</Text></Text>
                                    </ImageBackground> : null}
                                </View>
                            </View>
                        }
                    </View>
                </View>
                <View style={styles.userCardContainer}>
                    <NormalTCUsersCard isStatSelectionAllowed={!timerEnd && timeLeft > 0 && (currentRoundState === ROUND_STATE.PLAYERS_REVEALED)} />
                </View>
                {!showMyCardOnly ? <View style={styles.multiplierContainer}>
                    <View style={styles.multiplierIndividialContainer}>
                        {user?.isOppositePlayerCaptain || user?.isOppositePlayerVC ? <View style={styles.multiplierIndividialInnerContainer}>
                            <NormalTcCaptainComponent isCap={user?.isOppositePlayerCaptain} iconStyle={styles.captainChip} textStyle={styles.captainChipText} />
                            <View style={styles.multiplierTextContainer}>
                                <FastImage source={ImageConstants.NORMAL_TC_CAP_SHIMMER} style={styles.multiplierIcon} />
                                <Text style={styles.multiplierText}>{`${user?.isOppositePlayerCaptain ? '3x' : '2x'} Multiplier`}</Text>
                                <FastImage source={ImageConstants.NORMAL_TC_CAP_SHIMMER} style={styles.multiplierIcon} />
                            </View>
                        </View> : null}
                    </View>
                    <View style={styles.multiplierIndividialContainer}>
                        {user?.isCaptain || user?.isViceCaptain ? <View style={styles.multiplierIndividialInnerContainer}>
                            <NormalTcCaptainComponent isCap={user?.isCaptain} iconStyle={styles.captainChip} textStyle={styles.captainChipText} />
                            <View style={styles.multiplierTextContainer}>
                                <FastImage source={ImageConstants.NORMAL_TC_CAP_SHIMMER} style={styles.multiplierIcon} />
                                <Text style={styles.multiplierText}>{`${user?.isCaptain ? '3x' : '2x'} Multiplier`}</Text>
                                <FastImage source={ImageConstants.NORMAL_TC_CAP_SHIMMER} style={styles.multiplierIcon} />
                            </View>
                        </View> : null}
                    </View>
                </View> : null}
                {showMyCardOnly ? <Text style={[noStatStyle, { marginTop: scale360Width(10) }]}>{t('select_stat')}</Text> : null}
                {currentRoundState === ROUND_STATE.SUBMISSION_MADE ? <Text style={[noStatStyle, { marginTop: scale360Width(5) }]}>{t('opponent_round_selection_waiting')}</Text> : null}
                {
                    (currentRoundState === ROUND_STATE.WINNER_DECLARED_LEFT || currentRoundState === ROUND_STATE.WINNER_DECLARED_RIGHT
                        || currentRoundState === ROUND_STATE.WINNER_DECLARED) && (leftUserRoundMoveScore?.statSelected === "NA"
                            || rightUserRoundMoveScore?.statSelected === "NA") ? (
                        <View style={styles.statNotContainer}>
                            <View>
                                {rightUserRoundMoveScore?.statSelected === "NA" ? <Text style={noStatStyle}>{t('user_stat_not_selected')}</Text> : null}
                                {leftUserRoundMoveScore?.statSelected === "NA" ? <Text style={noStatStyle}>{t('opponent_stat_not_selected')}</Text> : null}
                            </View>
                        </View>
                    ) : null
                }
            </View >
            : null
    )
}