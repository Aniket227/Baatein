import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View, Image, Platform } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useTranslation } from 'react-i18next';
import { useDispatch, useSelector } from 'react-redux';
import LinearGradient from 'react-native-linear-gradient';
import { isEmpty } from 'lodash';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';

import { WINDOW_WIDTH, SYMBOLS, SCREEN_HEIGHT } from '../../../components/constants/Constants';
import { AppColors } from '../../../theme/colors';
import { palette } from '../../../theme/palette';
import { cricLudoLowBalancePopup } from '../../events/cric-ludo-events';
import { CRIC_LUDO_NAMES, ROUTE_NAMES } from '../../../navigation/constants';
// import { BannerDiscoveryResult, DiscountOfferDetails, GAME_TYPE, PayoutType } from '../../../redux/actions';
import { RootState } from '../../../store';
import { LowBalanceModal } from '../../../components/buy-sell';
import { FirstDeposit } from '../../../components/buy-sell';
import { BottomModalWithoutHeight } from '../../../components/common/bottom-modal-without-height';
import {
    classicLudoConfirmationPopupJoinButton,
    classicLudoContestCardJoinButton,
    classicLudoJoinButton,
    classicLudoLowBalancePopup,
    classicLudoTourneyConfirmPopup,
    classicLudoTourneyContestCardJoinButton,
    classicLudoTourneyFirstTimePopup,
    cricLudoConfirmationPopupJoinButton,
    cricLudoContestCardJoinButton,
    cricLudoJoinButton,
    cricLudoTourneyConfirmPopup,
    cricLudoTourneyContestCardJoinButton,
    cricLudoTourneyFirstTimePopup
} from '../../../ludo/events/cric-ludo-events';
import { joinLudoLiveContest } from '../../redux/actions/ludo-contests/action/cl-all-contests-action';
import { getData, subscribeData, unsubscribeData } from '../../cric_ludo/realtimeService';
import LudoSubscriptionManager from '../../cric_ludo/ludo-firebase-subscribers-manger';
import {
    setCurrentLiveGameId,
    setLiveGameInfo,
    setAudioChatData,
    setLiveLudoIncomingRequest,
    setLiveLudoIncomingRequestRejected,
    setLiveLudoIncomingRequestFailed,
    setSessionId,
} from '../../redux/actions/ludo-game/ludoLiveGameStore';
import { CreatorRank, LudoLiveContest } from '../../redux/actions/ludo-live-contests/action/ludo-live-contests-action-types';
import store from '../../../store';
import { getCreatorRankDisplay, getCreatorRankGradientColor, getCreatorRankSlabImage } from '../../ludo-constants';
import LudoLiveVoiceNote from './LudoLiveVoiceNote';
import { requestAudioPermission, showAudioPermissionSettingsDialog } from '../../../utils/permission-utility';
import { GAME_TYPE, PayoutType } from '../../../types/walletTypes';
import { DiscountOfferDetails } from '../../../types/clTypes';

// Add local image imports at the top

