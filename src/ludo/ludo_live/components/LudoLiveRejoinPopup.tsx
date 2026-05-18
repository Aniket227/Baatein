import React, { useEffect, useRef, useState, useMemo, useCallback } from 'react';
import { StyleSheet, Text, TouchableOpacity, View, Image, Modal } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useTranslation } from 'react-i18next';
import { useDispatch, useSelector } from 'react-redux';
import LinearGradient from 'react-native-linear-gradient';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import BackgroundTimer from 'react-native-background-timer';

import { SYMBOLS } from '../../../components/constants/Constants';
import { AppColors } from '../../../theme/colors';
import { palette } from '../../../theme/palette';
import { cricLudoLowBalancePopup } from '../../events/cric-ludo-events';
import { CRIC_LUDO_NAMES, ROUTE_NAMES } from '../../../navigation/constants';
import { RootState } from '../../../store';
import { LowBalanceModal } from '../../../components/buy-sell';
import { FirstDeposit } from '../../../components/buy-sell/deposite-first-time-modal';
import { BottomModalWithoutHeight } from '../../../components/common/bottom-modal-without-height';
import {
    classicLudoConfirmationPopupJoinButton,
    classicLudoLowBalancePopup,
    cricLudoConfirmationPopupJoinButton,
} from '../../../ludo/events/cric-ludo-events';
import { joinLudoLiveContest } from '../../redux/actions/ludo-contests/action/cl-all-contests-action';
import LudoSubscriptionManager from '../../cric_ludo/ludo-firebase-subscribers-manger';
import { LudoLiveContest } from '../../redux/actions/ludo-live-contests/action/ludo-live-contests-action-types';
import { ImageConstants } from '../../../constants/image-constants';
import { resetLudoGameState } from '../../redux/actions/ludo-game/ludoGameStore';
import { useVoiceChat } from '../../hooks/useVoiceChat';
import { resetLivegameState, resetLiveRequestState } from '../../redux/actions/ludo-game/ludoLiveGameStore';
import { GAME_TYPE, PayoutType } from '../../../types/walletTypes';
import { DiscountOfferDetails } from '../../../types/clTypes';

interface Props {
  contest: LudoLiveContest;
  isVisible: boolean;
  onClose: () => void;
}

type RootStackParamList = {
  [ROUTE_NAMES.ADD_FUNDS_SCREEN]: {
    amountNeeded: number;
    comingFrom: string;
    defaultAmount: number;
    handleAddFundTransaction?: () => void;
  };
  [ROUTE_NAMES.TOURNEY_CONTEST_DETAIL_SCREEN]: {
    prizePool: number;
    entryFee: number;
    firstPrize: number;
    totalTournamentSpots: number;
    tournamentSpotsAvailable: number;
    totalUserEntries: number;
    totalUserEntriesAvailable: number;
    totalGamesPerEntry: number;
    gamesLeft: number;
    tournamentEndTime: string;
    tournamentStartTime: string;
    contest: LudoLiveContest;
    onJoinPress: () => void;
    tournamentRewardStructure: any;
    tournamentTnC: string;
    graceTime: number;
    tournamentInstanceId: string;
  };
  [CRIC_LUDO_NAMES.CL_GAME_PLAY_LOBBY]: {
    gameId: string;
    sessionGameInfo: any;
  };
  [CRIC_LUDO_NAMES.LIVE_LUDO_GAME_PLAY_SCREEN]: undefined;
};

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

