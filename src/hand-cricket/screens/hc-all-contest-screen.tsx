import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { RefreshControl, SectionList, StyleSheet, Text, View } from 'react-native';
import { useDispatch, useSelector } from 'react-redux';

import isEmpty from 'lodash/isEmpty';
import FastImage from '@d11/react-native-fast-image';
import { SCREEN_HEIGHT, WINDOW_HEIGHT, WINDOW_WIDTH } from '../../components/constants/Constants';

import { cloneDeep } from 'lodash';
import LinearGradient from 'react-native-linear-gradient';
import { BottomModalWithoutHeight } from '../../components/common/bottom-modal-without-height';
import { BannerList } from '../../components/common/banner-list';
import { PSBanner } from '../../components/common/banner-ps';
import { setlLiveJoinFailureMessage } from '../../hand-cricket-multi/action/hc-contest-action';
import { IliveJoinFailureMessage } from '../../hand-cricket-multi/action/hc-contest-action-types';
import { HCContestCardv2Multi } from '../../hand-cricket-multi/components/hc-contest-card-v2';
import { getFtueVideosForHC, getFtueVideosForNewHC, resetFtueVideos } from '../../redux/actions';
import { INormalTCContest } from '../../redux/actions/normal-tc/normal-tc-all-contests/normal-tc-all-contests-action-types';
import { RootState, useAppDispatch } from '../../store';
import { CLICK_EVENT, EVENT_KEY, TC_CONTENT_NAME, TC_WIDGET_NAMES, buyStarsLogService } from '../../services/analyticsService';
import { HC_EVENT } from '../../services/analyticsService/hc-event-constants';
import { AppColors } from '../../theme/colors';
import { palette } from '../../theme/palette';
import { FONT_WEIGHT } from '../../theme/typography';
import { SortOptions } from '../../trump/components/lobby/sort-options/sort-options';
import { isAndroid } from '../../utils/common';
import { fetchHCAllContests } from '../action/hc-contest-action';
import { HCContest } from '../action/hc-contest-action-types';
import { ContestCardShimmerComponent } from '../components/contest-card-shimmer';
import { HCContestCardv2 } from '../components/hc-contest-card-v2';
import { HCGameSubscriber } from '../subscriber/game-subscriber';

interface INormalTCAllContests {
  focused?: boolean;
}

export enum SORT_OPTIONS_STATE {
  DISABLED,
  DESCENDING,
  ASCENDING,
}

export const sortOptionStateMapping = {
  2: SORT_OPTIONS_STATE.DISABLED,
  1: SORT_OPTIONS_STATE.DESCENDING,
  0: SORT_OPTIONS_STATE.ASCENDING,
};

export const initialSortOptionsState = { Winnings: 2, 'Entry Fee': 2 };

