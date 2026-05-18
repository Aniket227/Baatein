// NOT NEEDED FOR NOW SO COMMENTING IT 





// import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
// import { RefreshControl, SectionList, StyleSheet, Text, View } from 'react-native';
// import Carousel from 'react-native-snap-carousel';
// import { useDispatch, useSelector } from 'react-redux';

// import isEmpty from 'lodash/isEmpty';
// import FastImage from 'react-native-fast-image';
// import { SCREEN_HEIGHT, WINDOW_HEIGHT } from '../../components/constants';
// import { MyMatchWidgetShimmer } from '../../fantasy/components/my-match-widget';

// import { useTranslation } from 'react-i18next';
// import { BannerList } from '../../components/common';
// import { PSBanner } from '../../components/common/banner-ps';
// import { resetFtueVideos } from '../../redux/actions';
// import { BannerInfo } from '../../redux/actions/home-banner/home-banner-action-types';
// import { fetchNormalTCAllContests } from '../../redux/actions/normal-tc/normal-tc-all-contests/normal-tc-all-contests-action';
// import { INormalTCContest, INormalTCContestCategory } from '../../redux/actions/normal-tc/normal-tc-all-contests/normal-tc-all-contests-action-types';
// import { RootState } from '../../redux/reducers';
// import { CLICK_EVENT, EVENT_KEY, TC_CONTENT_NAME, TC_WIDGET_NAMES, buyStarsLogService } from '../../services/analyticsService';
// import { TC_V4_EVENT_KEY } from '../../services/analyticsService/trump-event-constants';
// import { palette } from '../../theme/palette';
// import { FONT_WEIGHT } from '../../theme/typography';
// import { SortOptions } from '../../trump/components/lobby/sort-options/sort-options';
// import { getAppType } from '../../utility/common';
// import { NormalTCContestCard } from '../components/lobby/contest-card/normal-tc-contest-card';
// import { FormatCarousel } from '../components/lobby/format-carousel/format-carousel';


// interface INormalTCAllContests {
//   focused?: boolean;
// }

// export enum SORT_OPTIONS_STATE {
//   DISABLED,
//   DESCENDING,
//   ASCENDING,
// }

// export const sortOptionStateMapping = {
//   2: SORT_OPTIONS_STATE.DISABLED,
//   1: SORT_OPTIONS_STATE.DESCENDING,
//   0: SORT_OPTIONS_STATE.ASCENDING,
// };

// export const initialSortOptionsState = { winnings: 2, table_size: 2, entry_fee: 2 };
// const HelpSortOption = { how_to_play: 3 };

// export const sortOptionMapping = {
//   "Winnings": "winnings",
//   "Table Size": "table_size",
//   "Entry Fee": "entry_fee"
// }

// export const NormalTCAllContestsScreen: React.FC<INormalTCAllContests> = () => {
//   const dispatch = useDispatch();
//   const { t } = useTranslation();
//   const carouselRef = useRef<Carousel<BannerInfo>>();

//   const normalTCNewBanners = useSelector((state: RootState) => state.homeBanner?.normalTCNewBanners);
//   const normalTCPSBanners = useSelector((state: RootState) => state.homeBanner?.psSCBanners);
//   const showGameCarousel = useSelector((state: RootState) => state.commonConfig.showMultipleGameCategoriesSC);

//   const ftueVideos = useSelector((state: RootState) => state.trumpFTUE.ftueVideos);
//   const tableId = useSelector((state: RootState) => state.nTCStaticDataReducer?.tableId) || ''


//   const {
//     normalTCAllContestCategories,
//     normalTCAllContests,
//     normalTCAllContestsLoading,
//     normalTCAllContestsRefreshing,
//     normalTCSelectedFormatId,
//     scContestFormatIdDataInState
//   } = useSelector((state: RootState) => state.normaTCAllContests);


//   const [sortOptions, setSortOptions] = useState<{ [sortOption: string]: number }>(initialSortOptionsState);
//   const [selectedSortOption, setSelectedSortOption] = useState<string>('');

//   const renderItem = ({ item }: { item: INormalTCContest | INormalTCContestCategory; index: number }) => {
//     return !item ? (
//       <MyMatchWidgetShimmer />
//     ) : !isEmpty(item.name) ? (
//       <View style={styles.categoryContainer}>
//         {item.image ? <FastImage source={{ uri: item.image }} style={styles.contestIconStyle} resizeMode="contain" /> : null}
//         <View style={styles.rowContainer}>
//           <View style={styles.categoryHeaderContainer}>
//             <Text style={styles.categorySectionHeader}>{item.name}</Text>
//             <View style={styles.dividerStyle} />
//           </View>
//           {item.description ? <Text style={styles.categoryDescription}>{item.description}</Text> : null}
//         </View>
//       </View>
//     ) : (
//       <NormalTCContestCard contest={item} />
//     );
//   };

