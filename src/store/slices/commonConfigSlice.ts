import { createSlice, PayloadAction, createAsyncThunk } from '@reduxjs/toolkit';
import { isEmpty } from 'lodash';
import Config from 'react-native-config';
import { isPlaystoreApp, APP_TYPE } from '../../components/constants/Constants';
import { buyStarsLogService } from '../../services/analyticsService';
import { Api } from '../../services/api';
import { API_STATUS } from '../../services/api-constants';
import { isProberApp } from '../../utils/common';
import { collection, doc, getFirestore, setDoc } from '@react-native-firebase/firestore';
const db = getFirestore();
import { setIsAppReviewed } from './userSlice';

// Types
export type ConfigDataItem = {
  id: number;
  name: string;
  value: number | string;
};

export type ConfigDataItemResult = {
  data: Array<ConfigDataItem>;
  status: number;
  statusText: string;
};

export type BottomTab = {
  name: string;
  displayName: string;
  newDisplayName?: string;
};

export enum SUPPORTED_BOTTOM_TABS {
  FANTASY = 'FANTASY',
  TRUMP_V1 = 'TRUMP_V1',
  TRUMP_V2 = 'TRUMP_V2',
  PREDICT_AND_WIN = 'PredictAndWin',
  MY_CONTESTS = 'MY_CONTESTS',
  YES_NO = 'YAYNAY',
  BUY_PLAYERS = 'BUY_PLAYERS',
  MY_ORDERS = 'MY_ORDERS',
  CRIC_POKER = 'CRIC_POKER',
  SF_INSIDE_FANTASY = 'SF_INSIDE_FANTASY',
  ALL_GAMES = 'ALL_GAMES',
  ADD_CASH = 'ADD_CASH',
  GAMES_ARENA = 'GAMES_ARENA',
  ADD_CASH_V2 = 'ADD_CASH_V2',
  WITHDRAW_FUND_V2 = 'WITHDRAW_FUND_V2',
  NEW_TDS = 'NEW_TDS',
  NEW_JUSPAY_UI = 'NEW_JUSPAY_UI',
  YN_TWO_QUE_EXPANDED = "ynTwoQueExpanded",
  YN_EXIT_OPTION = 'YN_EXIT_OPTION',
  NORMAL_TC = 'NORMAL_TC',
  SHOW_GST_BOX = 'SHOW_GST_BOX',
  SHOW_TC_V4_FTUE_BANNER = 'SHOW_TC_V4_FTUE_BANNER',
  IS_NEW_MATCH_CARD_ENABLED = 'IS_NEW_MATCH_CARD_ENABLED',
  IS_STAR_ELEVEN_ENABLED = 'IS_STAR_ELEVEN_ENABLED',
  IS_PNW_IN_PS_APP_ENABLED = 'IS_PNW_IN_PS_APP_ENABLED',
  IS_ADD_CASH_TOTAL_ENABLED = 'IS_ADD_CASH_TOTAL_ENABLED',
  LIVE_STREAM = 'LIVE_STREAM',
  REFER_EARN = 'REFER_EARN',
  RAF_WORKING = 'RAF_WORKING',
  RAF_DASHBOARD = 'RAF_DASHBOARD',
  RAF_REVAMP_HINDI_AUDIO = 'RAF_REVAMP_HINDI_AUDIO',
  RAF_REVAMP_ENGLISH_AUDIO = 'RAF_REVAMP_ENGLISH_AUDIO',
  RAF_REVAMP_IMAGE = 'RAF_REVAMP_IMAGE',
  RAF_REVAMP_TNC = 'RAF_REVAMP_TNC',
  RAF_MESSAGE = 'RAF_MESSAGE',
  RAF_INVITE = 'RAF_INVITE',
  RAF_ICON = 'RAF_ICON',
  HAND_CRICKET = "HAND_CRICKET",
  SHOW_RED_LIVE_ICON = 'showRedLiveIcon',
  SHOW_CREATE_TEAM = 'SHOW_CREATE_TEAM',
  SHOW_STAR_TEAM_INSDIE = 'SHOW_STAR_TEAM_INSDIE',
  SHOW_PIP_BY_DEFAULT_V2 = 'SHOW_PIP_BY_DEFAULT_V2',
  ENABLE_ADD_CASH_BY_PASS = 'ENABLE_ADD_CASH_BY_PASS',
  SHOW_NEW_YN_UI = 'SHOW_NEW_YN_UI',
  CRIC_LUDO = 'CRIC_LUDO',
  SHOW_WTD_ON_ACCOUNT_BALANCE = 'SHOW_WTD_ON_ACCOUNT_BALANCE',
  SHOW_MULTIPLE_CATEGORIES_SC = 'SHOW_MULTIPLE_CATEGORIES_SC',
  CACHE_UPCOMING_MATCHES_DATA = 'CACHE_UPCOMING_MATCHES_DATA',
  CACHE_AGGREGATED_CONTESTS_DATA = 'CACHE_AGGREGATED_CONTESTS_DATA',
  ENABLE_VS_CONTEST_PS_APP = 'ENABLE_VS_CONTEST_PS_APP',
  SEND_CACHING_EVENTS = 'SEND_CACHING_EVENTS',
  IS_PS_MIGRATION_ENABLED = "IS_PS_MIGRATION_ENABLED",
  VERSUS_CONTESTS = 'VERSUS_CONTESTS',
  CLASSIC_LUDO = "CLASSIC_LUDO",
  LUDO_LIVE_V1 = 'LUDO_LIVE_V1',
  SHOW_SUBSCRIPTION_SCREEN = "SHOW_SUBSCRIPTION_SCREEN",
  SHOW_TIMED_CONTEST_CARD_TIMER = "SHOW_TIMED_CONTEST_CARD_TIMER",
  SUBS_ORDER_ASC = "SUBS_ORDER_ASC",
}

