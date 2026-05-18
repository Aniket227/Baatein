import { useNavigation, StackActions } from '@react-navigation/core';
import isEmpty from 'lodash/isEmpty';
import React, { useCallback, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { Image, KeyboardAvoidingView, Text, TouchableOpacity, View } from 'react-native';
import { batch, useDispatch, useSelector } from 'react-redux';
import { BottomModalWithoutHeight } from '../../components/common/bottom-modal-without-height';
import { SYMBOLS } from '../../components/constants/Constants';
import { ImageConstants } from '../../constants/image-constants';
import { fetchNormalTCAllContests, fetchWalletBalance } from '../../store/slices';
import { INormalTCContest } from '../../types/hcTypes';
import { resetNormalTCMatchMaking } from '../../redux/actions/normal-tc/normal-tc-match-making/normal-tc-match-making-action';
import { RootState, useAppDispatch } from '../../store';
import { buyStarsLogService } from '../../services/analyticsService';
import { TC_V4_EVENT_KEY, TRUMP_EVENT_KEY } from '../../services/analyticsService/trump-event-constants';
import { isAndroid } from '../../utils/common';
import { resetGameState, ResetTableLevelLiveData } from '../normal-tc-redux/actions/normal-tc-game-live-data/normal-tc-realtime-game-data-action';
import { ResetTableLevelStaticData } from '../normal-tc-redux/actions/normal-tc-static-data/normal-tc-static-data-action';
import { TCV4GameSubscriber } from '../service/normal-tc-realtime-game-data-subscriber';
import styles from './styles/normal-tc-exit-component-styles';
import { ROUTE_NAMES } from '../../navigation/constants';
// import { setSelectedGame } from '../../redux/actions/common-config/common-config-action';
// import { SUPPORTED_BOTTOM_TABS } from '../../redux/actions/common-config/common-config-action-types';
import { setSelectedGame, SUPPORTED_BOTTOM_TABS } from '../../store/slices';
// import Bugsnag from '@bugsnag/react-native';
export type NormalTCExit = {
  showExitPopup: boolean,
  updateShowExit: any,
  gameId: string | null,
};
export const NormalTCExit: React.FC<NormalTCExit> = (props) => {

  const { showExitPopup, updateShowExit, gameId } = props
  const { contestId, contestDetail } = useSelector((state: RootState) => state.normalTCMatchMakingData);
  const { normalTCAllContests, normalTCSelectedFormatId } = useSelector((state: RootState) => state.normaTCAllContests);
  const { users = {} } = useSelector((state: RootState) => state.nTCLiveGameReducer);
  
  // const contest = useMemo(() => {
  //   if (contestId) {
  //     const contestCategoryIds = Object.keys(normalTCAllContests[normalTCSelectedFormatId]);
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
      [TRUMP_EVENT_KEY.GAME_ID]: gameId,
    };
  },[contestDetail, users, gameId ]);

  const prizePool = useMemo(() => {
  return (contestDetail?.prizePoolPerUser || 0) * (contestDetail?.size || 2);
}, [contestDetail]);

  const { t } = useTranslation();
  // const dispatch = useDispatch();
  const dispatch = useAppDispatch()
  const navigation = useNavigation();
  const onCLose = useCallback(() => {
    updateShowExit(false)
  },[])
  const quitGame = () => {
    dispatch(fetchWalletBalance(false));
    buyStarsLogService(TC_V4_EVENT_KEY.TC_EXIT_IN_BETWEEN_GAME, {
      ...getGameEventParams(),
    });
    batch(() => {
      // dispatch(fetchNormalTCAllContests(normalTCSelectedFormatId, true))
      dispatch(resetNormalTCMatchMaking());
      TCV4GameSubscriber.removeAllSubscriptions();
      dispatch(ResetTableLevelStaticData());
      dispatch(ResetTableLevelLiveData());
      dispatch(resetGameState());
      dispatch(setSelectedGame(SUPPORTED_BOTTOM_TABS.NORMAL_TC.toString()));
    })
    try {
      navigation.dispatch(
        StackActions.pop(1)
      )
    } catch (error) {
      // Bugsnag.notify(error)
      navigation.goBack();
    }
  };

  return (
    <>
      <KeyboardAvoidingView
        keyboardVerticalOffset={isAndroid() ? 120 : 0}
        enabled
        behavior={isAndroid() ? 'height' : 'padding'}
      >
        <BottomModalWithoutHeight
          isVisible={showExitPopup}
          onCloseBottomModal={onCLose}
        >
          <View style={styles.mainContainerStyle}>
            <Text style={styles.messageText}><Image style={styles.imageStyle} source={ImageConstants.NORMAL_TC_EXIT} /> LEAVE GAME?</Text>
            <View style={styles.detailContainer}>
              <Text style={styles.detailText}>If you leave, you will lose the game</Text>
            </View>
            <TouchableOpacity
              style={styles.buttonsContainerStyle}
              onPress={() => onCLose()}
            >
              <Text style={styles.buttonTextStyle}>{`${t('stay_in')} `} & Win {SYMBOLS.RUPEES}{prizePool}</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.tableButtonContainer}
              onPress={() => quitGame()}
            >
              <Text style={styles.leaveTableText}>Leave & Lose {SYMBOLS.RUPEES}{prizePool}</Text>
            </TouchableOpacity>
          </View>
        </BottomModalWithoutHeight>
      </KeyboardAvoidingView>
    </>
  );
}