//   const renderSectionHeader = (sectionData: { section: { section: string; data: Array<any> } }) => {
//     let { section } = sectionData.section;
//     return section === 'Banner' ? (
//       renderBanner()
//     ) : section === 'Contests' ? (
//       <>
//         {showGameCarousel ? <FormatCarousel /> : null}
//         <View style={styles.formatsAndSortsStyle}>
//           <SortOptions
//             onRemoveClick={onRemoveClick}
//             sortOptions={sortOptions}
//             selectedSortOption={selectedSortOption}
//             onSortOptionClick={onSortOptionClick}
//           />
//         </View>
//       </>
//     ) : null;
//   };

//   const renderPSBanner = useCallback(() => {
//     return !isEmpty(normalTCPSBanners) ? (
//       <View style={styles.psBannerContainer}>
//         <PSBanner banners={normalTCPSBanners} />
//       </View>
//     ) : null;
//   }, [normalTCPSBanners]);

//   const renderBanner = useCallback(() => {
//     return !isEmpty(normalTCNewBanners) ? (
//       <View style={styles.bannerContentContainerStyle}>
//         <BannerList banners={normalTCNewBanners} carouselRef={carouselRef} isMatchTab={true} isNewNavigation />
//       </View>
//     ) : null;
//   }, [normalTCNewBanners]);;

//   const allContestsSorter = (a: INormalTCContest, b: INormalTCContest, selectedSortOption: string, desc: number): number => {
//     switch (selectedSortOption) {
//       case 'winnings':
//         return desc
//           ? (b.prizePoolPerUser * b.size) - (a.prizePoolPerUser * a.size)
//           : (a.prizePoolPerUser * a.size) - (b.prizePoolPerUser * b.size);

//       case 'table_size':
//         return desc ? b.size - a.size : a.size - b.size;

//       case 'entry_fee':
//         return desc
//           ? (Number(b.marketingText || 0) - Number(a.marketingText || 0))
//           : (Number(a.marketingText || 0) - Number(b.marketingText || 0));

//       default:
//         return 0;
//     }
//   };

//   const getSortedContests = useMemo(() => {
//     if (!isEmpty(normalTCAllContests) && !isEmpty(normalTCAllContests[normalTCSelectedFormatId])) {
//       return [...Object.values(normalTCAllContests[normalTCSelectedFormatId]).flat()]
//         .sort((a, b) => allContestsSorter(a, b, selectedSortOption, sortOptions[selectedSortOption]));
//     }
//     return [];
//   }, [normalTCAllContests, normalTCSelectedFormatId, selectedSortOption, sortOptions]);


//   const renderAllContests = useMemo(() => {
//     let contests = selectedSortOption !== '' ? getSortedContests : [];

//     if (!selectedSortOption) {
//       if (!isEmpty(normalTCAllContests) && !isEmpty(normalTCAllContests[normalTCSelectedFormatId]) && !normalTCAllContestsLoading) {
//         Object.keys(normalTCAllContests[normalTCSelectedFormatId])
//           .sort((a, b) => normalTCAllContestCategories[parseInt(a)].priority - normalTCAllContestCategories[parseInt(b)].priority)
//           .forEach((categoryId) => {
//             contests.push(normalTCAllContestCategories[parseInt(categoryId)]);
//             contests.push(...[...normalTCAllContests[normalTCSelectedFormatId][parseInt(categoryId)]]
//               .sort((a, b) => a.priorityOrder - b.priorityOrder));
//           });
//       }
//     }

//     return (
//       <SectionList
//         sections={[
//           { section: 'Banner', data: [] },
//           { section: 'Contests', data: normalTCAllContestsLoading ? new Array(10) : contests },
//         ]}
//         contentContainerStyle={normalTCPSBanners?.length > 0 ? styles.flatListContentContainerStyleWithFooter : styles.flatListContentContainerStyle}
//         showsHorizontalScrollIndicator={false}
//         showsVerticalScrollIndicator={false}
//         renderItem={renderItem}
//         renderSectionHeader={renderSectionHeader}
//         ListFooterComponent={renderPSBanner}
//         ListFooterComponentStyle={normalTCPSBanners?.length > 0 ? styles.psBannerContainer : {}}
//         refreshControl={
//           <RefreshControl
//             refreshing={normalTCAllContestsRefreshing}
//             onRefresh={() => {
//               getAllContests(true);
//             }}
//             tintColor={palette.lightBlueLoaderColor}
//           />
//         }
//       />
//     );
//   }, [
//     normalTCAllContestsLoading,
//     normalTCAllContests,
//     normalTCSelectedFormatId,
//     sortOptions,
//     normalTCAllContestCategories,
//     selectedSortOption,
//     normalTCPSBanners
//   ]);

