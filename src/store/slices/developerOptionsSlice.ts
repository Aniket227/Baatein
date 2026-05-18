import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { I18nManager } from 'react-native';
import isEmpty from 'lodash/isEmpty';

export type AnalyticsInfo = {
  eventName: string;
  customProperties: object;
};

/** Plain object only – safe for Redux and avoids serialization errors */
export type NetworkLogEntry = {
  type: 'Response' | 'Error';
  url?: string;
  method?: string;
  status?: number;
  duration?: number;
  configData?: string;
  data?: unknown;
  errorStatus?: number;
  errorMessage?: string;
};

interface IDeveloperOptionsState {
  isActive: boolean;
  isInternalUser: boolean;
  networkCalls: Map<number, NetworkLogEntry>;
  analyticsEvents: AnalyticsInfo[];
  playTrumpV2: boolean;
  isArabicEnabled: boolean;
  isHindiEnabled: boolean
}

const initialState: IDeveloperOptionsState = {
  isActive: false,
  isInternalUser: false,
  networkCalls: new Map(),
  analyticsEvents: [],
  playTrumpV2: false,
  isArabicEnabled: I18nManager.isRTL,
  isHindiEnabled: false
};

const developerOptionsSlice = createSlice({
  name: 'developerOptions',
  initialState,
  reducers: {
    setDevOptionsActive: (state, action: PayloadAction<boolean>) => {
      state.isActive = action.payload;
    },
    setInternalUser: (state, action: PayloadAction<boolean>) => {
      state.isInternalUser = action.payload;
    },
    setNetwork: (state, action: PayloadAction<NetworkLogEntry>) => {
      let entries: [number, NetworkLogEntry][] = [];
      try {
        const raw = state.networkCalls;
        if (raw instanceof Map && typeof raw.entries === 'function') {
          entries = Array.from(raw.entries()) as [number, NetworkLogEntry][];
        }
      } catch (_) {}
      const newNetworkEvents = new Map(entries);
      newNetworkEvents.set(Date.now(), action.payload);
      state.networkCalls = newNetworkEvents;
    },
    setAnalytics: (state, action: PayloadAction<AnalyticsInfo>) => {
      if (state.isActive) {
        let newAnalyticsEvents = [];
        if (!isEmpty(state.analyticsEvents)) {
          state.analyticsEvents.forEach(analyticEvent => {
            newAnalyticsEvents.push({ ...analyticEvent });
          });
        }
        newAnalyticsEvents.push(action.payload);
        state.analyticsEvents = newAnalyticsEvents;
      }
    },
    clearAnalytics: (state) => {
      console.log("clearAnalytics")
      state.analyticsEvents = [];
    },
    clearNetwork: (state) => {
      console.log("clearNetwork")
      state.networkCalls = new Map();
    },
    setPlayTrumpV2: (state, action: PayloadAction<boolean>) => {
      state.playTrumpV2 = action.payload;
    },
    setArabicLanguage: (state, action: PayloadAction<boolean>) => {
      state.isArabicEnabled = action.payload;
    },
    resetDeveloperOptions: (state) => {
      state.isActive = false;
      state.isInternalUser = false;
      state.networkCalls = new Map();
      state.analyticsEvents = [];
      state.playTrumpV2 = false;
      state.isArabicEnabled = I18nManager.isRTL;
    },
    setIsHindiEnabled: (state, action: PayloadAction<boolean>) => {
      state.isHindiEnabled = action.payload;
    },
  },
});

export const {
  setDevOptionsActive,
  setInternalUser,
  setNetwork,
  setAnalytics,
  clearAnalytics,
  clearNetwork,
  setPlayTrumpV2,
  setArabicLanguage,
  resetDeveloperOptions,
  setIsHindiEnabled
} = developerOptionsSlice.actions;

/** Use this when reading networkCalls so rehydration (plain object) is normalized to a Map */
export function selectNetworkCallsMap(state: { developerOptions: { networkCalls: unknown } }): Map<number, NetworkLogEntry> {
  const raw = state.developerOptions.networkCalls;
  const map = raw instanceof Map ? raw : new Map();
  return map;
}

export default developerOptionsSlice.reducer;
