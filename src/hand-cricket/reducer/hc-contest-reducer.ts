import { isEmpty } from "lodash";
import { HCDispatchTypes, HCContest, HCContestCategory, SET_HC_ALL_CONTESTS, SET_HC_ALL_CONTESTS_LOADING, SET_HC_ALL_CONTESTS_REFRESHING, HCContestFormat } from "../action/hc-contest-action-types";

export interface HCContestsState {
  contestcategories: Map<number, HCContestCategory>;
  contests: Map<number, HCContest[]>;
  isLoading: boolean;
  isRefreshing: boolean;
  hcVersion: string;
};

const initialState: HCContestsState = {
  contestcategories: new Map<number, HCContestCategory>(),
  contests: new Map<number, HCContest[]>(),
  isLoading: false,
  isRefreshing: false,
  hcVersion: ''
}

const converToMapContestCategories = (categories: HCContestCategory[]) => {
  const categoryMap = new Map<number, HCContestCategory>();
  categories.forEach((category: HCContestCategory) => {
    categoryMap.set(category.tcContestCategoryId, category)
  });
  return categoryMap;
}

export const fetchHCVerion = (data: HCContestFormat[], formatId: number) => {
  let descriptionName: string = ''

  const formatData = data.find((contestFormatData) => contestFormatData.contestFormatId === formatId);

  if (!isEmpty(formatData)) {
    descriptionName = formatData.description;
  }

  return descriptionName;
}

export const hcContestsReducer = (state: HCContestsState = initialState, action: HCDispatchTypes) => {
  switch (action.type) {
    case SET_HC_ALL_CONTESTS_LOADING:
      return {
        ...state,
        isLoading: true
      }
    case SET_HC_ALL_CONTESTS:
      const contestMap = new Map<number, HCContest[]>();
      Object.entries(action.payload.allContestsResponse.data.contestData).forEach(([key, value]) => {
        contestMap.set(Number(key), value as HCContest[]);
      });
      return {
        ...state,
        contests: contestMap,
        contestcategories: converToMapContestCategories(action.payload.allContestsResponse.data.contestCategoryData),
        isLoading: false,
        isRefreshing: false,
        hcVersion: !isEmpty(action.payload.allContestsResponse.data.contestFormatData) ? fetchHCVerion(action.payload.allContestsResponse.data.contestFormatData, action.payload.allContestsResponse.data.contestFormatId) : state.hcVersion
      }
    case SET_HC_ALL_CONTESTS_REFRESHING:
      return {
        ...state,
        isRefreshing: true
      }
    default:
      return state;
  }
}