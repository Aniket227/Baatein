import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { isEmpty } from 'lodash';
import { NativeModules, Platform } from 'react-native';
import DeviceInfo from 'react-native-device-info';
import { isPlaystoreApp } from '../../components/constants/Constants';
import { FETCH_APP_CONFIG_FAILED, buyStarsLogService } from '../../services/analyticsService';
import { getAppConfig, setSplashVisible, hideReactivationBonus } from '../thunks/appConfigThunks';

const { APKUpdater } = NativeModules;

// Types
export enum PaymentModalSelectedID {
  four = 4,
  one = 1,
  three = 3,
  two = 2,
}

export interface IAppUpdateFlags {
  isModalVisible: boolean; 
  progressStatus: number;
  showLoader: boolean;
  showCancelButton: boolean;
}

export type ReleaseNote = [string, string];

export type ReleaseNotes = {
  apkDownloadLink: string;
  title: string;
  notes: ReleaseNote[];
  banner_image: string;
};

export interface IShowReactivationBonusPopupPayload {
  title: string;
  subTitle: string;
  actionTitle: string;
  deepLinkUrl: string;
  imageUrl: string;
  description: string;
  message?: string;
  timestamp?: string;
  details?: string;
}

export interface IAppConfigData {
  fantasyAppUpdateRedirectionURL: string;
  fantasyHomeBannerRedirectionURL: string;
  leaderboardUrl: string;
  paymentModalConfigID: PaymentModalSelectedID;
  pnwTimerThreshold: number;
  tradeAndFantasyAndroidAppVersion: number;
  tradeAndFantasyAppUpdateRedirectionURL: string;
  tradeAndFantasyHomeBannerRedirectionURL: string;
  tradeContestBannerRedirectionURL: string;
  minSupportedAndroidTradeAndFantasyAppVersion: number;
  lobbyBannerAutoScrollTimeInterval: number;
  lobbyBannerShouldAutoScroll: boolean;
  appUpdateFlags: IAppUpdateFlags;
  performUpdate: any;
  showReactivationBonus: boolean;
  reactivationBonusData: IShowReactivationBonusPopupPayload;
  isSplashVisible: boolean;
  forceUpdateEnabled: boolean;
  tradeFantasyMinVersion: number;
  playStoreMinVersion: number;
  iosMinVersion: number;
  releaseNotes: string;
  latestIOSVersion: number;
  latestPlaystoreVersion: number;
  latestTFVersion: number;
  blockingForceUpdateVersion: number;
}

export interface IAppConfigState extends Omit<IAppConfigData, 'releaseNotes'> {
  releaseNotes: ReleaseNotes;
  isAppUpdateAvailable: boolean;
  loading: boolean;
  error: string | null;
}

export type AppConfigResult = {
  data: IAppConfigData;
  status: number;
  statusText: string;
};

// Initial state
const initialState: IAppConfigState = {
  fantasyAppUpdateRedirectionURL: '',
  fantasyHomeBannerRedirectionURL: '',
  leaderboardUrl: '',
  paymentModalConfigID: 1,
  pnwTimerThreshold: 60,
  tradeAndFantasyAndroidAppVersion: 1,
  tradeAndFantasyAppUpdateRedirectionURL: '',
  tradeContestBannerRedirectionURL: '',
  tradeAndFantasyHomeBannerRedirectionURL: '',
  minSupportedAndroidTradeAndFantasyAppVersion: 1,
  lobbyBannerAutoScrollTimeInterval: 3,
  lobbyBannerShouldAutoScroll: false,
  appUpdateFlags: {
    isModalVisible: false,
    progressStatus: 0,
    showCancelButton: true,
    showLoader: false,
  },
  performUpdate: undefined,
  showReactivationBonus: false,
  reactivationBonusData: {
    title: '₹50 BONUS',
    subTitle: 'CREDITED',
    description: "It's good to see you back\nTo kick start your journey we've\ncredited 50 Bonus to your wallet",
    deepLinkUrl: 'https://buystarslive.page.link/trumpcardLobby',
    actionTitle: 'PLAY PREDICT & WIN',
    imageUrl: '',
  },
  isSplashVisible: true,
  forceUpdateEnabled: false,
  tradeFantasyMinVersion: 0,
  playStoreMinVersion: 0,
  iosMinVersion: 0,
  releaseNotes: {
    apkDownloadLink: '',
    title: '',
    notes: [],
    banner_image: ''
  },
  isAppUpdateAvailable: false,
  latestIOSVersion: 0,
  latestPlaystoreVersion: 0,
  latestTFVersion: 0,
  blockingForceUpdateVersion: 0,
  loading: false,
  error: null,
};



