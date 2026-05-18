import { createSlice } from "@reduxjs/toolkit";
import {
    CreatorDetailsState
} from "../action/ludo-live-contests-action-types";
import { getCreatorDetails } from "../action/ludo-live-contests-action";

const initialState: CreatorDetailsState = {
  creatorDetails: null,
  isLoading: false,
  error: null,
};

const creatorDetailsSlice = createSlice({
  name: 'creatorDetails',
  initialState,
  reducers: {
    resetCreatorDetails: (state) => {
      state.creatorDetails = null;
      state.isLoading = false;
      state.error = null;
    }
  },
  extraReducers: (builder) => {
    builder.addCase(getCreatorDetails.pending, (state) => {
      state.isLoading = true;
      state.error = null;
    });

    builder.addCase(getCreatorDetails.fulfilled, (state, action) => {
      state.isLoading = false;
      state.creatorDetails = action.payload;
      state.error = null;
    });

    builder.addCase(getCreatorDetails.rejected, (state, action) => {
      state.isLoading = false;
      state.error = action.payload as string || 'Failed to fetch creator details';
    });
  }
});

export const creatorDetailsReducer = creatorDetailsSlice.reducer;
export const { resetCreatorDetails } = creatorDetailsSlice.actions; 