export const SUPPORTED_GAMES = [
  SUPPORTED_BOTTOM_TABS.FANTASY.toString(),
  SUPPORTED_BOTTOM_TABS.TRUMP_V1.toString(),
  SUPPORTED_BOTTOM_TABS.TRUMP_V2.toString(),
  SUPPORTED_BOTTOM_TABS.PREDICT_AND_WIN.toString(),
  SUPPORTED_BOTTOM_TABS.YES_NO.toString(),
  SUPPORTED_BOTTOM_TABS.CRIC_POKER.toString(),
  SUPPORTED_BOTTOM_TABS.NORMAL_TC.toString(),
  SUPPORTED_BOTTOM_TABS.HAND_CRICKET.toString(),
  SUPPORTED_BOTTOM_TABS.CRIC_LUDO.toString(),
  SUPPORTED_BOTTOM_TABS.CLASSIC_LUDO.toString(),
  SUPPORTED_BOTTOM_TABS.LUDO_LIVE_V1.toString()
];

export const SUPPORTED_BOTTOM_TABS_NAMES = {
  FANTASY: 'FANTASY',
  TRUMP_V1: 'TRUMP_V1',
  TRUMP_V2: 'TRUMP_V2',
  PredictAndWin: 'PredictAndWin',
  MY_CONTESTS: 'MY_CONTESTS',
  YAYNAY: 'YAYNAY',
  CRIC_POKER: 'CRIC_POKER',
  ALL_GAMES: 'ALL_GAMES',
  ADD_CASH: 'ADD_CASH',
  NORMAL_TC: 'NORMAL_TC',
  LIVE_STREAM: 'LIVE_STREAM',
  REFER_EARN: 'REFER_EARN',
  HAND_CRICKET: 'HAND_CRICKET',
  CRIC_LUDO: 'CRIC_LUDO',
  CLASSIC_LUDO: 'CLASSIC_LUDO',
  LUDO_LIVE_V1: 'LUDO_LIVE_V1',
};

export const DEFAULT_BOTTOM_TABS = [
  {
    name: SUPPORTED_BOTTOM_TABS.ALL_GAMES,
    displayName: 'All Games',
  },
  {
    name: SUPPORTED_BOTTOM_TABS.GAMES_ARENA,
    displayName: 'Games Arena',
  },
  {
    name: SUPPORTED_BOTTOM_TABS.MY_CONTESTS,
    displayName: 'My Contests',
  },
  {
    name: SUPPORTED_BOTTOM_TABS.ADD_CASH,
    displayName: 'Add Cash',
  },
  {
    name: SUPPORTED_BOTTOM_TABS.REFER_EARN,
    displayName: 'Earn Cash',
  }
];

export const DEFAULT_BOTTOM_TABS_LUDO_PANTI = [
  {
    name: SUPPORTED_BOTTOM_TABS.ALL_GAMES,
    displayName: 'All Games',
  },
  {
    name: SUPPORTED_BOTTOM_TABS.MY_CONTESTS,
    displayName: 'My Contests',
  }
];