// Helper function to set app config data
const setAppConfigData = (state: IAppConfigState, payload: IAppConfigData) => {
  let releaseNotes: ReleaseNotes = state.releaseNotes;
  try {
    releaseNotes = JSON.parse(payload.releaseNotes);
  } catch (e) {
    // Keep existing release notes if parsing fails
  }

  let newUpdateAvailable = false;
  const versionCode = Number(DeviceInfo.getBuildNumber());
  if (
    (isPlaystoreApp && payload.latestPlaystoreVersion > versionCode) ||
    (Platform.OS === "ios" && payload.latestIOSVersion > versionCode) ||
    (!isPlaystoreApp && Platform.OS !== "ios" && payload.latestTFVersion > versionCode)
  ) {
    newUpdateAvailable = true;
  }

  return {
    ...state,
    fantasyAppUpdateRedirectionURL: payload.fantasyAppUpdateRedirectionURL,
    fantasyHomeBannerRedirectionURL: payload.fantasyHomeBannerRedirectionURL,
    leaderboardUrl: payload.leaderboardUrl,
    paymentModalConfigID: payload?.paymentModalConfigID || 1,
    pnwTimerThreshold: payload?.pnwTimerThreshold || 60,
    tradeContestBannerRedirectionURL: payload.tradeContestBannerRedirectionURL,
    tradeAndFantasyHomeBannerRedirectionURL: payload.tradeAndFantasyHomeBannerRedirectionURL,
    lobbyBannerAutoScrollTimeInterval: payload?.lobbyBannerAutoScrollTimeInterval || 3,
    lobbyBannerShouldAutoScroll: payload?.lobbyBannerShouldAutoScroll,
    forceUpdateEnabled: payload.forceUpdateEnabled,
    tradeFantasyMinVersion: payload.minSupportedAndroidTradeAndFantasyAppVersion,
    playStoreMinVersion: payload.playStoreMinVersion,
    iosMinVersion: payload.iosMinVersion,
    releaseNotes: releaseNotes,
    isAppUpdateAvailable: newUpdateAvailable,
    blockingForceUpdateVersion: payload.blockingForceUpdateVersion
  };
};

// Create the slice
const appConfigSlice = createSlice({
  name: 'appConfig',
  initialState,
  reducers: {
    setUpdateModalVisible: (state, action: PayloadAction<boolean>) => {
      state.appUpdateFlags.isModalVisible = action.payload;
    },
    setUpdateLoading: (state, action: PayloadAction<boolean>) => {
      state.appUpdateFlags.showLoader = action.payload;
    },
    setUpdateProgress: (state, action: PayloadAction<number>) => {
      state.appUpdateFlags.progressStatus = action.payload;
    },
    setUpdateCancel: (state, action: PayloadAction<boolean>) => {
      state.appUpdateFlags.showCancelButton = action.payload;
    },
    setPerformUpdate: (state, action: PayloadAction<any>) => {
      state.performUpdate = action.payload;
    },

    showReactivationBonus: (state, action: PayloadAction<IShowReactivationBonusPopupPayload>) => {
      state.showReactivationBonus = !isEmpty(action.payload) && 
        isEmpty(action.payload.message) && 
        !isEmpty(action.payload.actionTitle);
      state.reactivationBonusData = action.payload;
    }
  },
  extraReducers: (builder) => {
    builder
      .addCase(getAppConfig.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getAppConfig.fulfilled, (state, action) => {
        state.loading = false;
        state.error = null;
        return setAppConfigData(state, action.payload);
      })
      .addCase(getAppConfig.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
        buyStarsLogService(FETCH_APP_CONFIG_FAILED);
      });
  },
});

// Export actions
export const {
  setUpdateModalVisible,
  setUpdateLoading,
  setUpdateProgress,
  setUpdateCancel,
  setPerformUpdate,
  showReactivationBonus
} = appConfigSlice.actions;

// Export reducer
export default appConfigSlice.reducer;
