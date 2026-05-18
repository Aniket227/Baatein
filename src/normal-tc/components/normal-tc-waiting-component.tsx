import database from '@react-native-firebase/database';
import { useNavigation } from '@react-navigation/core';
import { isEmpty } from 'lodash';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Text, TouchableOpacity, View } from 'react-native';
import FastImage from '@d11/react-native-fast-image';
import { useDispatch, useSelector } from 'react-redux';
import { isMenaApp } from '../../components/constants/Constants';
import { ImageConstants } from '../../constants/image-constants';
import TrumpCountdownTimer from '../../nativeComponents/common/trump-countdown-timer';
import { fetchNormalTCAllContests } from '../../store/slices';
import { INormalTCContest } from '../../types/hcTypes';
import { resetNormalTCMatchMaking } from '../../redux/actions/normal-tc/normal-tc-match-making/normal-tc-match-making-action';
import { RootState, useAppDispatch } from '../../store';
import { buyStarsLogService } from '../../services/analyticsService';
import { TC_V4_EVENT_KEY, TRUMP_EVENT_KEY } from '../../services/analyticsService/trump-event-constants';
import { getSecondsLeftTimedContests } from '../../utils/common';
import { resetGameState, ResetTableLevelLiveData } from '../normal-tc-redux/actions/normal-tc-game-live-data/normal-tc-realtime-game-data-action';
import { ResetTableLevelStaticData } from '../normal-tc-redux/actions/normal-tc-static-data/normal-tc-static-data-action';
import { GameState, UserPosition } from '../normal-tc-redux/actions/type-definitions/normal-tc-game-state';
import { TCV4GameSubscriber } from '../service/normal-tc-realtime-game-data-subscriber';
import { styles } from './styles/normal-tc-waiting-component-styles';
interface INormalTCWaitingComponent { }

