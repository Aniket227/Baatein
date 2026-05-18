import { StackActions, useNavigation } from "@react-navigation/core";
import { isEmpty } from "lodash";
import { forwardRef, useCallback, useImperativeHandle, useMemo, useRef, useState } from "react";
import { Image, KeyboardAvoidingView, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import LinearGradient from "react-native-linear-gradient";
import { useDispatch, useSelector } from "react-redux";

import { useEffect } from "react";
import { useTranslation } from "react-i18next";
import { BackHandler } from "react-native";
import { LowBalanceModal } from "../../components/buy-sell";
import { BottomModalWithoutHeight } from "../../components/common/bottom-modal-without-height";
import { isMenaApp, SYMBOLS, WINDOW_HEIGHT, WINDOW_WIDTH } from "../../components/constants/Constants";
import { ImageConstants } from "../../constants/image-constants";
import { ROUTE_NAMES, TRUMP_ROUTE_NAMES } from "../../navigation/constants";
import { GAME_TYPE } from "../../types/walletTypes";
import { INormalTCContest } from "../../types/hcTypes";
import { joinContestNormalTC } from "../../redux/actions/normal-tc/normal-tc-match-making/normal-tc-match-making-action";
import { getNormalTCPlayersForContest } from "../../redux/actions/normal-tc/normal-tc-get-player-cards/normal-tc-get-player-cards-actions";
import { RootState } from "../../store";
import { buyStarsLogService } from "../../services/analyticsService";
import { TC_V4_EVENT_KEY, TRUMP_EVENT_KEY } from "../../services/analyticsService/trump-event-constants";
// import FTUEVideoScreen from "../../trump/screens/ftue-video-screen";
import { isAndroid } from "../../utils/common";
import { ResetTableLevelLiveData, ResetTableLevelStaticData, resetGameState } from "../normal-tc-redux/actions";
import { TCV4GameSubscriber } from "../service/normal-tc-realtime-game-data-subscriber";
import CurrentStanding from "./current-tournament-standing";
import { StreakComponent } from "./StreakComponent";
import WinnersList from "./WinnersList";
import { scale360Width } from "../../utils/normalize-styles";
import { palette } from "../../theme/palette";
import { FirstDeposit } from "../../components/buy-sell/deposite-first-time-modal";
import { setSelectedGame, setShowReviewModal } from "../../store/slices";
import { SUPPORTED_BOTTOM_TABS } from "../../store/slices";
// import Bugsnag from "@bugsnag/react-native";

const Body = forwardRef((props: any, ref: any) => {
  const { t } = useTranslation();
  const navigation = useNavigation();
  const dispatch = useDispatch();
  const { showFTUEVideo, videoScreen } = useSelector((state: RootState) => state.trumpFTUE);
  const { users, winnings } = useSelector((state: RootState) => state.nTCLiveGameReducer);
  const { authUid } = useSelector((state: RootState) => state.user);
  const { contestId } = useSelector((state: RootState) => state.normalTCMatchMakingData);
  const { normalTCAllContestCategories, normalTCAllContests, normalTCSelectedFormatId } = useSelector((state: RootState) => state.normaTCAllContests);
  const { walletBalances } = useSelector((state: RootState) => state.wallet);
  const tableId = useSelector((state: RootState) => state.nTCStaticDataReducer?.tableId) || ''
  const [showFirstDeposit, setShowFirstDeposit] = useState(false);

  const [isFundAdded, setIsFundAdded] = useState(false);
  const [showLowBalanceModal, setShowLowBalanceModal] = useState(false);
  const [isContestJoined, setIsContestJoined] = useState(false);
  const [upSellButtonOneFontSize, setUpSellButtonOneFontSize] = useState<number>(styles.playAgain.fontSize)
  const [upSellButtonTwoFontSize, setUpSellButtonTwoFontSize] = useState<number>(styles.playAgain.fontSize)

  const contestIdForNextJoin = useRef<number>(0);
  const contestOfferListForNextJoin = useRef<any>(null);
  const walletBalancesRef = useRef(walletBalances)


  const contestMetaData = useMemo(() => {
    if (contestId) {
      const contestCategoryIds = Object.keys(normalTCAllContests[normalTCSelectedFormatId]);
      for (var i = 0; i < contestCategoryIds.length; i++) {
        const contests: INormalTCContest[] = normalTCAllContests[normalTCSelectedFormatId][contestCategoryIds[i]];
        if (!isEmpty(contests)) {
          for (var j = 0; j < contests.length; j++) {
            if (contests[j].contestId === contestId) {
              return contests[j];
            }
          }
        }
      }
    }
    return undefined;
  }, [contestId, normalTCAllContests, normalTCSelectedFormatId]);

  useEffect(() => {
    const backHandler = BackHandler.addEventListener('hardwareBackPress', () => {
      resetNTC();
      return false;
    });
    return () => {
      backHandler.remove();
    }
  }, []);

  useEffect(() => {
    walletBalancesRef.current = walletBalances
  }, [walletBalances, walletBalances.deposit, walletBalances.withdrawal, walletBalances.cashBonusAmount])

  const {
    entryFee,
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
    latestEntryScore
  } = contestMetaData || {}


  const isFreeContest = contestMetaData?.marketingText === '0.0';
  const isWinner = winnings && winnings[authUid]
  const message = useMemo(() => isWinner || isTournament
    ? [
      < Text style={[styles.congratulations, styles.youWon100Typo]} >
        {!isTournament ? t('tc_winner_screen.isWinner.title') : ''}
      </Text>,
      <Text style={[styles.youWon100, styles.youWon100Typo, isTournament ? { marginTop: -30 } : {}]}>
        {
          isTournament
            ? totalUserEntriesAvailable > 0 || gamesLeft > 0
              ? gamesLeft === 0
                ? t('tc_winner_screen.isWinner.tournament_title_games_finished')
                : isWinner
                  ? t('tc_winner_screen.isWinner.tournament_title_games_pending')
                  : t('tc_winner_screen.isLoser.tournament_title_games_pending')
              : t('tc_winner_screen.tournament_title_entries_finished')
            : t('tc_winner_screen.isWinner.message') + ' ' + (isMenaApp ? '' : SYMBOLS.RUPEES) + (
              Number(Number(winnings[authUid]).toFixed(0)) == winnings[authUid]
                ? Number(winnings[authUid]).toFixed(0)
                : Number(winnings[authUid]).toFixed(2)
            )
        }
      </Text>
    ]
    : <Text style={[styles.youWon100, styles.youWon100Typo]}>
      {t('tc_winner_screen.isLoser.title')}
    </Text>, [winnings])

  const resetNTC = () => {
    dispatch(ResetTableLevelLiveData());
    dispatch(ResetTableLevelStaticData());
    dispatch(resetGameState());
    TCV4GameSubscriber.removeAllSubscriptions();
  };

  const getExitEventParams = () => {
    return {
      [TRUMP_EVENT_KEY.TABLE_SIZE]: contestMetaData?.size,
      [TRUMP_EVENT_KEY.CONTEST_ID]: contestMetaData?.contestId,
      [TRUMP_EVENT_KEY.TABLE_PLAYER_COUNT]: Object.keys(users).length,
      [TRUMP_EVENT_KEY.CALCULATED_PRIZE_POOL]:
        contestMetaData?.prizePoolPerUser && contestMetaData?.prizePoolPerUser * Object.keys(users).length,
      [TRUMP_EVENT_KEY.PRIZE_POOL]:
        contestMetaData?.prizePoolPerUser && contestMetaData?.prizePoolPerUser * contestMetaData?.size,
      [TRUMP_EVENT_KEY.APPROX_ENTRY_FEES]: contestMetaData?.marketingText,
      gameId: tableId
    };
  };
  useImperativeHandle(ref, () => {
    return {
      exit: () => {
        let isFreeContestOver = false
        if ((!isEmpty(contestMetaData) && !isFreeContest) || (isFreeContest && contestMetaData?.noOfFreeContestAvailable > 1))
          isFreeContestOver = false
        else if (isFreeContest && contestMetaData?.noOfFreeContestAvailable <= 1)
          isFreeContestOver = true

        buyStarsLogService(TC_V4_EVENT_KEY.TC_EXIT_TO_LOBBY_FROM_WINNER_SCREEN, {
          ...getExitEventParams(),
          [TRUMP_EVENT_KEY.FREE_CONTEST_OVER]: isFreeContestOver,
        });
        dispatch(setSelectedGame(SUPPORTED_BOTTOM_TABS.NORMAL_TC.toString()));
        resetNTC();
        try {
          navigation.dispatch(
            StackActions.replace(ROUTE_NAMES.DRAWER_NAVIGATOR)
          )
        } catch (error) {
          // Bugsnag.notify(error)
          navigation.goBack();
        }
      }
    }
  })

  const getFirstContest = useMemo(() => {
    const contestCategories = Object.keys(normalTCAllContests ? normalTCAllContests[normalTCSelectedFormatId] : {}).sort((a: string, b: string) => {
      if (normalTCAllContestCategories[parseInt(a)].priority > normalTCAllContestCategories[parseInt(b)].priority) {
        return 1;
      }
      return -1;
    });
    let i = 0;
    while (true) {
      const contestsForCategory = normalTCAllContests && contestCategories[i] ? normalTCAllContests[normalTCSelectedFormatId][parseInt(contestCategories[i])] : [];
      const isFreeContest = contestsForCategory && contestsForCategory[0]?.marketingText === '0.0';
      if (!isFreeContest) {
        break;
      }
      i++;
    }
    const allContestsForACategory = [...(normalTCAllContests && contestCategories[i] ? normalTCAllContests[normalTCSelectedFormatId][parseInt(contestCategories[i])] : [])].sort((a, b) => {
      if (a.priorityOrder > b.priorityOrder) {
        return 1;
      }
      return -1;
    });
    return allContestsForACategory[0];
  }, [normalTCAllContests, normalTCSelectedFormatId, normalTCAllContestCategories]);

  const nextUpsellContest = useMemo(() => {
    let nextUpsellFound: boolean = false
    if (!!normalTCAllContests) {
      let allContestListFlatten: any[] = []
      for (let categoriesWiseContests of Object.values(normalTCAllContests)) {
        allContestListFlatten = allContestListFlatten.concat(...Object.values(categoriesWiseContests))
      }
      allContestListFlatten.sort((a, b) => a?.entryFee - b?.entryFee)
      let i = 0;

      if (contestMetaData?.offerList) {
        const currentStreakOfferId = contestMetaData?.offerList?.discountOfferDetails
          ? contestMetaData?.offerList?.discountOfferDetails[0]?.offerDetails?.streakOfferId
          : null
        while (true) {
          const contest = allContestListFlatten[i]
          if (!contest) break;
          if(contest?.tcContestCategoryId ===  contestMetaData?.tcContestCategoryId){
            const streakOfferId = contest?.offerList?.discountOfferDetails
              ? contest?.offerList?.discountOfferDetails[0]?.offerDetails?.streakOfferId
              : null

            const notFound = contest?.entryFee <= contestMetaData?.entryFee
              || !contest?.discountQuantity || currentStreakOfferId !== streakOfferId
            if (!notFound) {
              nextUpsellFound = true;
              break;
            }
          }
          i++;
        }
      }
      else {
        while (true) {
          const contest = allContestListFlatten[i]
          if (!contest) break;
          if(contest?.tcContestCategoryId ===  contestMetaData?.tcContestCategoryId){
            const notFound = contest?.entryFee <= contestMetaData?.entryFee  || contest?.tcContestCategoryId !==  contestMetaData?.tcContestCategoryId;
            if (!notFound) {
              nextUpsellFound = true;
              break;
            }
          }
          i++;
        }
      }
      return nextUpsellFound ? allContestListFlatten[i] : null
    }
    return null
  }, [normalTCAllContests, contestMetaData])

  const joinGame = () => {
    resetNTC();
    navigation.dispatch(
      StackActions.replace(TRUMP_ROUTE_NAMES.TRUMP_GAME_PLAY_SCREENV4)
    );
    if (contestIdForNextJoin.current > 0) {
      if (contestOfferListForNextJoin.current)
        dispatch(joinContestNormalTC(contestIdForNextJoin.current, contestMetaData?.totalRounds,  contestOfferListForNextJoin.current));
      else dispatch(joinContestNormalTC(contestIdForNextJoin.current, contestMetaData?.totalRounds));
      dispatch(getNormalTCPlayersForContest(contestIdForNextJoin.current));
    }
  }

  const firsDepositRef = useRef(false)

  useEffect(() => {
    const available =
    walletBalancesRef.current.deposit +
    walletBalancesRef.current.withdrawal +
    walletBalancesRef.current.cashBonusAmount;
    const isAmountSufficient: boolean =
      available >= Number(contestMetaData?.entryFee - !contestMetaData?.discountQuantity);
    if (walletBalancesRef.current?.isDepositor && firsDepositRef.current === true && isAmountSufficient) {
      firsDepositRef.current = false
      joinGame()
    }
  }, [walletBalancesRef.current?.isDepositor])

  const onFirstDepositModalPress = () => {
    setShowFirstDeposit(false);
    firsDepositRef.current = true
    navigation.navigate(ROUTE_NAMES.ADD_FUNDS_SCREEN, {
      amountNeeded: Number(contestMetaData?.entryFee - !contestMetaData?.discountQuantity),
      comingFrom: TRUMP_ROUTE_NAMES.TRUMP_GAME_PLAY_SCREENV4,
      defaultAmount: Number(contestMetaData?.entryFee - !contestMetaData?.discountQuantity)
    });
  };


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

  const onJoinNextGame = (contestData: any) => {
    if (isContestJoined) {
      return;
    }
    const isUpsellJoin = contestData?.contestId !== contestMetaData?.contestId
    buyStarsLogService(isUpsellJoin ? TC_V4_EVENT_KEY.UPSELL_JOIN_CLICKED : TC_V4_EVENT_KEY.REGOIN_CLICKED, getExitEventParams());
    if (!contestMetaData) {
      resetNTC();
      navigation.dispatch(StackActions.pop(2));
      return;
    }
    setIsContestJoined(true);

    const isNextContestFree = contestData.marketingText === '0.0';

    contestIdForNextJoin.current = contestData.contestId;
    contestOfferListForNextJoin.current = contestData.offerList
    const priceForJoin = isNextContestFree ? 0 : contestData?.entryFee;
    const bonusPercentage = contestData?.subscriptionBonusPercentage > 0 ? contestData?.subscriptionBonusPercentage : contestData?.bonusPercentage || 0;
    const gameBonusUsableForEntryFee = (priceForJoin * (bonusPercentage || 0)) / 100;
    const gameBonusUsable =
      gameBonusUsableForEntryFee > walletBalancesRef.current.gameBonusAmount ? walletBalancesRef.current.gameBonusAmount : gameBonusUsableForEntryFee;
    const available = isMenaApp ? walletBalancesRef.current.coins : walletBalancesRef.current.deposit + walletBalancesRef.current.withdrawal + walletBalancesRef.current.cashBonusAmount + gameBonusUsable;
    if (priceForJoin > available) {
      if (contestData?.isTournament && contestData.gamesLeft === 0) {
        setShowLowBalanceModal(true);
        return;
    }
    if (!contestData?.isTournament) {
        setShowLowBalanceModal(true);
        return;
        }
        }
    else if (contestData?.entryFee > 0 && !walletBalancesRef.current.isDepositor) {
        setShowFirstDeposit(true);
        return
        }
    joinGame();
  };
  const actions = useCallback(() => {

    const prepareButton = (contestThings: any, secondary?: boolean) => {
      const { entryFee, discountQuantity, prizePoolPerUser, size, multiplier, marketingText } = contestThings || {}
      const messageAgain = contestMetaData?.contestId === contestThings?.contestId ? t('again') + ' ' : ''
      const entryFees = entryFee > 0 && multiplier === 0 ? entryFee : parseFloat(marketingText || 0)
      return <>
        {entryFees ?
          isTournament && !discountQuantity && gamesLeft > 0
          ?  
            <TouchableOpacity onLayout={upsellButtonOnLayout} style={[styles.playagainbutton, secondary && nextUpsellContest ? styles.dimmedButton : null]} onPress={() => onJoinNextGame(contestThings)}>
                <Text style={[styles.playAgain, styles.playAgainSemiBold]}>{t('tc_winner_screen.again')}</Text>
              </TouchableOpacity>
            : !discountQuantity
              ? 
                <TouchableOpacity onLayout={upsellButtonOnLayout} style={[styles.playagainbutton, secondary && nextUpsellContest ? styles.dimmedButton : null]} onPress={() => onJoinNextGame(contestThings)}>
                  <Text allowFontScaling
                    onTextLayout={(nativeEvent: any) => upsellButtonOnTextLayout(nativeEvent, setUpSellButtonOneFontSize)}
                    maxFontSizeMultiplier={1}
                    adjustsFontSizeToFit={true}
                    numberOfLines={1}
                    style={[styles.playAgain, { fontSize: upSellButtonOneFontSize }]}
                  >
                    <Text style={[styles.playAgainSemiBold]}>
                      Play {messageAgain}with {SYMBOLS.RUPEES}{parseFloat(entryFees.toFixed(1))}
                      {isTournament
                        ? null
                        : <>
                          <Text style={[styles.playAgainSemiBold, { color: "white" }]}> | </Text>
                          <Text style={styles.playAgainSemiBold}>{t('do_win')}</Text> {SYMBOLS.RUPEES}{parseFloat((prizePoolPerUser * size).toFixed(2))}
                        </>
                      }
                    </Text>
                  </Text>
                </TouchableOpacity >
              : 
                <TouchableOpacity onLayout={upsellButtonOnLayout} style={[styles.playagainbutton, secondary && nextUpsellContest ? styles.dimmedButton : null]} onPress={() => onJoinNextGame(contestThings)}>
                  {
                    entryFees === 0
                      ? <Text style={[styles.playAgain, styles.playAgainSemiBold]}>{t('tc_winner_screen.again')}</Text>
                      : <Text adjustsFontSizeToFit={true}
                        onTextLayout={(nativeEvent: any) => upsellButtonOnTextLayout(nativeEvent, setUpSellButtonTwoFontSize)}
                        allowFontScaling
                        numberOfLines={1}
                        style={[styles.playAgain, { fontSize: upSellButtonTwoFontSize, flexShrink: 1 }]}
                      >
                        <Text style={styles.playAgainSemiBold}>{t('play_with')}
                          {' '}<Text style={styles.playAgainCut}>₹{entryFee}</Text></Text> ₹{entryFee - discountQuantity}
                        {
                          isTournament
                            ? null
                            : <>
                              <Text style={[styles.playAgainSemiBold, { color: "white" }]}> | </Text>
                              <Text style={styles.playAgainSemiBold}>{t('do_win')}</Text> ₹{prizePoolPerUser * size}
                            </>
                        }
                      </Text>
                  }
                </TouchableOpacity >
          : null
        }
      </>
    }

    if (isFreeContest) {
      if (isTournament) {
        if (gamesLeft > 0 || totalUserEntriesAvailable > 0) {
          return <>
            {<TouchableOpacity style={styles.playagainbutton} onPress={() => onJoinNextGame(contestMetaData)}>
                <Text style={styles.playAgain}>{t('tc_winner_screen.again')}</Text>
              </TouchableOpacity >
            }
          </>
        } else return null
      } else if (contestMetaData?.noOfFreeContestAvailable > 1) {
        return <>
          {isWinner && nextUpsellContest ? prepareButton(nextUpsellContest) : null}
          {<TouchableOpacity style={styles.playagainbutton} onPress={() => onJoinNextGame(contestMetaData)}>
              <Text style={styles.playAgain}>{t('tc_winner_screen.again')}</Text>
            </TouchableOpacity >
          }
        </>
      }
    }
    if (isFreeContest && contestMetaData?.noOfFreeContestAvailable <= 1 && !isTournament) {
      return <>
        <Text allowFontScaling style={styles.playCashGameText}>
          <Text style={{ color: '#FFFFDC' }}>{t('tc_winner_screen.ready_to_win_big')}{'\n'}</Text>
          <Text style={{ color: '#FDD359' }}>{t('tc_winner_screen.join_cash_game')}</Text>
        </Text>
        {prepareButton(getFirstContest)}
      </>
    }
    return isTournament
      ? gamesLeft == 0 && totalUserEntriesAvailable == 0
        ? null
        : prepareButton(contestMetaData)
      : isWinner
        ? <>
          {nextUpsellContest ? prepareButton(nextUpsellContest) : null}
          {prepareButton(contestMetaData, true)}
        </>
        : <>
          {prepareButton(contestMetaData)}
          {nextUpsellContest && nextUpsellContest?.discountQuantity ? prepareButton(nextUpsellContest, true) : null}
        </>


  }, [upSellButtonOneFontSize, upSellButtonTwoFontSize, contestMetaData, isFreeContest, isWinner, nextUpsellContest, getFirstContest])

  const onClose = () => {
    setIsContestJoined(false);
    setShowLowBalanceModal(false);
  }

  const handleAddFundTransaction = () => {
    setIsFundAdded(true);
  };

  const onLowBalanceModalPress = () => {
    const priceForJoin = contestMetaData?.entryFee || 0;
    const availableBalanceForJoin = walletBalancesRef.current.deposit + walletBalancesRef.current.withdrawal + walletBalancesRef.current.cashBonusAmount;
    const requiredAmount: number = Math.ceil(priceForJoin - availableBalanceForJoin);
    setShowLowBalanceModal(false);
    navigation.navigate(ROUTE_NAMES.ADD_FUNDS_SCREEN, {
      amountNeeded: requiredAmount,
      defaultAmount: requiredAmount,
      comingFrom: ROUTE_NAMES.BUY_AND_SELL_SCREEN,
      handleAddFundTransaction: handleAddFundTransaction,
    });
  };
  const onPressLeaderBoard = () => {
    navigation.navigate(ROUTE_NAMES.TOURNEY_CONTEST_DETAIL_SCREEN, {
      prizePool: tournamentPrizePool,
      entryFee: entryFee,
      firstPrize: firstPrize,
      totalTournamentSpots: totalTournamentSpots,
      tournamentSpotsAvailable: tournamentSpotsAvailable,
      totalUserEntries: totalUserEntries,
      totalUserEntriesAvailable: totalUserEntriesAvailable,
      totalGamesPerEntry: totalGamesPerEntry,
      gamesLeft: gamesLeft,
      tournamentEndTime: tournamentEndTime,
      tournamentStartTime: tournamentStartTime,
      contest: contestMetaData,
      tournamentRewardStructure: tournamentRewardStructure,
      tournamentTnC: tournamentTnC,
      fromWinnerScreen: true,
      tournamentInstanceId,
      onContestCardClick: () => onJoinNextGame(contestMetaData)
    })
  }

  const winIcon = isMenaApp ? ImageConstants.TC_MENA_WIN_ICON : ImageConstants.WINNER_ICON
  const missedIcon = isMenaApp ? ImageConstants.TC_MENA_MISSED_ICON : ImageConstants.LOOSER_ICON
  const linearColors = isMenaApp ? ['#362350', '#453459'] : ["#615149", "#322A26", "#1E1814"]
  const linearLocations = isMenaApp ? [0, 1] : [0, 0.35, 1]

  useEffect(() => {
    if (isWinner) {
      dispatch(setShowReviewModal(true))
    }
  }, [isWinner]);

  return (
    <>
      <Image
        style={styles.winnericon}
        resizeMode="cover"
        source={isTournament ? ImageConstants.TOURNEY_WINNER_ICON : isWinner ? winIcon : missedIcon}
      />
      <LinearGradient
        style={styles.body}
        locations={linearLocations}
        colors={linearColors}
        useAngle={true}
        angle={180}
      >

        <View style={styles.messageContainer}>
          {message}
        </View>
        <WinnersList isTournament={isTournament} gamesUsed={totalGamesPerEntry - gamesLeft} totalGames={totalGamesPerEntry} />
        {
          isTournament
            ? <CurrentStanding latestEntryScore={latestEntryScore} tournamentInstanceId={tournamentInstanceId} gamesUsed={totalGamesPerEntry - gamesLeft} totalGames={totalGamesPerEntry} />
            : null
        }
        <StreakComponent />
        {
          isTournament && (gamesLeft > 0 || totalUserEntriesAvailable > 0)
            ? <Text style={styles.entriesLeft}>
              {
                gamesLeft > 0
                  ? gamesLeft + ' ' + t('game', { postfix: gamesLeft > 1 ? 's' : '' }) + ' ' + t('left')
                  : t("tc_winner_screen.entry_left", { current: totalUserEntriesAvailable, total: totalUserEntries, postfix: totalUserEntriesAvailable > 1 ? 'ies' : 'y' })
              }
            </Text>
            : null
        }
        {actions()}
        {
          isTournament
            ? <TouchableOpacity onPress={onPressLeaderBoard}><Text style={[styles.viewLeaderboard, styles.textClr]}>View Leaderboard</Text></TouchableOpacity>
            : null
        }
      </LinearGradient>

      <KeyboardAvoidingView
        keyboardVerticalOffset={isAndroid() ? 120 : 0}
        enabled
        behavior={isAndroid() ? 'height' : 'padding'}
      >
        <BottomModalWithoutHeight
          isVisible={showLowBalanceModal || showFirstDeposit}
          onCloseBottomModal={onClose}
        >
          {
            !showFirstDeposit
              ? <LowBalanceModal
                entryFee={contestMetaData?.entryFee}
                onButtonPress={onLowBalanceModalPress}
                walletBalances={walletBalancesRef.current}
                gameType={GAME_TYPE.TC}
                bonusPercentage={0}
              />
              : <FirstDeposit onAddCash={onFirstDepositModalPress} />
          }
        </BottomModalWithoutHeight >
      </KeyboardAvoidingView >
      {/* {
        showFTUEVideo && videoScreen === 'winner'
          ? (
            <View style={{ position: 'absolute', top: 0, left: 0, flex: 1, height: '100%', width: '100%', zIndex: 101 }}>
              <FTUEVideoScreen doNotResetFtueVideos />
            </View>
          )
          : null
      } */}
    </>
  );
})


const trophyIconHeight = 147
const styles = StyleSheet.create({
  coinIconStyle: {
    height: scale360Width(13),
    width: scale360Width(13),
    marginHorizontal: 3
  },
  buttonCustomStyle: { width:280, marginVertical: 10 },
  buttonCustomStyleBig: { width:280, marginVertical: 10 },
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
  winnericon: {
    width: 142,
    height: trophyIconHeight,
    top: 0.2 * WINDOW_HEIGHT - trophyIconHeight / 2,
    position: 'absolute',
    zIndex: 100
  },
  playAgain: {
    fontSize: 14,
    fontWeight: "800",
    fontFamily: "Inter-ExtraBold",
    color: "#fff",
    textAlign: 'center'
  },
  playAgainSemiBold: {
    fontFamily: "Inter-SemiBold", fontWeight: "600", color: palette.whiteColor
  },
  playAgainCut: {
    textDecorationLine: 'line-through',
    color: "#dbdbdb"
  },
  playagainbutton: {
    flexDirection: 'row',
  borderRadius: 4,
  backgroundColor: "#18b145",
  height: 40,
  marginTop: 10,
  marginHorizontal: 5,
  justifyContent: "center",
  alignItems: 'center',
  paddingHorizontal: 5,
  overflow: 'hidden',
  alignSelf: 'center'
  },
  dimmedButton: { backgroundColor: 'rgba(24, 177, 69, 0.2)', borderColor: "#18b145", borderWidth: 1 },
  congratulations: {
    fontSize: 15,
    fontWeight: "600",
    fontFamily: "Inter-SemiBold",
    color: "#f1b928",
    marginHorizontal: 10
  },
  youWon100: {
    fontSize: 24,
    fontWeight: "700",
    fontFamily: "Inter-Bold",
    marginTop: -5,
    color: "#fff",
    textShadowOffset: {
      width: 0,
      height: 1,
    },
    textShadowColor: "rgba(0, 0, 0, 0.45)",
    justifyContent: "center",
    fontStyle: "italic",
  },
  body: {
    borderRadius: 20,
    borderStyle: "solid",
    borderColor: "#f4d38e",
    borderWidth: 2,
    backgroundColor: "transparent",
    alignItems: "center",
    width: "83%",
    top: '20%',
    shadowColor: "rgba(211, 211, 211, 0.5)",
    shadowOffset: {
      width: 0,
      height: 0,
    },
    shadowRadius: 50,
    elevation: 50,
    shadowOpacity: 1,
    paddingBottom: 5
  },
  messageContainer: {
    marginTop: 86
  },
  playCashGameText: {
    marginTop: 26,
    fontSize: 17,
    lineHeight: 25,
    fontWeight: "500",
    fontFamily: "Lexend-Medium",
    textAlign: "center",
    maxWidth: '63%'
  },
  viewLeaderboard: {
    fontSize: 14,
    textDecorationLine: 'underline',
    fontFamily: "Inter-SemiBold",
    fontWeight: "600",
    color: "#fff",
    marginTop: 8
  },
  textClr: {
    color: "#fff",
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
    marginBottom: -10,
    marginTop: 10
  }
});

export default Body;

