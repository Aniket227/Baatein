import { StackActions, useNavigation } from '@react-navigation/core';
import { isEmpty } from 'lodash';
import { forwardRef, useEffect, useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  BackHandler,
  Image,
  KeyboardAvoidingView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import BackgroundTimer from "react-native-background-timer";
import LinearGradient from 'react-native-linear-gradient';
import { useSelector } from 'react-redux';
import { LowBalanceModal } from '../../../components/buy-sell';
import { FirstDeposit } from '../../../components/buy-sell/deposite-first-time-modal';
import { BottomModalWithoutHeight } from '../../../components/common/bottom-modal-without-height';
import { SYMBOLS } from '../../../components/constants/Constants';
import { ImageConstants } from '../../../constants/image-constants';
import {
  fetchHCAllContests,
  hcJoinContest,
} from '../../../hand-cricket/action/hc-contest-action';
import { HAND_CRICKET_NAMES } from "../../../navigation/constants";
import { RootState, useAppDispatch } from '../../../store';
// import FTUEVideoScreen from '../../../trump/screens/ftue-video-screen';
import CurrentStanding from '../../../components/common/current-tournament-standing';
import {
  Border,
  Color,
  FontFamily,
  FontSize,
} from '../../../constants/ResultScreenGlobalStyles';
import { setShowReviewModal } from '../../../store/slices/userSlice';
import { GAME_TYPE } from '../../../types/walletTypes';
import { isAndroid } from '../../../utils/common';
import { normalize } from '../../../utils/normalize-styles';
import { resetGame } from '../../action/hc-game-action';
import { StreakComponent } from './hc-game-winner-screen-streak-component';
import TCWinnersList from './hc-game-winner-screen-winner-list';

const TCBody = forwardRef((pros: any, ref: any) => {
  const navigation = useNavigation();
  // const dispatch = useDispatch();
  const dispatch = useAppDispatch();
  const { t } = useTranslation();

  const matchMakingId = useSelector(
    (state: RootState) => state.hcGameReducer.matchMakingId,
  );
  const { authUid } = useSelector((state: RootState) => state.user);
  const users = useSelector((state: RootState) => state.hcGameReducer.users);
  const { walletBalances } = useSelector((state: RootState) => state.wallet);
  // const { showFTUEVideo } = useSelector(
  //   (state: RootState) => state.trumpFTUE || {},
  // );
  // const { videoScreen } = useSelector(
  //   (state: RootState) => state.trumpFTUE || {},
  // );
  const showFTUEVideo = false;
  const videoScreen = '';

  const isWinner = users[authUid]?.winnings;

  const [showLowBalanceModal, setShowLowBalanceModal] = useState<
    boolean | undefined
  >(undefined);
  const isContestJoined = useRef(false);

  const hcAllContests = useSelector((state: RootState) =>
    Object.fromEntries(state.hcContestReducer.contests.entries()),
  );
  const hcAllContestCategories = useSelector(
    (state: RootState) => state.hcContestReducer.contestcategories,
  );
  const hcAllContestIsLoading = useSelector(
    (state: RootState) => state.hcContestReducer.isLoading,
  );

  const { contest: currentContest = {} }: any = useSelector(
    (state: RootState) => state.hcGameReducer,
  );

  const [discountAmount, setDiscountAmount] = useState(0);
  const [containerWidth, updateContainerWidth] = useState(1);
  const [showFirstDeposit, setShowFirstDeposit] = useState(false);

  const debounceCallfRef = useRef<any>(null);

  const contestMetaData = useMemo(() => {
    if (currentContest?.contestId) {
      const contestCategoryIds = Object.keys(hcAllContests);
      for (var i = 0; i < contestCategoryIds.length; i++) {
        const contests: any[] = hcAllContests[contestCategoryIds[i]];
        if (!isEmpty(contests)) {
          for (var j = 0; j < contests.length; j++) {
            if (contests[j].contestId === currentContest?.contestId) {
              return contests[j];
            }
          }
        }
      }
    }
    return undefined;
  }, [hcAllContests, currentContest, hcAllContestIsLoading]);

  const {
    isTournament,
    tournamentPrizePool,
    firstPrize,
    totalTournamentSpots,
    tournamentSpotsAvailable,
    totalUserEntries,
    totalUserEntriesAvailable,
    totalGamesPerEntry,
    gamesLeft,
    tournamentEndTime,
    tournamentStartTime,
    tournamentRewardStructure,
    tournamentInstanceId,
    tournamentTnC,
    latestEntryScore,
    entryFee,
  } = contestMetaData || {};


  const isFreeContest =
    contestMetaData?.marketingText === "0.0" ||
    contestMetaData?.marketingText === '0';

  const getFirstContest = () => {
    if (isEmpty(hcAllContests)) {
      return undefined;
    }
    const contestCategories = Array.from(hcAllContestCategories.keys()).sort(
      (a: number, b: number) => {
        if (
          hcAllContestCategories?.get(a)?.priority >
          hcAllContestCategories?.get(b)?.priority
        ) {
          return 1;
        }
        return -1;
      },
    );

    let i = 0;
    while (true) {
      const contestsForCategory = hcAllContests[contestCategories[i]];
      if (!contestsForCategory) {
        i++;
        continue;
      }
      const isFreeContest = contestsForCategory[0]?.marketingText === "0";
      if (!isFreeContest) {
        break;
      }
      i++;
    }
    const allContestsForACategory = [
      ...hcAllContests[contestCategories[i]],
    ].sort((a, b) => {
      if (a.priorityOrder > b.priorityOrder) {
        return 1;
      }
      return -1;
    });
    return allContestsForACategory[0];
  };

  const nextUpsellContest = useMemo(() => {
    const isFreeContest = contestMetaData?.marketingText === "0";
    let nextUpsellContest = null;
    if (hcAllContests) {
      let allContestListFlatten: any[] = [];
      for (let categoriesWiseContests of Object.values(hcAllContests)) {
        allContestListFlatten = allContestListFlatten.concat(
          ...categoriesWiseContests,
        );
      }
      allContestListFlatten.sort((a, b) => a?.entryFee - b?.entryFee);
      let i = 0;
      let nextValueIndex = null;
      let nextValueIndexWithSameCategory = null;
      let nextValueWithDiscount = null;
      const currentStreakOfferId = contestMetaData?.offerList
        ?.discountOfferDetails
        ? contestMetaData?.offerList?.discountOfferDetails[0]?.offerDetails
          ?.streakOfferId
        : null;
      while (true) {
        const contest = allContestListFlatten[i];
        if (!contest) { break; }
        const streakOfferId = contest?.offerList?.discountOfferDetails
          ? contest?.offerList?.discountOfferDetails[0]?.offerDetails
            ?.streakOfferId
          : null;

        let discountQuantity = FetchContestDiscount(contest);
        const lowerFees = contest?.entryFee <= contestMetaData?.entryFee;
        if (!lowerFees) {
          if (
            nextValueIndexWithSameCategory === null &&
            (contest?.tcContestCategoryId ===
              contestMetaData?.tcContestCategoryId ||
              isFreeContest)
          )
            nextValueIndexWithSameCategory = i;
          if (
            nextValueIndex === null &&
            (contest?.tcContestCategoryId ===
              contestMetaData?.tcContestCategoryId ||
              isFreeContest)
          ) { nextValueIndex = i; }
          if (
            nextValueWithDiscount === null &&
            streakOfferId &&
            discountQuantity &&
            currentStreakOfferId === streakOfferId &&
            (contest?.tcContestCategoryId ===
              contestMetaData?.tcContestCategoryId ||
              isFreeContest)
          )
            nextValueWithDiscount = i;
        }
        i++;
      }

      const suitedIndex = isFreeContest
        ? nextValueIndex
        : nextValueWithDiscount ||
        nextValueIndexWithSameCategory ||
        nextValueIndex;
      nextUpsellContest = suitedIndex
        ? allContestListFlatten[suitedIndex]
        : null;
    }
    return nextUpsellContest;
  }, [hcAllContestIsLoading]);

  useEffect(() => {
    if (matchMakingId && matchMakingId !== -1) {
      resetGame();
      dispatch(fetchHCAllContests(false));
      navigation.dispatch(
        StackActions.replace(HAND_CRICKET_NAMES.HC_GAME_PLAY_SCREEN),
      );
    }
  }, [matchMakingId]);

  useEffect(() => {
    const newDiscountAmount = FetchContestDiscount(contestMetaData);
    setDiscountAmount(newDiscountAmount);
  }, [contestMetaData]);

  useEffect(() => {
    const backHandler = BackHandler.addEventListener(
      "hardwareBackPress",
      () => {
        resetHC();
        return false;
      },
    );
    return () => {
      backHandler.remove();
    };
  }, []);

  const contestForNextJoin = useRef<any>(null);
  const contestIdForNextJoin = useRef<number>(0);
  const contestOfferListForNextJoin = useRef<any>(null);

  const continueUser = (contestData?: any) => {
    if (isContestJoined.current) {
      return;
    }
    isContestJoined.current = true;

    const isNextContestFree = contestData?.marketingText === "0";
    contestForNextJoin.current = contestData;
    contestIdForNextJoin.current = contestData?.contestId;
    contestOfferListForNextJoin.current = contestData?.offerList;
    const priceForJoin = isNextContestFree ? 0 : contestData?.entryFee;
    const bonusPercentage = contestData?.subscriptionBonusPercentage > 0 ? contestData?.subscriptionBonusPercentage : contestData?.bonusPercentage || 0;
    const gameBonusUsableForEntryFee =
      (priceForJoin * (bonusPercentage || 0)) / 100;
    const gameBonusUsable =
      gameBonusUsableForEntryFee > walletBalances.gameBonusAmount
        ? walletBalances.gameBonusAmount
        : gameBonusUsableForEntryFee;
    const available =
      walletBalances.deposit +
      walletBalances.withdrawal +
      walletBalances.cashBonusAmount +
      gameBonusUsable;
    if (priceForJoin > available) {
      // low balance popup
      if (contestData?.isTournament && contestData.gamesLeft === 0) {
        setShowLowBalanceModal(true);
        return;
      }
      if (!contestData?.isTournament) {
        setShowLowBalanceModal(true);
        return;
      }
    } else if (contestData?.entryFee > 0 && !walletBalances.isDepositor) {
      setShowFirstDeposit(true);
      return;
    }

    if (contestData) {
      dispatch(resetGame());
      dispatch(hcJoinContest(contestData));
      navigation.dispatch(
        StackActions.replace(HAND_CRICKET_NAMES.HC_GAME_PLAY_SCREEN),
      );
      dispatch(fetchHCAllContests(false));
    }
  };

  const firsDepositRef = useRef(false);

  useEffect(() => {
    const available =
      walletBalances.deposit +
      walletBalances.withdrawal +
      walletBalances.cashBonusAmount;
    const isAmountSufficient: boolean =
      available >=
      Number(contestMetaData?.entryFee - !contestMetaData?.discountQuantity);
    if (
      walletBalances?.isDepositor &&
      firsDepositRef.current === true &&
      isAmountSufficient
    ) {
      firsDepositRef.current = false;
      isContestJoined.current = false;
      continueUser();
    }
  }, [walletBalances?.isDepositor]);

  const onFirstDepositModalPress = () => {
    setShowFirstDeposit(false);
    firsDepositRef.current = true;
    // navigation.navigate(ROUTE_NAMES.ADD_FUNDS_SCREEN, {
    //   amountNeeded: Number(
    //     contestMetaData?.entryFee - !contestMetaData?.discountQuantity,
    //   ),
    //   comingFrom: HAND_CRICKET_NAMES.HC_GAME_PLAY_SCREEN,
    //   defaultAmount: Number(
    //     contestMetaData?.entryFee - !contestMetaData?.discountQuantity,
    //   ),
    // });
  };

  const handleFirstCashGame = (firstContestData: any) => {

    const priceForJoin = firstContestData?.entryFee;

    const gameBonusUsableForEntryFee =
      (priceForJoin * (firstContestData?.bonusPercentage || 0)) / 100;
    const gameBonusUsable =
      gameBonusUsableForEntryFee > walletBalances.gameBonusAmount
        ? walletBalances.gameBonusAmount
        : gameBonusUsableForEntryFee;
    const available =
      walletBalances.deposit +
      walletBalances.withdrawal +
      walletBalances.cashBonusAmount +
      gameBonusUsable;
    if (priceForJoin > available) {
      // low balance popup
      if (firstContestData?.isTournament && firstContestData.gamesLeft === 0) {
        setShowLowBalanceModal(true);
        return;
      }
      if (!firstContestData?.isTournament) {
        setShowLowBalanceModal(true);
        return;
      }
    } else if (firstContestData?.entryFee > 0 && !walletBalances.isDepositor) {
      setShowFirstDeposit(true);
      return;
    }

    if (firstContestData) {
      dispatch(resetGame());
      dispatch(hcJoinContest(firstContestData));
      navigation.dispatch(
        StackActions.replace(HAND_CRICKET_NAMES.HC_GAME_PLAY_SCREEN),
      );
      resetHC();
      dispatch(fetchHCAllContests(false));
    }
  };

  const onClose = () => {
    isContestJoined.current = false;
    setShowLowBalanceModal(false);
  };

  const onLowBalanceModalPress = () => {
    const priceForJoin = contestForNextJoin.current?.entryFee || 0;
    const availableBalanceForJoin =
      walletBalances.deposit +
      walletBalances.withdrawal +
      walletBalances.cashBonusAmount;
    const requiredAmount: number = Math.ceil(
      priceForJoin - availableBalanceForJoin,
    );
    setShowLowBalanceModal(false);
    // navigation.navigate(ROUTE_NAMES.ADD_FUNDS_SCREEN, {
    //   amountNeeded: requiredAmount,
    //   defaultAmount: requiredAmount,
    //   comingFrom: HAND_CRICKET_NAMES.HC_GAME_WINNER_SCREEN,
    // });
  };

  const resetHC = () => {
    dispatch(resetGame());
  };

  useEffect(() => {
    if (isWinner) {
      dispatch(setShowReviewModal(true))
    }
  }, [isWinner]);

  const message =
    isWinner || isTournament ? (
      [
        <Text style={[styles.congratulations, styles.youWon100Typo]}>
          {!isTournament ? t("tc_winner_screen.isWinner.title") : ""}
        </Text>,
        <Text style={[styles.youWon100, styles.youWon100Typo]}>
          {isTournament
            ? totalUserEntriesAvailable > 0 || gamesLeft > 0
              ? gamesLeft === 0
                ? t("tc_winner_screen.isWinner.tournament_title_games_finished")
                : isWinner
                  ? t(
                    "tc_winner_screen.isWinner.tournament_title_games_pending",
                  )
                  : t("tc_winner_screen.isLoser.tournament_title_games_pending")
              : t("tc_winner_screen.tournament_title_entries_finished")
            : t("tc_winner_screen.isWinner.message") +
            " " +
            SYMBOLS.RUPEES +
            (Number(Number(users[authUid]?.winnings).toFixed(0)) ==
              users[authUid]?.winnings
              ? Number(users[authUid]?.winnings).toFixed(0)
              : Number(users[authUid]?.winnings).toFixed(2))}
        </Text>,
      ]
    ) : (
      <Text style={[styles.youWon100, styles.youWon100Typo]}>
        {t("tc_winner_screen.isLoser.better_luck")}
      </Text>
    );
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

  const prepareButton = (contestThings: any) => {
    if (!contestThings) { return null }
    const {
      entryFee = 0,
      prizePoolPerUser,
      size,
      multiplier,
      marketingText,
    } = contestThings || {};
    const entryFees =
      entryFee > 0 && multiplier === 0
        ? entryFee
        : parseFloat(marketingText || 0);

    let discountQuantity = FetchContestDiscount(contestThings);
    const isCurrentContest =
      contestThings?.contestId === contestMetaData?.contestId;
    const alterStyle = isCurrentContest && !!nextUpsellContest && isWinner;
    const startingText = isCurrentContest
      ? t("tc_winner_screen.again_with") + " "
      : t("play_with") + " ";

    let textlength =
      startingText.length +
      SYMBOLS.RUPEES.length +
      (parseFloat(entryFees.toFixed(1)) + "").length +
      " | ".length +
      t("win").length +
      (parseFloat((prizePoolPerUser * size).toFixed(2)) + "").length;
    if (discountQuantity || !isTournament) {
      textlength +=
        SYMBOLS.RUPEES.length +
        Math.max(0, entryFee - discountQuantity).toFixed(0).length;
    }
    const textOption =
      entryFees === 0 || (isTournament && gamesLeft > 0) ? (
        <Text
          style={[
            styles.entry5Container,
            styles.entry,
            alterStyle ? styles.entry5ContainerAlter : {},
          ]}>
          {t("tc_winner_screen.again")}
        </Text>
      ) : !discountQuantity || isTournament ? (
        <Text
          maxFontSizeMultiplier={1}
          adjustsFontSizeToFit={true}
          allowFontScaling
          numberOfLines={1}
          style={[
            styles.entry5Container,
            alterStyle ? styles.entry5ContainerAlter : {},
            {
              fontSize: Math.sqrt(
                (containerWidth * normalize(33)) / (textlength + normalize(30)),
              ),
            },
          ]}>
          <Text style={styles.entry}>{startingText} </Text>
          <Text style={styles.text}>
            {SYMBOLS.RUPEES}
            {parseFloat(entryFees.toFixed(1))}
          </Text>
          {isTournament ? null : (
            <>
              <Text style={styles.entry}>{` | ${t("win")} `}</Text>
              <Text style={styles.text}>
                {SYMBOLS.RUPEES}
                {parseFloat((prizePoolPerUser * size).toFixed(2))}
              </Text>
            </>
          )}
        </Text>
      ) : (
        <Text
          maxFontSizeMultiplier={1}
          adjustsFontSizeToFit={true}
          allowFontScaling
          numberOfLines={1}
          style={[
            styles.entry5Container,
            alterStyle ? styles.entry5ContainerAlter : {},
            {
              fontSize: Math.sqrt(
                (containerWidth * normalize(30)) / (textlength + normalize(30)),
              ),
            },
          ]}>
          <Text style={styles.entry}>{startingText} </Text>
          <Text style={[styles.text, styles.playAgainCut]}>
            {SYMBOLS.RUPEES}
            {entryFee}
          </Text>
          <Text style={styles.text}>
            {" "}
            {SYMBOLS.RUPEES}
            {Math.max(0, entryFee - discountQuantity)}
          </Text>
          {!isTournament ? (
            <>
              <Text style={styles.entry}>{` | ${t("win")} `}</Text>
              <Text style={styles.text}>
                {SYMBOLS.RUPEES}
                {parseFloat((prizePoolPerUser * size).toFixed(2))}
              </Text>
            </>
          ) : null}
        </Text>
      );

    return (
      <TouchableOpacity
        onLayout={containerOnLayout}
        style={[
          styles.rejoinCta,
          styles.ctaShadowBox,
          alterStyle ? styles.rejoinCtaAlter : {},
        ]}
        onPress={() => continueUser(contestThings)}>
        {textOption}
      </TouchableOpacity>
    );
  };

  const firstCashGameAction = () => {
    const firstContestData = getFirstContest();


    const {
      entryFee = 0,
      prizePoolPerUser = 0,
      size = 0,
      multiplier = 0,
      marketingText = 0,
    } = firstContestData || {};
    const entryFees =
      entryFee > 0 && multiplier === 0
        ? entryFee
        : parseFloat(marketingText || 0);
    return (
      <>
        <Text style={styles.playCashGameText}>
          <Text style={{ color: "#0F75E4" }}>Ready to win big?{"\n"}</Text>
          <Text style={{ color: "#16202B" }}>Join a cash game now</Text>
        </Text>
        <TouchableOpacity
          style={[
            styles.rejoinCta,
            styles.ctaShadowBox,
            { marginTop: 0, marginBottom: 50 },
          ]}
          onPress={() => handleFirstCashGame(firstContestData)}>
          <Text style={styles.playAgain}>
            <Text style={styles.playAgainSemiBold}>
              Play with{" "}
              {discountAmount ? (
                <>
                  <Text style={styles.playAgainCut}>₹{entryFee}</Text> ₹
                  {entryFees - discountAmount}
                </>
              ) : (
                "₹" + (entryFee || "")
              )}
            </Text>
            <Text style={[styles.playAgainSemiBold, { color: 'white' }]}>
              {" "}
              |{" "}
            </Text>
            <Text style={styles.playAgainSemiBold}>Win</Text> ₹
            {prizePoolPerUser * size}
          </Text>
        </TouchableOpacity>
      </>
    );
  };

  const actions = useMemo(() => {
    if (hcAllContestIsLoading) { return null }
    if (
      !isEmpty(contestMetaData) &&
      (isFreeContest ? contestMetaData?.noOfFreeContestAvailable >= 1 : true)
    ) {
      return (
        <View
          style={[
            styles.actionsContainer,
            isTournament ? { marginTop: 4, marginBottom: 0 } : {},
          ]}>
          {isWinner && !isTournament ? prepareButton(nextUpsellContest) : null}
          {isTournament && gamesLeft == 0 && totalUserEntriesAvailable == 0
            ? null
            : prepareButton(contestMetaData)}
        </View>
      );
    }
    return <View style={styles.actionsContainer}>{firstCashGameAction()}</View>;
  }, [
    contestMetaData,
    hcAllContestIsLoading,
    nextUpsellContest,
    containerWidth,
  ]);

  const onPressLeaderBoard = () => {
    // navigation.navigate(ROUTE_NAMES.TOURNEY_CONTEST_DETAIL_SCREEN, {
    //   prizePool: tournamentPrizePool,
    //   entryFee: entryFee,
    //   firstPrize: firstPrize,
    //   totalTournamentSpots: totalTournamentSpots,
    //   tournamentSpotsAvailable: tournamentSpotsAvailable,
    //   totalUserEntries: totalUserEntries,
    //   totalUserEntriesAvailable: totalUserEntriesAvailable,
    //   totalGamesPerEntry: totalGamesPerEntry,
    //   gamesLeft: gamesLeft,
    //   tournamentEndTime: tournamentEndTime,
    //   tournamentStartTime: tournamentStartTime,
    //   contest: contestMetaData,
    //   tournamentRewardStructure: tournamentRewardStructure,
    //   tournamentTnC: tournamentTnC,
    //   fromWinnerScreen: true,
    //   tournamentInstanceId,
    //   onContestCardClick: () => continueUser(contestMetaData),
    // });
  };

  return (
    <>
      {showFTUEVideo && videoScreen === "winner" ? (
        <View
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            flex: 1,
            height: "100%",
            width: "100%",
          }}>
          {/* <FTUEVideoScreen doNotResetFtueVideos /> */}
        </View>
      ) : (
        <LinearGradient
          style={styles.body}
          locations={[0, 1]}
          colors={["#b9d5ff", "#fff"]}
          useAngle={true}
          angle={180}>
          <Image
            style={styles.winnericon}
            resizeMode="contain"
            source={
              isTournament
                ? ImageConstants.TOURNEY_WINNER_ICON
                : isWinner
                  ? ImageConstants.HC_WON
                  : ImageConstants.HC_LOSS
            }
          />
          <View style={styles.messageContainer}>{message}</View>
          <TCWinnersList
            isTournament={isTournament}
            gamesUsed={totalGamesPerEntry - gamesLeft}
            totalGames={totalGamesPerEntry}
          />
          {isTournament ? (
            <CurrentStanding
              latestEntryScore={latestEntryScore}
              tournamentInstanceId={tournamentInstanceId}
              gamesUsed={totalGamesPerEntry - gamesLeft}
              totalGames={totalGamesPerEntry}
            />
          ) : null}
          {!hcAllContestIsLoading ? (
            <StreakComponent currentContest={contestMetaData} />
          ) : null}
          {isTournament && (gamesLeft > 0 || totalUserEntriesAvailable > 0) ? (
            <Text style={styles.entriesLeft}>
              {gamesLeft > 0
                ? gamesLeft +
                " " +
                t("game", { postfix: gamesLeft > 1 ? "s" : "" }) +
                " " +
                t("left")
                : t("tc_winner_screen.entry_left", {
                  current: totalUserEntriesAvailable,
                  total: totalUserEntries,
                  postfix: totalUserEntriesAvailable > 1 ? "ies" : "y",
                })}
            </Text>
          ) : null}
          {!hcAllContestIsLoading ? actions : null}
          {totalUserEntriesAvailable !== totalUserEntries ? (
            <TouchableOpacity onPress={onPressLeaderBoard}>
              <Text style={[styles.viewLeaderboard, styles.textClr]}>
                View Leaderboard
              </Text>
            </TouchableOpacity>
          ) : null}
          <KeyboardAvoidingView
            keyboardVerticalOffset={isAndroid() ? 120 : 0}
            enabled
            behavior={isAndroid() ? "height" : "padding"}>
            <BottomModalWithoutHeight
              isVisible={showLowBalanceModal || showFirstDeposit}
              onCloseBottomModal={onClose}>
              {!showFirstDeposit ? (
                <LowBalanceModal
                  entryFee={contestMetaData?.entryFee}
                  onButtonPress={onLowBalanceModalPress}
                  walletBalances={walletBalances}
                  gameType={GAME_TYPE.HC}
                  bonusPercentage={(contestMetaData?.subscriptionBonusPercentage || 0 > 0 ? contestMetaData?.subscriptionBonusPercentage : contestMetaData?.bonusPercentage) || 0}
                />
              ) : (
                <FirstDeposit onAddCash={onFirstDepositModalPress} />
              )}
            </BottomModalWithoutHeight>
          </KeyboardAvoidingView>
        </LinearGradient>
      )}
    </>
  );
});