export const DEFAULT_MY_CONTESTS_TABS = [
  {
    key: SUPPORTED_BOTTOM_TABS.FANTASY,
    title: 'Fantasy',
  },
  {
    key: SUPPORTED_BOTTOM_TABS.YES_NO,
    title: 'Yes/No',
  },
  {
    key: SUPPORTED_BOTTOM_TABS.NORMAL_TC,
    title: 'Stat Clash',
  },
  {
    key: SUPPORTED_BOTTOM_TABS.HAND_CRICKET,
    title: "Hand Cricket"
  },
  {
    key: SUPPORTED_BOTTOM_TABS.CRIC_LUDO,
    title: 'Ludo',
  },
  {
    key: SUPPORTED_BOTTOM_TABS.TRUMP_V2,
    title: 'Trump Cards',
  },
  {
    key: SUPPORTED_BOTTOM_TABS.CLASSIC_LUDO,
    title: 'Classic Ludo',
  },
  {
    key: SUPPORTED_BOTTOM_TABS.LUDO_LIVE_V1,
    title: 'Ludo Live',
  },
];

export const DEFAULT_MY_CONTESTS_TABS_PS = [
  {
    key: SUPPORTED_BOTTOM_TABS.FANTASY,
    title: 'Fantasy',
  },
  {
    key: SUPPORTED_BOTTOM_TABS.PREDICT_AND_WIN,
    title: 'Predict & Win'
  },
  {
    key: SUPPORTED_BOTTOM_TABS.VERSUS_CONTESTS,
    title: 'VS Fantasy'
  },
  {
    key: SUPPORTED_BOTTOM_TABS.CRIC_LUDO,
    title: 'Ludo',
  },
  {
    key: SUPPORTED_BOTTOM_TABS.LUDO_LIVE_V1,
    title: 'Live Ludo',
  },
  {
    key: SUPPORTED_BOTTOM_TABS.YES_NO,
    title: 'Yes/No',
  },
  {
    key: SUPPORTED_BOTTOM_TABS.NORMAL_TC,
    title: 'Stat Clash',
  },
  {
    key: SUPPORTED_BOTTOM_TABS.HAND_CRICKET,
    title: "Hand Cricket"
  },
  {
    key: SUPPORTED_BOTTOM_TABS.TRUMP_V2,
    title: 'Trump Cards',
  },
];

export const DEFAULT_MY_CONTESTS_TABS_LUDO_PANTI = [
  {
    key: SUPPORTED_BOTTOM_TABS.CRIC_LUDO,
    title: 'Ludo',
  },
  {
    key: SUPPORTED_BOTTOM_TABS.NORMAL_TC,
    title: 'Stat Clash',
  },
  {
    key: SUPPORTED_BOTTOM_TABS.HAND_CRICKET,
    title: "Hand Cricket"
  },
  {
    key: SUPPORTED_BOTTOM_TABS.CLASSIC_LUDO,
    title: 'Classic Ludo',
  },
  {
    key: SUPPORTED_BOTTOM_TABS.TRUMP_V2,
    title: 'Trump Cards',
  }
];

export const DEFAULT_MY_CONTESTS_TABS_PROBER = [
  {
    key: SUPPORTED_BOTTOM_TABS.YES_NO,
    title: 'Yes/No',
  },
  {
    key: SUPPORTED_BOTTOM_TABS.CRIC_LUDO,
    title: 'Ludo',
  },
  {
    key: SUPPORTED_BOTTOM_TABS.NORMAL_TC,
    title: 'Stat Clash',
  },
  {
    key: SUPPORTED_BOTTOM_TABS.HAND_CRICKET,
    title: "Hand Cricket"
  },
  {
    key: SUPPORTED_BOTTOM_TABS.CLASSIC_LUDO,
    title: 'Classic Ludo',
  },
  {
    key: SUPPORTED_BOTTOM_TABS.TRUMP_V2,
    title: 'Trump Cards',
  }
];

export type IBottomNavigationResult = {
  data: {
    data: BottomTab[];
  };
  status: number;
  message: string;
};

