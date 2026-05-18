import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { RefreshControl, SectionList, StyleSheet, Text, View } from 'react-native';
import { useDispatch, useSelector } from 'react-redux';

import isEmpty from 'lodash/isEmpty';
import FastImage from 'react-native-fast-image';
import { SCREEN_HEIGHT, SCREEN_WIDTH, WINDOW_HEIGHT } from '../../../components/constants';

import { cloneDeep } from 'lodash';
import LinearGradient from 'react-native-linear-gradient';
import { BannerList } from '../../../components/common/banner-list';
import { PSBanner } from '../../../components/common/banner-ps';
import { ContestCardShimmerComponent } from '../../../hand-cricket/components/contest-card-shimmer';
import { classicLudoLobbyScreenVisited, cricLudoLobbyScreenVisited } from '../../../ludo/events/cric-ludo-events';
import { getFtueVideosForCLV1, getImagesForContest, resetFtueVideos } from '../../../redux/actions';
import { SUPPORTED_BOTTOM_TABS } from '../../../redux/actions/common-config/common-config-action-types';
import { INormalTCContest } from '../../../redux/actions/normal-tc/normal-tc-all-contests/normal-tc-all-contests-action-types';
import { RootState } from '../../../redux/reducers';
import { CLICK_EVENT, EVENT_KEY, TC_CONTENT_NAME, TC_WIDGET_NAMES, buyStarsLogService } from '../../../services/analyticsService';
import { CL_EVENT } from '../../../services/analyticsService/cric-ludo-event-constants';
import { palette } from '../../../theme/palette';
import { FONT_WEIGHT } from '../../../theme/typography';
import { SortOptions } from '../../../trump/components/lobby/sort-options/sort-options';
import { fetchCLAllContests } from '../../redux/actions/ludo-contests/action/cl-all-contests-action';
import { CLContest, CLContestCategory } from '../../redux/actions/ludo-contests/action/cl-all-contests-action-types';
import { CLContestCardv2 } from '../components/cl-contest-card';
import LudoSelector from '../components/ludo-carousel/ludo-selector';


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

const HeaderImage = React.memo(({ imageUri }: { imageUri?: string }) => {
  const memoizedImageSource = useMemo(() => {
      return imageUri ? { uri: imageUri } : null;
  }, [imageUri]);

  return memoizedImageSource ? (
      <FastImage
          source={memoizedImageSource}
          style={styles.contestIconStyle} 
          resizeMode="contain"
      />
  ) : null;
});