//   const onHelpIconPress = () => {
//     // open video screen
//     //navigation.navigate(TRUMP_ROUTE_NAMES.TRUMP_FTUE_VIDEO_SCREEN);
//     buyStarsLogService(CLICK_EVENT, {
//       [TC_CONTENT_NAME.FORMAT_PAGE_NAME]: "SC How To Play Clicked",
//       [EVENT_KEY.PAGE_NAME_KEY]: TC_CONTENT_NAME.HOME,
//       gameId: tableId
//     });
//     dispatch({
//       type: 'SHOW_FTUE_VIDEO',
//       payload: {
//         showVideo: true,
//         onVideoComplete: undefined,
//         screen: 'lobby',
//       },
//     });
//   };

//   const onSortOptionClick = (sortOption: string) => {
//     if (sortOption === t('how_to_play')) {
//       onHelpIconPress();
//       return;
//     }
//     buyStarsLogService(CLICK_EVENT, {
//       [TC_CONTENT_NAME.FORMAT_PAGE_NAME]: sortOption,
//       [TC_WIDGET_NAMES.TC_WIDGET_NAME]: TC_WIDGET_NAMES.SORT,
//       [EVENT_KEY.PAGE_NAME_KEY]: TC_CONTENT_NAME.HOME,
//       gameId: tableId
//     });
//     setSelectedSortOption(sortOptionMapping[sortOption]);
//     setSortOptions((prev) => {
//       return { ...initialSortOptionsState, [sortOptionMapping[sortOption]]: (prev[sortOptionMapping[sortOption]] + 1) % 2 };
//     });
//   };

//   const onRemoveClick = () => {
//     setSelectedSortOption('');
//     setSortOptions(initialSortOptionsState);
//   };

//   const getAllContests = (isRefresh: boolean = false) => {
//     dispatch(fetchNormalTCAllContests(normalTCSelectedFormatId, isRefresh));
//   };

//   useEffect(() => {
//     if (scContestFormatIdDataInState !== normalTCSelectedFormatId) {
//       getAllContests();
//     }
//   }, [normalTCSelectedFormatId, scContestFormatIdDataInState]);

//   useEffect(() => {
//     if (isEmpty(ftueVideos)) {
//       setSortOptions(initialSortOptionsState);
//     } else {
//       setSortOptions({ ...initialSortOptionsState, ...HelpSortOption });
//     }
//   }, [ftueVideos]);

//   useEffect(() => {
//     if (isEmpty(normalTCAllContests) || normalTCAllContests.size === 0) {
//       getAllContests();
//     }
//     buyStarsLogService(TC_V4_EVENT_KEY.TC_V4_HOME_VISITED, {
//       gameId: tableId
//     });
//     return () => {
//       dispatch(resetFtueVideos());
//     }
//   }, []);

//   return (
//     <View style={styles.containerStyle}>
//       <View style={styles.subContainerStyle}>{renderAllContests}</View>
//     </View>
//   );
// };

// const styles = StyleSheet.create({
//   containerStyle: {
//     height: '100%',
//     width: '100%',
//     backgroundColor: palette.trumpLobbyGradientEnd,
//   },
//   subContainerStyle: {
//     flex: 1,
//   },
//   bannerContentContainerStyle: {
//     backgroundColor: palette.whiteColor,
//     paddingVertical: 10,
//   },
//   formatsAndSortsStyle: {
//     marginTop: 10,
//     width: '100%',
//     justifyContent: 'space-around',
//     alignItems: 'center',
//     backgroundColor: palette.trumpLobbyGradientEnd,
//     paddingBottom: 5,
//   },
//   flatListContentContainerStyle: {
//     paddingBottom: WINDOW_HEIGHT * 0.048,
//   },
//   flatListContentContainerStyleWithFooter: {
//     paddingBottom: 10,
//   },
//   categorySectionHeader: {
//     fontSize: 14,
//     fontWeight: FONT_WEIGHT.SEMI_BOLD,
//     color: palette.blackColor,
//   },
//   categoryDescription: {
//     paddingTop: 2,
//     fontSize: 12,
//     fontWeight: FONT_WEIGHT.NORMAL,
//     color: palette.mineShaftColor,
//     textAlign: 'left'
//   },
//   categoryContainer: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     width: '100%',
//     marginLeft: 13,
//     paddingTop: 10,
//   },
//   rowContainer: {
//     flexDirection: 'column',
//     width: '100%',
//   },
//   categoryHeaderContainer: {
//     flexDirection: 'row',
//     width: '100%',
//     overflow: 'hidden',
//     alignItems: 'center',
//   },
//   dividerStyle: {
//     width: 599,
//     height: 1,
//     backgroundColor: palette.dimGrayBorderColor,
//     alignSelf: 'center',
//     marginLeft: 4,
//   },
//   contestIconStyle: {
//     height: 40,
//     width: 32,
//     alignSelf: 'center',
//     alignContent: 'center',
//     marginRight: 6,
//   },
//   psBannerContainer: { width: "100%", height: SCREEN_HEIGHT * 0.70 }
// });