// State interface
export interface ICommonConfigState {
  isLoading: boolean;
  orderConfigs: Array<ConfigDataItem>;
  bottomTabs: Array<BottomTab>;
  gamesSupported: {
    title: string;
    key: string;
  }[];
  showBuyPlayers: boolean;
  showMyOrders: boolean;
  showYesNoInsideFantasy: boolean;
  isYNExitOptionEnabled: boolean;
  selectedGame: string;
  isNewAddCashEnabled: boolean;
  isNewWithdrawFundEnabled: boolean;
  isNewJuspayUIEnabled: boolean;
  ynTwoQueExpanded: boolean;
  isNewTDSEnabled: boolean;
  deepLinkRequested: string;
  showGSTBoxAddCashV1: boolean;
  showTCV4FTUEBanner: boolean;
  isStarElevenEnabled: boolean;
  isPNWInsidePSAppEnabled: boolean;
  isAddCashTotalEnabled: boolean;
  referralLink: string;
  refInviteUrl: string;
  refHowItWorksUrl: string;
  refDashboardUrl: string;
  refRevampHindiAudio: string;
  refRevampEnglishAudio: string;
  refRevampImage: string;
  refRevampTnc: string;
  refMessage: string;
  refLogo: string;
  showRedLiveIcon: boolean;
  showCreateTeam: boolean;
  showStarTeamInside: boolean;
  showPipByDefault: boolean;
  isAddCashByPassEnabled: boolean;
  showNewYnUI: boolean;
  showWtdOnAccountBalance: boolean;
  showMultipleGameCategoriesSC: boolean;
  cacheUpcomingMatchesData: boolean;
  cacheAggregatedContestsData: boolean;
  isVSInsidePSAppEnabled: boolean;
  sendCachingEvents: boolean;
  playGameSound: boolean;
  isPSMigrationEnabled: boolean;
  isAllGamesIncludeClassicLudo: boolean;
  showSubscriptionScreen: boolean;
  showTimedContestCardTimer: boolean;
  freeGameCount?: number | null;
  showSubsOrderAsc: boolean;
}

// Initial state
const initialState: ICommonConfigState = {
  isLoading: false,
  orderConfigs: [],
  bottomTabs: DEFAULT_BOTTOM_TABS,
  gamesSupported: isPlaystoreApp ? DEFAULT_MY_CONTESTS_TABS_PS : DEFAULT_MY_CONTESTS_TABS,
  showBuyPlayers: false,
  showMyOrders: false,
  showYesNoInsideFantasy: false,
  isYNExitOptionEnabled: false,
  selectedGame: SUPPORTED_BOTTOM_TABS.FANTASY,
  isNewTDSEnabled: false,
  isNewAddCashEnabled: false,
  isNewWithdrawFundEnabled: true,
  isNewJuspayUIEnabled: false,
  ynTwoQueExpanded: false,
  deepLinkRequested: '',
  showGSTBoxAddCashV1: false,
  showTCV4FTUEBanner: false,
  isStarElevenEnabled: true,
  isPNWInsidePSAppEnabled: false,
  isAddCashTotalEnabled: false,
  referralLink: '',
  refInviteUrl: '',
  refHowItWorksUrl: '',
  refDashboardUrl: '',
  refRevampHindiAudio: '',
  refRevampEnglishAudio: '',
  refRevampImage: '',
  refRevampTnc: '',
  refMessage: '',
  refLogo: '',
  showRedLiveIcon: false,
  showCreateTeam: true,
  showStarTeamInside: true,
  showPipByDefault: false,
  showNewYnUI: false,
  showWtdOnAccountBalance: false,
  showMultipleGameCategoriesSC: false,
  cacheUpcomingMatchesData: false,
  cacheAggregatedContestsData: false,
  isVSInsidePSAppEnabled: false,
  sendCachingEvents: false,
  playGameSound: true,
  isAddCashByPassEnabled: false,
  isPSMigrationEnabled: false,
  isAllGamesIncludeClassicLudo: false,
  showSubscriptionScreen: false,
  showTimedContestCardTimer: false,
  freeGameCount: null,
  showSubsOrderAsc: false,
};

// Helper functions
const getGamesSupportedBasedonAppType = () => {
  if (isPlaystoreApp) {
    return DEFAULT_MY_CONTESTS_TABS_PS;
  }
  if (Config.APP_TYPE === APP_TYPE.FANTASY) {
    return DEFAULT_MY_CONTESTS_TABS_LUDO_PANTI;
  }
  if (Config.APP_TYPE === APP_TYPE.PROBER_APP) {
    return DEFAULT_MY_CONTESTS_TABS_PROBER;
  }
  return [];
};

const getBottomTabsBasedonAppType = () => {
  if (Config.APP_TYPE === APP_TYPE.FANTASY || Config.APP_TYPE === APP_TYPE.PROBER_APP) {
    return DEFAULT_BOTTOM_TABS_LUDO_PANTI;
  }
  return [];
};

// Async thunks
export const getCommonConfigAction = createAsyncThunk(
  'commonConfig/getCommonConfig',
  async () => {
    const result: ConfigDataItemResult = await Api.getCommonConfigs();
    if (result && result.status === API_STATUS.SUCCESSFUL) {
      return result.data;
    }
    throw new Error('Failed to fetch common configs');
  }
);