export const FetchContestDiscount = (contest: any) => {
  let discountQuantity;
  if (isEmpty(contest?.offerList)) {
    discountQuantity = 0;
  }
  if (isEmpty(contest?.offerList?.discountOfferDetails)) {
    discountQuantity = 0;
  }
  discountQuantity =
    contest?.offerList?.discountOfferDetails[0].offerDetails.offerAmount;
  if (
    contest?.offerList?.discountOfferDetails[0].offerDetails.isPercentageOffer
  ) {
    const threshold =
      contest.offerList.discountOfferDetails[0].offerDetails.offerThreshold;
    discountQuantity =
      (contest?.entryFee *
        contest?.offerList?.discountOfferDetails[0].offerDetails.offerAmount) /
      100;
    discountQuantity = Math.min(threshold, Math.ceil(discountQuantity));
  }

  return discountQuantity;
};


const trophyIconHeight = 147;
const styles = StyleSheet.create({
  youWon100Typo: {
    textShadowRadius: 2,
    textShadowOffset: {
      width: 0,
      height: 1,
    },
    textShadowColor: 'rgba(0, 0, 0, 0.45)',
    justifyContent: 'center',
    fontStyle: 'italic',
    textAlign: 'center',
    alignItems: 'center',
  },
  winnericon: {
    width: 142,
    height: trophyIconHeight,
    top: -trophyIconHeight / 2,
    position: "absolute",
    backgroundColor: "white",
    borderRadius: 100,
  },
  playAgain: {
    fontSize: 14,
    letterSpacing: 1,
    fontWeight: '800',
    fontFamily: 'Inter-ExtraBold',
    textAlign: 'center',
    color: '#fff',
  },
  playAgainSemiBold: {
    fontFamily: 'Inter-SemiBold',
    fontWeight: "600",
  },
  playagainbutton: {
    borderRadius: 4,
    backgroundColor: '#18b145',
    width: "70%",
    height: 40,
    marginBottom: 40,
    marginTop: 32,
    justifyContent: 'center'
  },
  congratulations: {
    fontSize: 15,
    fontWeight: '600',
    fontFamily: 'Inter-SemiBold',
    color: '#4a6c8f',
    marginBottom: 10,
  },
  youWon100: {
    fontSize: 18,
    fontWeight: '700',
    fontFamily: 'Inter-Bold',
    marginTop: -5,
    color: '#051e39',
    textShadowOffset: {
      width: 0,
      height: 1,
    },
    textShadowColor: 'rgba(0, 0, 0, 0.45)',
    justifyContent: 'center',
    fontStyle: 'italic',
  },
  body: {
    borderRadius: 20,
    borderStyle: 'solid',
    borderColor: 'rgba(190, 190, 190, 0.3)',
    borderWidth: 1,
    backgroundColor: 'transparent',
    alignItems: 'center',
    width: '83%',
    bottom: "-18%",
    shadowColor: 'rgba(211, 211, 211, 0.5)',
    shadowOffset: {
      width: 0,
      height: 0,
    },
    shadowRadius: 50,
    elevation: 50,
    shadowOpacity: 1,
  },
  playAgainCut: {
    textDecorationLine: "line-through",
  },
  messageContainer: {
    marginTop: 86,
  },
  playCashGameText: {
    marginVertical: 26,
    fontSize: 17,
    lineHeight: 25,
    fontWeight: '500',
    fontFamily: 'Lexend-Medium',
    textAlign: 'center',
    maxWidth: "63%",
  },
  rejoinCta: {
    backgroundColor: Color.colorForestgreen_200,
    height: 40,
    marginTop: 24,
    width: "71%",
    flexDirection: "row",
    justifyContent: 'center',
    alignItems: "center",
  },
  rejoinCtaAlter: {
    backgroundColor: "#fff",
    height: 40,
    marginTop: 12,
    borderColor: Color.colorForestgreen_200,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  ctaShadowBox: {
    shadowColor: 'rgba(5, 23, 43, 0.1)',
    borderRadius: Border.br_9xs,
    shadowOpacity: 1,
    elevation: 4,
    shadowRadius: 4,
    shadowOffset: {
      width: 0,
      height: 4,
    },
    alignItems: 'center',
  },
  rejoinWithSame: {
    textAlign: 'center',
    color: Color.colorWhite,
  },
  copy: {
    alignItems: 'center',
    flexDirection: 'row',
  },
  refresh: { width: 210, alignItems: "center", justifyContent: "center" },
  text8Typo: {
    fontFamily: FontFamily.interSemiBold,
    fontWeight: '600',
    fontSize: FontSize.size_sm,
    textAlign: 'center',
    color: Color.colorWhite,
  },
  gS: {
    marginLeft: 4,
    alignItems: 'center',
    flexDirection: 'row',
  },
  iconLayout: {
    height: 20,
    width: 20,
  },
  text8: {
    marginLeft: 4,
    textAlign: 'center',
    color: Color.colorWhite,
  },
  silverIcon: {
    marginLeft: 4,
  },
  changeCta: {
    backgroundColor: Color.colorWhite,
    borderColor: Color.colorForestgreen_200,
    height: 41,
    paddingHorizontal: 48,
    marginTop: 12,
    borderWidth: 1,
    borderStyle: 'solid',
    marginBottom: 33,
  },
  text9: {
    marginLeft: 4,
  },
  goldIconParent: {
    marginLeft: 3,
    flexDirection: 'row',
  },
  changeParent: {
    justifyContent: 'center',
    flexDirection: 'row',
  },
  text9Typo: {
    color: Color.colorForestgreen_200,
    textAlign: 'center',
    fontFamily: FontFamily.interSemiBold,
    fontWeight: '600',
    fontSize: FontSize.size_sm,
  },
  parentFlexBox: {
    alignItems: 'center',
    flexDirection: 'row',
    flex: 1,
  },
  frameChild: {
    width: 20,
    height: 20,
    marginRight: 5,
  },
  entry: {
    fontWeight: '600',
    fontFamily: 'Inter-SemiBold'
  },
  text: {
    fontWeight: '700',
    fontFamily: 'Inter-Bold'
  },
  entry5Container: {
    fontWeight: '600',
    fontFamily: 'Inter-SemiBold',
    color: "#fff",
    width: '100%',
    textAlign: "center",
  },
  entry5ContainerAlter: {
    color: "#169e3e",
  },
  ellipseParentLeft: {
    paddingLeft: 15,
    justifyContent: "center",
  },
  ellipseParent: {
    minHeight: 20,
    flexDirection: "row",
    justifyContent: "flex-start",
    alignItems: 'center',
    flex: 1,
  },
  vectorParent: {
    minHeight: 20,
    justifyContent: "flex-end",
    paddingRight: 30,
  },
  frameParent: {
    marginTop: 22,
    width: '100%',
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: "center",
  },
  deckChange1: {
    width: 62,
    height: 28,
  },
  deckHasBeen: {
    fontSize: 12,
    fontWeight: '600',
    fontFamily: 'Inter-SemiBold',
    color: '#005ab0',
    textAlign: 'center',
    marginBottom: 20,
  },
  deckChange1Parent: {
    marginTop: 17,
    width: '100%',
    alignItems: 'center',
    marginBottom: 20,
    overflow: 'hidden'
  },
  actionsContainer: {
    alignItems: 'center',
    justifyContent: "center",
    width: "100%",
    marginTop: 15,
    marginBottom: 40,
  },
  viewLeaderboard: {
    fontSize: 14,
    textDecorationLine: "underline",
    fontFamily: 'Inter-SemiBold',
    fontWeight: '600',
    color: '#000',
    marginTop: 8,
  },
  textClr: {
    color: '#005ab0',
    textAlign: 'center'
  },
  entriesLeft: {
    fontSize: 10,
    fontStyle: 'italic',
    fontWeight: '600',
    fontFamily: 'Inter-SemiBold',
    color: '#f1b928',
    textAlign: 'center',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    width: 161,
    height: 18,
    textShadowColor: 'rgba(0, 0, 0, 0.45)',
    textShadowOffset: {
      width: 0,
      height: 1,
    },
    textShadowRadius: 2,
    marginBottom: -30,
    marginTop: 10,
  }
});

export default TCBody;
