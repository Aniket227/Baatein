import { StackActions, useNavigation } from '@react-navigation/core';
import React from 'react';
import { useTranslation } from 'react-i18next';
import { Image, KeyboardAvoidingView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useSelector } from 'react-redux';
import { BottomModalWithoutHeight } from '../../components/common/bottom-modal-without-height';
import { ImageConstants } from '../../constants/image-constants';
import { RootState, useAppDispatch } from '../../store';
import { buyStarsLogService } from '../../services/analyticsService';
import { HC_EVENT, HC_EVENT_KEY } from '../../services/analyticsService/hc-event-constants';
import { AppColors } from '../../theme/colors';
import { FONT_WEIGHT, Typography } from '../../theme/typography';
import { isAndroid } from '../../utils/common';
import { resetGame } from '../action/hc-game-action';
import { Game_State } from '../../ludo/redux/actions/ludo-game/ludo-actions-types';

export type HCExit = { 
  showExitPopup: boolean,
  updateShowExit: any,
  gameId: string | null,
  isLudoGame?: boolean,
  gameState?: Game_State,

};
export const HCExit: React.FC<HCExit> = (props) => {

  const { t } = useTranslation();
  const navigator = useNavigation();
  // const dispatch = useDispatch();
  const dispatch = useAppDispatch();
  const { showExitPopup, updateShowExit, gameId, isLudoGame = false, gameState = '' } = props;
  const contest = useSelector((state: RootState) => {
    return !isLudoGame
      ? state.hcGameReducer.contest
      : state.ludo.contest
  });

  const hideAmountText = gameState === Game_State.FINISHED || gameState === Game_State.WINNINGS_DISTRIBUTED

  const getGameEventParams = () => {
    return {
      [HC_EVENT_KEY.TABLE_SIZE]: contest?.size,
      [HC_EVENT_KEY.CONTEST_ID]: contest?.contestId,
      [HC_EVENT_KEY.PRIZE_POOL]:
        contest?.prizePoolPerUser && contest?.prizePoolPerUser * contest?.size,
      [HC_EVENT_KEY.APPROX_ENTRY_FEES]: contest?.marketingText,
      [HC_EVENT_KEY.GAME_ID]: gameId,
    };
  };

  const onClose = () => {
    updateShowExit(false)
  }
  const quitGame = () => {
    buyStarsLogService(HC_EVENT.TC_EXIT_TO_LOBBY_FROM_GAMEPLAY_SCREEN, {
      ...getGameEventParams(),
    });
    dispatch(resetGame());
    navigator.dispatch(StackActions.pop(1))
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
          onCloseBottomModal={onClose}
        >
          <View style={styles.mainContainerStyle}>
            <Text style={styles.messageText}><Image style={styles.imageStyle} source={ImageConstants.NORMAL_TC_EXIT} /> LEAVE GAME?</Text>
            <View style={styles.detailContainer}>
              {!hideAmountText ? <Text style={styles.detailText}>If you leave now, you’ll lose the game.</Text> : null}
            </View>
            <TouchableOpacity
              style={styles.buttonsContainerStyle}
              onPress={() => onClose()}
            >
              <Text style={styles.buttonTextStyle}>{`${t('ludo-exit.cancel_button')} `}</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.tableButtonContainer}
              onPress={() => quitGame()}
            >
              <Text style={styles.leaveTableText}>{t('ludo-exit.exit_button')}</Text>
            </TouchableOpacity>
          </View>
        </BottomModalWithoutHeight>
      </KeyboardAvoidingView>
    </>
  );
}

const styles = StyleSheet.create({
  mainContainerStyle: {
    backgroundColor: AppColors.palette.whiteColor,
    borderTopLeftRadius: 10,
    borderTopRightRadius: 10,
    borderColor: AppColors.palette.trumpCardPlayerSelectionMinusText,
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  imageStyle: {
    width: 25,
    height: 20,
  },
  messageText: {
    fontSize: 20,
    color: AppColors.palette.blackColor,
    fontFamily: Typography.interSemiBold,
    fontWeight: FONT_WEIGHT.SEMI_BOLD,
    marginBottom: 8,
    marginTop: 16
  },
  detailContainer: {
    width: '80%',
  },
  detailText: {
    textAlign: 'center',
    fontSize: 18,
    color: AppColors.palette.blackColor,
    fontFamily: Typography.interMedium,
    fontWeight: FONT_WEIGHT.SEMI_BOLD
  },
  buttonsContainerStyle: {
    width: '70%',
    marginVertical: 15,
    borderRadius: 18,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: AppColors.palette.azureRadianceColor
  },
  buttonTextStyle: {
    marginVertical: 8,
    color: AppColors.palette.whiteColor,
    fontSize: 18,
    textAlign: 'center',
    fontFamily: Typography.interBlack,
    fontWeight: FONT_WEIGHT.BOLD,
  },
  tableButtonContainer: {
  },
  leaveTableText: {
    marginBottom: 8,
    color: AppColors.palette.redColor,
    fontSize: 16,
    fontWeight: FONT_WEIGHT.SEMI_BOLD,
    textAlign: 'center',
    fontFamily: Typography.interMedium,
    textDecorationLine: 'underline',
  }
});