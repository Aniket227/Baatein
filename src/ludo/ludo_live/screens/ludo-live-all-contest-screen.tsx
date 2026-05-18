import React, { useCallback, useEffect, useMemo, useState, useRef } from 'react';
import { RefreshControl, SectionList, StyleSheet, Text, View } from 'react-native';
import { useDispatch, useSelector } from 'react-redux';

import isEmpty from 'lodash/isEmpty';
import FastImage from '@d11/react-native-fast-image';
import { WINDOW_HEIGHT, WINDOW_WIDTH } from '../../../components/constants/Constants';

import { cloneDeep } from 'lodash';
import LinearGradient from 'react-native-linear-gradient';
import { BannerList } from '../../../components/common/banner-list';
import { ContestCardShimmerComponent } from '../../../components/common/contest-card-shimmer';
// import { getFtueVideosForCLV1, getImagesForContest, resetFtueVideos } from '../../../redux/actions';
// import { getBanners } from '../../../redux/actions/home-banner/home-banner-action';
import { RootState } from '../../../store';
import { CLICK_EVENT, EVENT_KEY, TC_CONTENT_NAME, TC_WIDGET_NAMES, buyStarsLogService } from '../../../services/analyticsService';
import { CL_EVENT } from '../../../services/analyticsService/cric-ludo-event-constants';
import { palette } from '../../../theme/palette';
import { FONT_WEIGHT } from '../../../theme/typography';
// import { SortOptions } from '../../../trump/components/lobby/sort-options/sort-options';
import { fetchLudoLiveAllContests } from '../../redux/actions/ludo-live-contests/action/ludo-live-contests-action';
import { LudoLiveContest, LudoLiveContestCategory } from '../../redux/actions/ludo-live-contests/action/ludo-live-contests-action-types';
import { CLLiveContestCard } from '../components/cl-live-contest-card';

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

