import { StackActions, useIsFocused, useNavigation } from '@react-navigation/core';
import { isEmpty } from 'lodash';
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { BackHandler, FlatList, Image, ImageBackground, KeyboardAvoidingView, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import FastImage from '@d11/react-native-fast-image';
import { batch, useDispatch, useSelector } from 'react-redux';
import { LowBalanceModal } from '../../components/buy-sell';
import { BottomModalWithoutHeight } from '../../components/common/bottom-modal-without-height';
import { GradientWrapper } from '../../components/common/gradient-wrapper'
import { EARN_PER_QUESTION, HIT_SLOP, SCREEN_HEIGHT, SCREEN_WIDTH, SYMBOLS, WINDOW_HEIGHT, WINDOW_WIDTH } from '../../components/constants/Constants';
import { ImageConstants } from '../../constants/image-constants';
import { ROUTE_NAMES, TRUMP_ROUTE_NAMES } from '../../navigation/constants';
import { GAME_TYPE } from '../../types/walletTypes';
import { joinContestNormalTC, resetNormalTCMatchMaking } from '../../redux/actions/normal-tc/normal-tc-match-making/normal-tc-match-making-action';
// import { INormalTCContest } from '../../redux/actions/normal-tc/normal-tc-all-contests/normal-tc-all-contests-action-types';
import { getNormalTCPlayersForContest } from '../../redux/actions/normal-tc/normal-tc-get-player-cards/normal-tc-get-player-cards-actions';
import { RootState, useAppDispatch } from '../../store';
import { buyStarsLogService } from '../../services/analyticsService';
import { TC_V4_EVENT_KEY, TRUMP_EVENT_KEY } from '../../services/analyticsService/trump-event-constants';
import { AppColors } from '../../theme/colors';
import { palette } from '../../theme/palette';
import { FONT_WEIGHT } from '../../theme/typography';
import { isAndroid, rupeeFormatter } from '../../utils/common';
import { resetGameState, ResetTableLevelLiveData, ResetTableLevelStaticData } from '../normal-tc-redux/actions';
import { TCV4GameSubscriber } from '../service/normal-tc-realtime-game-data-subscriber';
import { INormalTCContest } from '../../types/hcTypes';

export interface IUserWinningsScore {
  rank: number;
  username: string;
  score: number | undefined;
  winnings: number | undefined;
  name: string;
}

export const NTCGameWinnerScreen = () => {
  const navigation = useNavigation();
const dispatch = useAppDispatch()
  const contestId = useSelector((state: RootState) => state.normalTCMatchMakingData.contestId);
  const { normalTCAllContestCategories, normalTCAllContests, normalTCSelectedFormatId } = useSelector(
    (state: RootState) => state.normaTCAllContests
  );
  const { users, winnings } = useSelector((state: RootState) => state.nTCLiveGameReducer);
  const { RANK_1, RANK_2, RANK_3 } = ImageConstants;
  const authUid = useSelector((state: RootState) => state.user.authUid);

  const tableId = useSelector((state: RootState) => state.nTCStaticDataReducer?.tableId) || ''

  const [showLowBalanceModal, setShowLowBalanceModal] = useState(false);
  const [isFundAdded, setIsFundAdded] = useState(false);
  const contestIdForNextJoin = useRef<number>(0);
  const contestOfferListForNextJoin = useRef<any>(null);
  const isFocused = useIsFocused();

  const isRejoinDisable = useRef(false);

  useEffect(() => {
    if (isFocused) {
      isRejoinDisable.current = false;
    }
  }, [isFocused])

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

  const isFreeContest = contestMetaData?.marketingText === '0.0';
  const walletBalances = useSelector((state: RootState) => state.wallet.walletBalances);

  const getFirstContest = useMemo(() => {
    const contestCategories = Object.keys(normalTCAllContests[normalTCSelectedFormatId]).sort((a: string, b: string) => {
      if (normalTCAllContestCategories[parseInt(a)].priority > normalTCAllContestCategories[parseInt(b)].priority) {
        return 1;
      }
      return -1;
    });
    let i = 0;
    while (true) {
      const contestsForCategory = normalTCAllContests[normalTCSelectedFormatId][parseInt(contestCategories[i])];
      const isFreeContest = contestsForCategory[0]?.marketingText === '0.0';
      if (!isFreeContest) {
        break;
      }
      i++;
    }
    const allContestsForACategory = [ ...normalTCAllContests[normalTCSelectedFormatId][parseInt(contestCategories[i])]].sort((a, b) => {
      if (a.priorityOrder > b.priorityOrder) {
        return 1;
      }
      return -1;
    });
    return allContestsForACategory[0];
  }, [normalTCAllContests, normalTCSelectedFormatId, normalTCAllContestCategories]);

  const joinGame = () => {
    resetNTC();
    navigation.goBack();
    navigation.navigate(TRUMP_ROUTE_NAMES.TRUMP_GAME_PLAY_SCREENV4);
    if (contestIdForNextJoin.current > 0) {
      if (contestOfferListForNextJoin.current)
        dispatch(joinContestNormalTC(contestIdForNextJoin.current, contestMetaData?.totalRounds, contestOfferListForNextJoin.current));
      else dispatch(joinContestNormalTC(contestIdForNextJoin.current, contestMetaData?.totalRounds));
      dispatch(getNormalTCPlayersForContest(contestIdForNextJoin.current));
    }
  }

  useEffect(() => {
    dispatch(resetNormalTCMatchMaking());
    TCV4GameSubscriber.removeAllSubscriptions();
    dispatch(ResetTableLevelStaticData());
    dispatch(ResetTableLevelLiveData());
    dispatch(resetGameState());
    const  backButtonHandler = BackHandler.addEventListener('hardwareBackPress', () => {
      resetNTC();
      return false;
    });
    return () => {
      backButtonHandler.remove()
    };
  }, []);

  useEffect(() => {
    if (isFreeContest && contestMetaData?.noOfFreeContestAvailable > 1) {
    }
  }, [isFreeContest]);

  useEffect(() => {
    const available = walletBalances.deposit + walletBalances.withdrawal + walletBalances.cashBonusAmount;
    const isAmountSufficient: boolean = available >= Number(contestMetaData?.entryFee);
    if (isFundAdded && isAmountSufficient) {
      setIsFundAdded(false);
      joinGame();
    }
  }, [isFundAdded, walletBalances]);

  const handleAddFundTransaction = useCallback(() => {
    setIsFundAdded(true);
  },[]);

  const onLowBalanceModalPress = () => {
    const priceForJoin = contestMetaData?.entryFee || 0;
    const availableBalanceForJoin = walletBalances.deposit + walletBalances.withdrawal + walletBalances.cashBonusAmount;
    const requiredAmount: number = Math.ceil(priceForJoin - availableBalanceForJoin);
    setShowLowBalanceModal(false);
    // navigation.navigate(ROUTE_NAMES.ADD_FUNDS_SCREEN, {
    //   amountNeeded: requiredAmount,
    //   defaultAmount: requiredAmount,
    //   comingFrom: ROUTE_NAMES.BUY_AND_SELL_SCREEN,
    //   handleAddFundTransaction: handleAddFundTransaction,
    // });
  };

  const scoreSorter = (a: IUserWinningsScore, b: IUserWinningsScore) => {
    if (a.winnings !== undefined && b.winnings !== undefined) {
      if (a.winnings === b.winnings) {
        if (a.username === 'YOU') return -1;
        else if (b.username === 'YOU') return 1;
        else return 0;
      } else {
        return b.winnings - a.winnings;
      }
    }
    return 0;
  };

  const getUsersFinalScoreList = (): IUserWinningsScore[] => {
    if (!isEmpty(users)) {
      let usersFinalScoreList = [];
      for (let [key, value] of Object.entries(users)) {
        usersFinalScoreList.push({
          rank: -1,
          username: key === "right" ? 'YOU' : value?.displayName,
          score: value?.score,
          winnings: winnings && value?.userId ? winnings[value?.userId] : 0,
          name: value?.userId,
        });
      }
      usersFinalScoreList = usersFinalScoreList.sort((a, b) => scoreSorter(a, b));
      const finalList = [];
      for (var i = 0; i < usersFinalScoreList.length; i++) {
        let rank = 1;
        if (i === 0) {
          finalList.push({
            ...usersFinalScoreList[i],
            rank: rank,
          });
          continue;
        }
        if (finalList[i - 1].winnings === usersFinalScoreList[i].winnings) {
          rank = finalList[i - 1].rank;
        } else {
          rank = finalList[i - 1].rank + 1;
        }
        finalList.push({
          ...usersFinalScoreList[i],
          rank: rank,
        });
      }
      return finalList;
    }
    return [];
  };

  const getImage = useCallback((rank: number) => {
    switch (rank) {
      case 1:
        return RANK_1;
      case 2:
        return RANK_2;
      case 3:
        return RANK_3;
      default:
        return RANK_3;
    }
  },[]);

  const renderItem = ({
    item,
    index,
  }: {
    item: {
      rank: number;
      username: string;
      score: number;
      winnings: number;
      name: string;
    };
    index: number;
  }) => {
    return (
      <View
        style={[
          item.winnings > 0 ? styles.itemRankContainerStyle : styles.itemContainerStyle,
          item.username === 'YOU' ? styles.itemYouContainerStyle : {},
        ]}
      >
        <View style={styles.rankFlexContainer}>
          {item.winnings === 0 || item.rank > 3 ? (
            <Text
              style={[
                styles.textStyle,
                styles.textAlignCenter,
                item.username === 'YOU' ? { fontWeight: FONT_WEIGHT.EXTRA_BOLD } : {},
              ]}
              numberOfLines={1}
              ellipsizeMode="tail"
            >
              {item.rank}
            </Text>
          ) : (
            <Image source={getImage(item.rank)} style={styles.rankImage} resizeMode="contain" />
          )}
        </View>
        <Text
          style={[styles.textStyle, styles.titleFlex, item.username === 'YOU' ? { fontWeight: FONT_WEIGHT.EXTRA_BOLD } : {}]}
          numberOfLines={1}
          ellipsizeMode="tail"
        >
          {item.username}
        </Text>
        <Text
          style={[styles.textStyle, styles.pointsFlex, item.username === 'YOU' ? { fontWeight: FONT_WEIGHT.EXTRA_BOLD } : {}]}
          numberOfLines={1}
          adjustsFontSizeToFit
        >
          {Number(Number(item.score).toFixed(0)) == item.score ? Number(item.score).toFixed(0) : Number(item.score).toFixed(2)}
        </Text>
        <Text
          style={[styles.textStyle, styles.winningsFlex, item.username === 'YOU' ? { fontWeight: FONT_WEIGHT.EXTRA_BOLD } : {}]}
          numberOfLines={1}
          adjustsFontSizeToFit
        >
          {`${SYMBOLS.RUPEES}${Number(Number(item.winnings).toFixed(0)) == item.winnings
            ? Number(item.winnings).toFixed(0)
            : Number(item.winnings).toFixed(2)
            }`}
        </Text>
      </View>
    );
  };

  const renderHeader = () => {
    return (
      <View style={styles.headerContainerStyle}>
        <Text style={[styles.textStyle, styles.rankFlex, styles.headerTextColor]} numberOfLines={1}>
          RANK
        </Text>
        <Text style={[styles.textStyle, styles.titleFlex, styles.headerTextColor]} numberOfLines={1} ellipsizeMode="tail">
          PLAYERS
        </Text>
        <Text style={[styles.textStyle, styles.pointsFlex, styles.headerTextColor]} numberOfLines={1} adjustsFontSizeToFit>
          SCORE
        </Text>
        <Text style={[styles.textStyle, styles.winningsFlex, styles.headerTextColor]} numberOfLines={1} adjustsFontSizeToFit>
          WINNINGS
        </Text>
      </View>
    );
  };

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

  const onClose = () => {
    setShowLowBalanceModal(false);
    isRejoinDisable.current = false
  }

  const onJoinNextGame = () => {
    if (isRejoinDisable.current) {
      return
    }
    isRejoinDisable.current = true
    buyStarsLogService(TC_V4_EVENT_KEY.REGOIN_CLICKED, getExitEventParams());
    if (!contestMetaData) {
      resetNTC();
      navigation.dispatch(StackActions.pop(2));
      return;
    }
    const isFreeContest = contestMetaData.marketingText === '0.0';
    const contestData = isFreeContest && contestMetaData?.noOfFreeContestAvailable <= 1 ? getFirstContest : contestMetaData;
    const isNextContestFree = contestData.marketingText === '0.0';

    contestIdForNextJoin.current = contestData.contestId;
    contestOfferListForNextJoin.current = contestData.offerList
    const priceForJoin = isNextContestFree ? 0 : contestData?.entryFee;
    const gameBonusUsableForEntryFee = (priceForJoin * (contestData.bonusPercentage || 0)) / 100;
    const gameBonusUsable =
      gameBonusUsableForEntryFee > walletBalances.gameBonusAmount ? walletBalances.gameBonusAmount : gameBonusUsableForEntryFee;
    const available = walletBalances.deposit + walletBalances.withdrawal + walletBalances.cashBonusAmount + gameBonusUsable;
    if (priceForJoin > available) {
      if(contestData?.isTournament && contestData.gamesLeft === 0){
        setShowLowBalanceModal(true);
        return;
      }
      if(!contestData?.isTournament){
        setShowLowBalanceModal(true);
        return;
      }
    }
    joinGame();
  };

  const renderItemSeparator = () => {
    return <View style={styles.dividerStyle} />;
  };

  const onExit = (isFreeContestOver: boolean) => {
    buyStarsLogService(TC_V4_EVENT_KEY.TC_EXIT_TO_LOBBY_FROM_WINNER_SCREEN, {
      ...getExitEventParams(),
      [TRUMP_EVENT_KEY.FREE_CONTEST_OVER]: isFreeContestOver,
    });
    resetNTC();
    navigation.goBack();
  };

  return (
    <GradientWrapper>
      <>
        <ScrollView>
          <ImageBackground
            source={ImageConstants.NORMAL_TC_GAME_PLAY_SCREEN}
            resizeMode="cover"
            style={[styles.containerStyle, { height: WINDOW_HEIGHT, width: WINDOW_WIDTH }]}
          >
            <ImageBackground
              source={ImageConstants.NORMAL_TC_WINNER_BG}
              resizeMode="cover"
              style={styles.topContainerStyle}
            >
              <Text style={styles.celebrationText}>{winnings && winnings[authUid] ? 'Congratulations!' : 'Oops! You were close.'}</Text>
              <Text style={[styles.winningText, winnings && winnings[authUid] ? { fontSize: 24 } : null]}>
                {winnings && winnings[authUid]
                  ? `You Won ${SYMBOLS.RUPEES}${Number(Number(winnings[authUid]).toFixed(0)) == winnings[authUid]
                    ? Number(winnings[authUid]).toFixed(0)
                    : Number(winnings[authUid]).toFixed(2)
                  }`
                  : 'You can win next time'}
              </Text>
              <FastImage
                source={winnings && winnings[authUid] ? ImageConstants.TRUMP_GAME_WINNER : ImageConstants.TRUMP_GAME_LOSER}
                style={styles.trophyImageStyle}
                resizeMode="contain"
              />
            </ImageBackground>
            <View style={[styles.bottomContainerStyle]}>
              {!isEmpty(contestMetaData) &&
                normalTCAllContestCategories[contestMetaData.tcContestCategoryId]?.ruleWinning === EARN_PER_QUESTION ? (
                <>
                  <Text style={[styles.textStyle, styles.headerTextColor, styles.fontSize15]}>
                    Score Multiplier:{' '}
                    {Number((Object.keys(users).length * contestMetaData.prizePoolPerUser) / contestMetaData.totalRounds).toFixed(
                      2
                    )}
                  </Text>
                  <Text style={styles.scoreMultiplierDescription}>Your Winnings = Your Score x Score Multiplier</Text>
                </>
              ) : null}
              <FlatList
                ListHeaderComponent={renderHeader}
                data={getUsersFinalScoreList()}
                contentContainerStyle={styles.contentContainerStyle}
                renderItem={renderItem}
                keyExtractor={(index) => index.toString()}
                ItemSeparatorComponent={renderItemSeparator}
                scrollEnabled={false}
              />
              {(!isEmpty(contestMetaData) && !isFreeContest) || (isFreeContest && contestMetaData?.noOfFreeContestAvailable > 1)
                ? (
                  <View>
                    <View style={styles.actionButtonContainer}>
                      <TouchableOpacity onPress={onJoinNextGame} style={styles.touchableOpacityStyle}>
                        <View style={[styles.rejoinContainer]}>
                          <Text style={styles.joinStyle}>PLAY AGAIN</Text>
                        </View>
                      </TouchableOpacity>
                    </View>
                    <TouchableOpacity
                      style={styles.exitContainerStyle}
                      onPress={() => {
                        onExit(false);
                      }}
                      hitSlop={HIT_SLOP.hitSlopTen}
                    >
                      {/* <Image source={ImageConstants.TRUMP_EXIT} resizeMode={'contain'} style={styles.exitIconStyle} /> */}
                      <Text style={styles.exitTextStyle}> Exit to Lobby</Text>
                    </TouchableOpacity>
                  </View>
                )
                : isFreeContest && contestMetaData?.noOfFreeContestAvailable <= 1
                  ? (
                    <View style={styles.freeContestOverContainer}>
                      <Text style={styles.msgStyle}>
                        {'Great job finishing your practice games.\u000A Ready to win big? Join a cash game now!'}
                      </Text>
                      <View style={styles.firstContestContainer}>
                        <View style={styles.firstContestInsideContainer1}>
                          <Text style={styles.winUptoText}>Win Upto</Text>
                          <Text style={styles.prizePoolText}>
                            {SYMBOLS.RUPEES}
                            {rupeeFormatter(getFirstContest.prizePoolPerUser * getFirstContest.size, true, true)}
                          </Text>
                        </View>
                        <View style={styles.firstContestInsideContainer}>
                          <Text style={styles.firstContestHeader}>Approx Entry Fee</Text>
                          <Text style={styles.firstContestValue}>
                            {SYMBOLS.RUPEES}
                            {getFirstContest.marketingText.toString()}
                          </Text>
                        </View>
                        <View style={styles.firstContestInsideContainer}>
                          <Text style={styles.firstContestHeader}>Table Size</Text>
                          <Text style={styles.firstContestValue}>{getFirstContest.size}</Text>
                        </View>
                      </View>
                      <View style={styles.freeActionButtonContainer}>
                        <TouchableOpacity onPress={onJoinNextGame} style={styles.touchableOpacityStyle}>
                          <View style={[styles.rejoinContainer]}>
                            <Text style={styles.joinStyle}>PLAY AGAIN</Text>
                          </View>
                        </TouchableOpacity>
                      </View>
                      <TouchableOpacity
                        style={styles.exitContainerStyle}
                        onPress={() => {
                          onExit(true);
                        }}
                        hitSlop={HIT_SLOP.hitSlopTen}
                      >
                        <Text style={styles.exitTextStyle}> Exit to Lobby</Text>
                      </TouchableOpacity>
                    </View>
                  )
                  : null}
            </View>
            {/* <View style={[styles.floatingContainer, !isAndroid ? { top: getStatusBarHeight() } : {}]}> */}
            {/* </View> */}
          </ImageBackground>
        </ScrollView>
        <KeyboardAvoidingView
          keyboardVerticalOffset={isAndroid() ? 120 : 0}
          enabled
          behavior={isAndroid() ? 'height' : 'padding'}
        >
          <BottomModalWithoutHeight
            isVisible={showLowBalanceModal}
            onCloseBottomModal={onClose}
          >
            <LowBalanceModal
              entryFee={contestMetaData?.entryFee}
              onButtonPress={onLowBalanceModalPress}
              walletBalances={walletBalances}
              gameType={GAME_TYPE.TC}
              bonusPercentage={(contestMetaData?.subscriptionBonusPercentage || 0 > 0 ? contestMetaData?.subscriptionBonusPercentage : contestMetaData?.bonusPercentage) || 0}
            />
          </BottomModalWithoutHeight>
        </KeyboardAvoidingView>
      </>
    </GradientWrapper>
  );
};

const styles = StyleSheet.create({
  containerStyle: {
    backgroundColor: AppColors.palette.whiteColor,
    borderRadius: 8,
    paddingHorizontal: 16,
    alignItems: 'center',
  },
  headerTextColor: {
    color: palette.whiteColor,
  },
  topContainerStyle: {
    height: SCREEN_HEIGHT * 0.30,
    width: SCREEN_WIDTH,
    borderBottomLeftRadius: SCREEN_WIDTH / 2,
    borderBottomRightRadius: SCREEN_WIDTH / 2,
    justifyContent: 'flex-end',
    alignItems: 'center',
  },
  bottomContainerStyle: {
    width: '100%',
    marginTop: 20,
  },
  textStyle: {
    fontWeight: FONT_WEIGHT.BOLD,
    fontSize: 14,
    color: AppColors.palette.blackColor,
    alignSelf: 'center',
  },
  rankFlexContainer: {
    flex: 2,
    alignItems: 'center',
    justifyContent: 'center',
    borderTopLeftRadius: 4,
    borderBottomLeftRadius: 4,
  },
  textAlignCenter: {
    textAlign: 'center',
  },
  rankFlex: {
    flex: 2,
    textAlign: 'center',
  },
  titleFlex: {
    flex: 4,
    textAlign: 'center',
  },
  pointsFlex: {
    flex: 2,
    textAlign: 'center',
  },
  winningsFlex: {
    flex: 2,
    textAlign: 'center',
  },
  trophyImageStyle: {
    width: 170,
    height: 127,
  },
  itemContainerStyle: {
    flexDirection: 'row',
    paddingVertical: 8,
    paddingHorizontal: 4,
    backgroundColor: AppColors.palette.whiteColor,
    borderRadius: 4,
    elevation: 2,
    marginHorizontal: 2,
  },
  itemYouContainerStyle: {
    flexDirection: 'row',
    paddingVertical: 10,
    paddingHorizontal: 4,
    backgroundColor: AppColors.palette.whiteColor,
    borderRadius: 4,
    elevation: 2,
    marginHorizontal: 2,
  },
  itemRankContainerStyle: {
    flexDirection: 'row',
    paddingVertical: 10,
    paddingHorizontal: 4,
    backgroundColor: AppColors.palette.whiteColor,
    borderRadius: 4,
    elevation: 2,
    marginHorizontal: 2,
  },
  contentContainerStyle: {
    marginTop: 16,
    marginHorizontal: 14,
    paddingBottom: 2,
  },
  headerContainerStyle: {
    flexDirection: 'row',
    paddingTop: 12,
    marginBottom: 4,
    paddingHorizontal: 4,
  },
  celebrationText: {
    fontSize: 15,
    alignSelf: 'center',
    fontWeight: FONT_WEIGHT.SEMI_BOLD,
    color: AppColors.palette.trumpGoldColor,
  },
  winningText: {
    fontSize: 24,
    alignSelf: 'center',
    marginTop: 4,
    fontWeight: FONT_WEIGHT.BOLD,
    color: palette.whiteColor,
  },
  rejoinContainer: {
    backgroundColor: AppColors.palette.greenBadgeColor,
    paddingVertical: 8,
    alignSelf: 'center',
    justifyContent: 'center',
    borderRadius: 4,
    width: '90%',
  },
  joinStyle: {
    color: AppColors.palette.whiteColor,
    fontWeight: '600',
    fontSize: 14,
    lineHeight: 16.94,
    alignSelf: 'center',
  },
  editContainer: {
    backgroundColor: AppColors.palette.whiteColor,
    paddingVertical: 8,
    alignSelf: 'center',
    justifyContent: 'center',
    borderRadius: 4,
    paddingHorizontal: 15,
    width: '90%',
  },
  exitStyle: {
    backgroundColor: AppColors.palette.whiteColor,
    color: AppColors.palette.dodgerBlue,
    fontWeight: '600',
    fontSize: 14,
    lineHeight: 16.94,
    alignSelf: 'center',
  },
  smallTextRejoinStyle: {
    color: AppColors.palette.whiteColor,
    fontWeight: '500',
    fontSize: 8,
    lineHeight: 9.56,
    alignSelf: 'center',
    marginTop: 2,
  },
  smallTextEditStyle: {
    color: AppColors.palette.dodgerBlue,
    fontWeight: '500',
    fontSize: 8,
    lineHeight: 9.56,
    alignSelf: 'center',
    marginTop: 2,
  },
  touchableOpacityStyle: {
    marginTop: 10,
    flex: 1,
  },
  dividerStyle: {
    height: 5,
    backgroundColor: AppColors.palette.transparent,
  },
  actionButtonContainer: {
    flexDirection: 'row',
    backgroundColor: AppColors.palette.transparent,
    marginTop: "32%",
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  freeActionButtonContainer: {
    flexDirection: 'row',
    backgroundColor: AppColors.palette.transparent,
    marginTop: "4%",
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  freeContestOverContainer: {
    flexDirection: 'column',
    backgroundColor: AppColors.palette.whiteColor,
    marginTop: 20,
    paddingBottom: 10,
    paddingHorizontal: 10,
    alignItems: 'center',
    borderRadius: 4
  },
  rankImage: {
    width: 24,
    height: 24,
  },
  floatingContainer: {
    justifyContent: 'center',
    alignItems: 'center',
    width: WINDOW_WIDTH,
    marginTop: 6,
    flexDirection: 'row',
  },
  exitContainerStyle: {
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 16
  },
  exitTextStyle: {
    color: palette.greenColor,
    fontSize: 14,
    fontWeight: FONT_WEIGHT.MEDIUM,
    textDecorationLine: 'underline',
    textAlign: 'center'
  },
  exitIconStyle: {
    height: 16,
    width: 16,
    tintColor: palette.blackColor,
  },
  marginTop2: {
    marginTop: 2,
  },
  exploreContainer: {
    paddingHorizontal: 10,
  },
  fontSize15: {
    fontSize: 15,
    lineHeight: 18.15,
    fontWeight: FONT_WEIGHT.SEMI_BOLD,
  },
  scoreMultiplierDescription: {
    fontSize: 11,
    fontWeight: FONT_WEIGHT.NORMAL,
    lineHeight: 13.31,
    color: palette.trumpGameResultTableHeader,
    marginTop: 8,
    alignSelf: 'center',
    marginBottom: 12,
  },
  firstContestContainer: {
    flexDirection: 'row',
    backgroundColor: palette.whiteColor,
    borderRadius: 4,
    elevation: 5,
    zIndex: 5,
    marginHorizontal: 20,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 20,
  },
  firstContestInsideContainer1: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: palette.darkGrayTC4,
    borderTopLeftRadius: 4,
    borderBottomLeftRadius: 4,
    paddingVertical: 8,
  },
  firstContestInsideContainer: {
    flex: 1,
    alignItems: 'center',
    alignContent: 'center',
    justifyContent: 'center',
    backgroundColor: palette.whiteColor,
    paddingVertical: 4,
  },
  playerCountTextStyle: {
    fontSize: 12,
    fontWeight: FONT_WEIGHT.BOLD,
    color: palette.dodgerBlue,
    lineHeight: 14.98,
  },
  playerCountIconStyle: {
    width: 15,
    height: 15,
    backgroundColor: palette.transparent,
    alignSelf: 'center',
    marginLeft: 4,
  },
  winUptoText: {
    fontSize: 10,
    fontWeight: FONT_WEIGHT.SEMI_BOLD,
    color: palette.whiteColor,
  },
  prizePoolText: {
    fontSize: 20,
    fontWeight: FONT_WEIGHT.SEMI_BOLD,
    color: palette.whiteColor,
  },
  firstContestHeader: {
    fontSize: 10,
    fontWeight: FONT_WEIGHT.SEMI_BOLD,
    color: palette.darkGrayTC4,
  },
  firstContestValue: {
    fontSize: 20,
    fontWeight: FONT_WEIGHT.SEMI_BOLD,
    color: palette.darkGrayTC4,
  },
  rowContainer: {
    flexDirection: 'row',
    marginTop: 2,
  },
  msgStyle: {
    fontWeight: FONT_WEIGHT.SEMI_BOLD,
    fontSize: 10,
    color: palette.blackColor,
    marginTop: 14,
    marginHorizontal: 28,
    textAlign: 'center'
  },
});
