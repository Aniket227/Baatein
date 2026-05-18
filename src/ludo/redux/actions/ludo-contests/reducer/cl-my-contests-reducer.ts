import { isEmpty } from 'lodash';
import {
  ICLMyContestsData,
ICLMyContestsResponseData
} from "../action/cl-my-contests-action-types";
import { createSlice } from '@reduxjs/toolkit';
import { fetchCLMyContests } from '../action/cl-my-contests-action';

export interface CLMyContestsState {
  myContests: ICLMyContestsData;
  myContestsLoading: boolean;
  myContestsRefreshing: boolean;
  pageNumber: number;
  totalSize: number;
}

const initialState: CLMyContestsState = {
  myContests: {},
  myContestsLoading: false,
  myContestsRefreshing: false,
  pageNumber: 0,
  totalSize: -1,
};

const getMergedData = (currentData: ICLMyContestsData, newData: ICLMyContestsData) => {
  if (isEmpty(currentData)) {
    return newData;
  }
  if (isEmpty(newData)) {
    return currentData;
  }
  const keys = [...Object.keys(currentData), ...Object.keys(newData)];
  let mergedData: ICLMyContestsData = {}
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


const ludoContestsSlice = createSlice({
  name: 'ludoContests',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder.addCase(fetchCLMyContests.pending, (state: CLMyContestsState) => {
      state.myContestsLoading = true
    })

    builder.addCase(fetchCLMyContests.fulfilled, (state: CLMyContestsState, { payload }: { payload: ICLMyContestsResponseData }) => {
      state.myContests = payload.pageNumber === 0 ? payload.data : getMergedData(state.myContests, payload.data);
      state.pageNumber = payload.pageNumber;
      state.myContestsRefreshing = payload.isRefresh;
      state.totalSize = payload.totalSize
    })

    builder.addMatcher(fetchCLMyContests.settled, (state: CLMyContestsState) => {
      state.myContestsLoading = false;
      state.myContestsRefreshing = false
    })
  }
})

export const clMyContestsReducer = ludoContestsSlice.reducer;