export const HCAllContestsScreen: React.FC<INormalTCAllContests> = () => {
  const dispatch = useAppDispatch();
  const contests = useSelector((state: RootState) => state.hcContestReducer.contests);
  const contestCategories = useSelector((state: RootState) => state.hcContestReducer.contestcategories);
  const hcVersion = useSelector((state: RootState) => state.hcContestReducer.hcVersion);
  const isRefreshing = useSelector((state: RootState) => state.hcContestReducer.isRefreshing);
  const isLoading = useSelector((state: RootState) => state.hcContestReducer.isLoading);
  const hcBanners = useSelector((state: RootState) => state.homeBanner?.hcBanners);
  const psHCBanners = useSelector((state: RootState) => state.homeBanner?.psHCBanners);
  const ftueVideos = useSelector((state: RootState) => state.trumpFTUE.ftueVideos);
  const [sortOptions, setSortOptions] = useState<{ [sortOption: string]: number }>(initialSortOptionsState);
  const [selectedSortOption, setSelectedSortOption] = useState<string>('');
  const hcMultiJoinFailureReason = useSelector((state: RootState) => state.hcGameReducerMulti.joinFailureReson);
  const hcMultiContest = useSelector((state: RootState) => state.hcGameReducerMulti.contest);

  const renderItem = ({ item }: { item: HCContest; index: number }) => {
    return !item
      ? <ContestCardShimmerComponent />
      : item.liveGame ? <HCContestCardv2Multi contest={item} /> : <HCContestCardv2 contest={item} />
  };
  const onPressHowToPlay = () => {
    dispatch({
      type: 'SHOW_FTUE_VIDEO',
      payload: {
        showVideo: true,
        onVideoComplete: undefined,
        screen: 'lobby',
      },
    });
    buyStarsLogService(CLICK_EVENT, {
      [TC_CONTENT_NAME.FORMAT_PAGE_NAME]: "HC How To Play Clicked",
      [EVENT_KEY.PAGE_NAME_KEY]: TC_CONTENT_NAME.HOME,
    });
  }

  const renderSectionHeader = (sectionData: { section: { section: string; data: Array<any> } }) => {
    let { section } = sectionData.section;
    return section === 'Banner' ? (
      <>
        {renderBanner()}
        <SortOptions
          leftSided
          howToPlayButton={!isEmpty(ftueVideos)}
          onRemoveClick={onRemoveClick}
          sortOptions={sortOptions}
          selectedSortOption={selectedSortOption}
          onSortOptionClick={onSortOptionClick}
          onPressHowToPlay={onPressHowToPlay}
        />
      </>
    ) : section !== 'Contests' ? (
      <View style={styles.formatsAndSortsStyle}>
        {sectionData.section?.sectionHeaderData?.imageUri ? <FastImage source={{ uri: sectionData.section?.sectionHeaderData?.imageUri }} style={styles.contestIconStyle} resizeMode="contain" /> : null}
        <SectionHeadingDescription {...sectionData.section.sectionHeaderData} />
      </View>
    ) : null;
  };

  const renderBanner = useCallback(() => {
    return !isEmpty(hcBanners) ? (
      <View style={styles.bannerContentContainerStyle}>
        <BannerList banners={hcBanners} isMatchTab={true} isNewNavigation />
      </View>
    ) : null;
  }, [hcBanners]);;

  const allContestsSorter = (a: INormalTCContest, b: INormalTCContest, selectedSortOption: string, desc: number): number => {
    switch (selectedSortOption) {
      case 'Winnings':
        return Number(a.prizePoolPerUser * a.size) < Number(b.prizePoolPerUser * b.size) ? (desc ? 1 : -1) : desc ? -1 : 1;
      case 'Entry Fee':
        return Number(a.marketingText) < Number(b.marketingText) ? (desc ? 1 : -1) : desc ? -1 : 1;
      default:
        return 0;
    }
  };

  const renderPSBanner = () => {
    return !isEmpty(psHCBanners) ? (
      <View style={styles.psBannerContainer}>
        <PSBanner banners={psHCBanners} />
      </View>
    ) : null;
  }

  const allContestsList = useMemo(() => {
    const getSortedContests = () => {
      if (!isEmpty(contests) && contests.size > 0) {
        const allContestsSorted = Array.from(contests.values())
          .flat()
          .sort((a, b) => allContestsSorter(a, b, selectedSortOption, sortOptions[selectedSortOption]));
        return allContestsSorted;
      }
      return [];
    }

    let allcontests: { section: string, data: HCContest[], sectionHeaderData: { title: string, description: string, imageUri: null | string } }[] = [];
    if (!isLoading) {
      if (selectedSortOption !== '') {
        allcontests = [{ section: 'Contests', data: getSortedContests(), sectionHeaderData: { title: '', description: '', imageUri: null } }]
      } else {
        if (!isEmpty(contests) && !isEmpty(contestCategories))
          Array.from(contestCategories.keys())
            .sort((a: number, b: number) => {
              if (contestCategories?.get(a)?.priority > contestCategories?.get(b)?.priority) {
                return 1;
              }
              return -1;
            })
            .forEach((categoryId) => {
              if (!isEmpty(contests.get(categoryId.toString()))) {
                const thisCategoryContests = cloneDeep(contests.get(categoryId.toString())) || []
                const sectionHeaderData: { title: string, description: string, imageUri: null | string } = { title: '', description: '', imageUri: null }
                const thisCategory = contestCategories.get(categoryId)
                if (!isEmpty(thisCategory)) {
                  sectionHeaderData.title = thisCategory?.name
                  sectionHeaderData.description = thisCategory?.description
                  sectionHeaderData.imageUri = thisCategory?.image || null
                }
                allcontests.push({
                  section: categoryId.toString(),
                  data: thisCategoryContests.sort((a, b) => {
                    if (a.priorityOrder > b.priorityOrder) {
                      return 1;
                    }
                    return -1;
                  }),
                  sectionHeaderData
                });
              }
            });
      }
    } else {
      allcontests = [{ section: 'Contests', data: new Array(10), sectionHeaderData: { title: '', description: '', imageUri: null } }]
    }

    const sectionListData = [
      { section: 'Banner', data: [] },
      ...allcontests
    ];


    const contestListComponent = (
      <SectionList
        sections={sectionListData}
        contentContainerStyle={psHCBanners?.length > 0 ? styles.flatListContentContainerStyleWithfooter : styles.flatListContentContainerStyle}
        showsHorizontalScrollIndicator={false}
        showsVerticalScrollIndicator={false}
        renderItem={renderItem}
        renderSectionHeader={renderSectionHeader}
        ListFooterComponent={renderPSBanner}
        ListFooterComponentStyle={psHCBanners?.length > 0 ? styles.flatListFooterStyle : {}}
        ItemSeparatorComponent={() => <View style={{ height: 10, backgroundColor: 'transparent' }} />}
        refreshControl={
          <RefreshControl
            refreshing={isRefreshing}
            onRefresh={() => {
              getAllContests(true);
            }}
            tintColor={palette.lightBlueLoaderColor}
          />
        }
      />
  );
    return contestListComponent;
  }, [contests, sortOptions, contestCategories, selectedSortOption, isLoading, ftueVideos?.length, psHCBanners]);

  const onSortOptionClick = (sortOption: string) => {
    buyStarsLogService(CLICK_EVENT, {
      [TC_CONTENT_NAME.FORMAT_PAGE_NAME]: sortOption,
      [TC_WIDGET_NAMES.TC_WIDGET_NAME]: TC_WIDGET_NAMES.SORT,
      [EVENT_KEY.PAGE_NAME_KEY]: TC_CONTENT_NAME.HOME,
    });
    setSelectedSortOption(sortOption);
    setSortOptions((prev) => {
      return { ...initialSortOptionsState, [sortOption]: (prev[sortOption] + 1) % 2 };
    });
  };

  const onRemoveClick = () => {
    setSelectedSortOption('');
    setSortOptions(initialSortOptionsState);
  };

  const getAllContests = (isRefresh: boolean = false) => {
    dispatch(fetchHCAllContests(isRefresh));
  };

  useEffect(() => {
    if (isEmpty(contests) || contests.size === 0) {
      getAllContests();
    }
    buyStarsLogService(HC_EVENT.HOME_VISITED);
    return () => {
      HCGameSubscriber.resetGameSubscribers();
      dispatch(resetFtueVideos());
    }
  }, []);

  useEffect(() => {
    if (hcVersion === 'Hand Cricket Classic') {
      dispatch(getFtueVideosForNewHC());
    } else {
      dispatch(getFtueVideosForHC());
    }
    return () => {
      HCGameSubscriber.resetGameSubscribers();
      dispatch(resetFtueVideos());
    }
  }, [hcVersion]);



  const getHcMultiFailureComponent = () => {
    let headerText = ''
    let headerSubText = ''
    if (hcMultiJoinFailureReason == IliveJoinFailureMessage.ALREADY_JOINED) {
      headerText = 'Already Joined'
      headerSubText = 'Your game is running. Resume now!'
    }
    if (hcMultiJoinFailureReason == IliveJoinFailureMessage.ALREADY_WAITING) {
      headerText = 'Already Enrolled'
      headerSubText = 'You have enrolled for the next game. It will start soon.'
    }
    if (hcMultiJoinFailureReason == IliveJoinFailureMessage.JOIN_FILLED_WAITING_ALLOWED) {
      headerText = 'Spots Full - Join Next Round?'
      headerSubText = 'Current Table is full. Book your spot for the next round.'
    }
    if (hcMultiJoinFailureReason == IliveJoinFailureMessage.JOIN_FILLED_WAITING_FILLED) {
      headerText = 'Spots Full'
      headerSubText = 'All spots are currently full. Please wait for this game to finish.'
    }
    return <View style={styles.hcMultiJoinFailureContainer}>
      <Text style={styles.hcMultiFailureHeaderText}>{headerText}</Text>
      <Text style={styles.hcMultiFailureHeaderSubText}>{headerSubText}</Text>
      {!isEmpty(hcMultiContest) ? <HCContestCardv2Multi contest={hcMultiContest} hcMultiJoinFailureReason={hcMultiJoinFailureReason} /> : null}
    </View>
  }

  const onCloseHcMultiFailureModal = () => {
    dispatch(setlLiveJoinFailureMessage(undefined))
  }


  return (
    <LinearGradient style={styles.containerStyle} locations={[-110, 1]} colors={isAndroid() ? ['#edf4ff', '#9bc3ff'] : ["#ffffff", '#ffffff']} useAngle={true} angle={180} >
      <View style={styles.subContainerStyle}>{allContestsList}
      </View>
      <BottomModalWithoutHeight isVisible={!!hcMultiJoinFailureReason} shouldCloseOnOverlayPress onCloseBottomModal={onCloseHcMultiFailureModal}>
        {getHcMultiFailureComponent()}
      </BottomModalWithoutHeight>
    </LinearGradient>
  );
};

