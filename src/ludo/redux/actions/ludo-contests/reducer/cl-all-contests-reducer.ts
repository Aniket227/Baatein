import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import { CLContest, CLContestCategory, CLContestsState, CLAllContestsResponseData, CLContestFormat } from "../action/cl-all-contests-action-types";
import { fetchCLAllContests } from "../action/cl-all-contests-action";
import { isEmpty } from "lodash";


const initialState: CLContestsState = {
  clAllContestFormats: {},
  contestcategories: new Map<number, CLContestCategory>(),
  contests: new Map<string, CLContest[]>(),
  isLoading: false,
  contestFormatId: 0,
  contestFormatIdForSelectedTab: 0,
  contestFormatIdDataInState: 0,
  clVersion: 'LUDO_V1',
  classicLudoFormatId: 0,
}

const converToMapContestCategories = (categories: CLContestCategory[]) => {
  const categoryMap = new Map<number, CLContestCategory>();
  categories.forEach((category: CLContestCategory) => {
    categoryMap.set(category.tcContestCategoryId, category)
  });
  return categoryMap;
}

export const fetchLudoVerion = (data: CLContestFormat[], formatId: number) => {
  let versionName: string = "LUDO_V1"

  const formatData = data.find((contestFormatData) => contestFormatData.contestFormatId === formatId);

  if (formatData) {
    versionName = formatData.description;
  }

  return versionName;
}

export const fetchClassicLudoFormat = (data: CLContestFormat[]) => {

  const formatData = data.find((contestFormatData) => contestFormatData.description === 'LUDO_V2');

  if (formatData) {
     return formatData.contestFormatId;
  }

  return 0;
}

export const convertToMap = (data: CLContestFormat[]) => {
  const categoryOrFormatMap: { [id: number]: CLContestFormat } = {};

  data.forEach((categoryOrFormat) => {
    categoryOrFormatMap[categoryOrFormat.contestFormatId] = categoryOrFormat;
  });
  return categoryOrFormatMap;
}

export const getFirstContestFormatId = (contestData: { [contestCategoryId: number]: CLContest[] }): number | null => {
  const firstContestCategoryId = Object.keys(contestData)[0];
  const firstContestArray = contestData[Number(firstContestCategoryId)];
  if (firstContestArray && firstContestArray.length > 0) {
    return firstContestArray[0].contestFormatId;
  }
  return 0;
};

const ludoContestsSlice = createSlice({
  name: 'ludoContests',
  initialState,
  reducers: {
    setCLSelectedFormat: (state, action: PayloadAction<{ formatId: number, version: string }>) => {
      state.contestFormatIdForSelectedTab = action.payload.formatId;
      state.clVersion = action.payload.version
    }
  },
  extraReducers: (builder) => {
    builder.addCase(fetchCLAllContests.pending, (state: CLContestsState) => {
      state.isLoading = true
    })

    builder.addCase(fetchCLAllContests.fulfilled, (state: CLContestsState, { payload }: { payload: CLAllContestsResponseData }) => {
      state.contests = new Map(Object.entries(payload.contestData))
      state.contestcategories = converToMapContestCategories(payload.contestCategoryData)
      state.clAllContestFormats = !isEmpty(payload.contestFormatData) ? convertToMap(payload.contestFormatData) : state.clAllContestFormats
      state.contestFormatId = payload.contestFormatId
      state.contestFormatIdForSelectedTab = state.contestFormatIdForSelectedTab || payload.contestFormatId;
      state.contestFormatIdDataInState = !isEmpty(payload.contestData) ? getFirstContestFormatId(payload.contestData) : 0
      state.clVersion = !isEmpty(payload.contestFormatData) ? fetchLudoVerion(payload.contestFormatData, payload.contestFormatId) : state.clAllContestFormats[payload.contestFormatId].description
      state.classicLudoFormatId = !isEmpty(payload.contestFormatData) ? fetchClassicLudoFormat(payload.contestFormatData) : state.classicLudoFormatId
    })

    builder.addMatcher(fetchCLAllContests.settled, (state: CLContestsState) => {
      state.isLoading = false;
    })
  }
})

export const clAllContestsReducer = ludoContestsSlice.reducer;

export const { setCLSelectedFormat } = ludoContestsSlice.actions;