export const LudoLiveAllContestsScreen: React.FC<INormalTCAllContests> = () => {
  const dispatch = useDispatch();
  const carouselRef = useRef<any>(null);
  const contests = useSelector((state: RootState) => state.ludoLiveContests.contests);
  const contestCategories = useSelector((state: RootState) => state.ludoLiveContests.contestcategories);
  const isLoading = useSelector((state: RootState) => state.ludoLiveContests.isLoading);
  const clBanners = useSelector((state: RootState) => state.homeBanner?.clv1Banners);
  const ftueVideos = useSelector((state: RootState) => state.trumpFTUE?.ftueVideos);
  const contestImages = useSelector((state: RootState) => state.trumpFTUE?.contestImages);
  const [sortOptions, setSortOptions] = useState<{ [sortOption: string]: number }>(initialSortOptionsState);
  const [selectedSortOption, setSelectedSortOption] = useState<string>('');
  const contestFormatId = useSelector((state: RootState) => state.ludoLiveContests.contestFormatId);
  const contestFormatIdForSelectedTab = useSelector((state: RootState) => state.ludoLiveContests.contestFormatIdForSelectedTab);
  const contestFormatIdDataInState = useSelector((state: RootState) => state.ludoLiveContests.contestFormatIdDataInState);
  const ludoLiveVersion = useSelector((state: RootState) => state.ludoLiveContests.ludoLiveVersion);

  const renderItem = ({ item }: { item: LudoLiveContest | LudoLiveContestCategory; index: number }) => {
    return !item
      ? <ContestCardShimmerComponent />
      : <CLLiveContestCard contest={item as LudoLiveContest} />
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
      [TC_CONTENT_NAME.FORMAT_PAGE_NAME]: "Ludo Live How To Play Clicked",
      [EVENT_KEY.PAGE_NAME_KEY]: TC_CONTENT_NAME.HOME,
    });
  }

  const renderSectionHeader = (sectionData: { section: { section: string; data: Array<any>; sectionHeaderData?: { title: string, description: string, imageUri: null | string } } }) => {
    let { section } = sectionData.section;
    return section === 'Banner' ? (
      <>
        {renderBanner()}
        {/* <SortOptions
          leftSided
          howToPlayButton={!isEmpty(ftueVideos) || !isEmpty(contestImages)}
          onRemoveClick={onRemoveClick}
          sortOptions={sortOptions}
          selectedSortOption={selectedSortOption}
          onSortOptionClick={onSortOptionClick}
          onPressHowToPlay={onPressHowToPlay}
        /> */}
      </>
    ) : section !== 'Contests'
      ? <View style={styles.formatsAndSortsStyle}>
        {sectionData.section?.sectionHeaderData?.imageUri ? <FastImage source={{ uri: sectionData.section?.sectionHeaderData?.imageUri }} style={styles.contestIconStyle} resizeMode="contain" /> : null}
        <SectionHeadingDescription title={sectionData.section.sectionHeaderData?.title || ''} description={sectionData.section.sectionHeaderData?.description || ''} />
      </View>
      : null;
  };

  const renderBanner = useCallback(() => {
    return !isEmpty(clBanners) ? (
      <View style={styles.bannerContentContainerStyle}>
        <BannerList banners={clBanners || []} isMatchTab={true} isNewNavigation carouselRef={carouselRef} />
      </View>
    ) : null;
  }, [clBanners]);

  const allContestsSorter = (a: LudoLiveContest, b: LudoLiveContest, selectedSortOption: string, desc: number): number => {
    switch (selectedSortOption) {
      case 'Winnings':
        return Number(a.prizePoolPerUser * a.size) < Number(b.prizePoolPerUser * b.size) ? (desc ? 1 : -1) : desc ? -1 : 1;
      case 'Entry Fee':
        return Number(a.marketingText) < Number(b.marketingText) ? (desc ? 1 : -1) : desc ? -1 : 1;
      default:
        return 0;
    }
  };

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

    let allcontests: { section: string, data: LudoLiveContest[], sectionHeaderData: { title: string, description: string, imageUri: null | string } }[] = [];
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
        contentContainerStyle={styles.flatListContentContainerStyle}
        showsHorizontalScrollIndicator={false}
        showsVerticalScrollIndicator={false}
        renderItem={renderItem}
        renderSectionHeader={renderSectionHeader}
        ItemSeparatorComponent={() => <View style={styles.separator} />}
        refreshControl={
          <RefreshControl
            refreshing={isLoading}
            onRefresh={() => {
              getAllContests();
              // dispatch(getBanners());
            }}
            tintColor={palette.lightBlueLoaderColor}
          />
        }
      />
    );
    return contestListComponent;
  }, [contests, sortOptions, contestCategories, selectedSortOption, isLoading, ftueVideos?.length]);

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

  const getAllContests = () => {
    dispatch(fetchLudoLiveAllContests({ formatId: 0, version: 'LUDO_LIVE_V1' }));
  };

  useEffect(() => {
    if (isEmpty(contests) || contests.size === 0) {
      getAllContests();
    }
    // dispatch(getBanners());
    // dispatch(getFtueVideosForCLV1());
    // dispatch(getImagesForContest(-1));
    buyStarsLogService(CL_EVENT.HOME_VISITED);
    return () => {
      // dispatch(resetFtueVideos());
    }
  }, []);

  return (
    <>
      <LinearGradient style={styles.containerStyle} locations={[-110, 1]} colors={[palette.ludoGradientStart, palette.ludoGradientEnd]} useAngle={true} angle={180} >
        <View style={styles.subContainerStyle}>{allContestsList}</View>
      </LinearGradient>
    </>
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
    color: palette.ludoAllContestText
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
    marginBottom: 11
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
  },
  bannerContentContainerStyle: {
    paddingVertical: 10,
    flexDirection: 'row'
  },
  formatsAndSortsStyle: {
    width: '100%',
    justifyContent: 'space-around',
    alignItems: 'center',
    paddingVertical: 7,
    flexDirection: 'row',
    marginLeft: '15%'
  },
  flatListContentContainerStyle: {
    paddingBottom: WINDOW_HEIGHT * 0.048,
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
  separator: {
    height: 10,
    backgroundColor: 'transparent'
  }
}) 