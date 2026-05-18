import { useNavigation } from "@react-navigation/core";
import { isEmpty } from "lodash";
import { forwardRef, useEffect, useMemo, useRef, useState } from "react";
import { Image, ImageBackground, KeyboardAvoidingView, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import LinearGradient from "react-native-linear-gradient";
import { useDispatch, useSelector } from "react-redux";

import { useTranslation } from "react-i18next";
import { LowBalanceModal } from "../../buy-sell";
import { BottomModalWithoutHeight } from "../bottom-modal-without-height";
import { SCREEN_HEIGHT, SCREEN_WIDTH, SYMBOLS } from "../../constants/Constants";
import { ImageConstants } from "../../../constants/image-constants";
import { CRIC_LUDO_NAMES, ROUTE_NAMES } from '../../../navigation/constants';
import { fetchWalletBalance, 
    // GetTournamentLeaderboardLudoData
 } from "../../../store/slices";
import { RootState } from "../../../store";
// import FTUEVideoScreen from "../../../trump/screens/ftue-video-screen";
import { Border, Color, FontFamily, FontSize } from "../../../constants/ResultScreenGlobalStyles";
import { checkGracePeriod, isAndroid } from "../../../utils/common";
import { LudoGameState } from "../../../ludo/redux/actions/ludo-game/ludo-actions-types";
import TcWinnersList from "./winner-screen-winnings-list";
import { PlayersPosition } from "../../../ludo/cric_ludo/constants/constants";
import { fetchCLAllContests } from "../../../ludo/redux/actions/ludo-contests/action/cl-all-contests-action";
import LudoSubscriptionManager from "../../../ludo/cric_ludo/ludo-firebase-subscribers-manger";
import { FirstDeposit } from "../../../components/buy-sell/deposite-first-time-modal";
import { AppColors } from "../../../theme/colors";
import { FONT_WEIGHT, Typography } from "../../../theme/typography";
import TournamentLudoSubscriptionManager from "../../../ludo/cric_ludo/tournament-ludo-firebase-subscribers-manager";
import CurrentStandingLudo from "../../../components/common/current-tournament-standing-ludo";
import { buyStarsLogService } from "../../../services/analyticsService";
import { cricLudoLowBalancePopupWinnerScreen, cricLudoReJoinButton } from "../../../ludo/events/cric-ludo-events";
import store from "../../../store";
import { setShowReviewModal } from "../../../store/slices";
import { GAME_TYPE } from "../../../types/walletTypes";
import { CL_EVENT, CL_EVENT_KEY } from "../../../services/analyticsService/cric-ludo-event-constants";
import { TournamentEntry } from "../../../types/clTypes";

const initialData: TournamentEntry = {
  entriesLeft: 0,
  entriesLeftToday: 0,
  points: 0,
  teamRank: 0,
  tournamentEntryDetails: {
    dateCreated: "",
    id: 0,
    isEntryRefunded: false,
    name: "",
    rank: 0,
    refundScoreThreshold: 0,
    thresholdRefundAmount: 0,
    totalScore: 0,
    winnings: 0,
  },
  wickets: 0,
  winnings: 0,
};

const contestSelectorCallback = (state: RootState) => {
  return { contest: state.ludo.contest }
}
const usersSelectorCallback = (state: RootState) => {
  const users: any = {}
  for (const position of [PlayersPosition.bottom, PlayersPosition.top, PlayersPosition.bottomLeft, PlayersPosition.bottomRight, PlayersPosition.topLeft, PlayersPosition.topRight]) {
    if (state.ludo[position]) {
      users[state.ludo[position].userId] = {
        displayName: state.ludo[position].displayName,
        winnings: state.ludo[position].winnings,
        score: state.ludo[position].runs,
        isWinner: state.ludo[position].isWinner
      }
    }
  }
  return { users }
}
const getAllContest = fetchCLAllContests

export interface IWinnerScreenBody {
  isTournament?: boolean,
  gamesUsed?: number,
  totalGames?: number,
  joinContest?: () => void,
  refreshAllContests?: () => void,
  authUidSelectorCallback?: (state: RootState | LudoGameState) => any,
  walletBalancesSelectorCallback?: (state: RootState | LudoGameState) => any,
  showFTUEVideoSelectorCallback?: (state: RootState | LudoGameState) => any,
  videoScreenSelectorCallback?: (state: RootState | LudoGameState) => any,
  contestSelectorCallback?: (state: RootState | LudoGameState) => any,
  usersSelectorCallback?: (state: RootState | LudoGameState) => any,
  allContestsSelectorCallback?: (state: RootState | LudoGameState) => any,
  allContestCategoriesSelectorCallback?: (state: RootState | LudoGameState) => any,
  allContestIsLoadingSelectorCallback?: (state: RootState | LudoGameState) => any
}

export const TcWinnerScreenBody = forwardRef((props: IWinnerScreenBody) => {
  const navigation = useNavigation();
  const { t } = useTranslation();
  const dispatch = useDispatch()

  const walletBalances = useSelector((state: RootState) => state.wallet.walletBalances)
  const { videoScreen } = { videoScreen: false }
  const { showFTUEVideo } = { showFTUEVideo: false }
  const { users } = useSelector(props.usersSelectorCallback || usersSelectorCallback);
  const contestsList = useSelector((state: RootState) => state.clAllContests.contests)
  const allContests = Object.fromEntries(contestsList.entries());
  const allContestCategories = useSelector((state: RootState) => state.clAllContests.contestcategories)
  const allContestIsLoading = useSelector((state: RootState) => state.clAllContests.isLoading)
  const contestFormatId = useSelector((state: RootState) => state.clAllContests?.contestFormatId)
  const contestFormatIdForSelectedTab = useSelector((state: RootState) => state.clAllContests?.contestFormatIdForSelectedTab)
  const clVersion = useSelector((state: RootState) => state.clAllContests?.clVersion)
  const gameId = useSelector((state: RootState) => state.ludo.gameId)
  const myAuthId = useSelector((state: RootState) => state.user?.authUid)

  const isClassicLudo: boolean = useSelector((state: RootState) => state.ludo.isClassicLudo || false)

  const { contest: currentContest = {} }: any = useSelector(props.allContestIsLoadingSelectorCallback || contestSelectorCallback);
  const [showFirstDeposit, setShowFirstDeposit] = useState(false);

  const isWinner = useMemo(() => {
    return users ? users[myAuthId]?.isWinner : false
  }, [users, users[myAuthId], users[myAuthId]?.isWinner])

  const isUserWinner = useMemo(() => {
    if (!myAuthId || !users[myAuthId]) return false;
    
    const myScore = users[myAuthId].score || 0;
    const opponentIds = Object.keys(users).filter(id => id !== myAuthId);
    const opponentScore = opponentIds.length > 0 
      ? Math.max(...opponentIds.map(id => users[id]?.score || 0))
      : 0;
    
    return myScore > opponentScore;
  }, [users, users[myAuthId], users[myAuthId]?.score])

  const [showLowBalanceModal, setShowLowBalanceModal] = useState<boolean | undefined>(undefined);
  const [upSellButtonOneFontSize, setUpSellButtonOneFontSize] = useState<number>(styles.playAgain.fontSize)
  const [upSellButtonTwoFontSize, setUpSellButtonTwoFontSize] = useState<number>(styles.playAgain.fontSize)
  const [currentGameScoreData, setCurrentGameScoreData] = useState<TournamentEntry>(initialData)
  const [isContestJoined, setIsContestJoined] = useState(false);
  const [isGameScoreDataLoaded, setIsGameScoreDataLoaded] = useState(false);


  const [discountAmount, setDiscountAmount] = useState(0);

  const walletBalancesRef = useRef(walletBalances);

  useEffect(() => {
    walletBalancesRef.current = walletBalances;
  }, [walletBalances, walletBalances.deposit, walletBalances.withdrawal, walletBalances.cashBonusAmount, isWinner])

  const contestMetaData = useMemo(() => {
    if (!currentContest?.isTournament && currentContest?.contestId) {
      const contestCategoryIds = Object.keys(allContests);
      for (var i = 0; i < contestCategoryIds.length; i++) {
        const contests: any[] = allContests[contestCategoryIds[i]];
        if (!isEmpty(contests)) {
          for (var j = 0; j < contests.length; j++) {
            if (contests[j].contestId === currentContest?.contestId) {
              return contests[j];
            }
          }
        }
      }
    }else if(currentContest?.isTournament && currentContest?.totalUserEntriesAvailable > 1 && !gaveOverWithoutGraceTime){
      const contestCategoryIds = Object.keys(allContests);
      for (var i = 0; i < contestCategoryIds.length; i++) {
        const contests: any[] = allContests[contestCategoryIds[i]];
        if (!isEmpty(contests)) {
          for (var j = 0; j < contests.length; j++) {
            if (contests[j].contestId === currentContest?.contestId) {
              return contests[j];
            }
          }
        }
      }
    }else if(currentContest?.isTournament && (currentContest?.totalUserEntriesAvailable <= 1 || gaveOverWithoutGraceTime)){
      return currentContest
    }
    if(currentContest?.isTournament){
      return currentContest
    }else{
      return undefined;
    }
  }, [allContests, currentContest, allContestIsLoading])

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
    tournamentInstanceId,
    entryFee
  } = contestMetaData || {}

  useEffect(() => {
    if(isTournament){
    //   GetTournamentLeaderboardLudoData(gameId, (response: TournamentEntry) => {
    //     setCurrentGameScoreData(response)
    //     setIsGameScoreDataLoaded(true)
    //   })
    }
  }, [gameId, isTournament])

  const { gaveOverWithoutGraceTime } = useMemo(() => {
      return checkGracePeriod(currentContest?.tournamentEndTime, currentContest?.tournamentStartTime, currentContest?.graceTime);
    }, [currentContest?.tournamentEndTime, currentContest?.tournamentStartTime]);


  const isFreeContest = contestMetaData?.marketingText === '0.0' || contestMetaData?.marketingText === "0";

  const getFirstContest = () => {
    if (isEmpty(allContests)) {
      return undefined;
    }
    const contestCategories = Array.from(allContestCategories.keys())
      .sort((a: number, b: number) => {
        if (allContestCategories?.get(a)?.priority > allContestCategories?.get(b)?.priority) {
          return 1;
        }
        return -1;
      })

    let i = 0;
    while (true) {
      const contestsForCategory = allContests[contestCategories[i]];
      if ((!contestsForCategory)) {
        i++
        continue
      }
      const isFreeContest = contestsForCategory[0]?.marketingText === '0';
      if (!isFreeContest) {
        break;
      }
      i++;
    }
    const allContestsForACategory = [...allContests[contestCategories[i]]].sort((a, b) => {
      if (a.priorityOrder > b.priorityOrder) {
        return 1;
      }
      return -1;
    });
    return allContestsForACategory[0];
  }

  const nextUpsellContest = useMemo(() => {
    const isFreeContest = contestMetaData?.marketingText === '0'
    let nextUpsellContest = null;
    if (!!allContests) {
      let allContestListFlatten: any[] = []
      for (let categoriesWiseContests of Object.values(allContests)) {
        allContestListFlatten = allContestListFlatten.concat(...categoriesWiseContests)
      }
      allContestListFlatten.sort((a, b) => a?.entryFee - b?.entryFee)
      let i = 0;
      let nextValueIndex = null;
      let nextValueIndexWithSameCategory = null;
      let nextValueWithDiscount = null;
      const currentStreakOfferId = contestMetaData?.offerList?.discountOfferDetails
        ? contestMetaData?.offerList?.discountOfferDetails[0]?.offerDetails?.streakOfferId
        : null
      while (true) {
        const contest = allContestListFlatten[i]
        if (!contest) break;
        const streakOfferId = contest?.offerList?.discountOfferDetails
          ? contest?.offerList?.discountOfferDetails[0]?.offerDetails?.streakOfferId
          : null

        let discountQuantity = FetchContestDiscount(contest)
        const lowerFees = contest?.entryFee <= contestMetaData?.entryFee;
        if (!lowerFees) {
          if (
            nextValueIndexWithSameCategory === null && (contest?.tcContestCategoryId === contestMetaData?.tcContestCategoryId || isFreeContest)
          ) nextValueIndexWithSameCategory = i
          if (nextValueIndex === null && (contest?.tcContestCategoryId === contestMetaData?.tcContestCategoryId || isFreeContest)) nextValueIndex = i;
          if (nextValueWithDiscount === null && streakOfferId && discountQuantity && currentStreakOfferId === streakOfferId && (contest?.tcContestCategoryId === contestMetaData?.tcContestCategoryId || isFreeContest)) nextValueWithDiscount = i
        }
        i++;
      }

      const suitedIndex =
        isFreeContest
          ? nextValueIndex
          : nextValueWithDiscount || nextValueIndexWithSameCategory || nextValueIndex
      nextUpsellContest = suitedIndex ? allContestListFlatten[suitedIndex] : null
    }
    return nextUpsellContest;
  }, [allContestIsLoading, allContests, contestMetaData])


  useEffect(() => {
    const newDiscountAmount = FetchContestDiscount(contestMetaData);
    setDiscountAmount(newDiscountAmount);
  }, [contestMetaData]);


  const buttonWidthRef = useRef<number | null>(null)
  const upsellButtonOnLayout = ({ nativeEvent: { layout } }: any) => {
    const { width } = layout || {}
    buttonWidthRef.current = width
  }
  const upsellButtonOnTextLayout = ({ nativeEvent: { lines } }: any, updator: any) => {
    const textLayout = (lines || [])[0] || {}
    const { width } = textLayout || {}
    if (buttonWidthRef.current !== null && width > buttonWidthRef.current) {
      updator(styles.playAgain.fontSize - 3)

    }
  }


  const contestForNextJoin = useRef<any>(null);
  const contestIdForNextJoin = useRef<number>(0);
  const contestOfferListForNextJoin = useRef<any>(null);

  const availableBalanceForJoin = useMemo(() => {
    const bonusPercentage = contestForNextJoin?.current?.subscriptionBonusPercentage > 0 ? contestForNextJoin?.current?.subscriptionBonusPercentage : contestForNextJoin?.current?.bonusPercentage || 0;
    const gameBonusUsableForEntryFee = (contestForNextJoin?.current?.entryFee * (bonusPercentage || 0)) / 100;
    const gameBonusUsable =
      gameBonusUsableForEntryFee > walletBalancesRef.current.gameBonusAmount ? walletBalancesRef.current.gameBonusAmount : gameBonusUsableForEntryFee;
    const available = walletBalancesRef.current.deposit + walletBalancesRef.current.withdrawal + walletBalancesRef.current.cashBonusAmount + (gameBonusUsable ? gameBonusUsable : 0);
    return available;
  }, [walletBalancesRef.current.deposit, walletBalancesRef.current.withdrawal, walletBalancesRef.current.cashBonusAmount, contestForNextJoin?.current]);

  const continueUser = (contestData?: any) => {
    if(isTournament && (currentContest?.totalUserEntriesAvailable === 1 || gaveOverWithoutGraceTime)){
      onPressLeaderBoard()
      return;
    }
    if (isContestJoined) {
      return;
    }
    setIsContestJoined(true);

    const isNextContestFree = contestData?.marketingText === '0';
    if(isEmpty(contestForNextJoin) || contestForNextJoin.current === null){
      contestForNextJoin.current = contestData;
      contestIdForNextJoin.current = contestData?.contestId;
      contestOfferListForNextJoin.current = contestData?.offerList
    }
    const priceForJoin = isNextContestFree ? 0 : contestData?.entryFee;

    buyStarsLogService(CL_EVENT_KEY.STAT_SELECTED, {
      priceForJoin: priceForJoin,
      availableBalanceForJoin: availableBalanceForJoin,
      walletBalances: JSON.stringify(walletBalances),
      walletBalancesRef: JSON.stringify(walletBalancesRef.current)
    })
    
    if (priceForJoin > availableBalanceForJoin) {
      // low balance popup
      cricLudoLowBalancePopupWinnerScreen(contestData)
      if (contestData?.isTournament && contestData.gamesLeft === 0) {
        setShowLowBalanceModal(true);
        return;
      }
      if (!contestData?.isTournament) {
        setShowLowBalanceModal(true);
        return;
      }
    }
    if (contestData?.entryFee > 0 && !walletBalancesRef.current.isDepositor) {
      setShowFirstDeposit(true);
      return
    }
    if (contestData) {
      if(contestData?.isTournament){
        TournamentLudoSubscriptionManager.getInstance().handleJoin(contestData, { formatId: contestFormatIdForSelectedTab, version: clVersion }, true)
      }else{
        LudoSubscriptionManager.getInstance().handleJoin(contestData, { formatId: contestFormatIdForSelectedTab, version: clVersion }, true)
      }
      setIsContestJoined(false)
    }
  };


  const handleFirstCashGame = (contestData: any) => {
    if (contestData) {
      cricLudoReJoinButton(contestData)
      contestForNextJoin.current = contestData;
      contestIdForNextJoin.current = contestData?.contestId;
      contestOfferListForNextJoin.current = contestData?.offerList
      continueUser(contestData)
    }
  };

  const onClose = () => {
    setIsContestJoined(false);
    setShowLowBalanceModal(false);
  }

  const onLowBalanceModalPress = () => {
    const priceForJoin = contestForNextJoin.current?.entryFee || 0;
    const requiredAmount: number = Math.ceil(priceForJoin - availableBalanceForJoin);
    setShowLowBalanceModal(false);
    navigation.navigate(ROUTE_NAMES.ADD_FUNDS_SCREEN, { amountNeeded: requiredAmount, defaultAmount: requiredAmount, comingFrom: CRIC_LUDO_NAMES.CL_GAME_WINNER_SCREEN, });
  };


  const firsDepositRef = useRef(false)

  useEffect(() => {
    const isAmountSufficient: boolean =
    availableBalanceForJoin >= Number(contestForNextJoin?.current?.entryFee - !contestForNextJoin?.current?.discountQuantity);
    if (walletBalancesRef.current?.isDepositor && firsDepositRef.current === true && isAmountSufficient) {
      firsDepositRef.current = false
      setIsContestJoined(false);
      continueUser()
    }
  }, [walletBalancesRef.current?.isDepositor])

  const onFirstDepositModalPress = () => {
    setShowFirstDeposit(false);
    firsDepositRef.current = true
    navigation.navigate(ROUTE_NAMES.ADD_FUNDS_SCREEN, {
      amountNeeded: Number(contestMetaData?.entryFee - !contestMetaData?.discountQuantity),
      comingFrom: CRIC_LUDO_NAMES.CL_GAME_PLAY_SCREEN,
      defaultAmount: Number(contestMetaData?.entryFee - !contestMetaData?.discountQuantity)
    });
  };

  useEffect(() => {
    dispatch(fetchWalletBalance(false));
  }, [users[myAuthId]?.winnings])

  const message = (isFreeContest && isUserWinner) || isWinner || isTournament
    ? [
      isClassicLudo ?
        < Text style={[styles.congratulations, styles.youWon100Typo]} >
          {!isTournament ? t('tc_winner_screen.isWinner.classic_title') : ''}
        </Text>
        :
        < Text style={[styles.congratulations, styles.youWon100Typo]} >
          {!isTournament ? t('tc_winner_screen.isWinner.title') : ''}
        </Text>,
      <Text style={isTournament ? [styles.tourneyYouWon100, styles.tourneyYouWon100Typo] : [styles.youWon100, styles.youWon100Typo]}>
        {
            isTournament
              ? currentContest?.totalUserEntriesAvailable > 1
                ? currentGameScoreData?.points > currentGameScoreData?.tournamentEntryDetails?.refundScoreThreshold
                    ? t('tc_winner_screen.isWinner.ludo_play_more')
                    : t('tc_winner_screen.isLoser.ludo_tournament_title_games_finished')
                : t('tc_winner_screen.isWinner.zero_entries_message')
            :!isFreeContest ? t('tc_winner_screen.isWinner.message') + ' ' + SYMBOLS.RUPEES + users[myAuthId]?.winnings : t('tc_winner_screen.isWinner.message')
        }
      </Text>
    ]
    :
    isClassicLudo ?
      <Text style={[styles.youWon100, styles.youWon100Typo]}>
        {t('tc_winner_screen.isLoser.classic_better_luck')}
      </Text>
      :
      <Text style={[styles.youWon100, styles.youWon100Typo]}>
        {t('tc_winner_screen.isLoser.better_luck')}
      </Text>

  const tourneyWinnerMessage = currentGameScoreData?.tournamentEntryDetails?.refundScoreThreshold > 0 
                                && currentGameScoreData?.tournamentEntryDetails?.thresholdRefundAmount > 0 
                                && currentGameScoreData?.points > currentGameScoreData?.tournamentEntryDetails?.refundScoreThreshold ?
                              <View
                                  style={styles.gradientLeftRectangle}
                              >
                                      <Text style={styles.targetScore}>{t('tourney_cl_msg.target_scored', { refundScoreThreshold: currentGameScoreData?.tournamentEntryDetails?.refundScoreThreshold })}</Text>
                                      <Text style={styles.instantRefund}>{t('tourney_cl_msg.winner_instant_refund', { thresholdRefundAmount: currentGameScoreData?.tournamentEntryDetails?.thresholdRefundAmount })}</Text>
                                      <Text style={styles.thirdText}>{t('tourney_cl_msg.winner_instant_refund_credited', { thresholdRefundAmount: currentGameScoreData?.tournamentEntryDetails?.thresholdRefundAmount })}</Text>
                                  
                              </View>
                              : null

  const tourneyLoserMessage = currentGameScoreData?.tournamentEntryDetails?.refundScoreThreshold > 0
                              && currentGameScoreData?.tournamentEntryDetails?.thresholdRefundAmount > 0 
                              && currentGameScoreData?.points <= currentGameScoreData?.tournamentEntryDetails?.refundScoreThreshold  ?  
                                  <View style={styles.gradientBottomRectangle}>
                                          <Text style={styles.targetLoseGet}><Text style={styles.targetLoseScore}>{t('tourney_cl_msg.winner_screen_target_score', { refundScoreThreshold: currentGameScoreData?.tournamentEntryDetails?.refundScoreThreshold })}</Text> {t('tourney_cl_msg.winner_screen_get')}</Text>
                                          <Text style={styles.thirdLoseText}>{t('tourney_cl_msg.instant_refund_target', { thresholdRefundAmount: currentGameScoreData?.tournamentEntryDetails?.thresholdRefundAmount })}</Text>
                                  </View>
                              : null

  const updateContestForNextJoinAndJoin = (contestData: any) => {
    cricLudoReJoinButton(contestData)
    contestForNextJoin.current = contestData;
    contestIdForNextJoin.current = contestData?.contestId;
    contestOfferListForNextJoin.current = contestData?.offerList
    continueUser(contestData)
  }


  const prepareButton = (contestThings: any) => {
    if (!contestThings) return null
    const { entryFee = 0, prizePoolPerUser, size, multiplier, marketingText } = contestThings || {}
    const entryFees = entryFee > 0 && multiplier === 0 ? entryFee : parseFloat(marketingText || 0)

    let discountQuantity = FetchContestDiscount(contestThings)
    const isCurrentContest = contestThings?.contestId === contestMetaData?.contestId
    const alterStyle = !isTournament && isCurrentContest && !!nextUpsellContest && isWinner
    const startingText = isCurrentContest ? isTournament ? t('tc_winner_screen.play_again') : t('tc_winner_screen.again_with') + ' ' : t('play_with') + ' '


    const textOption = !isTournament && entryFees === 0
      ? <Text
        style={[styles.entry5Container, styles.entry, alterStyle ? styles.entry5ContainerAlter : {}]}>{t('tc_winner_screen.again')}</Text>
      : !discountQuantity
        ? (
          <Text
            maxFontSizeMultiplier={1}
            adjustsFontSizeToFit={true}
            allowFontScaling
            numberOfLines={1}
            onTextLayout={(nativeEvent: any) => upsellButtonOnTextLayout(nativeEvent, alterStyle ? setUpSellButtonTwoFontSize : setUpSellButtonOneFontSize)}
            style={[styles.entry5Container, alterStyle ? styles.entry5ContainerAlter : {}, { fontSize: alterStyle ? upSellButtonTwoFontSize : upSellButtonOneFontSize }]}
          >
            {isTournament && (currentContest?.totalUserEntriesAvailable === 1 || gaveOverWithoutGraceTime) ? <Text style={styles.entry}>{t('tc_winner_screen.view_leaderboard_cap')} </Text> : <Text style={styles.entry}>{startingText} {isTournament ?  `WITH ${SYMBOLS.RUPEES}${entryFee - discountQuantity}` : ''} </Text>}
            {!isTournament ? <Text style={styles.text}>{SYMBOLS.RUPEES}{parseFloat(entryFees.toFixed(1))}</Text> : null}
            {isTournament
              ? null : <>
                <Text style={styles.entry}>{` | ${t('win')} `}</Text>
                <Text style={styles.text}>{SYMBOLS.RUPEES}{parseFloat((prizePoolPerUser * size).toFixed(2))}</Text>
              </>
            }
          </Text>
        )
        : (
          isTournament ?
            currentContest?.totalUserEntriesAvailable === 1 ?
                <Text style={styles.entry}>{t('tc_winner_screen.view_leaderboard_cap')} </Text>
              :
                <Text
                  maxFontSizeMultiplier={1}
                  adjustsFontSizeToFit={true}
                  allowFontScaling
                  onTextLayout={(nativeEvent: any) => upsellButtonOnTextLayout(nativeEvent, alterStyle ? setUpSellButtonTwoFontSize : setUpSellButtonOneFontSize)}
                  numberOfLines={1}
                  style={[styles.entry5Container, alterStyle ? styles.entry5ContainerAlter : {}, { fontSize: alterStyle ? upSellButtonTwoFontSize : upSellButtonOneFontSize }]}
                >
                  <Text style={styles.entry}>{startingText} {(entryFee - discountQuantity) > 0 ? 'WITH ' : 'FOR '}</Text>
                  <Text style={[styles.ludoDiscountText, (entryFee - discountQuantity) > 0 ? styles.playAgainCut : styles.text]}>
                    {(entryFee - discountQuantity) > 0 ? `₹${entryFee}`: 'FREE'}
                  </Text>
                  <Text style={styles.text}>{isTournament && (entryFee - discountQuantity) > 0 ? ` ₹${Math.max(0, (entryFee - discountQuantity))}` : ''}</Text>
                </Text>
            :
              <Text
                maxFontSizeMultiplier={1}
                adjustsFontSizeToFit={true}
                allowFontScaling
                onTextLayout={(nativeEvent: any) => upsellButtonOnTextLayout(nativeEvent, alterStyle ? setUpSellButtonTwoFontSize : setUpSellButtonOneFontSize)}
                numberOfLines={1}
                style={[styles.entry5Container, alterStyle ? styles.entry5ContainerAlter : {}, { fontSize: alterStyle ? upSellButtonTwoFontSize : upSellButtonOneFontSize }]}
              >
                <Text style={styles.entry}>{startingText}</Text>
                <Text style={[styles.text, styles.playAgainCut]}>₹{entryFee}</Text>
                <>
                  <Text style={styles.entry}>₹{entryFee-discountQuantity}{` | ${t('win')} `}</Text>
                  <Text style={styles.text}>{SYMBOLS.RUPEES}{parseFloat((prizePoolPerUser * size).toFixed(2))}</Text>
                </>
              </Text>
        )

    return <TouchableOpacity onLayout={upsellButtonOnLayout} style={[isTournament ? styles.ludoRejoinCta : styles.rejoinCta, styles.ctaShadowBox, alterStyle ? styles.rejoinCtaAlter : {}]} onPress={() => updateContestForNextJoinAndJoin(contestThings)}>
      {textOption}
    </TouchableOpacity >
  }

  const firstCashGameAction = () => {
    const firstContestData = getFirstContest()


    const { entryFee = 0, prizePoolPerUser = 0, size = 0, multiplier = 0, marketingText = 0 } = firstContestData || {}
    const entryFees = entryFee > 0 && multiplier === 0 ? entryFee : parseFloat(marketingText || 0)
    return (
      <>
        <Text style={styles.playCashGameText}>
          <Text style={{ color: '#0F75E4' }}>Ready to win big?{'\n'}</Text>
          <Text style={{ color: '#16202B' }}>Join a cash game now</Text>
        </Text>
        <TouchableOpacity style={[styles.rejoinCta, styles.ctaShadowBox, { marginTop: 0, marginBottom: 50 }]} onPress={() => handleFirstCashGame(firstContestData)}>
          <Text style={styles.playAgain}>
            <Text style={styles.playAgainSemiBold}>Play with
              {' '}{discountAmount ? <>
                <Text style={styles.playAgainCut}>₹{entryFee}</Text> ₹{entryFees - discountAmount}</> : '₹' + (entryFee || '')}</Text>
            <Text style={[styles.playAgainSemiBold, { color: "white" }]}> | </Text>
            <Text style={styles.playAgainSemiBold}>Win</Text> ₹{prizePoolPerUser * size}
          </Text>
        </TouchableOpacity >
      </>
    )
  }

  const actions = useMemo(() => {
    if (allContestIsLoading) return null
    if (currentContest?.isTournament || ((!isEmpty(contestMetaData)) &&
      (isFreeContest ? contestMetaData?.noOfFreeContestAvailable >= 1 : true))) {
      return (
        <View style={[styles.actionsContainer, isTournament ? { marginTop: 4, marginBottom: 0 } : {}]}>
          {isWinner && !isTournament ? prepareButton(nextUpsellContest) : null}
          {!isTournament || (isTournament && gamesLeft >= 0 && currentContest?.totalUserEntriesAvailable >= 1) ? prepareButton(contestMetaData) : null}
        </View>
      )
    }
    return <View style={styles.actionsContainer}>{firstCashGameAction()}</View>
  }, [contestMetaData, upSellButtonOneFontSize, upSellButtonTwoFontSize, allContestIsLoading, nextUpsellContest, upSellButtonTwoFontSize, upSellButtonOneFontSize, isWinner, users]);

  useEffect(() => {
    if (isWinner) {
      dispatch(setShowReviewModal(true))
    }
  }, [isWinner]);

  const onPressLeaderBoard = () => {
    navigation.navigate(ROUTE_NAMES.LUDO_TOURNEY_CONTEST_DETAIL_SCREEN, {
      prizePool: tournamentPrizePool,
      entryFee: entryFee,
      firstPrize: firstPrize,
      totalTournamentSpots:  totalTournamentSpots || 0,
      tournamentSpotsAvailable:  currentContest?.tournamentSpotsAvailable > 1 ? tournamentSpotsAvailable : 0,
      totalUserEntries: totalUserEntries,
      totalUserEntriesAvailable: currentContest?.totalUserEntriesAvailable > 1 ? totalUserEntriesAvailable : 0,
      totalGamesPerEntry: totalGamesPerEntry || 0,
      gamesLeft: gamesLeft || 0,
      tournamentEndTime: currentContest?.tournamentEndTime,
      tournamentStartTime: currentContest?.tournamentStartTime,
      contest: currentContest?.tournamentSpotsAvailable > 1 ? contestMetaData : currentContest,
      tournamentRewardStructure: currentContest?.tournamentRewardStructure,
      tournamentTnC: currentContest?.tournamentTnC,
      fromWinnerScreen: true,
      tournamentInstanceId,
      refundScoreThreshold: currentContest?.refundScoreThreshold,
      thresholdRefundAmount: currentContest?.thresholdRefundAmount,
      onContestCardClick: () => updateContestForNextJoinAndJoin(contestMetaData)
    })
  }

  const getExitEventParams = () => {
      return {
        [CL_EVENT_KEY.GAME_ID]: gameId,
        [CL_EVENT_KEY.TABLE_SIZE]: contestMetaData?.size,
        [CL_EVENT_KEY.CONTEST_ID]: contestMetaData?.contestId,
        [CL_EVENT_KEY.CALCULATED_PRIZE_POOL]:
        contestMetaData?.prizePoolPerUser && contestMetaData?.prizePoolPerUser * contestMetaData.size,
        [CL_EVENT_KEY.PRIZE_POOL]:
        contestMetaData?.prizePoolPerUser && contestMetaData?.prizePoolPerUser * contestMetaData?.size,
        [CL_EVENT_KEY.APPROX_ENTRY_FEES]: contestMetaData?.marketingText,
      };
    };

  const onExit = () => {
      buyStarsLogService(CL_EVENT.TC_EXIT_TO_LOBBY_FROM_WINNER_SCREEN, {
        ...getExitEventParams(),
      });
      // resetHC();
      navigation.goBack();
    };

  return (
    <>
      {currentContest?.isTournament ? 
        <TouchableOpacity onPress={onExit} style={styles.crossContainer}>
          <Image source={ImageConstants.CL_CROSS_ICON} style={styles.crossIcon} />
        </TouchableOpacity> 
      : null}
      {isGameScoreDataLoaded && currentContest?.isTournament && 
        currentGameScoreData?.tournamentEntryDetails?.refundScoreThreshold > 0 
        && currentGameScoreData?.tournamentEntryDetails?.thresholdRefundAmount > 0 
        && currentGameScoreData?.points > currentGameScoreData?.tournamentEntryDetails?.refundScoreThreshold ?
          <ImageBackground
              source={ImageConstants.LUDO_TOURNEY_WINNER_CONTAINER}
              style={styles.ludoWinnerContainer}
            >
              <Image source={ImageConstants.LUDO_TOURNEY_WINNER_SPARK} style={styles.ludoInnerContainer} />
              <TouchableOpacity onPress={onExit} style={styles.crossContainer}>
                <Image source={ImageConstants.CL_CROSS_ICON} style={styles.crossIcon} />
              </TouchableOpacity> 
            <Image
              style={styles.ludoWinnerCelebrate}
              resizeMode='contain'
              source={ImageConstants.LUDO_TOURNEY_WINNER_CELEBRATE}
            />
            {tourneyWinnerMessage}
          </ImageBackground>
      : null}
      {showFTUEVideo && videoScreen === 'winner'
        ? (
          <View style={{ position: 'absolute', top: 0, left: 0, flex: 1, height: '100%', width: '100%' }}>
            {/* <FTUEVideoScreen doNotResetFtueVideos /> */}
          </View>
        )
        : 
        currentContest?.isTournament ?
        <View style={styles.tourneyBody}>
          {isGameScoreDataLoaded &&
          currentGameScoreData?.tournamentEntryDetails?.refundScoreThreshold > 0
          && currentGameScoreData?.tournamentEntryDetails?.thresholdRefundAmount > 0 &&
          currentGameScoreData?.points <= currentGameScoreData?.tournamentEntryDetails?.refundScoreThreshold ? 
            <Image
              style={styles.ludoWinnericon}
              resizeMode="contain"
              source={ImageConstants.LUDO_TOURNEY_LOSER_ICON}
            /> : null}
          <View style={styles.ludoMessageContainer}>
            {message}
          </View>
          {isGameScoreDataLoaded ? <CurrentStandingLudo tournamentInstanceId={tournamentInstanceId} tournamentEndTime={currentContest?.tournamentEndTime} tournamentStartTime={currentContest?.tournamentStartTime} graceTime={currentContest?.graceTime} currentGameScoreData={currentGameScoreData} /> : <View style={{height: "24%"}} />}
          <View style={isGameScoreDataLoaded && currentGameScoreData?.points > currentGameScoreData?.tournamentEntryDetails?.refundScoreThreshold ? styles.winnerMiddleContainer : styles.middleContainer} />
          <View style={{bottom: 12,justifyContent: 'center', alignItems: 'center'}}>
          {
            isTournament && (gamesLeft > 0 || currentContest?.totalUserEntriesAvailable >= 1)
              ?
              <>
              {tourneyLoserMessage}
              <View style={styles.entriesContainer}> 
                <Image style={styles.vectorIcon} resizeMode="contain" source={ImageConstants.TOURNEY_STAR_ICON} />
                <Text style={styles.tourneyEntriesLeft}>
                  {
                    gamesLeft > 0
                      ? gamesLeft + ' ' + t('game', { postfix: gamesLeft > 1 ? 's' : '' }) + ' ' + t('left')
                      : t("tc_winner_screen.tourney_entry_left", { current: currentContest?.totalUserEntriesAvailable > 1 ? totalUserEntriesAvailable : 0, postfix: totalUserEntriesAvailable > 1 ? 'ies' : 'y' })
                  }
                </Text>
              </View>
              </>
              : null
          }
          {!allContestIsLoading ? actions : null}
          {
            (currentContest?.totalUserEntriesAvailable > 1 && !gaveOverWithoutGraceTime)
              ? <TouchableOpacity onPress={onPressLeaderBoard}><Text style={[styles.viewLeaderboard, styles.ludoTextClr]}>View Leaderboard</Text></TouchableOpacity>
              : <TouchableOpacity
                  onPress={onExit}
                  style={[styles.exitToLobby, styles.howToPlayFlexBox]}>
                        <Text style={[styles.viewLeaderboard, styles.ludoTextClr]}>
                          Exit to Lobby now
                        </Text>
                </TouchableOpacity>
          }
          </View>
          <KeyboardAvoidingView
            keyboardVerticalOffset={isAndroid() ? 120 : 0}
            enabled
            behavior={isAndroid() ? 'height' : 'padding'}
          >
            <BottomModalWithoutHeight
              isVisible={showLowBalanceModal || showFirstDeposit}
              onCloseBottomModal={onClose}
            >
              {!showFirstDeposit
                ? <LowBalanceModal
                  entryFee={contestMetaData?.entryFee}
                  onButtonPress={onLowBalanceModalPress}
                  walletBalances={walletBalancesRef.current}
                  gameType={GAME_TYPE.CL}
                  bonusPercentage={0}
                />
                : <FirstDeposit onAddCash={onFirstDepositModalPress} />
              }
            </BottomModalWithoutHeight>
          </KeyboardAvoidingView>
        </View>
        :
        <LinearGradient style={styles.body} locations={[0, 1]} colors={['#b9d5ff', '#fff']} useAngle={true} angle={180}>
          <Image
            style={styles.winnericon}
            resizeMode="contain"
            source={isWinner ? isClassicLudo ? ImageConstants.CLASSIC_LUDO_WON : ImageConstants.HC_WON : isClassicLudo ? ImageConstants.CLASSIC_LUDO_LOSS : ImageConstants.HC_LOSS}
          />
          <View style={styles.messageContainer}>
            {message}
          </View>
          <TcWinnersList isClassicLudo={isClassicLudo} isTournament={false} gamesUsed={totalGamesPerEntry - gamesLeft} totalGames={totalGamesPerEntry} />
          {!allContestIsLoading ? actions : null}
          <KeyboardAvoidingView
            keyboardVerticalOffset={isAndroid() ? 120 : 0}
            enabled
            behavior={isAndroid() ? 'height' : 'padding'}
          >
            <BottomModalWithoutHeight
              isVisible={showLowBalanceModal || showFirstDeposit}
              onCloseBottomModal={onClose}
            >
              {!showFirstDeposit
                ? <LowBalanceModal
                  entryFee={contestMetaData?.entryFee}
                  onButtonPress={onLowBalanceModalPress}
                  walletBalances={walletBalancesRef.current}
                  gameType={GAME_TYPE.CL}
                  bonusPercentage={0}
                />
                : <FirstDeposit onAddCash={onFirstDepositModalPress} />
              }
            </BottomModalWithoutHeight>
          </KeyboardAvoidingView>
        </LinearGradient>
      }
    </>
  );
})


