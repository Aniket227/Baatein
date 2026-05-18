import { cloneDeep, isEmpty } from 'lodash';
import { BannerDiscoveryResult, DiscountOfferDetails, PayoutType, UserStreak } from '../../../contest/contest-action-types';
import {
  INormalTCContest,
  INormalTCContestCategory,
  INormalTCContestFormat,
  RESET_NORMAL_TC_ALL_CONTESTS,
  SET_NORMAL_TC_SELECTED_FORMAT_ID,
  SET_NORMAL_TC_ALL_CONTESTS,
  SET_NORMAL_TC_ALL_CONTESTS_LOADING,
  SET_NORMAL_TC_ALL_CONTESTS_REFRESHING,
  NormalTCAllContestsDispatchTypes,
} from '../action/normal-tc-all-contests-action-types';

export interface INormalTCAllContestsState {
  normalTCAllContestFormats: { [id: number]: INormalTCContestFormat };
  normalTCAllContestCategories: { [id: number]: INormalTCContestCategory };
  normalTCAllContests: { [contestFormatId: number]: { [contestCategoryId: number]: INormalTCContest[] } };
  normalTCAllContestsLoading: boolean;
  normalTCAllContestsRefreshing: boolean;
  normalTCSelectedFormatId: number;
  scContestFormatIdForSelectedTab: number | null;
  scContestFormatIdDataInState: number | null;
}

const initialState: INormalTCAllContestsState = {
  normalTCAllContestFormats: {},
  normalTCAllContestCategories: {},
  normalTCAllContests: {},
  normalTCAllContestsLoading: false,
  normalTCAllContestsRefreshing: false,
  normalTCSelectedFormatId: 0,
  scContestFormatIdForSelectedTab: 0,
  scContestFormatIdDataInState: 0
};

const convertToMap = (data: INormalTCContestFormat[] | INormalTCContestCategory[], type: string, allData?: any) => {
  const categoryOrFormatMap: { [id: number]: INormalTCContestFormat | INormalTCContestCategory } = {};
  data.forEach((categoryOrFormat) => {
    if (type === 'category') {

      /** Discounts */
      const categoryData = allData[categoryOrFormat?.tcContestCategoryId]
      if (categoryData && Array.isArray(categoryData)) {
        for (let contestData of categoryData) {
          let offer: DiscountOfferDetails | null = null
          offer = contestData?.offerList?.orderType === 'TRUMP_CARD_JOIN'
            ? (contestData?.offerList?.discountOfferDetails || [])[0]
            : null

          let discountPercentage: number = 0;
          let minimumDiscountQuantity: number = 0;
          let discountQuantity: number = 0;
          if (!!offer && offer?.offerDetails?.payoutType === PayoutType.DISCOUNT) {
            const { offerAmount = 0, minOrderAmount = 0, isPercentageOffer } = offer?.offerDetails
            if (offerAmount) {
              if (isPercentageOffer && minOrderAmount) {
                minimumDiscountQuantity = minOrderAmount;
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

          let discoveryOffer: BannerDiscoveryResult | null = null
          discoveryOffer = contestData?.offerList?.orderType === 'TRUMP_CARD_JOIN'
            ? (contestData?.offerList?.discoveryDetails || [])[0]
            : null
          let contestBanner: string = discoveryOffer?.bannerDetails?.imageUrl || ''

          let streakDetails: UserStreak = contestData?.offerList?.orderType === 'TRUMP_CARD_JOIN'
            ? contestData?.offerList?.userCurrentStreaks || {}
            : null

          const { previousOfferOffset, currentOfferOffset, nextOfferOffset, nextOfferAmount } = streakDetails || {}

          if (previousOfferOffset && currentOfferOffset && nextOfferOffset && nextOfferAmount) {
            contestData.userStreak = streakDetails
          }

          contestData.offerList = contestData?.offerList;
          contestData.discountPercentage = discountPercentage;
          contestData.minimumDiscountQuantity = minimumDiscountQuantity;
          contestData.discountQuantity = discountQuantity;
          contestData.contestBanner = contestBanner;
        }
      }


      categoryOrFormatMap[categoryOrFormat.tcContestCategoryId] = categoryOrFormat;

    } else {
      categoryOrFormatMap[categoryOrFormat.contestFormatId] = categoryOrFormat;
    }
  });
  return categoryOrFormatMap;
};

export const getFirstContestFormatId = (contestData: any): number | null => {
  const firstContestCategoryId = Object.keys(contestData)[0];
  const firstContestArray = contestData[Number(firstContestCategoryId)];
  if (firstContestArray && firstContestArray.length > 0) {
    return firstContestArray[0].contestFormatId;
  }
  return 0;
};

export const normalTCAllContestsReducer = (state: INormalTCAllContestsState = initialState, action: NormalTCAllContestsDispatchTypes) => {
  switch (action.type) {
    case SET_NORMAL_TC_ALL_CONTESTS:
      let newNTCAllContests: any = {};
      const oldContestsKeys = Object.keys(state.normalTCAllContests);
      oldContestsKeys.forEach((key: string) => {
        const contestKeys = Object.keys(state.normalTCAllContests[Number(key)]);
        let newContestKeyPair: any = {}
        contestKeys.forEach((contestKey) => {
          newContestKeyPair[Number(contestKey)] = cloneDeep(state.normalTCAllContests[Number(key)][Number(contestKey)])
        })
        newNTCAllContests[Number(key)] = newContestKeyPair;
      });
      return {
        ...state,
        normalTCAllContestsLoading: false,
        normalTCAllContestsRefreshing: false,
        normalTCAllContestFormats: convertToMap(action.payload.normalTCAllContestsResponse.data.contestFormatData, 'format'),
        normalTCAllContestCategories: convertToMap(
          cloneDeep(action.payload.normalTCAllContestsResponse.data.contestCategoryData).sort((a, b) => a.priority - b.priority),
          'category',
          action.payload.normalTCAllContestsResponse.data.contestData
        ),
        normalTCAllContests: action.payload.formatId
          ? {
            ...newNTCAllContests,
            [action.payload.formatId]: action.payload.normalTCAllContestsResponse.data.contestData,
          }
          : { ...newNTCAllContests },
        scContestFormatIdDataInState: !isEmpty(action.payload.normalTCAllContestsResponse.data.contestData) ? getFirstContestFormatId(action.payload.normalTCAllContestsResponse.data.contestData) : 0
      };
    case SET_NORMAL_TC_ALL_CONTESTS_LOADING:
      return { ...state, normalTCAllContestsLoading: action.payload };
    case SET_NORMAL_TC_ALL_CONTESTS_REFRESHING:
      return { ...state, normalTCAllContestsRefreshing: action.payload };
    case SET_NORMAL_TC_SELECTED_FORMAT_ID:
      return { ...state, normalTCSelectedFormatId: action.payload };
    case RESET_NORMAL_TC_ALL_CONTESTS:
      return initialState;
    default:
      return state;
  }
};