export const setFeedbackForUser = (userId: string, feedback: string) => {
  return async (dispatch: any) => {
    try {
      await setDoc(
        doc(collection(db, 'feedback'), userId),
        { feedback }
      );
      dispatch(setIsAppReviewed(true))
    } catch (e) {
    }
  }
}

export const getBottomTabConfig = createAsyncThunk(
  'commonConfig/getBottomTabConfig',
  async () => {
    const result: IBottomNavigationResult = await Api.getBottomNavigationTabs();
    if (result && result.status === API_STATUS.SUCCESSFUL) {
      return result.data?.data;
    }
    throw new Error('Failed to fetch bottom tab config');
  }
);

// Slice
const commonConfigSlice = createSlice({
  name: 'commonConfig',
  initialState,
  reducers: {
    setSelectedGame: (state, action: PayloadAction<string>) => {
      state.selectedGame = action.payload;
    },
    setPlayGameSound: (state, action: PayloadAction<boolean>) => {
      state.playGameSound = action.payload;
    },
    setRequestedDeeplink: (state, action: PayloadAction<string>) => {
      state.deepLinkRequested = action.payload;
    },
    setReferralLink: (state, action: PayloadAction<string>) => {
      state.referralLink = action.payload;
    },
    setFreeCount: (state, action: PayloadAction<number>) => {
      state.freeGameCount = action.payload;
    },
    resetCommonConfig: () => initialState,
  },
  extraReducers: (builder) => {
    builder
      .addCase(getCommonConfigAction.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(getCommonConfigAction.fulfilled, (state, action) => {
        state.isLoading = false;
        state.orderConfigs = action.payload;
      })
      .addCase(getCommonConfigAction.rejected, (state) => {
        state.isLoading = false;
      })
      // getBottomTabConfig
      .addCase(getBottomTabConfig.fulfilled, (state, action) => {
        if (isEmpty(action.payload)) {
          return;
        }

        let isAllGamesIncludeClassicLudo = false;
        
        let supportedBottomTabs = [...action.payload, {
          "campaigns": [],
          "dateCreated": "2024-10-30T00:00:00Z",
          "dateDeleted": null,
          "dateUpdated": "2024-10-30T00:00:00Z",
          "displayName": "Ludo Live",
          "id": 9999,
          "level": 2,
          "name": "LUDO_LIVE_V1",
          "newDisplayName": "",
          "priority": 1000,
          "status": "ACTIVE"
        }].filter(
          bottomTab => {
            if (Config.APP_TYPE === APP_TYPE.FANTASY && bottomTab.name === SUPPORTED_BOTTOM_TABS.ADD_CASH) {
              return null;
            }
            return SUPPORTED_BOTTOM_TABS_NAMES[bottomTab.name as keyof typeof SUPPORTED_BOTTOM_TABS_NAMES];
          }
        );

        if (isEmpty(supportedBottomTabs)) {
          return;
        }

        const bottomTabsWithoutMyContests = supportedBottomTabs.filter(
          bottomTab => SUPPORTED_GAMES.includes(bottomTab.name),
        );
        
        const myContestsRoutes = bottomTabsWithoutMyContests.map(bottomTab => {
          if (bottomTab.name === SUPPORTED_BOTTOM_TABS.CLASSIC_LUDO) {
            isAllGamesIncludeClassicLudo = true;
          }
          return {
            key: bottomTab.name,
            title: bottomTab.displayName,
          };
        });

        const processedTabs: { [tabName: string]: boolean } = {};
        supportedBottomTabs = supportedBottomTabs.filter(bottomTab => {
          if (processedTabs[bottomTab.name]) {
            return;
          }
          processedTabs[bottomTab.name] = true;
          return !SUPPORTED_GAMES.includes(bottomTab.name);
        });

        if (supportedBottomTabs.length === 5) {
          const indexLive = supportedBottomTabs.findIndex(
            bottomTab =>
              bottomTab.name === SUPPORTED_BOTTOM_TABS_NAMES.LIVE_STREAM,
          );
          if (indexLive != -1 && indexLive != 2) {
            const liveBottomTab = supportedBottomTabs[indexLive];
            supportedBottomTabs[indexLive] = supportedBottomTabs[2];
            supportedBottomTabs[2] = liveBottomTab;
          }
        }

        // Process feature flags
        let shouldShowBuyPlayers = false;
        let shouldShowMyOrders = false;
        let showYesNoInsideFantasy = false;
        let isStatFantasySupported = false;
        let isYNExitOptionEnabled = false;
        let isNewAddCashEnabled = false;
        let isNewWithdrawFundEnabled = false;
        let isNewJuspayUIEnabled = false;
        let ynTwoQueExpanded = false;
        let isNewTDSEnabled = false;
        let isGSTBoxEnabled = false;
        let showTCV4FTUEBanner = false;
        let isStarElevenEnabled = false;
        let isPNWInsidePSAppEnabled = false;
        let isAddCashTotalEnabled = false;
        let showRedLiveIcon = false;
        let inviteUrl = '';
        let dashboardUrl = '';
        let revampHindiAudio = '';
        let revampEnglishAudio = '';
        let revampImage = '';
        let revampTnc = '';
        let howItWorksUrl = '';
        let referralMessage = '';
        let referlogoUrl = '';
        let showCreateTeam = false;
        let showStarTeamInside = false;
        let showPipByDefault = false;
        let isAddCashByPassEnabled = false;
        let showNewYnUI = false;
        let showWtdOnAccountBalance = false;
        let showMultipleGameCategoriesSC = false;
        let cacheUpcomingMatchesData = false;
        let cacheAggregatedContestsData = false;
        let isVSInsidePSAppEnabled = false;
        let sendCachingEvents = false;
        let isPSMigrationEnabled = false;
        let showSubscriptionScreen = false;
        let showTimedContestCardTimer = false;
        let showSubsOrderAsc = false;

        action.payload.forEach((value: BottomTab) => {
          switch (value.name) {
            case SUPPORTED_BOTTOM_TABS.BUY_PLAYERS:
              shouldShowBuyPlayers = true;
              break;
            case SUPPORTED_BOTTOM_TABS.MY_ORDERS:
              shouldShowMyOrders = true;
              break;
            case SUPPORTED_BOTTOM_TABS.SF_INSIDE_FANTASY:
              showYesNoInsideFantasy = true;
              break;
            case SUPPORTED_BOTTOM_TABS.YES_NO:
              isStatFantasySupported = true;
              break;
            case SUPPORTED_BOTTOM_TABS.YN_EXIT_OPTION:
              isYNExitOptionEnabled = true;
              break;
            case SUPPORTED_BOTTOM_TABS.ADD_CASH_V2:
              isNewAddCashEnabled = true;
              break;
            case SUPPORTED_BOTTOM_TABS.WITHDRAW_FUND_V2:
              isNewWithdrawFundEnabled = true;
              break;
            case SUPPORTED_BOTTOM_TABS.NEW_JUSPAY_UI:
              isNewJuspayUIEnabled = true;
              break;
            case SUPPORTED_BOTTOM_TABS.YN_TWO_QUE_EXPANDED:
              ynTwoQueExpanded = true;
              break;
            case SUPPORTED_BOTTOM_TABS.NEW_TDS:
              isNewTDSEnabled = true;
              break;
            case SUPPORTED_BOTTOM_TABS.SHOW_GST_BOX:
              isGSTBoxEnabled = true;
              break;
            case SUPPORTED_BOTTOM_TABS.SHOW_TC_V4_FTUE_BANNER:
              showTCV4FTUEBanner = true;
              break;
            case SUPPORTED_BOTTOM_TABS.IS_STAR_ELEVEN_ENABLED:
              isStarElevenEnabled = true;
              break;
            case SUPPORTED_BOTTOM_TABS.IS_PNW_IN_PS_APP_ENABLED:
              isPNWInsidePSAppEnabled = true;
              break;
            case SUPPORTED_BOTTOM_TABS.IS_ADD_CASH_TOTAL_ENABLED:
              isAddCashTotalEnabled = true;
              break;
            case SUPPORTED_BOTTOM_TABS.RAF_INVITE:
              inviteUrl = value.displayName || state.refInviteUrl;
              break;
            case SUPPORTED_BOTTOM_TABS.RAF_WORKING:
              howItWorksUrl = value.displayName || state.refHowItWorksUrl;
              break;
            case SUPPORTED_BOTTOM_TABS.RAF_DASHBOARD:
              dashboardUrl = value.displayName || state.refDashboardUrl;
              break;
            case SUPPORTED_BOTTOM_TABS.RAF_REVAMP_ENGLISH_AUDIO:
              revampEnglishAudio = value.displayName || state.refRevampEnglishAudio;
              break;
            case SUPPORTED_BOTTOM_TABS.RAF_REVAMP_HINDI_AUDIO:
              revampHindiAudio = value.displayName || state.refRevampHindiAudio;
              break;
            case SUPPORTED_BOTTOM_TABS.RAF_REVAMP_TNC:
              revampTnc = value.displayName || state.refRevampTnc;
              break;
            case SUPPORTED_BOTTOM_TABS.RAF_REVAMP_IMAGE:
              revampImage = value.displayName || state.refRevampImage;
              break;
            case SUPPORTED_BOTTOM_TABS.RAF_MESSAGE:
              referralMessage = value.displayName || state.refMessage;
              break;
            case SUPPORTED_BOTTOM_TABS.RAF_ICON:
              referlogoUrl = value.displayName || state.refLogo;
              break;
            case SUPPORTED_BOTTOM_TABS.SHOW_RED_LIVE_ICON:
              showRedLiveIcon = true;
              break;
            case SUPPORTED_BOTTOM_TABS.SHOW_CREATE_TEAM:
              showCreateTeam = true;
              break;
            case SUPPORTED_BOTTOM_TABS.SHOW_STAR_TEAM_INSDIE:
              showStarTeamInside = true;
              break;
            case SUPPORTED_BOTTOM_TABS.SHOW_PIP_BY_DEFAULT_V2:
              showPipByDefault = true;
              break;
            case SUPPORTED_BOTTOM_TABS.ENABLE_ADD_CASH_BY_PASS:
              isAddCashByPassEnabled = true;
              break;
            case SUPPORTED_BOTTOM_TABS.SHOW_NEW_YN_UI:
              showNewYnUI = true;
              break;
            case SUPPORTED_BOTTOM_TABS.SHOW_WTD_ON_ACCOUNT_BALANCE:
              showWtdOnAccountBalance = true;
              break;
            case SUPPORTED_BOTTOM_TABS.SHOW_MULTIPLE_CATEGORIES_SC:
              showMultipleGameCategoriesSC = true;
              break;
            case SUPPORTED_BOTTOM_TABS.CACHE_UPCOMING_MATCHES_DATA:
              cacheUpcomingMatchesData = true;
              break;
            case SUPPORTED_BOTTOM_TABS.CACHE_AGGREGATED_CONTESTS_DATA:
              cacheAggregatedContestsData = true;
              break;
            case SUPPORTED_BOTTOM_TABS.ENABLE_VS_CONTEST_PS_APP:
              isVSInsidePSAppEnabled = true;
              break;
            case SUPPORTED_BOTTOM_TABS.SEND_CACHING_EVENTS:
              sendCachingEvents = true;
              break;
            case SUPPORTED_BOTTOM_TABS.IS_PS_MIGRATION_ENABLED:
              isPSMigrationEnabled = true;
              break;
            case SUPPORTED_BOTTOM_TABS.SHOW_SUBSCRIPTION_SCREEN:
              showSubscriptionScreen = true;
              break;
            case SUPPORTED_BOTTOM_TABS.SHOW_TIMED_CONTEST_CARD_TIMER:
              showTimedContestCardTimer = true;
              break;
            case SUPPORTED_BOTTOM_TABS.SUBS_ORDER_ASC:
              showSubsOrderAsc = true;
              break;
          }
        });

        const gamesSupported = getGamesSupportedBasedonAppType();
        const bottomTabsBasedonAppType = getBottomTabsBasedonAppType();

        // Update state
        state.bottomTabs = isEmpty(bottomTabsBasedonAppType) ? supportedBottomTabs : bottomTabsBasedonAppType;
        state.gamesSupported = isEmpty(gamesSupported) ? myContestsRoutes : gamesSupported;
        state.showBuyPlayers = shouldShowBuyPlayers;
        state.showMyOrders = shouldShowMyOrders;
        state.showYesNoInsideFantasy = showYesNoInsideFantasy && isStatFantasySupported;
        state.isYNExitOptionEnabled = isYNExitOptionEnabled && isStatFantasySupported;
        state.isNewAddCashEnabled = isNewAddCashEnabled;
        state.isNewWithdrawFundEnabled = isNewWithdrawFundEnabled;
        state.isNewJuspayUIEnabled = isNewJuspayUIEnabled;
        state.ynTwoQueExpanded = ynTwoQueExpanded;
        state.isNewTDSEnabled = isNewTDSEnabled;
        state.showGSTBoxAddCashV1 = isGSTBoxEnabled;
        state.showTCV4FTUEBanner = showTCV4FTUEBanner;
        state.isStarElevenEnabled = isStarElevenEnabled;
        state.isPNWInsidePSAppEnabled = isPNWInsidePSAppEnabled;
        state.isAddCashTotalEnabled = isAddCashTotalEnabled;
        state.refInviteUrl = inviteUrl;
        state.refHowItWorksUrl = howItWorksUrl;
        state.refDashboardUrl = dashboardUrl;
        state.refRevampEnglishAudio = revampEnglishAudio;
        state.refRevampHindiAudio = revampHindiAudio;
        state.refRevampImage = revampImage;
        state.refRevampTnc = revampTnc;
        state.refMessage = referralMessage;
        state.refLogo = referlogoUrl;
        state.showRedLiveIcon = showRedLiveIcon;
        state.selectedGame = myContestsRoutes && myContestsRoutes.length > 0 && !isPlaystoreApp && Config.APP_TYPE !== APP_TYPE.FANTASY
          ? myContestsRoutes[0].key : gamesSupported[0].key;
        state.showCreateTeam = showCreateTeam;
        state.showStarTeamInside = showStarTeamInside;
        state.showPipByDefault = (Config.APP_TYPE === APP_TYPE.FANTASY || isProberApp()) ? false : showPipByDefault;
        state.isAddCashByPassEnabled = isAddCashByPassEnabled;
        state.showNewYnUI = showNewYnUI;
        state.showWtdOnAccountBalance = showWtdOnAccountBalance;
        state.showMultipleGameCategoriesSC = showMultipleGameCategoriesSC;
        state.cacheUpcomingMatchesData = cacheUpcomingMatchesData;
        state.cacheAggregatedContestsData = cacheAggregatedContestsData;
        state.isVSInsidePSAppEnabled = isVSInsidePSAppEnabled;
        state.sendCachingEvents = sendCachingEvents;
        state.isPSMigrationEnabled = isPSMigrationEnabled;
        state.isAllGamesIncludeClassicLudo = isAllGamesIncludeClassicLudo;
        state.showSubscriptionScreen = showSubscriptionScreen;
        state.showTimedContestCardTimer = showTimedContestCardTimer;
        state.showSubsOrderAsc = showSubsOrderAsc;

        // Log analytics
        if (!isEmpty(myContestsRoutes)) {
          buyStarsLogService('BOTTOM_TABS_SUPPORTED', {
            isFantasyEnabled: myContestsRoutes?.findIndex((bottomTab) => bottomTab.key === SUPPORTED_BOTTOM_TABS.FANTASY) >= 0,
            isPNWEnabled: myContestsRoutes?.findIndex((bottomTab) => bottomTab.key === SUPPORTED_BOTTOM_TABS.PREDICT_AND_WIN) >= 0,
            isTCV1Enabled: myContestsRoutes?.findIndex((bottomTab) => bottomTab.key === SUPPORTED_BOTTOM_TABS.TRUMP_V1) >= 0,
            isTCV2Enabled: myContestsRoutes?.findIndex((bottomTab) => bottomTab.key === SUPPORTED_BOTTOM_TABS.TRUMP_V2) >= 0,
            isStatFantasyEnabled: myContestsRoutes?.findIndex((bottomTab) => bottomTab.key === SUPPORTED_BOTTOM_TABS.YES_NO) >= 0,
            isBuyPlayersEnabled: myContestsRoutes?.findIndex((bottomTab) => bottomTab.key === SUPPORTED_BOTTOM_TABS.BUY_PLAYERS) >= 0,
            isExitOptionEnabled: myContestsRoutes?.findIndex((bottomTab) => bottomTab.key === SUPPORTED_BOTTOM_TABS.YN_EXIT_OPTION) >= 0,
          });
        }
      });
  },
});

// Export actions
export const {
  setSelectedGame,
  setPlayGameSound,
  setRequestedDeeplink,
  setReferralLink,
  setFreeCount,
  resetCommonConfig,
} = commonConfigSlice.actions;

// Export reducer
export default commonConfigSlice.reducer;

// Export selectors
export const selectCommonConfig = (state: { commonConfig: ICommonConfigState }) => state.commonConfig;
export const selectPlayGameSound = (state: { commonConfig: ICommonConfigState }) => state.commonConfig.playGameSound;
export const selectSelectedGame = (state: { commonConfig: ICommonConfigState }) => state.commonConfig.selectedGame;
export const selectBottomTabs = (state: { commonConfig: ICommonConfigState }) => state.commonConfig.bottomTabs;
export const selectGamesSupported = (state: { commonConfig: ICommonConfigState }) => state.commonConfig.gamesSupported;
export const selectFreeGameCount = (state: { commonConfig: ICommonConfigState }) => state.commonConfig.freeGameCount;