export const FetchContestDiscount = (contest: any) => {
  let discountQuantity = 0
  if (isEmpty(contest?.offerList)) {
    discountQuantity = 0;
    return discountQuantity
  }
  if (isEmpty(contest?.offerList?.discountOfferDetails)) {
    discountQuantity = 0;
    return discountQuantity
  }
  discountQuantity = contest?.offerList?.discountOfferDetails[0].offerDetails.offerAmount;
  if (contest?.offerList?.discountOfferDetails[0].offerDetails.isPercentageOffer) {
    const threshold = contest.offerList.discountOfferDetails[0].offerDetails.offerThreshold;
    discountQuantity = (contest?.entryFee * contest?.offerList?.discountOfferDetails[0].offerDetails.offerAmount) / 100;
    discountQuantity = Math.min(threshold, Math.ceil(discountQuantity));
  }
  return discountQuantity
}


const trophyIconHeight = 147
const styles = StyleSheet.create({
  youWon100Typo: {
    textShadowRadius: 2,
    textShadowOffset: {
      width: 0,
      height: 1,
    },
    textShadowColor: "rgba(0, 0, 0, 0.45)",
    justifyContent: "center",
    fontStyle: "italic",
    textAlign: "center",
    alignItems: "center",
  },
  tourneyYouWon100Typo: {
    textShadowRadius: 2,
    textShadowOffset: {
      width: 0,
      height: 1,
    },
    justifyContent: "center",
    fontStyle: "italic",
    textAlign: "center",
    alignItems: "center",
  },
  container: {
    width: "100%",
    maxWidth: SCREEN_HEIGHT * 0.5,
    alignItems: 'center',
  },
  winnericon: {
    width: 142,
    height: trophyIconHeight,
    top: -trophyIconHeight / 2,
    position: 'absolute',
  },
  ludoWinnericon: {
    width: 150,
    height: trophyIconHeight,
    top: -trophyIconHeight / 8,
    position: 'absolute',
  },
  playAgain: {
    fontSize: 14,
    letterSpacing: 1,
    fontWeight: "800",
    fontFamily: "Inter-ExtraBold",
    textAlign: "center",
    color: "#fff",
  },
  playAgainSemiBold: {
    fontFamily: "Inter-SemiBold", fontWeight: "600"
  },
  playagainbutton: {
    borderRadius: 4,
    backgroundColor: "#18b145",
    width: '70%',
    height: 40,
    marginBottom: 40,
    marginTop: 32,
    justifyContent: "center"
  },
  congratulations: {
    fontSize: 15,
    fontWeight: "600",
    fontFamily: "Inter-SemiBold",
    color: "#4a6c8f",
    marginBottom: 10
  },
  youWon100: {
    fontSize: 18,
    fontWeight: "700",
    fontFamily: "Inter-Bold",
    marginTop: -5,
    color: "#051e39",
    textShadowOffset: {
      width: 0,
      height: 1,
    },
    textShadowColor: "rgba(0, 0, 0, 0.45)",
    justifyContent: "center",
    fontStyle: "italic",
  },
  tourneyYouWon100: {
    fontSize: 18,
    fontWeight: FONT_WEIGHT.BOLD,
    fontFamily: "Inter-Bold",
    marginTop: -5,
    color: AppColors.palette.whiteColor,
    textShadowOffset: {
      width: 0,
      height: 1,
    },
    justifyContent: "center",
    fontStyle: "italic",
  },
  crossContainer: {position: 'absolute', left: 30, top: 30, height: 30, width: 30},
  ludoWinnerContainer: {position: 'absolute', top: 0, width: '100%', height: '60%'},
  ludoInnerContainer: {position: 'absolute', width: '100%', height: '50%'},
  ludoWinnerCelebrate: {marginTop: '20%',width: '100%', height: '20%'},
  crossIcon: {height: 30, width: 30},
  tourneyBody: {
    backgroundColor: "transparent",
    alignItems: "center",
    width: "83%",
    bottom: '-20%',
  },
  body: {
    borderRadius: 20,
    borderStyle: "solid",
    borderColor: "rgba(190, 190, 190, 0.3)",
    borderWidth: 1,
    backgroundColor: "transparent",
    alignItems: "center",
    width: "83%",
    bottom: '-18%',
    shadowColor: "rgba(211, 211, 211, 0.5)",
    shadowOffset: {
      width: 0,
      height: 0,
    },
    shadowRadius: 50,
    elevation: 50,
    shadowOpacity: 1
  },
  playAgainCut: {
    textDecorationLine: 'line-through',
    textDecorationStyle: 'solid',
    textDecorationColor: 'red',
  },
  messageContainer: {
    marginTop: 86
  },
  ludoMessageContainer: {
    marginTop: 86
  },
  playCashGameText: {
    marginVertical: 26,
    fontSize: 17,
    lineHeight: 25,
    fontWeight: "500",
    fontFamily: "Lexend-Medium",
    textAlign: "center",
    maxWidth: '63%'
  },
  rejoinCta: {
    backgroundColor: Color.colorForestgreen_200,
    height: 40,
    marginTop: 24,
    width: '71%',
    flexDirection: 'row',
    justifyContent: "center",
    alignItems: 'center',
  },
  ludoRejoinCta: {
    backgroundColor: Color.colorForestgreen_200,
    height: 40,
    marginTop: 10,
    // width: '71%',
    flexDirection: 'row',
    justifyContent: "center",
    alignItems: 'center',
  },
  rejoinCtaAlter: {
    backgroundColor: '#fff',
    height: 40,
    marginTop: 12,
    borderColor: Color.colorForestgreen_200,
    borderWidth: 1,
    alignItems: 'center', justifyContent: 'center'
  },
  ctaShadowBox: {
    shadowColor: "rgba(5, 23, 43, 0.1)",
    borderRadius: Border.br_9xs,
    shadowOpacity: 1,
    elevation: 4,
    shadowRadius: 4,
    shadowOffset: {
      width: 0,
      height: 4,
    },
    alignItems: "center",
  },
  rejoinWithSame: {
    textAlign: "center",
    color: Color.colorWhite,
  },
  copy: {
    alignItems: "center",
    flexDirection: "row",
  },
  refresh: { width: 210, alignItems: 'center', justifyContent: 'center' },
  text8Typo: {
    fontFamily: FontFamily.interSemiBold,
    fontWeight: "600",
    fontSize: FontSize.size_sm,
    textAlign: "center",
    color: Color.colorWhite,
  },
  gS: {
    marginLeft: 4,
    alignItems: "center",
    flexDirection: "row",
  },
  iconLayout: {
    height: 20,
    width: 20,
  },
  text8: {
    marginLeft: 4,
    textAlign: "center",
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
    borderStyle: "solid",
    marginBottom: 33
  },
  text9: {
    marginLeft: 4,
  },
  goldIconParent: {
    marginLeft: 3,
    flexDirection: "row",
  },
  changeParent: {
    justifyContent: "center",
    flexDirection: "row",
  },
  text9Typo: {
    color: Color.colorForestgreen_200,
    textAlign: "center",
    fontFamily: FontFamily.interSemiBold,
    fontWeight: "600",
    fontSize: FontSize.size_sm,
  },
  parentFlexBox: {
    alignItems: "center",
    flexDirection: "row",
    flex: 1
  },
  frameChild: {
    width: 20,
    height: 20,
    marginRight: 5
  },
  entry: {
    fontWeight: "600",
    fontFamily: "Inter-SemiBold"
  },
  text: {
    fontWeight: "700",
    fontFamily: "Inter-Bold"
  },
  ludoDiscountText: {
    fontWeight: "400",
    fontFamily: Typography.interRegular
  },
  ludoText: {
    fontWeight: "700",
    fontFamily: "Inter-Bold"
  },
  entry5Container: {
    fontWeight: "600",
    fontFamily: "Inter-SemiBold",
    color: '#fff',
    minWidth: "100%",
    textAlign: 'center'
  },
  entry5ContainerAlter: {
    color: '#169e3e'
  },
  ellipseParentLeft: {
    paddingLeft: 15,
    justifyContent: 'center',
  },
  ellipseParent: {
    minHeight: 20,
    flexDirection: 'row',
    justifyContent: 'flex-start',
    alignItems: "center",
    flex: 1
  },
  vectorParent: {
    minHeight: 20,
    justifyContent: 'flex-end',
    paddingRight: 30
  },
  frameParent: {
    marginTop: 22,
    width: "100%",
    alignItems: "center",
    flexDirection: "row",
    justifyContent: 'center'
  },
  deckChange1: {
    width: 62,
    height: 28
  },
  deckHasBeen: {
    fontSize: 12,
    fontWeight: "600",
    fontFamily: "Inter-SemiBold",
    color: "#005ab0",
    textAlign: "center",
    marginBottom: 20
  },
  deckChange1Parent: {
    marginTop: 17,
    width: "100%",
    alignItems: "center",
    marginBottom: 20,
    overflow: "hidden"
  },
  actionsContainer: {
    alignItems: "center",
    justifyContent: 'center',
    width: '100%',
    marginTop: 15,
    marginBottom: 40
  },
  viewLeaderboard: {
    fontSize: 14,
    textDecorationLine: 'underline',
    fontFamily: "Inter-SemiBold",
    fontWeight: "600",
    color: "#000",
    marginTop: 8
  },
  textClr: {
    color: "#005ab0",
    textAlign: "center"
  },
  ludoTextClr: {
    color: AppColors.palette.greenBadgeColor,
    textAlign: "center"
  },
  entriesLeft: {
    fontSize: 10,
    fontStyle: "italic",
    fontWeight: "600",
    fontFamily: "Inter-SemiBold",
    color: "#f1b928",
    textAlign: "center",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    width: 161,
    height: 18,
    textShadowColor: "rgba(0, 0, 0, 0.45)",
    textShadowOffset: {
      width: 0,
      height: 1
    },
    textShadowRadius: 2,
    marginBottom: -30,
    marginTop: 10
  },
  middleContainer: {height: "22%"},
  winnerMiddleContainer: {height: "32%"},
  entriesContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  vectorIcon: {
    width: 16,
    height: 16,
    marginRight: 2
  },
  tourneyEntriesLeft: {
    fontSize: 12,
    fontStyle: "italic",
    fontWeight: FONT_WEIGHT.BOLD,
    fontFamily: "Inter-Bold",
    color: AppColors.palette.whiteColor,
    textAlign: "center",
    alignItems: "center",
    justifyContent: "center",
    textShadowColor: "rgba(0, 0, 0, 0.45)",
    textShadowOffset: {
      width: 0,
      height: 1
    },
    textShadowRadius: 2,
    marginLeft: 2,
  },
  howToPlayFlexBox: {
    alignItems: "center",
    justifyContent: 'center',
    flexDirection: "row",
  },
  howToPlay1Typo: {
    marginLeft: 3,
    color: "#1A5391",
    fontFamily: "Inter-SemiBold",
    fontWeight: "600",
    fontSize: 14,
    lineHeight: 15,
  },
  exitToLobbyChild: {
    width: 9,
    height: 9,
    alignSelf: 'center',
    marginTop: -1,
    marginRight: 4,
  },
  exitToLobby1: {
    textAlign: "left",
  },
  exitToLobby: {
  },
  howToPlay1: {
    textAlign: "right",
  },
  howToPlay: {
    width: 102,
  },
  targetScore: {color: AppColors.palette.whiteColor, fontFamily: Typography.interMedium, fontSize: 18, fontWeight: FONT_WEIGHT.MEDIUM, fontStyle: 'italic'},
  targetLoseScore: {color: '#2FF268', fontFamily: Typography.interMedium, fontSize: 16, fontWeight: FONT_WEIGHT.EXTRA_BOLD},
  targetLoseGet: {color: AppColors.palette.whiteColor, fontFamily: Typography.interMedium, fontSize: 16, fontWeight: FONT_WEIGHT.EXTRA_BOLD},
  thirdLoseText: {color: AppColors.palette.whiteColor, fontFamily: Typography.interSemiBold, fontSize: 22, fontWeight: FONT_WEIGHT.BOLD},
  instantRefund: {color: '#2FF268', fontFamily: Typography.interSemiBold, fontSize: 24, fontWeight: FONT_WEIGHT.BOLD, fontStyle: 'italic'},
  thirdText: {color: AppColors.palette.whiteColor, fontFamily: Typography.interSemiBold, fontSize: 24, fontWeight: FONT_WEIGHT.BOLD, fontStyle: 'italic'},
  thresholdContainer: {justifyContent: 'center', alignItems: 'center'},
  gradientLeftRectangle: {
   width: SCREEN_WIDTH,
   justifyContent: 'center',
   alignItems: 'center',
   paddingVertical: 8
  },
  gradientBottomRectangle: {
    width: SCREEN_WIDTH,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 28
   },
  flashIcon: {
    width: 40,
    height: 38,
    marginRight: 16,
    marginTop: 2
  },
});


