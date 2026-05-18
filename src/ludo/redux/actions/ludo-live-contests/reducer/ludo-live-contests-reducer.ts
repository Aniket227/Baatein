import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import {
  LudoLiveContest,
  LudoLiveContestCategory,
  LudoLiveContestsState,
  LudoLiveAllContestsResponseData,
  LudoLiveContestFormat
} from "../action/ludo-live-contests-action-types";
import { fetchLudoLiveAllContests } from "../action/ludo-live-contests-action";
import { isEmpty } from "lodash";

const initialState: LudoLiveContestsState = {
  ludoLiveAllContestFormats: {},
  contestcategories: new Map<number, LudoLiveContestCategory>(),
  contests: new Map<string, LudoLiveContest[]>(),
  isLoading: false,
  contestFormatId: 0,
  contestFormatIdForSelectedTab: 0,
  contestFormatIdDataInState: 0,
  ludoLiveVersion: 'LUDO_LIVE_V1',
  ludoLiveFormatId: 0,
}

const converToMapContestCategories = (categories: LudoLiveContestCategory[]) => {
  const categoryMap = new Map<number, LudoLiveContestCategory>();
  categories.forEach((category: LudoLiveContestCategory) => {
    categoryMap.set(category.tcContestCategoryId, category)
  });
  return categoryMap;
}

export const fetchLudoLiveVersion = (data: LudoLiveContestFormat[], formatId: number) => {
  let versionName: string = "LUDO_LIVE_V1"

  const formatData = data.find((contestFormatData) => contestFormatData.contestFormatId === formatId);

  if (formatData) {
    versionName = formatData.description;
  }

  return versionName;
}

export const fetchLudoLiveFormat = (data: LudoLiveContestFormat[]) => {
  const formatData = data.find((contestFormatData) => contestFormatData.description === 'LUDO_LIVE_V1');

  if (formatData) {
     return formatData.contestFormatId;
  }

  return 0;
}

export const convertToMap = (data: LudoLiveContestFormat[]) => {
  const categoryOrFormatMap: { [id: number]: LudoLiveContestFormat } = {};

  data.forEach((categoryOrFormat) => {
    categoryOrFormatMap[categoryOrFormat.contestFormatId] = categoryOrFormat;
  });
  return categoryOrFormatMap;
}

export const getFirstContestFormatId = (contestData: { [contestCategoryId: number]: LudoLiveContest[] }): number | null => {
  const firstContestCategoryId = Object.keys(contestData)[0];
  const firstContestArray = contestData[Number(firstContestCategoryId)];
  if (firstContestArray && firstContestArray.length > 0) {
    return firstContestArray[0].contestFormatId;
  }
  return 0;
};

// Utility function to get the best discount option (highest discount amount)
const getBestDiscountOption = (discountOptions: Array<{
  offerId: number;
  offerAmount: number;
  offerThreshold: number;
  isPercentageOffer: boolean;
  showCutPrice: boolean;
  displayText?: string;
}>) => {
  if (!discountOptions || discountOptions.length === 0) {
    return null;
  }
  
  // Sort by discount amount in descending order and return the first one
  return discountOptions.sort((a, b) => b.offerAmount - a.offerAmount)[0];
};

const processDiscountOffers = (offerList: any) => {
  if (!offerList || !offerList.discountOfferDetails || !Array.isArray(offerList.discountOfferDetails)) {
    return [];
  }

  const discountOptions: Array<{
    offerId: number;
    offerAmount: number;
    offerThreshold: number;
    isPercentageOffer: boolean;
    showCutPrice: boolean;
    displayText?: string; // Human readable discount text
  }> = [];

  offerList.discountOfferDetails.forEach((discountOffer: any) => {
    if (discountOffer.offerDetails) {
      const { offerId, offerAmount, offerThreshold, isPercentageOffer, showCutPrice } = discountOffer.offerDetails;
      
      // Create human readable display text
      let displayText = '';
      if (isPercentageOffer) {
        displayText = `${offerAmount}% off on ₹${offerThreshold}`;
      } else {
        displayText = `₹${offerAmount} off on ₹${offerThreshold}`;
      }
      
      discountOptions.push({
        offerId,
        offerAmount,
        offerThreshold,
        isPercentageOffer,
        showCutPrice,
        displayText
      });
    }
  });

  return discountOptions;
};

// Utility function to add discount options to contest data
const addDiscountOptionsToContests = (contestData: { [contestCategoryId: number]: LudoLiveContest[] }) => {
  const updatedContestData: { [contestCategoryId: number]: LudoLiveContest[] } = {};

  Object.keys(contestData).forEach(categoryId => {
    const contests = contestData[Number(categoryId)];
    updatedContestData[Number(categoryId)] = contests.map(contest => {
      if (contest.offerList) {
        const discountOptions = processDiscountOffers(contest.offerList);
        return {
          ...contest,
          discountOptions
        };
      }
      return contest;
    });
  });

  return updatedContestData;
};

const ludoLiveContestsSlice = createSlice({
  name: 'ludoLiveContests',
  initialState,
  reducers: {
    setLudoLiveSelectedFormat: (state, action: PayloadAction<{ formatId: number, version: string }>) => {
      state.contestFormatIdForSelectedTab = action.payload.formatId;
      state.ludoLiveVersion = action.payload.version
    }
  },
  extraReducers: (builder) => {
    builder.addCase(fetchLudoLiveAllContests.pending, (state: LudoLiveContestsState) => {
      state.isLoading = true
    })

    builder.addCase(fetchLudoLiveAllContests.fulfilled, (state: LudoLiveContestsState, { payload }: { payload: LudoLiveAllContestsResponseData }) => {
      // Process contest data to add discount options
      const processedContestData = addDiscountOptionsToContests(payload.contestData);
      
      state.contests = new Map(Object.entries(processedContestData))
      state.contestcategories = converToMapContestCategories(payload.contestCategoryData)
      state.ludoLiveAllContestFormats = !isEmpty(payload.contestFormatData) ? convertToMap(payload.contestFormatData) : state.ludoLiveAllContestFormats
      state.contestFormatId = payload.contestFormatId
      state.contestFormatIdForSelectedTab = state.contestFormatIdForSelectedTab || payload.contestFormatId;
      state.contestFormatIdDataInState = !isEmpty(processedContestData) ? getFirstContestFormatId(processedContestData) : 0
      state.ludoLiveVersion = !isEmpty(payload.contestFormatData) ? fetchLudoLiveVersion(payload.contestFormatData, payload.contestFormatId) : state.ludoLiveAllContestFormats[payload.contestFormatId]?.description || 'LUDO_LIVE_V1'
      state.ludoLiveFormatId = !isEmpty(payload.contestFormatData) ? fetchLudoLiveFormat(payload.contestFormatData) : state.ludoLiveFormatId
    })

    builder.addMatcher(fetchLudoLiveAllContests.settled, (state: LudoLiveContestsState) => {
      state.isLoading = false;
    })
  }
})

export const ludoLiveContestsReducer = ludoLiveContestsSlice.reducer;

export const { setLudoLiveSelectedFormat } = ludoLiveContestsSlice.actions; 