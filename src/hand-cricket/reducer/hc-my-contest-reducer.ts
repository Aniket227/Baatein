import { isEmpty } from 'lodash';
import {
  IHCMyContestsData,
  RESET_HC_MY_CONTESTS,
  SET_HC_MY_CONTESTS,
  SET_HC_MY_CONTESTS_LOADING,
  SET_HC_MY_CONTESTS_REFRESHING,
  HCMyContestsDispatchTypes
} from "../action/hc-my-contest-action-types"

export interface IHCMyContestsState {
  myContests: IHCMyContestsData;
  myContestsLoading: boolean;
  myContestsRefreshing: boolean;
  pageNumber: number;
  totalSize: number;
}

const initialState: IHCMyContestsState = {
  myContests: {},
  myContestsLoading: false,
  myContestsRefreshing: false,
  pageNumber: 0,
  totalSize: -1,
};

const getMergedData = (currentData: IHCMyContestsData, newData: IHCMyContestsData) => {
  if (isEmpty(currentData)) {
    return newData;
  }
  if (isEmpty(newData)) {
    return currentData;
  }
  const keys = [...Object.keys(currentData), ...Object.keys(newData)];
  let mergedData: IHCMyContestsData = {}
  keys.map((key) => {
    if (isEmpty(currentData[key])) {
      mergedData[key] = newData[key];
      return;
    }
    if (isEmpty(newData[key])) {
      mergedData[key] = currentData[key];
      return;
    }
    const mergedArray = [...currentData[key],...newData[key]]
    mergedData[key] = mergedArray;
    return;
  });
  return mergedData;
}

export const HCMyContestsReducer = (state: IHCMyContestsState = initialState, action: HCMyContestsDispatchTypes) => {
  switch (action.type) {
    case SET_HC_MY_CONTESTS:
      return {
        myContests: action.payload.isRefresh || action.payload.pageNumber === 0 ? action.payload.data : getMergedData(state.myContests, action.payload.data),
        pageNumber: action.payload.pageNumber,
        totalSize: action.payload.totalSize,
        myContestsLoading: false,
        myContestsRefreshing: false,
      };
    case SET_HC_MY_CONTESTS_LOADING:
      return { ...state, myContestsLoading: action.payload };
    case SET_HC_MY_CONTESTS_REFRESHING:
      return { ...state, myContestsRefreshing: action.payload };
    case RESET_HC_MY_CONTESTS:
      return initialState;   
    default:
      return state;
  }
};