const SectionHeadingDescription = ({ title, description }: { title: string, description: string }) => {
  return (
    <View style={stylesHeadingDescription.sectionHeadingDescription}>
      <Text style={[stylesHeadingDescription.freeGames, stylesHeadingDescription.freeGamesFlexBox]}>{title}</Text>
      <Text style={[stylesHeadingDescription.practiceToImprove, stylesHeadingDescription.freeGamesFlexBox]}>{description || 'Practice to Improve your Skills'}</Text>
    </View>
  );
};

const stylesHeadingDescription = StyleSheet.create({
  freeGamesFlexBox: {
    textAlign: "left",
    color: "#051e39"
  },
  freeGames: {
    fontSize: 12,
    letterSpacing: 0.4,
    textTransform: "uppercase",
    fontWeight: "700",
    fontFamily: "Inter-Bold"
  },
  practiceToImprove: {
    fontSize: 9,
    fontWeight: "500",
    fontFamily: "Inter-Medium",
    opacity: 0.8
  },
  sectionHeadingDescription: {
    width: "100%",
    paddingLeft: 16,
    marginBottom: 8
  }
});

const styles = StyleSheet.create({
  containerStyle: {
    paddingTop: 15,
    height: '100%',
    width: '100%',
  },
  subContainerStyle: {
    flex: 1,
    backgroundColor: AppColors.palette.transparent
  },
  bannerContentContainerStyle: {
    paddingVertical: 10,
    flexDirection: 'row'
  },
  formatsAndSortsStyle: {
    width: '100%',
    justifyContent: 'space-around',
    alignItems: 'center',
    paddingBottom: 5,
    marginTop: 20,
    flexDirection: 'row',
    marginLeft: '15%'
  },
  flatListContentContainerStyle: {
    paddingBottom: WINDOW_HEIGHT * 0.048,
    width: WINDOW_WIDTH,
    alignItems: 'center',
  },
  flatListContentContainerStyleWithfooter: {
    paddingBottom: 10,
    width: WINDOW_WIDTH,
    alignItems: 'center',
  },
  flatListFooterStyle: {
    height: SCREEN_HEIGHT * 0.70,
    width: WINDOW_WIDTH,
    alignItems: 'center',
  },
  categorySectionHeader: {
    fontSize: 14,
    fontWeight: FONT_WEIGHT.SEMI_BOLD,
    color: palette.blackColor,
  },
  categoryDescription: {
    paddingTop: 2,
    fontSize: 12,
    fontWeight: FONT_WEIGHT.NORMAL,
    color: palette.mineShaftColor,
  },
  categoryContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '100%',
    marginLeft: 13,
    paddingTop: 10,
  },
  rowContainer: {
    flexDirection: 'column',
    width: '100%',
  },
  categoryHeaderContainer: {
    flexDirection: 'row',
    width: '100%',
    overflow: 'hidden',
    alignItems: 'center',
  },
  dividerStyle: {
    width: 599,
    height: 1,
    backgroundColor: palette.dimGrayBorderColor,
    alignSelf: 'center',
    marginLeft: 4,
  },
  contestIconStyle: {
    height: 35,
    width: 28,
    alignSelf: 'center',
    alignContent: 'center',
    marginRight: 6,
  },
  hcMultiJoinFailureContainer: {
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20
  },
  hcMultiFailureHeaderSubText: {
    fontSize: 12,
    fontWeight: FONT_WEIGHT.MEDIUM,
    color: palette.greyLabelColor,
    marginBottom: 10
  },
  hcMultiFailureHeaderText: {
    fontSize: 18,
    fontWeight: FONT_WEIGHT.BOLD,
    color: palette.blackColor,
    marginBottom: 5
  },
  psBannerContainer: {
    width: "100%",
    height: SCREEN_HEIGHT * 0.70,
    marginTop: 10,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 8,
    overflow: 'hidden'
  }
});