interface Props {
  contest: LudoLiveContest;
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

const DefaultCreatorRank = CreatorRank.NEW;

export const CLLiveContestCard: React.FC<Props> = ({ contest }) => {
  const { t } = useTranslation();
  const navigation = useNavigation<NavigationProp>();

  // Helper function to calculate number of games that can be played with discount
  const calculateGamesWithDiscount = useCallback((offerThreshold: number, entryFee: number) => {
    if (entryFee <= 0) return 1;
    return Math.floor(offerThreshold / entryFee);
  },[]);

  let offer: DiscountOfferDetails | null = null;
  offer = contest?.offerList?.orderType === 'TRUMP_CARD_JOIN'
    ? (contest?.offerList?.discountOfferDetails || [])[0]
    : null

  let discountPercentage: number = 0;
  let discountQuantity: number = 0;
  if (!!offer && offer?.offerDetails?.payoutType === PayoutType.DISCOUNT) {
    const { offerAmount = 0, minOrderAmount = 0, isPercentageOffer } = offer?.offerDetails
    if (offerAmount) {
      if (isPercentageOffer && minOrderAmount) {
        discountQuantity = offerAmount;
        discountPercentage = minOrderAmount > 0
          ? (offerAmount / minOrderAmount) * 100
          : 0

        discountPercentage = parseFloat(discountPercentage.toFixed(1))
      }
      else {
        discountQuantity = offerAmount
      }
    }
  }

  let discoveryOffer: any | null = contest?.offerList?.orderType === 'TRUMP_CARD_JOIN'
    ? (contest?.offerList?.discoveryDetails || [])[0]
    : null
  let contestBanner: string = discoveryOffer?.bannerDetails?.imageUrl || ''

  const walletBalances = useSelector((state: RootState) => state.wallet.walletBalances);
  const requestId = useSelector((state: RootState) => state.ludoLiveGame.requestId);
  const isUserFirstTimeCL = useSelector((state: RootState) => state.user.isUserFirstTimeCLV1);
  const ftueVideos = useSelector((state: RootState) => state.trumpFTUE?.ftueVideos);
  const ruleImages = useSelector((state: RootState) => state.trumpFTUE?.contestImages);
  const isRefreshing = useSelector((state: RootState) => state.clAllContests.isLoading);
  const clVersion = useSelector((state: RootState) => state.clAllContests?.clVersion);

  const [showLowBalanceModal, setShowLowBalanceModal] = useState(false);
  const [showFirstDeposit, setShowFirstDeposit] = useState(false);
  const [isFundAdded, setIsFundAdded] = useState(false);
  const [showBottomModal, setShowBottomModal] = useState(false);
  const [selectedDiscountOption, setSelectedDiscountOption] = useState<any>(null);
  const disablePopUpJoinButton = useRef(false)

  const firsDepositRef = useRef(false);

  const isJoinDisable = useRef(false);

  const isFreeContest = contest?.marketingText === '0.0' || contest?.marketingText === "0" || contest?.entryFee === 0;

  const dispatch = useDispatch();

  const handleAddFundTransaction = useCallback(() => {
    setIsFundAdded(true);
  }, []);

  const onClose = useCallback(() => {
    setShowBottomModal(false);
    disablePopUpJoinButton.current = false;
    isJoinDisable.current = false
  }, [disablePopUpJoinButton, isJoinDisable])

  const onCloseLowBalance = useCallback(() => {
    setShowLowBalanceModal(false);
    setShowFirstDeposit(false);
    isJoinDisable.current = false;
  },[isJoinDisable])

  const onFirstDeposit = useCallback((requestGameCount: number = 3) => {
    joinAndNavigateToGamePlayScreen(requestGameCount);
  },[])

  const onFirstDepositModalPress = useCallback((requestGameCount: number = 3) => {
    setShowFirstDeposit(false);
    firsDepositRef.current = true
    navigation.navigate(ROUTE_NAMES.ADD_FUNDS_SCREEN, {
      amountNeeded: 10,
      comingFrom: CRIC_LUDO_NAMES.CL_GAME_PLAY_SCREEN,
      defaultAmount: 10
    });
  },[firsDepositRef]);

  React.useEffect(() => {
    const available =
      walletBalances.deposit +
      walletBalances.withdrawal +
      walletBalances.cashBonusAmount;
    const isAmountSufficient: boolean =
      available >= Number(contest?.entryFee - discountQuantity);
    if (walletBalances?.isDepositor && firsDepositRef.current === true && isAmountSufficient) {
      firsDepositRef.current = false
      onFirstDeposit(3)
    }
  }, [walletBalances?.isDepositor])

  React.useEffect(() => {
    const available = walletBalances.deposit + walletBalances.withdrawal + walletBalances.cashBonusAmount;
    const isAmountSufficient: boolean = available >= Number(contest?.entryFee - discountQuantity);
    if (isFundAdded && isAmountSufficient) {
      setIsFundAdded(false);
      joinAndNavigateToGamePlayScreen(3);
    }
  }, [isFundAdded, walletBalances]);

  const onLowBalanceModalPress = useCallback(() => {
    // Calculate the cost based on selected discount option
    let priceForJoin = contest?.entryFee || 0;
    if (selectedDiscountOption) {
      priceForJoin = selectedDiscountOption.offerThreshold;
    } else if (discountQuantity > 0) {
      priceForJoin = Math.max(0, (contest?.entryFee || 0) - discountQuantity);
    }

    const availableBalanceForJoin = walletBalances.deposit + walletBalances.withdrawal + walletBalances.cashBonusAmount;
    const requiredAmount: number = Math.ceil(priceForJoin - availableBalanceForJoin);
    setShowLowBalanceModal(false);
    navigation.navigate(ROUTE_NAMES.ADD_FUNDS_SCREEN, {
      amountNeeded: requiredAmount,
      comingFrom: ROUTE_NAMES.CL_LIVE_LOBBY_SCREEN,
      defaultAmount: requiredAmount,
      handleAddFundTransaction,
    });
  },[contest, selectedDiscountOption, discountQuantity, walletBalances, handleAddFundTransaction]);

  const userId = useSelector((state: RootState) => state.user.authUid);

  const joinAndNavigateToGamePlayScreen = useCallback((requestGameCount: number) => {
    LudoSubscriptionManager.getInstance().reset()
    // LiveStreamService.handleLeave()
    dispatch(joinLudoLiveContest({ contestId: contest.contestId, requestGameCount, tcVersion: 'LUDO_LIVE_V1' }) as any)
    // Navigate to LiveLudoGamePlayScreen instead of showing waiting popup
    navigation.navigate(CRIC_LUDO_NAMES.LIVE_LUDO_GAME_PLAY_SCREEN, { contest });

    disablePopUpJoinButton.current = false;
    isJoinDisable.current = false
  },[dispatch, navigation, contest.contestId])

  // Subscription logic moved to LudoLiveAllContestsScreen for centralized management
  const subsRef = useRef<any>(null);
  useEffect(() => {
    let statusSubscription: any = null;
    const statusPath = `/ludo-live/requests/${contest.contestId}/status`;
    const gamesPath = `/ludo-live/requests/${contest.contestId}/session/currentGame/id`;

    // Explicitly unsubscribe from any previous listeners before creating new ones.
    if (subsRef.current) {
      unsubscribeData(gamesPath, subsRef.current);
      subsRef.current = null;
    }
    if (requestId && contest.contestId) {
      statusSubscription = subscribeData(
        statusPath,
        async (gamesRequestStatus: any) => {
          const isCurrentRequest = async () => {
            const liveRequest = await getData(
              `/ludo-live/requests/${contest.contestId}`
            );
            const id = liveRequest?.id
            const contestRuleId = liveRequest?.contestRuleId

            // Get the most current requestId directly from the store to avoid stale closures.
            const currentRequestId = requestId;
            if (id == currentRequestId && contestRuleId
              == contest.contestId) {
              return true
            }
            return false
          }
          const isCurrentRequestResult = await isCurrentRequest()
          if (!isCurrentRequestResult) {
            return
          }
          if (gamesRequestStatus === 'ACCEPTED') {
            // Now that the request is accepted, we don't need to listen to status changes anymore for this request.
            if (statusSubscription) {
              unsubscribeData(statusPath, statusSubscription);
              statusSubscription = null;
            }
            // Subscribe to game updates.
            subsRef.current = subscribeData(
              gamesPath,
              async (gameId: any) => {
                const incomingRequest = await getData(
                  `/ludo-live/requests/${contest.contestId}`
                );
                dispatch(
                  setLiveLudoIncomingRequest({
                    status: incomingRequest?.status,
                    userId: incomingRequest?.userId,
                    contestRuleId: incomingRequest?.contestRuleId,
                    creatorId: incomingRequest?.creatorId,
                    id: incomingRequest?.id,
                    requestGameCount: incomingRequest?.requestGameCount,
                  })
                );
                const session = incomingRequest?.session;
                const games = session?.games;
                if (games && Array.isArray(games) && games.length > 0) {
                  const gameId = session?.currentGame?.id;
                  const sessionInfo = session?.currentGame?.gameInfo;
                  const audioChatData = session?.voiceChatDetails;

                  if (session?.id) {
                    store.dispatch(setSessionId(session.id));
                  }

                  if (gameId && sessionInfo) {
                    dispatch(setCurrentLiveGameId(gameId));
                    dispatch(setLiveGameInfo(sessionInfo));
                    const gameInfoPattern = /^(\d+)\/\1$/;
                    // Unsubscribe after the last game.
                    if (
                      gameInfoPattern.test(sessionInfo || '') &&
                      subsRef.current
                    ) {
                      unsubscribeData(gamesPath, subsRef.current);
                      subsRef.current = null;
                    }
                    if (audioChatData) {
                      dispatch(
                        setAudioChatData({
                          audioChatData,
                          currentUserId: userId,
                          incomingRequest,
                        })
                      );
                    }
                  }
                }
              }
            );
          }
          else if (gamesRequestStatus === 'REJECTED' || gamesRequestStatus === 'EXPIRED') {
            dispatch(setLiveLudoIncomingRequestRejected(true));
          }
          else if (gamesRequestStatus === 'FAILED') {
            dispatch(setLiveLudoIncomingRequestFailed(true));
          }
        }
      );
    }

    // This cleanup function is crucial.
    // It runs when requestId or contest.creatorId changes, or when the component unmounts,
    // ensuring no listeners are left behind.
    return () => {
      if (statusSubscription) {
        unsubscribeData(statusPath, statusSubscription);
      }
      if (subsRef.current) {
        unsubscribeData(gamesPath, subsRef.current);
        subsRef.current = null;
      }
    };
  }, [requestId, contest.contestId, dispatch, userId]);

  const onJoinPress = async (requestGameCount: number, discountOption?: any) => {
    disablePopUpJoinButton.current = true;
    if (isJoinDisable.current) {
      return
    }
    isJoinDisable.current = true

    // Request audio permission with proper handling
    if (Platform.OS === 'android') {
      const permission = await requestAudioPermission();
      if (!permission.result) {
        if (permission.showOpenSettings) {
          showAudioPermissionSettingsDialog(
            () => {
              // User opened settings, reset state
              setShowBottomModal(false);
              disablePopUpJoinButton.current = false;
              isJoinDisable.current = false;
            },
            () => {
              // User cancelled, reset state
              setShowBottomModal(false);
              disablePopUpJoinButton.current = false;
              isJoinDisable.current = false;
            }
          );
        } else {
          // Permission denied but not permanently, reset state
          setShowBottomModal(false);
          disablePopUpJoinButton.current = false;
          isJoinDisable.current = false;
        }
        return;
      }
    }

    // Set the selected discount option
    setSelectedDiscountOption(discountOption);

    // If discount option is provided, calculate the number of games based on the discount
    let gamesToPlay = requestGameCount;
    if (discountOption && contest.entryFee > 0) {
      gamesToPlay = calculateGamesWithDiscount(discountOption.offerThreshold, contest.entryFee);
    }

    if (clVersion === "LUDO_V1") {
      cricLudoConfirmationPopupJoinButton(contest);
    } else {
      classicLudoConfirmationPopupJoinButton(contest)
    }
    // if (isUserFirstTimeCL && (!isEmpty(ftueVideos) || !isEmpty(ruleImages))) {
    //   // LiveStreamService.handleLeave()
    //   dispatch({
    //     type: 'SHOW_FTUE_VIDEO',
    //     payload: {
    //       showVideo: true,
    //       onVideoComplete: () => onVideoComplete(gamesToPlay, discountOption),
    //       screen: 'lobby',
    //     },
    //   });
    //   setShowBottomModal(false);
    //   disablePopUpJoinButton.current = false;
    //   return;
    // }
    onVideoComplete(gamesToPlay, discountOption);
  };

  const onVideoComplete = useCallback((requestGameCount: number, discountOption?: any) => {
    setShowBottomModal(false);
    const availableBalanceForJoin = walletBalances.deposit + walletBalances.withdrawal + walletBalances.cashBonusAmount;

    // Calculate the cost based on selected discount option
    let costToPay = contest?.entryFee || 0;
    if (discountOption) {
      costToPay = discountOption.offerThreshold;
    } else if (discountQuantity > 0) {
      costToPay = Math.max(0, (contest?.entryFee || 0) - discountQuantity);
    }

    if (costToPay > availableBalanceForJoin) {
      if (contest?.isTournament && contest.gamesLeft === 0) {
        if (clVersion === "LUDO_V1") {
          cricLudoLowBalancePopup(contest)
        } else {
          classicLudoLowBalancePopup(contest)
        }
        setShowLowBalanceModal(true);
        return;
      }
      if (!contest?.isTournament) {
        if (clVersion === "LUDO_V1") {
          cricLudoLowBalancePopup(contest)
        } else {
          classicLudoLowBalancePopup(contest)
        }
        setShowLowBalanceModal(true);
        return;
      }
      return;
    }
    else if (contest?.entryFee > 0 && !walletBalances.isDepositor) {
      setShowFirstDeposit(true);
      return
    }
    if (contest?.isTournament) {
      setShowBottomModal(true);
      return;
    }
    joinAndNavigateToGamePlayScreen(requestGameCount);
  }, [walletBalances, contest, discountQuantity, clVersion, cricLudoLowBalancePopup, classicLudoLowBalancePopup, joinAndNavigateToGamePlayScreen]);

  const entryTitle: string = isFreeContest
    ? contest.noOfFreeContestAvailable + " Games Left" : "Entry";
  const entryRupee = isFreeContest
    ? "FREE" :
    contest?.entryFee > 0 && contest.multiplier === 0 ? `${SYMBOLS.RUPEES}${contest?.entryFee?.toString()}` : `${SYMBOLS.RUPEES}${contest.marketingText?.toString()}`;

  const onContestCardClick = useCallback(() => {
    if (clVersion === "LUDO_V1") {
      cricLudoContestCardJoinButton(contest)
    } else {
      classicLudoContestCardJoinButton(contest)
    }
    setShowBottomModal(true);
  },[contest, cricLudoContestCardJoinButton, classicLudoContestCardJoinButton])

  const onJoinButtonClick = useCallback(() => {
    if (clVersion === "LUDO_V1") {
      cricLudoJoinButton(contest);
    } else {
      classicLudoJoinButton(contest)
    }
    setShowBottomModal(true);
  },[cricLudoJoinButton, classicLudoJoinButton, contest]);

  const handleCardPress = () => {
    if (clVersion === "LUDO_V1") {
      cricLudoTourneyContestCardJoinButton(contest)
    } else {
      classicLudoTourneyContestCardJoinButton(contest)
    }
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
      tournamentEndTime: String(contest.tournamentEndTime),
      tournamentStartTime: String(contest.tournamentStartTime),
      contest: contest,
      onJoinPress: () => onJoinPress(3),
      tournamentRewardStructure: contest.tournamentRewardStructure,
      tournamentTnC: contest.tournamentTnC,
      graceTime: contest.graceTime,
      tournamentInstanceId: contest.tournamentInstanceId
    });
  }

  const handlePopupModalPress = () => {
    disablePopUpJoinButton.current = true
    if (contest.totalUserEntriesAvailable === contest.totalUserEntries) {
      if (clVersion === "LUDO_V1") {
        cricLudoTourneyFirstTimePopup(contest)
      } else {
        classicLudoTourneyFirstTimePopup(contest)
      }
    } else {
      if (clVersion === "LUDO_V1") {
        cricLudoTourneyConfirmPopup(contest)
      } else {
        classicLudoTourneyConfirmPopup(contest)
      }
    }
    onVideoComplete(3);
  };

  const memoizedCreatorGradientColor = useMemo(() => [
    palette.ludoCallGradientStart,
    palette.ludoWhite,
    getCreatorRankGradientColor(contest.creatorRank || DefaultCreatorRank),
  ], [contest.creatorRank, DefaultCreatorRank])

  return (
                <TouchableOpacity onPress={onContestCardClick} style={[styles.contestCard, contestBanner ? styles.noBottomRadius : {}]}>
      <View style={styles.upperContainerStyle}>
        <LinearGradient
          start={{ x: 0, y: 0 }}
          end={{ x: 0, y: 1 }}
          colors={memoizedCreatorGradientColor}
          locations={[0, 0.45, 1]}
          style={styles.winUptoContainer}
        >
          <View style={styles.avatarContainer}>
            <View style={styles.avatarCircle}>
              {contest.creatorAvatar ? (
                <Image
                  source={{ uri: contest.creatorAvatar }}
                  style={styles.avatarImage}
                  resizeMode="cover"
                />
              ) : (
                <View style={styles.defaultAvatar} />
              )}
            </View>
            <View style={styles.slabBackground}>
              <Image source={getCreatorRankSlabImage(contest.creatorRank || DefaultCreatorRank)} style={styles.slabImage} />
              <Text style={styles.creatorSlab}>{getCreatorRankDisplay(contest.creatorRank || DefaultCreatorRank)}</Text>
            </View>
          </View>
        </LinearGradient>
        <View style={styles.approxEntryContainer}>
          <View style={styles.infoContainer}>
            <View style={styles.headerRow}>
              <Text style={styles.creatorName}>
                {contest.creatorDisplayName || 'Creator'}
              </Text>
              {contest.creatorIsLive && (
                <View style={styles.redBox}>
                  <View style={styles.redDot} />
                  <Text style={styles.live}>LIVE</Text>
                </View>
              )}
            </View>
            <View style={styles.languages}>
              {contest.creatorLanguages && contest.creatorLanguages.length > 0 && (
                contest.creatorLanguages.map((language: string) => (
                  <View style={styles.languageView}>
                    <Text style={styles.languageText}>
                      {language}
                    </Text>
                  </View>
                ))
              )}
            </View>
            {contest?.voiceMemoLink ? <LudoLiveVoiceNote voiceMemoLink={contest?.voiceMemoLink} /> : null}
          </View>
        </View>
        <View style={styles.prizeFlexBox}>
          {!isEmpty(entryTitle)
            ? <Text style={styles.playersTypo}>
              {entryTitle}
              {
                discountQuantity
                  ? <Text>
                    {' Fee '}<Text style={styles.strikethroughText}>
                      {entryRupee}
                    </Text>
                  </Text>
                  : null
              }
            </Text>
            : null
          }
          <TouchableOpacity onPress={onJoinButtonClick} style={styles.cta}>
            <Text style={styles.free}>
              {
                !discountQuantity
                  ? entryRupee
                  : ((contest?.entryFee || 0) - discountQuantity) <= 0
                    ? 'Free'
                    : SYMBOLS.RUPEES + ' ' + Math.max((contest?.entryFee || 0) - discountQuantity, 0)
              }
            </Text>
          </TouchableOpacity>
        </View>
      </View>
      <BottomModalWithoutHeight
        isVisible={showLowBalanceModal || showFirstDeposit}
        onCloseBottomModal={onCloseLowBalance}>
        {!showFirstDeposit
          ? <LowBalanceModal
            entryFee={contest?.entryFee}
            onButtonPress={onLowBalanceModalPress}
            walletBalances={walletBalances}
            gameType={GAME_TYPE.CL}
            bonusPercentage={0}
          />
          : <FirstDeposit onAddCash={() => onFirstDepositModalPress(3)} />
        }
      </BottomModalWithoutHeight>
      <BottomModalWithoutHeight
        isVisible={showBottomModal}
        onCloseBottomModal={onClose}
      >
        <View style={styles.joinPopupContainer}>
          <Text style={styles.joinPopupTitle}>
            Select Your Game
          </Text>
          <TouchableOpacity
            disabled={disablePopUpJoinButton.current}
            onPress={() => onJoinPress(1)}
            style={styles.joinPopupButtonOne}
            activeOpacity={0.85}
          >
            <Text style={styles.joinPopupButtonOneText}>PLAY 1 GAME</Text>
            <Text style={styles.joinPopupButtonOneText}>|</Text>
            <Text style={styles.joinPopupButtonOneText}>{!isFreeContest && (contest?.entryFee || 0) > 0 ? `PAY ${SYMBOLS.RUPEES}${contest?.entryFee || 0}` : "FREE"}</Text>
          </TouchableOpacity>
          {contest?.discountOptions && contest.discountOptions.length > 0 && (
            <TouchableOpacity
              disabled={disablePopUpJoinButton.current}
              onPress={() => onJoinPress(1, contest.discountOptions?.[0])}
              style={styles.joinPopupButtonThree}
              activeOpacity={0.85}
            >
              <Text style={styles.joinPopupButtonThreeText}>
                PLAY {calculateGamesWithDiscount(contest.discountOptions[0].offerThreshold, contest.entryFee)} GAMES
              </Text>
              <Text style={styles.joinPopupButtonThreeText}>|</Text>
              <Text style={styles.joinPopupButtonThreeText}>
                PAY {SYMBOLS.RUPEES}{contest.discountOptions[0].offerThreshold - contest.discountOptions[0].offerAmount}
              </Text>
            </TouchableOpacity>
          )}
          {contest?.discountOptions && contest.discountOptions.length > 1 && (
            <TouchableOpacity
              disabled={disablePopUpJoinButton.current}
              onPress={() => onJoinPress(1, contest.discountOptions?.[1])}
              style={styles.joinPopupButtonThree}
              activeOpacity={0.85}
            >
              <Text style={styles.joinPopupButtonThreeText}>
                PLAY {calculateGamesWithDiscount(contest.discountOptions[1].offerThreshold, contest.entryFee)} GAMES
              </Text>
              <Text style={styles.joinPopupButtonThreeText}>|</Text>
              <Text style={styles.joinPopupButtonThreeText}>
                PAY {SYMBOLS.RUPEES}{contest.discountOptions[1].offerThreshold - contest.discountOptions[1].offerAmount}
              </Text>
            </TouchableOpacity>
          )}
        </View>
      </BottomModalWithoutHeight>
      {
        contestBanner
          ?
          <View style={styles.bannerImageStyle}>
            <Image source={{ uri: contestBanner }} style={styles.bannerImageStyle} />
          </View>
          : null
      }
    </TouchableOpacity >
  );
};

