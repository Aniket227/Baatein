import { createAsyncThunk, createSlice, PayloadAction } from "@reduxjs/toolkit";
import { Api } from "../../services/api/Api";
import { GamesTab } from "../../types/abExpTypes";

interface FeatureFlag {
  enabled: boolean;
  experimentId: string;
  variant: string;
  reason: string;
}

export interface AbExpConfigState {
  addCashExp: Partial<FeatureFlag>;
  voiceModeExp: Partial<FeatureFlag>;
  loading: boolean;
  isLoadingTabsConfig: boolean;
  tabsConfig: GamesTab[]
}

const initialState: AbExpConfigState = {
  addCashExp: {},
  voiceModeExp: {},
  loading: false,
  isLoadingTabsConfig: false,
  tabsConfig: []
};

export const fetchAbExpConfig = createAsyncThunk(
  "abExpConfig/fetch",
  async () => {
    try {
      const res = await Api.getAbExpConfig()
      return res;
    } catch (err) {
      console.log("Error getting ABExp")
    }
  }
);

export const fetchTabsAbExpConfig = createAsyncThunk(
  "tabsAbExpConfig/fetch",
  async () => {
    try {
      const res = await Api.getTabsAbExpConfig()
      return res;
    } catch (err) {
      console.log("Error getting Tabs ABExp")
    }
  }
);

const abExpConfigSlice = createSlice({
  name: 'abExpConfig',
  initialState,
  reducers: {
    setAddCashExp: (state, action: PayloadAction<Partial<FeatureFlag>>) => {
      state.addCashExp = action.payload;
    },
    setVoiceModeExp: (state, action: PayloadAction<Partial<FeatureFlag>>) => {
      state.voiceModeExp = action.payload;
    },
  },
  extraReducers: builder => {
    builder
      .addCase(fetchAbExpConfig.pending, state => {
        state.loading = true;
      })
      .addCase(fetchAbExpConfig.fulfilled, (state, action) => {
        state.addCashExp = action.payload?.data?.experiments?.ADDCASH || {};
        state.voiceModeExp = action.payload?.data?.experiments?.VOICEMODE || {};
      })
      .addCase(fetchAbExpConfig.rejected, state => {
        state.loading = false;
      })
      .addCase(fetchTabsAbExpConfig.pending, (state) => {
        state.isLoadingTabsConfig = true;
      })
      .addCase(fetchTabsAbExpConfig.fulfilled, (state, action) => {
        console.log("fetchTabsAbExpConfig", action?.payload?.data?.data)
        state.tabsConfig = (action?.payload?.data?.data || [])
      })
      .addCase(fetchTabsAbExpConfig.rejected, (state) => {
        state.isLoadingTabsConfig = false;
      })
  },
});

export const { setAddCashExp, setVoiceModeExp } = abExpConfigSlice.actions;
export default abExpConfigSlice.reducer;
