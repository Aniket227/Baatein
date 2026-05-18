import { StackActions, useIsFocused, useNavigation } from '@react-navigation/core';
import { isEmpty } from 'lodash';
import React, { useEffect, useRef, useState } from 'react';
import BackgroundTimer from 'react-native-background-timer';

import { useTranslation } from 'react-i18next';
import {
  Image,
  KeyboardAvoidingView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import FastImage from '@d11/react-native-fast-image';
import { useDispatch, useSelector } from 'react-redux';
import { LowBalanceModal } from '../../../../components/buy-sell';
import { FirstDeposit } from '../../../../components/buy-sell/deposite-first-time-modal';
import {
  BottomModalWithoutHeight,
} from '../../../../components/common/bottom-modal-without-height';
import {
  isMenaApp,
  SYMBOLS
} from '../../../../components/constants/Constants';
import { TourneyContestCard } from '../../../../components/non-seasonal-tourney/tourney-contest-card';
import { getTimeRange, timeData } from '../../../../constants/app-constants';
import { ImageConstants } from '../../../../constants/image-constants';
import { BonusPercentage } from '../../../../fantasy/components/common/bonus-percentage';
import { getRandomInt } from '../../../../hand-cricket/components/match-making';
import { LiveStreamService } from '../../../../live-stream/service/live-stream-service';
import {
  NORMAL_TC_ROUTE_NAMES,
  ROUTE_NAMES,
  TRUMP_ROUTE_NAMES,
} from '../../../../navigation/constants';
import { GAME_TYPE } from '../../../../types/walletTypes';
import { INormalTCContest } from '../../../../types/hcTypes';
import { joinContestNormalTC } from '../../../../redux/actions/normal-tc/normal-tc-match-making/normal-tc-match-making-action';
import { getNormalTCPlayersForContest } from '../../../../redux/actions/normal-tc/normal-tc-get-player-cards/normal-tc-get-player-cards-actions';
import { RootState } from '../../../../redux/reducers';
import { buyStarsLogService } from '../../../../services/analyticsService/buy-stars-analytics-service';
import {
  getTCV4ContestEventParams,
  TC_V4_EVENT_KEY,
} from '../../../../services/analyticsService/trump-event-constants';
import { AppColors } from '../../../../theme/colors';
import { isAndroid, rupeeFormatter } from '../../../../utils/common';
import { playersTextstyles as styles } from './styles/normal-contest-card-styles';
import TimedContestCardTimer from '../../../../components/timed-contest/timed-contest-card-timer';
import AutoImageLayout from '../../../../components/common/auto-image-layout';
import { ButtonWithImage } from '../../../../components/common/button-with-image';

interface INormalTCContestCard {
  contest: INormalTCContest;
}

export const NormalTCContestCard: React.FC<INormalTCContestCard> = props => {
  const { t } = useTranslation();
  const { contest } = props;
  const {
    contestId,
    discountQuantity = 0,
    offerList,
    contestBanner,
    totalRounds,
  } = contest;
  const { normalTCAllContestCategories, normalTCAllContestsLoading } = useSelector(
    (state: RootState) => state.normaTCAllContests,
  );
  const { walletBalances } = useSelector((state: RootState) => state.wallet);
  const { isUserFirstTimeV4 } = useSelector((state: RootState) => state.user);
  const { ftueVideos } = useSelector((state: RootState) => state.trumpFTUE);
  const userSubscription = useSelector((state: RootState) => state.subscription.userSubscriptionPlan);

  const [showBottomModal, setShowBottomModal] = useState(false);
  const [containerWidth, updateContainerWidth] = useState(1);
  const [showLowBalanceModal, setShowLowBalanceModal] = useState(false);
  const [showFirstDeposit, setShowFirstDeposit] = useState(false);
  const [isFundAdded, setIsFundAdded] = useState(false);

  const firsDepositRef = useRef(false);
  const disablePopUpJoinButton = useRef(false)
  const isProcessingJoin = useRef(false);

  const isFocused = useIsFocused();

  const isJoinDisable = useRef(false);

  const isFreeContest = contest?.marketingText === '0.0';

  const dispatch = useDispatch();

  const navigation = useNavigation();

  const handleAddFundTransaction = () => {
    setIsFundAdded(true);
  };

  const onClose = () => {
    setShowBottomModal(false);
    disablePopUpJoinButton.current = false;
  };

  const onCloseLowBalance = () => {
    setShowLowBalanceModal(false);
    setShowFirstDeposit(false);
    isJoinDisable.current = false;
  };

  useEffect(() => {
    if (isFocused) {
      isJoinDisable.current = false;
    }
  }, [isFocused]);

  const onFirstDeposit = () => {
    joinAndNavigateToGamePlayScreen();
  };

  const getSize = React.useMemo(() => {
    const timeRange = getTimeRange();
    const rangeData = timeData[timeRange];
    const entryFees = rangeData.map(feeObj => Object.keys(feeObj)[0]).map(Number).sort((a, b) => a - b);
    const closestFee = entryFees.find(fee => fee >= contest?.entryFee);

    if (closestFee !== undefined) {
      const feeData = rangeData.find(feeObj => feeObj[closestFee]);
      const size = getRandomInt(feeData[closestFee].min, feeData[closestFee].max);
      return size;
    } else {
      return 0;
    }
  }, [contest?.entryFee, normalTCAllContestsLoading]);

  const available = React.useMemo(() => {
    const gameBonusUsableForEntryFee = (contest.entryFee * (contest?.bonusPercentage || 0)) / 100;
    const gameBonusUsable =
      gameBonusUsableForEntryFee > walletBalances.gameBonusAmount ? walletBalances.gameBonusAmount : gameBonusUsableForEntryFee;

    const availableBalance =
      walletBalances.deposit +
      walletBalances.withdrawal +
      walletBalances.cashBonusAmount +
      gameBonusUsable;
    return availableBalance;
  }, [contest?.bonusPercentage, walletBalances.cashBonusAmount, walletBalances.deposit, walletBalances.gameBonusAmount, walletBalances.withdrawal]);



  useEffect(() => {
    const isAmountSufficient: boolean =
      available >= Number(contest?.entryFee - discountQuantity);

    if (isProcessingJoin.current){
      return;
    }
    if (
      walletBalances?.isDepositor &&
      firsDepositRef.current === true &&
      isAmountSufficient
    ) {
      firsDepositRef.current = false;
      isProcessingJoin.current = true;
      onFirstDeposit();
      return;
    }
    if (isFundAdded && isAmountSufficient) {
      setIsFundAdded(false);
      isProcessingJoin.current = true;
      joinAndNavigateToGamePlayScreen();
      return;
    }
  }, [walletBalances?.isDepositor, isFundAdded, available]);

  const onLowBalanceModalPress = () => {
    const priceForJoin = !discountQuantity
      ? contest?.entryFee
      : contest?.entryFee - discountQuantity;
    const requiredAmount: number = Math.ceil(
      priceForJoin - available,
    );
    setShowLowBalanceModal(false);
    navigation.navigate(ROUTE_NAMES.ADD_FUNDS_SCREEN, {
      amountNeeded: requiredAmount,
      comingFrom: ROUTE_NAMES.PLAYER_SELECTION_SCREEN,
      defaultAmount: requiredAmount,
      handleAddFundTransaction,
    });
  };

  const onFirstDepositModalPress = () => {
    setShowFirstDeposit(false);
    firsDepositRef.current = true;
    navigation.navigate(ROUTE_NAMES.ADD_FUNDS_SCREEN, {
      amountNeeded: 10,
      comingFrom: NORMAL_TC_ROUTE_NAMES.NORMAL_TC_LOBBY_SCREEN,
      defaultAmount: 10,
    });
  };

  const joinAndNavigateToGamePlayScreen = () => {
    LiveStreamService.handleLeave()
    setShowBottomModal(false);
    disablePopUpJoinButton.current = false;
    navigation.dispatch(
      StackActions.replace(TRUMP_ROUTE_NAMES.TRUMP_GAME_PLAY_SCREENV4)
    );
    isProcessingJoin.current = false;
    if (offerList) dispatch(joinContestNormalTC(contestId, totalRounds, offerList));
    else dispatch(joinContestNormalTC(contestId, totalRounds));
    dispatch(getNormalTCPlayersForContest(contestId));
  };

  const onJoinPress = async (isPopup = false) => {

    if (isJoinDisable.current) {
      return;
    }
    disablePopUpJoinButton.current = true;
    isJoinDisable.current = true;
    const eventParams = { ...getTCV4ContestEventParams(contest) };
    if (isPopup) {
      buyStarsLogService(TC_V4_EVENT_KEY.POPUP_JOIN_BOTTON_CLICK, eventParams);
    } else {
      buyStarsLogService(TC_V4_EVENT_KEY.JOIN_BUTTON_CLICK, eventParams);
    }
    if (isUserFirstTimeV4 && !isEmpty(ftueVideos)) {
      dispatch({
        type: 'SHOW_FTUE_VIDEO',
        payload: {
          showVideo: true,
          onVideoComplete: onVideoComplete,
          screen: 'lobby',
        },
      });
      setShowBottomModal(false);
      disablePopUpJoinButton.current = false;
      return;
    }
    onVideoComplete();
  };

  const onVideoComplete = () => {
    setShowBottomModal(false);
    const availableBalanceForJoin =
      walletBalances.deposit +
      walletBalances.withdrawal +
      walletBalances.cashBonusAmount;
    if (contest?.entryFee - discountQuantity > availableBalanceForJoin) {
      const eventParams = { ...getTCV4ContestEventParams(contest) };
      if (contest?.isTournament && contest.gamesLeft === 0) {
        buyStarsLogService(
          TC_V4_EVENT_KEY.TC_V4_LOW_BALANCE_POPUP,
          eventParams,
        );
        setShowLowBalanceModal(true);
        return;
      }
      if (!contest?.isTournament) {
        buyStarsLogService(
          TC_V4_EVENT_KEY.TC_V4_LOW_BALANCE_POPUP,
          eventParams,
        );
        setShowLowBalanceModal(true);
        return;
      }
    } else if (contest?.entryFee > 0 && !walletBalances.isDepositor) {
      setShowFirstDeposit(true);
      return;
    }
    if (contest?.isTournament) {
      setShowBottomModal(true);
      return;
    }
    joinAndNavigateToGamePlayScreen();
  };

  const onContestCardClick = () => {
    const eventParams = { ...getTCV4ContestEventParams(contest) };
    buyStarsLogService(TC_V4_EVENT_KEY.CONTEST_CARD_CLICK, eventParams);
    setShowBottomModal(true);
  };

  const onJoinButtonClick = () => {
    const eventParams = { ...getTCV4ContestEventParams(contest) };
    buyStarsLogService(TC_V4_EVENT_KEY.JOIN_BUTTON_CLICK, eventParams);
    setShowBottomModal(true);
  };

  const handleCardPress = () => {
    const eventParams = { ...getTCV4ContestEventParams(contest) };
    buyStarsLogService(TC_V4_EVENT_KEY.TOURNEY_CONTEST_CARD_CLICK, eventParams);
    navigation.navigate(ROUTE_NAMES.TOURNEY_CONTEST_DETAIL_SCREEN, {
      prizePool: contest.tournamentPrizePool,
      entryFee: contest?.entryFee,
      firstPrize: contest.firstPrize,
      totalTournamentSpots: contest.totalTournamentSpots,
      tournamentSpotsAvailable: contest.tournamentSpotsAvailable,
      totalUserEntries: contest.totalUserEntries,
      totalUserEntriesAvailable: contest.totalUserEntriesAvailable,
      totalGamesPerEntry: contest.totalGamesPerEntry,
      gamesLeft: contest.gamesLeft,
      tournamentEndTime: contest.tournamentEndTime,
      tournamentStartTime: contest.tournamentStartTime,
      contest: contest,
      onContestCardClick: onJoinPress,
      tournamentRewardStructure: contest.tournamentRewardStructure,
      tournamentTnC: contest.tournamentTnC,
      graceTime: contest.graceTime,
      tournamentInstanceId: contest.tournamentInstanceId,
    });
  };

  const entryTitle: string = isFreeContest
    ? t('no_games_left', {
      amount: contest.noOfFreeContestAvailable?.toString(),
    })
    : t('title_entry');
  const entryRupee = isFreeContest
    ? t('free_tourney')
    : contest?.entryFee > 0 && contest.multiplier === 0
      ? `${SYMBOLS.RUPEES}${contest?.entryFee.toString()}`
      : `${SYMBOLS.RUPEES}${contest.marketingText.toString()}`;

  const handlePopupModalPress = () => {
    disablePopUpJoinButton.current = true
    const eventParams = { ...getTCV4ContestEventParams(contest) };
    if (contest.totalUserEntriesAvailable === contest.totalUserEntries) {
      buyStarsLogService(
        TC_V4_EVENT_KEY.TOURNEY_FIRST_TIME_CONFIRM_CLICK,
        eventParams,
      );
    } else {
      buyStarsLogService(TC_V4_EVENT_KEY.TOURNEY_CONFIRM_CLICK, eventParams);
    }
    joinAndNavigateToGamePlayScreen();
  };
  const prizeText = `${SYMBOLS.RUPEES}${rupeeFormatter(contest.prizePoolPerUser * contest.size, true, false)}`;
  const debounceCallfRef = useRef<any>(null);
  const debounceUpdateWidth = (width: number) => {
    debounceCallfRef.current = BackgroundTimer.setTimeout(() => {
      updateContainerWidth(width);
      debounceCallfRef.current = null;
    }, 500);
  };
  const containerOnLayout = ({ nativeEvent: { layout } }: any) => {
    const { width } = layout || {};
    if (debounceCallfRef.current) {
      BackgroundTimer.clearTimeout(debounceCallfRef.current);
    }
    debounceUpdateWidth(width);
  };

  return contest?.isTournament ? (
    <>
      <TourneyContestCard
        contest={contest}
        onJoinPress={onContestCardClick}
        onCardPress={handleCardPress}
      />
      <KeyboardAvoidingView
        keyboardVerticalOffset={isAndroid() ? 120 : 0}
        enabled
        behavior={isAndroid() ? 'height' : 'padding'}>
        <BottomModalWithoutHeight
          isVisible={showLowBalanceModal || showFirstDeposit}
          onCloseBottomModal={onCloseLowBalance}>
          {!showFirstDeposit ? (
            <LowBalanceModal
              entryFee={contest?.entryFee}
              onButtonPress={onLowBalanceModalPress}
              walletBalances={walletBalances}
              gameType={GAME_TYPE.TC}
              bonusPercentage={(contest.subscriptionBonusPercentage > 0 ? contest.subscriptionBonusPercentage : contest.bonusPercentage) || 0}
            />
          ) : (
            <FirstDeposit onAddCash={onFirstDepositModalPress} />
          )}
        </BottomModalWithoutHeight>
        <BottomModalWithoutHeight
          isVisible={showBottomModal}
          onCloseBottomModal={onClose}>
          <View
            style={[
              styles.joinPopupContainer,
              isMenaApp ? {} : { borderWidth: 0 },
            ]}>
            <View style={[boxStyles.frameParent, boxStyles.parentFlexBox]}>
              <View style={boxStyles.gameRulesParent}>
                <Text style={boxStyles.gameRules}>Game Rules</Text>
                <View style={[boxStyles.vectorParent, boxStyles.parentFlexBox]}>
                  <Image
                    style={boxStyles.vectorIcon}
                    resizeMode="cover"
                    source={ImageConstants.BLUE_TICK}
                  />
                  <Text style={[boxStyles.finalScoreTypo]}>
                    <Text style={boxStyles.youGet}>{t('you_get')} </Text>
                    <Text style={boxStyles.gamesTypo}>
                      {t('number_games', {
                        amount: contest.totalGamesPerEntry?.toString(),
                      })}
                    </Text>
                    <Text style={boxStyles.youGet}>{t('tourney_desc')}</Text>
                  </Text>
                </View>
                <View style={[boxStyles.vectorParent, boxStyles.parentFlexBox]}>
                  <Image
                    style={boxStyles.vectorIcon}
                    resizeMode="cover"
                    source={ImageConstants.BLUE_TICK}
                  />
                  <Text
                    style={[boxStyles.finalScore, boxStyles.finalScoreTypo]}>
                    {t('final_score_desc', {
                      amount: contest.totalGamesPerEntry?.toString(),
                    })}
                  </Text>
                </View>
              </View>
            </View>
            <View style={boxStyles.prizePoolParent}>
              <Text style={boxStyles.prizePool}>{t('price-pool')}</Text>
              <Text style={boxStyles.text}>
                {SYMBOLS.RUPEES}
                {contest.tournamentPrizePool}
              </Text>
            </View>
            <View style={styles.entryFeeContainer}>
              <Text
                style={[
                  isMenaApp ? styles.entryFeeTitleMena : styles.entryFeeTitle,
                ]}>
                {t('entry_fee')}
              </Text>
              <Text style={styles?.entryFee}>
                {discountQuantity > 0 && !isFreeContest ? (
                  <Text style={styles.entryFeeStrikeThrough}>
                    {SYMBOLS.RUPEES}
                    {contest?.entryFee}{' '}
                  </Text>
                ) : null}{' '}
                {!isFreeContest
                  ? `${SYMBOLS.RUPEES}${(contest?.entryFee || 0) - discountQuantity}`
                  : 'FREE'}
              </Text>
            </View>
            <TouchableOpacity
              disabled={disablePopUpJoinButton.current}
              onPress={handlePopupModalPress}
              style={styles.firstButtonContainerStyle}>
              <Text style={styles.firstButtonTextStyle}>{t('join_now')}</Text>
            </TouchableOpacity>
          </View>
        </BottomModalWithoutHeight>
      </KeyboardAvoidingView>
    </>
  ) : (
    <TouchableOpacity
      style={styles.trumpContestCardContainerStyle}
      onPress={onContestCardClick}>
      <View style={styles.contestTypeAbsolute}>
        {contest.visualAidConfig?.contestTypeIcon ? <AutoImageLayout uri={contest.visualAidConfig?.contestTypeIcon } imageStyle={styles.contestTypeIconStyle} /> : null}
      </View>
      <View style={styles.upperContainerStyle}>
        <View style={styles.winUptoContainer}>
          <Text style={styles.winUptoText}>{t('price-pool')}</Text>
          <View style={styles.prizeMoneyContainer} onLayout={containerOnLayout}>
            <Text
              style={[
                styles.prizeMoneyText,
                {
                  fontSize: Math.sqrt(
                    (containerWidth * (contest?.isTimed ? 12 : 8)) /
                    (prizeText.length + 2),
                  ),
                },
              ]}
              numberOfLines={1}
              adjustsFontSizeToFit>
              {prizeText}
            </Text>
          </View>
        </View>
        <TimedContestCardTimer contest={contest} />
        <View style={styles.playButtonContainer}>
          <View style={styles.playButtonInnerContainer}>
            {!isEmpty(entryTitle) ? (
              <Text
                style={styles.approxEntryStyle}
                numberOfLines={1}
                adjustsFontSizeToFit>
                {entryTitle}
                {discountQuantity ? (
                  <Text>
                    {' '}
                    <Text
                      style={{
                        color: AppColors.palette.azureRadianceColor,
                        textDecorationLine: 'line-through',
                      }}>
                      {entryRupee}
                    </Text>
                  </Text>
                ) : null}
              </Text>
            ) : null}
            <ButtonWithImage
              buttonTitle={
                !discountQuantity
                  ? entryRupee
                  : (contest?.entryFee || 0) - discountQuantity === 0
                    ? 'Free'
                    : SYMBOLS.RUPEES +
                    ' ' +
                    Math.max((contest?.entryFee || 0) - discountQuantity, 0)
              }
              buttonTitleStyle={styles.joinButtonTextStyle}
              containerStyle={styles.joinButtonContainerStyle}
              onButtonPress={onJoinButtonClick}
            />
          </View>
        </View>
      </View>
      <View style={styles.dividerFooterStyle} />
      <View style={[styles.bottomContainerParent, (contest.subscriptionBonusPercentage > 0 && contest.subscriptionBonusPercentage > contest.bonusPercentage) || contest.marketingBonusPercentage > 0 && discountQuantity <= 0 && isEmpty(userSubscription) ? {} : styles.bottomContainerParentWithPadding]}>
        <View style={styles.bottomContainerLeft}>
          <Image
            style={styles.teamIcon}
            resizeMode="contain"
            source={ImageConstants.TEAMS_ICON}
          />
          <Text style={styles.sizeText}>{getSize}</Text>
          <Text style={styles.playersText}>Playing</Text>
        </View>
        {contest.subscriptionBonusPercentage > 0 || contest.bonusPercentage > 0 || (contest.marketingBonusPercentage > 0 && discountQuantity <= 0 && isEmpty(userSubscription)) ? (
          <View style={styles.bottomContainerRight}>
            <BonusPercentage
              bonusPercentage={contest.bonusPercentage}
              marketingBonusPercentage={contest.marketingBonusPercentage || 0}
              subscriptionBonusPercentage={contest.subscriptionBonusPercentage || 0}
            />
          </View>
        ) : null}
      </View>
      {contestBanner ? (
        <FastImage
          source={{ uri: contestBanner }}
          style={styles.bannerImageStyle}
          resizeMode="cover"
        />
      ) : null}
      <KeyboardAvoidingView
        keyboardVerticalOffset={isAndroid() ? 120 : 0}
        enabled
        behavior={isAndroid() ? 'height' : 'padding'}>
        <BottomModalWithoutHeight
          isVisible={showLowBalanceModal || showFirstDeposit}
          onCloseBottomModal={onCloseLowBalance}>
          {!showFirstDeposit ? (
            <LowBalanceModal
              entryFee={contest?.entryFee}
              onButtonPress={onLowBalanceModalPress}
              walletBalances={walletBalances}
              gameType={GAME_TYPE.TC}
              bonusPercentage={contest.subscriptionBonusPercentage > 0 ? contest.subscriptionBonusPercentage : contest.bonusPercentage || 0}
            />
          ) : (
            <FirstDeposit onAddCash={onFirstDepositModalPress} />
          )}
        </BottomModalWithoutHeight>
        <BottomModalWithoutHeight
          isVisible={showBottomModal}
          onCloseBottomModal={onClose}>
          <View
            style={[
              styles.joinPopupContainer,
              isMenaApp ? styles.emptyStyle : styles.borderWidthZero,
            ]}>
            <Image
              source={ImageConstants.CP_RUPEE}
              resizeMode="contain"
              style={styles.marginTop20}
            />
            <Text
              style={[styles.popupTitle, !isMenaApp ? styles.blackText : styles.emptyStyle]}>
              {t('confirm_payment')}
            </Text>
            <View
              style={[
                styles.entryFeeContainer,
                isMenaApp ? styles.borderWidthZero : styles.emptyStyle,
              ]}>
              <Text style={styles.entryFeeTitle}>{t('entry_fee')}</Text>
              <Text
                style={[styles?.entryFee, !isMenaApp ? styles.blackText : {}]}>
                {discountQuantity > 0 && !isFreeContest ? (
                  <Text style={styles.entryFeeStrikeThrough}>
                    {SYMBOLS.RUPEES}
                    {contest?.entryFee}{' '}
                  </Text>
                ) : null}{' '}
                {!isFreeContest
                  ? `${SYMBOLS.RUPEES}${(contest?.entryFee || 0) - discountQuantity}`
                  : t('free_tourney')}
              </Text>
            </View>
            <TouchableOpacity
              disabled={disablePopUpJoinButton.current}
              onPress={() => onJoinPress(true)}
              style={styles.firstButtonContainerStyle}>
              <Text style={styles.firstButtonTextStyle}>{t('join_now')}</Text>
            </TouchableOpacity>
          </View>
        </BottomModalWithoutHeight>
      </KeyboardAvoidingView>
    </TouchableOpacity>
  );
};

const boxStyles = StyleSheet.create({
  parentFlexBox: {
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  finalScoreTypo: {
    width: '94%',
    color: '#5e758d',
    fontSize: 12,
    display: 'flex',
    textAlign: 'left',
    alignItems: 'center',
    marginLeft: 10,
  },
  gameRules: {
    fontSize: 11,
    letterSpacing: 2,
    textTransform: 'uppercase',
    color: '#90a3b7',
    width: 139,
    height: 14,
    display: 'flex',
    textAlign: 'left',
    fontFamily: 'Inter-Bold',
    fontWeight: '700',
    alignItems: 'center',
    marginBottom: 10,
  },
  vectorIcon: {
    width: 10,
    height: 10,
    opacity: 0.3,
    tintColor: '#5E758D',
  },
  youGet: {
    fontWeight: '500',
    fontFamily: 'Inter-Medium',
  },
  gamesTypo: {
    fontFamily: 'Inter-Bold',
    fontWeight: '700',
  },
  youGet3Container1: {
    // width: '100%',
  },
  youGet3Container: {
    height: 35,
  },
  vectorParent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  finalScore: {
    fontFamily: 'Inter-Bold',
    fontWeight: '700',
  },
  gameRulesParent: {
    justifyContent: 'space-between',
  },
  frameParent: {
    borderRadius: 20,
    backgroundColor: '#F7F7F7',
    padding: 21,
    justifyContent: 'space-between',
    width: '78%',
    marginTop: 24,
  },
  prizePool: {
    fontSize: 12,
    fontWeight: '600',
    fontFamily: 'Inter-SemiBold',
    color: '#68829d',
    textAlign: 'right',
  },
  text: {
    fontSize: 24,
    fontWeight: '700',
    fontFamily: 'Inter-Bold',
    color: '#2cb108',
    textAlign: 'left',
  },
  prizePoolParent: {
    marginTop: 10,
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 9,
  },
  borderWidthZero: {
    borderWidth: 0,
  },
});