const styles = StyleSheet.create({
  contestCard: {
    shadowColor: palette.ludoShadowBlack,
    shadowRadius: 12,
    elevation: 12,
    borderRadius: 10,
    backgroundColor: AppColors.palette.whiteColor,
    width: WINDOW_WIDTH * 0.93,
    overflow: "hidden",
    shadowOpacity: 1,
    shadowOffset: {
      width: 0,
      height: 2
    }
  },
  upperContainerStyle: {
    flexDirection: 'row',
    height: SCREEN_HEIGHT * 0.1
  },
  winUptoContainer: {
    justifyContent: 'center',
    alignItems: 'center',
    width: '22.6%',
    overflow: 'visible'
  },
  approxEntryContainer: {
    flex: 4,
    paddingLeft: 10,
    paddingVertical: 5,
    flexDirection: 'column',
    justifyContent: 'center',
    alignItems: 'flex-start',
    alignContent: 'flex-start'
  },
  creatorName: {
    fontSize: 12,
    fontWeight: "700",
    fontFamily: "Inter-Bold",
    color: palette.ludoBlack,
    textAlign: "left"
  },
  redBox: {
    marginLeft: 5,
    borderStyle: "solid",
    borderColor: palette.ludoBorderRed,
    borderWidth: 0.8,
    overflow: "hidden",
    flexDirection: "row",
    paddingHorizontal: 6,
    gap: 3,
    borderRadius: 4,
    backgroundColor: palette.ludoBackgroundWhite,
    justifyContent: "center",
    alignItems: "center"
  },
  redDot: {
    width: 6,
    shadowColor: palette.ludoShadow,
    shadowOffset: {
      width: 0.22944647073745728,
      height: 0.22944647073745728
    },
    shadowRadius: 0.92,
    elevation: 0.92,
    shadowOpacity: 1,
    backgroundColor: palette.ludoBackgroundRed,
    height: 6,
    borderRadius: 4
  },
  live: {
    fontSize: 9,
    fontWeight: "700",
    fontFamily: "Inter-Bold",
    color: palette.ludoTextRed,
    textAlign: "center",
    display: "flex",
    justifyContent: "center",
    alignItems: "center"
  },
  languageText: {
    fontSize: 7,
    fontWeight: "600",
    fontFamily: "Inter-SemiBold",
    color: palette.ludoTextBlue,
    textAlign: "center",
    flexShrink: 1
  },
  languageView: {
    backgroundColor: palette.ludoBackgroundLightBlue,
    borderRadius: 8,
    overflow: "hidden",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 6,
    paddingVertical: 2
  },
  strikethroughText: {
    color: AppColors.palette.azureRadianceColor,
    textDecorationLine: 'line-through'
  },
  noBottomRadius: {
    borderBottomEndRadius: 0,
    borderBottomStartRadius: 0
  },
  prizeFlexBox:  {
    flex: 2.5,
    justifyContent: "center",
    alignContent: 'space-between',
    alignItems: "center",
    backgroundColor: AppColors.palette.transparent
  },
  playersTypo: {
    color: palette.ludoTextDarkBlue,
    fontFamily: "Inter-Medium",
    textAlign: "center",
    fontWeight: '500',
    fontSize: 9
  },
  cta: {
    shadowColor: "black",
    width: '70%',
    shadowRadius: 4,
    elevation: 20,
    borderRadius: 4,
    backgroundColor: palette.ludoGreen,
    borderStyle: "solid",
    borderColor: palette.ludoGreen,
    borderWidth: 1,
    flexDirection: "row",
    shadowOpacity: 1,
    paddingVertical: 2,
    flexWrap: 'nowrap',
    shadowOffset: {
      width: 4,
      height: 1
    },
    paddingHorizontal: 10,
    justifyContent: "center",
    alignItems: "center",
    marginTop: 4
  },
  free: {
    fontSize: 10,
    letterSpacing: 0,
    fontWeight: "600",
    flexWrap: 'nowrap',
    fontFamily: "Inter-SemiBold",
    color: palette.ludoWhite
  },
  joinPopupContainer: {
    alignItems: "center",
    height: 0.35 * SCREEN_HEIGHT
  },
  joinPopupTitle: {
    fontSize: 18,
    color: palette.ludoDarkGray,
    fontWeight: 'bold',
    marginVertical: '8%',
    textAlign: 'center',
  },
  joinPopupButtonOne: {
    borderWidth: 2,
    borderColor: palette.ludoBorderGreen,
    backgroundColor: palette.ludoBackgroundWhite,
    borderRadius: 8,
    width: '88%',
    height: '17.3%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  joinPopupButtonOneText: {
    color: palette.ludoBorderGreen,
    fontWeight: 'bold',
    fontSize: 16,
    marginRight: 12,
  },
  joinPopupButtonThree: {
    backgroundColor: palette.ludoBackgroundGreen,
    borderRadius: 8,
    marginTop: 12,
    width: '88%',
    height: '17.3%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  joinPopupButtonThreeText: {
    color: palette.ludoWhite,
    fontWeight: 'bold',
    fontSize: 16,
    marginRight: 12,
  },
  bannerImageStyle: {
    height: 32,
    width: '100%',
    resizeMode: 'stretch'
  },
  creatorSlab: {
    fontSize: 7.2,
    fontWeight: "600",
    fontFamily: "Inter-SemiBold",
    color: palette.ludoWhite,
    textAlign: "center",
    textShadowColor: palette.ludoTextShadow,
    textShadowOffset: {
      width: 0.5,
      height: 0.5
    },
    textShadowRadius: 0.5
  },
  avatarContainer: {
    overflow: 'visible',
    height: '80%',
    width: '100%',
    alignItems: 'center',
    marginBottom: 8
  },
  avatarCircle: {
    height: '100%',
    aspectRatio: 1,
    borderRadius: 100,
    borderWidth: 2,
    borderColor: "white",
    overflow: 'hidden'
  },
  avatarImage: {
    width: '100%',
    height: '100%',
    borderRadius: 100,
  },
  defaultAvatar: {
    width: '100%',
    height: '100%',
    backgroundColor: AppColors.palette.lightGray,
    borderRadius: 100,
  },
  slabBackground: {
    width: '90%',
    height: '22%',
    position: 'absolute',
    bottom: '-10%',
    justifyContent: "center",
    alignItems: "center"
  },
  slabImage: {
    position: 'absolute',
    resizeMode: 'stretch',
    width: '100%',
    height: '100%',
  },
  infoContainer: {
    flexDirection: "column",
    justifyContent: "space-between",
    alignItems: "flex-start",
    gap: 5,
    width: '100%',
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 1,
    width: '100%'
  },
  languages: {
    flexDirection: 'row', gap: 4
  }
});