export const LudoLiveRejoinPopup: React.FC<Props> = (props: any) => {
  const { t } = useTranslation();
  const navigation = useNavigation<NavigationProp>();

  // Helper function to calculate number of games that can be played with discount
  const calculateGamesWithDiscount = useCallback((offerThreshold: number, entryFee: number) => {
    if (entryFee <= 0) return 1;
    return Math.floor(offerThreshold / entryFee);
  }, []);

  // Memoize offer calculations
  const offerData = useMemo(() => {
    let offer: DiscountOfferDetails | null = null;
    offer = props?.contest?.offerList?.orderType === 'TRUMP_CARD_JOIN'
      ? (props?.contest?.offerList?.discountOfferDetails || [])[0]
      : null;

    let discountPercentage: number = 0;
    let discountQuantity: number = 0;
    if (!!offer && offer?.offerDetails?.payoutType === PayoutType.DISCOUNT) {
      const { offerAmount = 0, minOrderAmount = 0, isPercentageOffer } = offer?.offerDetails;
      if (offerAmount) {
        if (isPercentageOffer && minOrderAmount) {
          discountQuantity = offerAmount;
          discountPercentage = minOrderAmount > 0
            ? (offerAmount / minOrderAmount) * 100
            : 0;

          discountPercentage = parseFloat(discountPercentage.toFixed(1));
        } else {
          discountQuantity = offerAmount;
        }
      }
    }

    return { offer, discountPercentage, discountQuantity };
  }, [props?.contest?.offerList]);

  // Memoize isFreeContest calculation
  const isFreeContest = useMemo(() => {
    return props?.contest?.marketingText === '0.0' || props?.contest?.marketingText === "0" || props?.contest?.entryFee === 0;
  }, [props?.contest?.marketingText, props?.contest?.entryFee]);

  // Memoize discount options calculation
  const discountOptionsData = useMemo(() => {
    if (!props?.contest?.discountOptions || props?.contest?.discountOptions.length < 1) {
      return null;
    }

    const lastDiscountOption = props?.contest.discountOptions[props?.contest.discountOptions.length - 1];
    const gamesWithDiscount = calculateGamesWithDiscount(lastDiscountOption.offerThreshold, props?.contest.entryFee);
    const payAmount = lastDiscountOption.offerThreshold - lastDiscountOption.offerAmount;

    return {
      gamesWithDiscount,
      payAmount,
      lastDiscountOption
    };
  }, [props?.contest?.discountOptions, props?.contest?.entryFee, calculateGamesWithDiscount]);

  const walletBalances = useSelector((state: RootState) => state.wallet.walletBalances);
  const requestId = useSelector((state: RootState) => state.ludoLiveGame.requestId);
  const clVersion = useSelector((state: RootState) => state.clAllContests?.clVersion);

  const [showLowBalanceModal, setShowLowBalanceModal] = useState(false);
  const [showFirstDeposit, setShowFirstDeposit] = useState(false);
  const [isFundAdded, setIsFundAdded] = useState(false);
  const [showBottomModal, setShowBottomModal] = useState(props?.isVisible);
  const [selectedDiscountOption, setSelectedDiscountOption] = useState<any>(null);
  const disablePopUpJoinButton = useRef(false);
  const [countdown, setCountdown] = useState(30);
  const countdownIntervalRef = useRef<NodeJS.Timeout | null>(null);

  const firsDepositRef = useRef(false);
  const isJoinDisable = useRef(false);

  const { handleLeaveChannel } = useVoiceChat();
  const dispatch = useDispatch();

  const handleAddFundTransaction = useCallback(() => {
    setIsFundAdded(true);
  }, []);

  const onClosePopup = useCallback(() => {
    setShowBottomModal(false);
    disablePopUpJoinButton.current = false;
    isJoinDisable.current = false;
    // Clear countdown timer
    if (countdownIntervalRef.current) {
      BackgroundTimer.clearTimeout(countdownIntervalRef.current);
      countdownIntervalRef.current = null;
    }
    // Navigate back after popup is hidden
    if (navigation.canGoBack()) {
      handleLeaveChannel()
      dispatch(resetLudoGameState());
      dispatch(resetLivegameState());
      dispatch(resetLiveRequestState());
      navigation.pop();
    }
    else {
      console.log("can't go back");
    }
  }, [navigation]);

  const onCloseLowBalance = useCallback(() => {
    setShowLowBalanceModal(false);
    setShowFirstDeposit(false);
    isJoinDisable.current = false;
  }, []);

  const onFirstDeposit = useCallback((requestGameCount: number = 3) => {
    joinAndNavigateToGamePlayScreen(requestGameCount);
  }, [joinAndNavigateToGamePlayScreen]);

  const onFirstDepositModalPress = useCallback((requestGameCount: number = 3) => {
    setShowFirstDeposit(false);
    firsDepositRef.current = true;
    navigation.navigate(ROUTE_NAMES.ADD_FUNDS_SCREEN, {
      amountNeeded: 10,
      comingFrom: CRIC_LUDO_NAMES.CL_GAME_PLAY_SCREEN,
      defaultAmount: 10
    });
  }, [navigation]);

  // Memoize wallet balance calculations
  const walletCalculations = useMemo(() => {
    const available = walletBalances.deposit + walletBalances.withdrawal + walletBalances.cashBonusAmount;
    const isAmountSufficient: boolean = available >= Number(props?.contest?.entryFee - offerData.discountQuantity);

    return { available, isAmountSufficient };
  }, [walletBalances, props?.contest?.entryFee, offerData.discountQuantity]);

  React.useEffect(() => {
    if (walletBalances?.isDepositor && firsDepositRef.current === true && walletCalculations.isAmountSufficient) {
      firsDepositRef.current = false;
      onFirstDeposit(3);
    }
  }, [walletBalances?.isDepositor, firsDepositRef.current, walletCalculations.isAmountSufficient, onFirstDeposit]);

  React.useEffect(() => {
    if (isFundAdded && walletCalculations.isAmountSufficient) {
      setIsFundAdded(false);
      joinAndNavigateToGamePlayScreen(3);
    }
  }, [isFundAdded, walletCalculations.isAmountSufficient, joinAndNavigateToGamePlayScreen]);

  const onLowBalanceModalPress = useCallback(() => {
    // Calculate the cost based on selected discount option
    let priceForJoin = props?.contest?.entryFee || 0;
    if (selectedDiscountOption) {
      priceForJoin = selectedDiscountOption.offerThreshold;
    } else if (offerData.discountQuantity > 0) {
      priceForJoin = Math.max(0, (props?.contest?.entryFee || 0) - offerData.discountQuantity);
    }

    const requiredAmount: number = Math.ceil(priceForJoin - walletCalculations.available);
    setShowLowBalanceModal(false);
    navigation.navigate(ROUTE_NAMES.ADD_FUNDS_SCREEN, {
      amountNeeded: requiredAmount,
      comingFrom: ROUTE_NAMES.CL_LIVE_LOBBY_SCREEN,
      defaultAmount: requiredAmount,
      handleAddFundTransaction,
    });
  }, [selectedDiscountOption, offerData.discountQuantity, props?.contest?.entryFee, walletCalculations.available, navigation, handleAddFundTransaction]);

  const userId = useSelector((state: RootState) => state.user.authUid);

  const requestIdRef = useRef<string | null>(null);

  const joinAndNavigateToGamePlayScreen = useCallback((requestGameCount: number) => {
    requestIdRef.current = requestId || null;
    setShowBottomModal(false);
    // Clear countdown timer
    if (countdownIntervalRef.current) {
      BackgroundTimer.clearTimeout(countdownIntervalRef.current);
      countdownIntervalRef.current = null;
    }
    LudoSubscriptionManager.getInstance().reset();
    handleLeaveChannel()
    dispatch(resetLudoGameState());
    dispatch(resetLivegameState());
    dispatch(resetLiveRequestState());
    dispatch(joinLudoLiveContest({ contestId: props?.contest?.contestId, requestGameCount, tcVersion: 'LUDO_LIVE_V1' }) as any);
    disablePopUpJoinButton.current = false;
    isJoinDisable.current = false;
  }, [requestId, props?.contest?.props?.contestId, dispatch]);

  const onJoinPress = useCallback(async (requestGameCount: number, discountOption?: any) => {
    disablePopUpJoinButton.current = true;
    if (isJoinDisable.current) {
      return;
    }
    if (countdownIntervalRef.current) {
      BackgroundTimer.clearInterval(countdownIntervalRef.current);
      countdownIntervalRef.current = null;
    }
    isJoinDisable.current = true;
    handleLeaveChannel()
    // Set the selected discount option
    setSelectedDiscountOption(discountOption);

    // If discount option is provided, calculate the number of games based on the discount
    let gamesToPlay = requestGameCount;
    if (discountOption && props?.contest?.entryFee > 0) {
      gamesToPlay = calculateGamesWithDiscount(discountOption.offerThreshold, props?.contest?.entryFee);
    }

    if (clVersion === "LUDO_V1") {
      cricLudoConfirmationPopupJoinButton(props?.contest);
    } else {
      classicLudoConfirmationPopupJoinButton(props?.contest);
    }
    onVideoComplete(gamesToPlay, discountOption);
  }, [isJoinDisable, selectedDiscountOption, props?.contest, clVersion, calculateGamesWithDiscount]);

  const onVideoComplete = useCallback((requestGameCount: number, discountOption?: any) => {
    setShowBottomModal(false);

    // Calculate the cost based on selected discount option
    let costToPay = props?.contest?.entryFee || 0;
    if (discountOption) {
      costToPay = discountOption.offerThreshold;
    } else if (offerData.discountQuantity > 0) {
      costToPay = Math.max(0, (props?.contest?.entryFee || 0) - offerData.discountQuantity);
    }

    if (costToPay > walletCalculations.available) {
      if (props?.contest?.isTournament && props?.contest?.gamesLeft === 0) {
        if (clVersion === "LUDO_V1") {
          cricLudoLowBalancePopup(props?.contest);
        } else {
          classicLudoLowBalancePopup(props?.contest);
        }
        setShowLowBalanceModal(true);
        return;
      }
      if (!props?.contest?.isTournament) {
        if (clVersion === "LUDO_V1") {
          cricLudoLowBalancePopup(props?.contest);
        } else {
          classicLudoLowBalancePopup(props?.contest);
        }
        setShowLowBalanceModal(true);
        return;
      }
      return;
    }
    joinAndNavigateToGamePlayScreen(requestGameCount);
  }, [props?.contest, offerData.discountQuantity, walletCalculations.available, clVersion, joinAndNavigateToGamePlayScreen]);

  // Memoize countdown display
  const countdownDisplay = useMemo(() => {
    return `${Math.floor(countdown / 60).toString().padStart(2, '0')}:${(countdown % 60).toString().padStart(2, '0')}s`;
  }, [countdown]);

  useEffect(() => {
    console.log("LudoLiveRejoinPopup props?.isVisible", props?.isVisible);
    if (props?.isVisible) {
      console.log("LudoLiveRejoinPopup props?.isVisible", props?.isVisible);
      setShowBottomModal(true);
      setCountdown(30);
      // Continue countdown
      countdownIntervalRef.current = BackgroundTimer.setInterval(() => {
        setCountdown(prev => {
          if (prev <= 1) {
            // Time's up - disconnect call and close popup
            handleLeaveChannel()
            onClosePopup();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    } else {
      console.log("LudoLiveRejoinPopup props?.isVisible", props?.isVisible);
      setShowBottomModal(false);
      setCountdown(30);
      // Clear countdown timer
      if (countdownIntervalRef.current) {
        BackgroundTimer.clearTimeout(countdownIntervalRef.current);
        countdownIntervalRef.current = null;
      }
    }
    return () => {
      if (countdownIntervalRef.current) {
        BackgroundTimer.clearTimeout(countdownIntervalRef.current);
        countdownIntervalRef.current = null;
      }
    };
  }, [props?.isVisible]);

  // Memoize modal content
  const modalContent = useMemo(() => (
    <View style={styles.modalOverlay}>
      <View style={styles.container}>
        <View style={styles.topSection}>
          <View style={styles.avatarWrapper}>
            {props?.contest?.creatorAvatar ? (
              <Image
                source={{ uri: props?.contest?.creatorAvatar }}
                style={styles.avatar}
                resizeMode="cover"
              />
            ) : (
              <View style={styles.defaultAvatar} />
            )}
          </View>
          <Text style={styles.title}>
            Continue talking to {props?.contest?.creatorDisplayName || 'Creator'}?
          </Text>
          <View style={styles.timerContainer}>
            <Image source={ImageConstants.LL_REJOIN_TIMER_ICON} style={styles.timerIcon} />
            <Text style={styles.timerText}> {countdownDisplay}</Text>
          </View>
        </View>
        <LinearGradient
          start={{ x: 0, y: 0 }}
          end={{ x: 0, y: 1 }}
          colors={[palette.ludoRejoinGradientStart, palette.ludoRejoinGradientEnd]}
          locations={[0, 0.45, 1]}
          style={styles.gradientContainer}
        >
          <TouchableOpacity
            disabled={disablePopUpJoinButton.current}
            onPress={() => onJoinPress(1)}
            style={styles.buttonOne}
            activeOpacity={0.85}
          >
            <Text style={styles.buttonOneText}>PLAY 1 GAME</Text>
            <Text style={styles.buttonDivider}>|</Text>
            <Text style={styles.buttonOneText}>
              {!isFreeContest && (props?.contest?.entryFee || 0) > 0 ? `PAY ${SYMBOLS.RUPEES}${props?.contest?.entryFee || 0}` : "FREE"}
            </Text>
          </TouchableOpacity>
          {discountOptionsData && (
            <TouchableOpacity
              disabled={disablePopUpJoinButton.current}
              onPress={() => onJoinPress(1, discountOptionsData.lastDiscountOption)}
              style={styles.buttonThree}
              activeOpacity={0.85}
            >
              <Text style={styles.buttonThreeText}>
                PLAY {discountOptionsData.gamesWithDiscount} GAMES
              </Text>
              <Text style={styles.buttonDivider}>|</Text>
              <Text style={styles.buttonThreeText}>
                PAY {SYMBOLS.RUPEES}{discountOptionsData.payAmount}
              </Text>
            </TouchableOpacity>
          )}
        </LinearGradient>
      </View>
    </View>
  ), [props?.contest, countdownDisplay, isFreeContest, discountOptionsData, onJoinPress]);

  // Memoize bottom modal content
  const bottomModalContent = useMemo(() => (
    <BottomModalWithoutHeight
      isVisible={showLowBalanceModal || showFirstDeposit}
      onCloseBottomModal={onCloseLowBalance}>
      {!showFirstDeposit
        ? <LowBalanceModal
          entryFee={props?.contest?.entryFee}
          onButtonPress={onLowBalanceModalPress}
          walletBalances={walletBalances}
          gameType={GAME_TYPE.CL}
          bonusPercentage={0}
        />
        : <FirstDeposit onAddCash={() => onFirstDepositModalPress(3)} />
      }
    </BottomModalWithoutHeight>
  ), [showLowBalanceModal, showFirstDeposit, props?.contest?.entryFee, onLowBalanceModalPress, walletBalances, onCloseLowBalance, onFirstDepositModalPress]);

  return (
    <Modal
      visible={showBottomModal}
      transparent={true}
      animationType="fade"
      onRequestClose={() => {
        onClosePopup()
        props?.onClose()
      }}
    >
      {modalContent}
      {bottomModalContent}
    </Modal>
  );
};

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: palette.ludoOverlayDark,
    justifyContent: 'center',
    alignItems: 'center',
  },
  topSection: {
    flex: 0.45,
    alignItems: 'center',
    justifyContent: 'flex-end'
  },
  container: {
    height: '44%',
    backgroundColor: palette.ludoWhite,
    width: '90%',
    borderRadius: 20,
    shadowColor: palette.ludoRejoinShadow,
    shadowOpacity: 0.25,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 8,
  },
  gradientContainer: {
    borderBottomRightRadius: 20,
    borderBottomLeftRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
    flex: 0.55
  },
  avatarWrapper: {
    position: 'absolute',
    top: '-35%',
    alignItems: 'center',
    height: '70%',
    aspectRatio: 1,
    borderRadius: 100,
    borderWidth: 4,
    borderColor: palette.ludoRejoinBorder,
    overflow: 'hidden',
    backgroundColor: palette.ludoRejoinBackground,
    shadowColor: palette.ludoRejoinShadow,
    shadowOpacity: 0.2,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
    elevation: 4,
  },
  avatar: {
    aspectRatio: 1,
    height: '100%',
    borderRadius: 32,
  },
  defaultAvatar: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: AppColors.palette.lightGray,
  },
  title: {
    fontWeight: 'bold',
    fontSize: 18,
    width: '60%',
    marginBottom: '10%',
    color: palette.ludoRejoinText,
    textAlign: 'center'
  },
  timerContainer: {
    position: 'absolute',
    flexDirection: 'row',
    zIndex: 1000,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: palette.ludoRejoinButtonRed,
    borderRadius: 20,
    paddingVertical: 2,
    height: '16%',
    bottom: '-8%'
  },
  timerText: {
    fontSize: 14,
    fontWeight: "600",
    textAlignVertical: 'center',
    fontFamily: "Inter-SemiBold",
    color: palette.ludoRejoinButtonText,
    textAlign: "center"
  },
  buttonContainer: {
    alignContent: 'center',
    justifyContent: 'center',
    alignItems: 'center',
    width: '100%',
  },
  buttonOne: {
    borderWidth: 2,
    borderColor: palette.ludoRejoinButtonGreen,
    backgroundColor: palette.ludoBackgroundWhite,
    borderRadius: 8,
    height: '25%',
    width: '80%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonOneText: {
    color: palette.ludoRejoinButtonGreenText,
    fontWeight: 'bold',
    fontSize: 14,
    marginRight: 8,
  },
  buttonThree: {
    backgroundColor: palette.ludoRejoinButtonGreen,
    borderRadius: 8,
    height: '25%',
    width: '80%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonThreeText: {
    color: palette.ludoWhite,
    fontWeight: 'bold',
    fontSize: 14,
    marginRight: 8,
  },
  buttonDivider: {
    color: palette.ludoRejoinButtonGreenText,
    fontWeight: 'bold',
    fontSize: 14,
    marginHorizontal: 8,
  },
  timerIcon: {
    width: '15%',
    aspectRatio: 1,
    marginRight: 4,
  },
}); 