export const NormalTCWaitingComponent: React.FC<INormalTCWaitingComponent> = () => {

  const { t } = useTranslation();
  // const dispatch = useDispatch();
  const dispatch = useAppDispatch()
  const navigation = useNavigation();

  const myID = useSelector((state: RootState) => state.user.authUid);
  const { gameState, users = {}, limit } = useSelector((state: RootState) => state.nTCLiveGameReducer);
  const { contestDetail } = useSelector((state: RootState) => state.normalTCMatchMakingData);
  const agentData = useSelector((state:RootState)=> state.hcGameReducer.agentData)
  const { normalTCAllContests, normalTCSelectedFormatId } = useSelector((state: RootState) => state.normaTCAllContests);
  const isCaptAllowed: boolean = useSelector(
    (state: RootState) => state.nTCStaticDataReducer.isCaptAllowed,
  );
  const isViceCaptAllowed: boolean = useSelector(
    (state: RootState) => state.nTCStaticDataReducer.isViceCaptAllowed,
  );
  const tableId = useSelector((state: RootState) => state.nTCStaticDataReducer?.tableId) || ''

  const userId = users[UserPosition.right]?.userId || "";
  const players = users[UserPosition.right]?.players || [];

  const [noOpponentsMatched, setNoOpponentsMatched] = useState(false);

  const [currentTipIndex, setCurrentTipIndex] = useState(0);

  const tips = isCaptAllowed ? isViceCaptAllowed ? t('tc_v4_tips_with_capt_vc') : t('tc_v4_tips_with_capt') : t('tc_v4_tips')

  useEffect(() => {
    const timer = setInterval(() => {
      if (currentTipIndex < tips.length - 1) {
        setCurrentTipIndex((prevIndex) => prevIndex + 1);
      } else {
        setCurrentTipIndex(0);
      }
    }, 5000);

    return () => {
      clearInterval(timer);
    };
  }, [currentTipIndex, tips.length]);

  // const contest = useMemo(() => {
  //   if (contestId) {
  //     const contestCategoryIds = Object.keys(normalTCAllContests?.[normalTCSelectedFormatId]);
  //     for (var i = 0; i < contestCategoryIds.length; i++) {
  //       const contests: INormalTCContest[] = normalTCAllContests[normalTCSelectedFormatId][contestCategoryIds[i]];
  //       if (!isEmpty(contests)) {
  //         for (var j = 0; j < contests.length; j++) {
  //           if (contests[j].contestId === contestId) {
  //             return contests[j];
  //           }
  //         }
  //       }
  //     }
  //   }
  //   return undefined;
  // }, [contestId, normalTCAllContests, normalTCSelectedFormatId]);

  const getGameEventParams = useCallback(() => {
    return {
      [TRUMP_EVENT_KEY.TABLE_SIZE]: contestDetail?.size,
      [TRUMP_EVENT_KEY.CONTEST_ID]: contestDetail?.contestId,
      [TRUMP_EVENT_KEY.TABLE_PLAYER_COUNT]: Object.keys(users).length,
      [TRUMP_EVENT_KEY.CALCULATED_PRIZE_POOL]:
      contestDetail?.prizePoolPerUser && contestDetail?.prizePoolPerUser * Object.keys(users).length,
      [TRUMP_EVENT_KEY.PRIZE_POOL]:
      contestDetail?.prizePoolPerUser && contestDetail?.prizePoolPerUser * contestDetail?.size,
      [TRUMP_EVENT_KEY.APPROX_ENTRY_FEES]: contestDetail?.marketingText,
      gameId: tableId
    };
  },[contestDetail, tableId, users]);

  const timeLeft = useMemo(() => {
    if (limit < 0 && isEmpty(contestDetail)) {
      return -1;
    }
    if (isEmpty(contestDetail)) {
      return -1;
    }
    if (contestDetail?.isTimed) {
      const secondsToAdd = getSecondsLeftTimedContests(contestDetail?.timerModSecond)
      if (secondsToAdd > 0) {
        return secondsToAdd;
      } else {
        return contestDetail?.timerModSecond;
      }
    } else {
      if (limit < 0) {
        return -1;
      } else {
        const timeLeftMillis = limit - database().getServerTime().getTime();
        return Math.floor(timeLeftMillis / 1000);
      }
    }
  }, [contestDetail, limit]);

  const onCountdownDone = useCallback(() => {
    if (gameState === GameState.abandoned) {
      setNoOpponentsMatched(true)
    }
  },[gameState])

  const onExit = () => {
    dispatch(fetchNormalTCAllContests(normalTCSelectedFormatId, true))
    dispatch(resetNormalTCMatchMaking());
    TCV4GameSubscriber.removeAllSubscriptions();
    dispatch(ResetTableLevelStaticData());
    dispatch(ResetTableLevelLiveData());
    dispatch(resetGameState());
    navigation.goBack()
  }

  useEffect(() => {
    if (gameState === GameState.abandoned) {
      setNoOpponentsMatched(true)
    }
    if (gameState === GameState.running && userId === myID) {
      buyStarsLogService(TC_V4_EVENT_KEY.GAME_STARTED, {
        ...getGameEventParams()
      });
    }
    if (gameState === GameState.winningDisbursed && userId === myID) {
      buyStarsLogService(TC_V4_EVENT_KEY.GAME_END, {
        ...getGameEventParams()
      });
    }
  }, [gameState])

  const tipTextBg = isMenaApp ? '#694B8C' : '#4B4743'

  const tipContainer = <View style={styles.proContainer}>
    <View
      style={[styles.proTextContainer, { backgroundColor: tipTextBg, opacity: 0.75 }]}>
      <FastImage source={ImageConstants.TIP_BULB_ICON} style={styles.tipBulbIcon} resizeMode='contain' />
      <Text style={styles.proText}>{`${t('game_text')}\n${t('tips')}`}</Text>
    </View>
    <View style={[styles.proSubTextContainer, { backgroundColor: tipTextBg }]}>
      <Text style={styles.proSubText} adjustsFontSizeToFit numberOfLines={2}>{tips[currentTipIndex]}</Text>
    </View>
  </View>

  const trumpIcon = <FastImage source={isMenaApp ? ImageConstants.TRUMP_CARDS_BIG_ICON : ImageConstants.STAT_CLASH_BIG_ICON} style={styles.trumpCardsBigIcon} resizeMode='contain' />


  return (
    noOpponentsMatched ?
      <View style={styles.container}>
        {trumpIcon}
        <View style={styles.abandonedContainer}>
          <Text style={styles.searchingText} adjustsFontSizeToFit numberOfLines={2}>{t('opponent_not_matched')}</Text>
          <View style={styles.actionButtonContainer}>
            <TouchableOpacity onPress={onExit} style={styles.touchableOpacityStyle}>
              <View style={[styles.rejoinContainer]}>
                <Text style={styles.joinStyle}>{t('exit_to_lobby')}</Text>
              </View>
            </TouchableOpacity>
          </View>
        </View>
        <View></View>
      </View>
      :
      gameState === GameState.initialized || ((isEmpty(gameState) || gameState?.toString() === "-1") && timeLeft > 0) ? (
        <View style={styles.container}>
          {trumpIcon}
          <Text style={styles.searchingText}>{"Loading your game with " + agentData.name }</Text>
          <View>
            <Text style={styles.readyText}>{t('game_ready')}</Text>
            {timeLeft > 0 ? <TrumpCountdownTimer
              style={styles.timerStyle}
              nativeStyle={styles.timerNativeStyle}
              duration={timeLeft > 0 ? timeLeft : 0}
              startTimer={timeLeft > 0 ? true : false}
              onCountdownDone={onCountdownDone}
              showTimer={true}
              useNative={false}
            /> : null}
          </View>
          {tipContainer}
        </View>
      ) : gameState === GameState.tableFilled || (gameState === GameState.captainSelection && isEmpty(players)) ? (
        <View style={styles.container}>
          {trumpIcon}
          <Text style={styles.searchingText}>{t('starting_your_game_with', { name: agentData.name })}</Text>
          {isCaptAllowed ? <Text style={styles.readyText}>{t('c_vc_selection_screen')}</Text> : null}
          {tipContainer}
        </View>
      ) : gameState === GameState.winningDisbursed ? (
        <View style={[styles.container, { justifyContent: 'center' }]}>
          <Text style={styles.searchingText}>{t('game_done')}</Text>
          <Text style={styles.readyText}>{t('calculating_winnings')}</Text>
        </View>
      ) : isEmpty(gameState) || gameState === GameState.start ? (
        <View style={styles.container}>
          {trumpIcon}
          <Text style={styles.searchingText}>{t('loading_your_game_with', { name: agentData.name })}</Text>
        </View>
      ) : null
  )
}