export const CLAllContestsScreen: React.FC<INormalTCAllContests> = () => {
  const dispatch = useDispatch();
  const enableLudoTabs = useSelector((state: RootState) => state.remoteConfig.enableLudoTabs);
  const contests = useSelector((state: RootState) => state.clAllContests.contests);
  const contestCategories = useSelector((state: RootState) => state.clAllContests.contestcategories);
  const isLoading = useSelector((state: RootState) => state.clAllContests.isLoading);
  const clBanners = useSelector((state: RootState) => state.homeBanner?.clv1Banners);
  const psLudoBanners = useSelector((state: RootState) => state.homeBanner?.psLudoBanners);
  const ftueVideos = useSelector((state: RootState) => state.trumpFTUE.ftueVideos);
  const contestImages = useSelector((state: RootState) => state.trumpFTUE.contestImages);
  const [sortOptions, setSortOptions] = useState<{ [sortOption: string]: number }>(initialSortOptionsState);
  const [selectedSortOption, setSelectedSortOption] = useState<string>('');
  const contestFormatId = useSelector((state: RootState) => state.clAllContests.contestFormatId);
  const contestFormatIdForSelectedTab = useSelector((state: RootState) => state.clAllContests.contestFormatIdForSelectedTab);
  const contestFormatIdDataInState = useSelector((state: RootState) => state.clAllContests.contestFormatIdDataInState);
  const clVersion = useSelector((state: RootState) => state.clAllContests.clVersion);
  const classicLudoFormatId = useSelector((state: RootState) => state.clAllContests.classicLudoFormatId);
  const selectedGame = useSelector((state: RootState) => state.commonConfig.selectedGame);
  const isAllGamesIncludeClassicLudo = useSelector((state: RootState) => state.commonConfig.isAllGamesIncludeClassicLudo);

  const renderItem = ({ item }: { item: CLContest | CLContestCategory; index: number }) => {
    return !item
      ? <ContestCardShimmerComponent />
      : <CLContestCardv2 contest={item} />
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
      [TC_CONTENT_NAME.FORMAT_PAGE_NAME]: "CL How To Play Clicked",
      [EVENT_KEY.PAGE_NAME_KEY]: TC_CONTENT_NAME.HOME,
    });
  }

  const renderSectionHeader = (sectionData: { section: { section: string; data: Array<any> } }) => {
    let { section } = sectionData.section; 
    return section === 'Banner' ? (
      <>
        {renderBanner()}
        {enableLudoTabs && selectedGame === SUPPORTED_BOTTOM_TABS.CRIC_LUDO && !isAllGamesIncludeClassicLudo ? <LudoSelector /> : null}
        <SortOptions
          leftSided
          howToPlayButton={!isEmpty(ftueVideos) || !isEmpty(contestImages)}
          onRemoveClick={onRemoveClick}
          sortOptions={sortOptions}
          selectedSortOption={selectedSortOption}
          onSortOptionClick={onSortOptionClick}
          onPressHowToPlay={onPressHowToPlay}
        />
      </>
    ) : section !== 'Contests'
      ? <View style={styles.formatsAndSortsStyle}>
        {sectionData.section?.sectionHeaderData?.imageUri ? <HeaderImage imageUri={sectionData.section?.sectionHeaderData?.imageUri} /> : null}
        <SectionHeadingDescription {...sectionData.section.sectionHeaderData} />
      </View>
      : null;
  };

  const renderBanner = useCallback(() => {
    return !isEmpty(clBanners) ? (
      <View style={styles.bannerContentContainerStyle}>
        <BannerList banners={clBanners} isMatchTab={true} isNewNavigation />
      </View>
    ) : null;
  }, [clBanners]);;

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

  const renderPSBanner = useCallback(() => {
    return !isEmpty(psLudoBanners) ? (
      <View style={styles.psBannerContainer}>
        <PSBanner banners={psLudoBanners} />
      </View>
    ) : <View />;
  }, [psLudoBanners]);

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

    let allcontests: { section: string, data: CLContest[], sectionHeaderData: { title: string, description: string, imageUri: null | string } }[] = [];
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
        contentContainerStyle={psLudoBanners?.length > 0 ? styles.flatListContentContainerStyleWithFooter : styles.flatListContentContainerStyle}
        showsHorizontalScrollIndicator={false}
        showsVerticalScrollIndicator={false}
        renderItem={renderItem}
        renderSectionHeader={renderSectionHeader}
        ListFooterComponent={renderPSBanner}
        ListFooterComponentStyle={psLudoBanners?.length > 0 ? styles.psBannerContainer : {}}
        refreshControl={
          <RefreshControl
            refreshing={isLoading}
            onRefresh={() => {
              getAllContests();
            }}
            tintColor={palette.lightBlueLoaderColor}
          />
        }
      />
    );
    return contestListComponent;
  }, [contests, sortOptions, contestCategories, selectedSortOption, isLoading, ftueVideos?.length, psLudoBanners]);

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

  const onRemoveClick = useCallback(() => {
    setSelectedSortOption('');
    setSortOptions(initialSortOptionsState);
  }, []);

  const getAllContests = () => {
    dispatch(fetchCLAllContests({ formatId: selectedGame === SUPPORTED_BOTTOM_TABS.CLASSIC_LUDO ? classicLudoFormatId : contestFormatIdForSelectedTab || contestFormatId, version: clVersion }));
  };

  useEffect(() => {
    if (clVersion === "LUDO_V1") {
      cricLudoLobbyScreenVisited()
    } else if (clVersion === "LUDO_V2") {
      classicLudoLobbyScreenVisited()
    }
    if ((contestFormatIdForSelectedTab !== contestFormatIdDataInState)
      || (selectedGame === SUPPORTED_BOTTOM_TABS.CLASSIC_LUDO && contestFormatId !== classicLudoFormatId)
    ) {
      getAllContests();
    }
  }, [contestFormatIdForSelectedTab, contestFormatIdDataInState, selectedGame]);

  useEffect(() => {
    if (isEmpty(contests) || contests.size === 0) {
      getAllContests();
    }
    dispatch(getFtueVideosForCLV1());
    dispatch(getImagesForContest(-1));
    buyStarsLogService(CL_EVENT.HOME_VISITED);
    return () => {
      dispatch(resetFtueVideos());
    }
  }, []);

  return (
    <>
      <LinearGradient style={styles.containerStyle} locations={[-110, 1]} colors={[palette.offWhite, palette.aquaBlue]} useAngle={true} angle={180} >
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
    marginLeft: 20
  },
  flatListContentContainerStyle: {
    paddingBottom: WINDOW_HEIGHT * 0.048,
  },
  flatListContentContainerStyleWithFooter: {
    paddingBottom: 10,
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
  psBannerContainer: { width: SCREEN_WIDTH, height: SCREEN_HEIGHT * 0.50 }
})
