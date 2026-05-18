// import Bugsnag from '@bugsnag/react-native';
import auth from '@react-native-firebase/auth';
import axios, { AxiosError, AxiosInstance, AxiosResponse } from 'axios';
import isEmpty from 'lodash/isEmpty';
import Config from 'react-native-config';
import { ENV_VARIABLES } from '../config/aws-exports';
import { callRefreshToken } from '../utils/authUtils';
import { setNetwork } from '../store/slices/developerOptionsSlice';
import type { NetworkLogEntry } from '../store/slices/developerOptionsSlice';
import store from '../store';
import { API_ERROR, EVENT_KEY, buyStarsLogService } from './analyticsService';
import * as ApiConstants from './api-constants';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { AUTH_TOKEN, REFRESH_TOKEN, USER_PHONE_KEY } from '../components/constants/Constants';
import { handleLogout } from '../utils/common';
import DeviceInfo from 'react-native-device-info';
import { API_PATH } from './api-constants';

const DEFAULT_VALUE_FOR_ERROR_RESPONSE = {
  data: { message: "" },
  status: 0,
};

/** Clone to a plain object so Redux/Immer never see non-serializable values */
function safeCloneForRedux(value: unknown): unknown {
  if (value === null || value === undefined) return value;
  try {
    return JSON.parse(JSON.stringify(value));
  } catch {
    return { _raw: String(value) };
  }
}

function toNetworkLogEntryFromResponse(response: AxiosResponse): NetworkLogEntry {
  const config = response.config as any;
  const startTime = config?.metadata?.startTime as number | undefined;
  const duration = startTime != null ? Date.now() - startTime : undefined;
  let configData: string | undefined;
  if (config?.data != null) {
    try {
      configData = typeof config.data === 'string' ? config.data : JSON.stringify(config.data);
    } catch {
      configData = String(config.data);
    }
  }
  return {
    type: 'Response',
    url: config?.url,
    method: config?.method,
    status: response.status,
    duration,
    configData,
    data: safeCloneForRedux(response.data),
  };
}

function toNetworkLogEntryFromError(error: AxiosError): NetworkLogEntry {
  const config = error.config as any;
  const startTime = config?.metadata?.startTime as number | undefined;
  const duration = startTime != null ? Date.now() - startTime : undefined;
  const res = error.response as any;
  let configData: string | undefined;
  if (config?.data != null) {
    try {
      configData = typeof config.data === 'string' ? config.data : JSON.stringify(config.data);
    } catch {
      configData = String(config.data);
    }
  }
  return {
    type: 'Error',
    url: config?.url,
    method: config?.method,
    duration,
    configData,
    errorStatus: res?.status,
    errorMessage: res?.data?.message,
  };
}

const MILLIS_15_MINUTES = 15 * 60 * 1000;

const BASE_URL_OLD_END_POINTS = "https://umehmyiqa5.execute-api.ap-south-1.amazonaws.com/stars";

const BASE_URL_NEW_END_POINTS = "https://8tjck6ajhi.execute-api.ap-south-1.amazonaws.com/stars";

const routes = [
  "/clevertap-ingestion",
  "/discovery-service/v1/questions/all-contests",
  "/discovery-service/v1/questions/my-contests",
  "/order-service/v1/orders/questions",
  "/order-service/v1/orders/questions/exit",
  "/v3/trump-card/join-contest",
  "/player-service/v1/timtim/livegame/winnings",
  "/player-service/v1/timtim/livegame/next-game-setup",
  "/player-service/v4/trump-card/winnings",
  "/player-service/v1/ludo/winnings",
  "/player-service/v1/timtim/chat",
  "/player-service/v1/timtim/recording/metadata",
  "/player-service/v1/timtim/chat/{channelName}",
  "/player-service/v1/timtim/offers/{channelName}",
  "/player-service/v1/timtim/agora/token",
  "/player-service/v1/timtim/webhook/agora",
  "/player-service/v1/timtim/user-name",
  "/player-service/v1/timtim/streams/co-host",
  "/player-service/v1/timtim/streams",
  "/player-service/v1/timtim/pip",
  "/player-service/v1/timtim/streams-v2",
  "/player-service/v4/trump-card/refund",
  "/player-service/v1/ludo/refund",
  "/player-service/v1/trump-card/admin/refund",
  "/player-service/v4/trump-card/join-contest",
  "/player-service/v1/ludo/join-contest",
  "/wallet-service/v1/wallets/offers",
  "/v3/trump-card/re-join",
  "/order-service/v1/orders/questions/cancel",
  "/order-service/v1/price/metrics/questions/{questionId}",
  "/order-service/v1/orders/questions/config/{questionId}",
  "/aggregator-service/v1/page",
  "/aggregator-service/v1/page/fantasy-home",
  "/player-service/v4/trump-card/contest-format/{contestFormatId}",
  "/player-service/v1/ludo/contest-format/{contestFormatId}",
  "/wallet-service/v1/winnings/offer",
  "/player-service/v4/trump-card/contest",
  "/player-service/v1/ludo/contest",
  "/player-service/v1/trump-card/leaderboard",
  "/player-service/v1/trump-card/leaderboard/winnings",
  "/player-service/v4/trump-card/contest/{contestId}/player-cards",
  "/experiment-service/v1/fe-component/ab-experiments",
  "/player-service/v1/cric-poker/join-contest",
  "/player-service/v1/cric-poker/all-contest",
  "/player-service/v1/cric-poker/buy-in",
  "/player-service/v1/cric-poker/quit-table",
  "/player-service/v1/cric-poker/my-contest",
  "/player-service/v1/cric-poker/cash-out",
  "/discovery-service/v1/packs",
  "/discovery-service/v1/packs/upcoming-packs",
  "/order-service/v1/packs/{packId}/contents",
  "/order-service/v1/packs/unopened-packs",
  "/order-service/v1/packs/open-pack/{packMintId}",
  "/order-service/v1/packs/purchase-pack/{packId}",
  "/order-service/v1/market/portfolio",
  "/order-service/v1/market/sellers/{playerCardTypeId}",
  "/order-service/v1/market/bids/{playerCardTypeId}/best-bid",
  "/order-service/v1/market/bids/{playerCardTypeId}",
  "/order-service/v1/market/bids",
  "/order-service/v1/market/asks",
  "/order-service/v1/market/open-orders",
  "/order-service/v1/market/completed-orders",
  "/order-service/v1/market/search",
  "/player-service/v4/matches/{matchId}/recommended/contests",
  "/feed-service/match/{matchId}/scorecard",
  "/player-service/v4/aggregation/matches/{matchId}/page/all-contests"
];

// Convert route patterns to regex
const regexRoutes = routes.map(route =>
  new RegExp("^" + route.replace(/\{[^/]+\}/g, "[^/]+") + "$")
);

// Function to strip query params and match
function isMatchingUrl(url: string) {
  const path = url.split("?")[0]; // Strip query parameters
  return regexRoutes.some(regex => regex.test(path));
}

class APIService {
  static instance: APIService;
  static axiosClient: AxiosInstance;
  authTokenUpdateTime = 0;
  backupUrlUpdateTime = 0;
  useBackupUrl = false;
  static isAuthError = false;
  static isAuthTokenSet = false;
  static isPhoneNumberSet = false;
  isRefreshing = false;
  refreshSubscribers = [];

  onTokenRefreshed = (newToken) => {
    this.refreshSubscribers.forEach((cb) => cb(newToken));
    this.refreshSubscribers = [];
  }

  addRefreshSubscriber = (callback) => {
    this.refreshSubscribers.push(callback);
  }

  constructor() {
    this.configureInterceptors();
  }

  static async init() {
    this.axiosClient = axios.create(await ApiConstants.getApiConfig());
    this.isPhoneNumberSet = !isEmpty(await AsyncStorage.getItem(USER_PHONE_KEY));
    return new APIService();
  }

  getGatewayBaseUrl = (apiPath: string) => {
    let newAPIPath = apiPath;
    if (apiPath.startsWith("/apiv2")) {
      newAPIPath = apiPath.replace("/apiv2", "");
    }
    const useNewAPIEndPoint = isMatchingUrl(newAPIPath);
    return useNewAPIEndPoint ? BASE_URL_NEW_END_POINTS : BASE_URL_OLD_END_POINTS
  }

  checkAndSetBackUrl = (apiPath: string) => {
    if (isEmpty(apiPath)) {
      return "";
    }
    let newAPIPath = apiPath;
    if (this.useBackupUrl && Date.now() - this.backupUrlUpdateTime < MILLIS_15_MINUTES) {
      if (apiPath.startsWith("/apiv2")) {
        newAPIPath = apiPath.replace("/apiv2", "");
      }
      APIService.axiosClient.defaults.baseURL = this.getGatewayBaseUrl(newAPIPath);
    } else {
      APIService.axiosClient.defaults.baseURL = Config.ENV === 'DEV' ? `http://buystar-player-micro-service-1.ap-south-1.elasticbeanstalk.com` : ENV_VARIABLES.BASE_URL;
    }
    return newAPIPath;
  }


  /**
   *
   * To get the Instance
   */
  static getInstance = async () => {
    if (!this.instance) {
      this.instance = await APIService.init();
    }
    if (this.isPhoneNumberSet && !this.isAuthTokenSet) {
      const authToken = await AsyncStorage.getItem(AUTH_TOKEN);
      if (!isEmpty(authToken)) {
        this.updateAuthToken(authToken as string);
      }
    }
    return this.instance;
  };

  // reset authorization
  static resetAuthorization = async () => {
    APIService.axiosClient.defaults.headers.common.Authorization = "";
    this.isPhoneNumberSet = false;
  };

  /**
   * Updates the auth token
   */

  static updateAuthToken = async (token: string) => {
    if (!isEmpty(token)) {
      this.isAuthTokenSet = true;
      this.isPhoneNumberSet = true;
      APIService.axiosClient.defaults.headers.common.Authorization = `${token}`;
    } else {
      this.isAuthTokenSet = false;
      APIService.axiosClient.defaults.headers.common.Authorization = "";
    }
  };

  /**
   *
   * To handle success
   */
  successHandler = (response: AxiosResponse) => {
    const { status, statusText } = response;
    if (this.useBackupUrl) {
      buyStarsLogService("API_SUCCESS_BACKUP", {
        [EVENT_KEY.API_ERROR_STATUS]: status,
        [EVENT_KEY.API_ERROR_ENDPOINT]: response?.config?.url,
        [EVENT_KEY.API_ERROR_METHOD]: response?.config?.method
      }, true);
    }

    return response;
  };

  /**
   *
   * Setup interceptor
   */
  configureInterceptors = () => {
    APIService.axiosClient.interceptors.request.use(
      async function (config) {
        (config as any).metadata = { startTime: Date.now() };
        const headers = await ApiConstants.commonHeaders();
        const state = store.getState();
        const isHindiEnabled = state?.developerOptions?.isHindiEnabled;

        const globalParams = {
          lang: isHindiEnabled ? 'hi' : 'en',
        };
        config.headers = {
          ...config.headers,   // keep others
          ...headers,          // always latest from store
        };
        config.params = {
          ...config.params,   // keep existing params
          ...globalParams,    // add global params
        };
        return config;
      },
      function (error) {
        return Promise.reject(error);
      },
    );
    APIService.axiosClient.interceptors.response.use(
      (response: AxiosResponse) => {
        try {
          const entry = toNetworkLogEntryFromResponse(response);
          store.dispatch(setNetwork(entry));
        } catch (err: any) {
          if (__DEV__) {
            console.warn('[DevTools] setNetwork error stack:', err?.stack);
          }
        }
        return this.successHandler(response);
      },
      async (error: AxiosError) => {
        try {
          const entry = toNetworkLogEntryFromError(error);
          store.dispatch(setNetwork(entry));
        } catch (err: any) {
          if (__DEV__) {
            console.warn('[DevTools] setNetwork error stack:', err?.stack);
          }
        }

        const originalRequest = error.config;
        const status = error.response?.status || 0;
        buyStarsLogService(
          API_ERROR,
          {
            [EVENT_KEY.API_ERROR_STATUS]: status,
            [EVENT_KEY.API_ERROR_MESSAGE]: ((error?.response as any) || DEFAULT_VALUE_FOR_ERROR_RESPONSE)?.data?.message,
            [EVENT_KEY.API_ERROR_ENDPOINT]: error?.config?.url,
            [EVENT_KEY.API_ERROR_METHOD]: error?.config?.method,
            [EVENT_KEY.API_ERROR_ACTUAL_MESSAGE]: error?.message,
          },
          true,
        );
        if (status === 401 || status === 403) {
          APIService.isAuthError = true;
          await handleLogout()
        }
        else if ((!status || status === 0) && !this.useBackupUrl) {
          // this.useBackupUrl = true;
          // this.backupUrlUpdateTime = Date.now();
        }
        return Promise.reject(error);
      },
    );
  };

  /**
   *
   * GET request method
   */
  get = async (apiPath: string, config?: any) => {
    const apiPathNew = this.checkAndSetBackUrl(apiPath);
    if (config) {
      return await APIService.axiosClient
        .get(apiPathNew, config)
        .then((response: AxiosResponse) => {
          return response;
        })
        .catch(() => { });
    }
    return await APIService.axiosClient
      .get(apiPathNew)
      .then((response: AxiosResponse) => {
        return response;
      })
      .catch(() => { });
  };

  /**
   *
   * DELETE request method
   */
  delete = async (apiPath: string, config?: any) => {
    const apiPathNew = this.checkAndSetBackUrl(apiPath);
    return await APIService.axiosClient
      .delete(apiPathNew)
      .then((response: AxiosResponse) => {
        return response;
      })
      .catch(() => { });
  };

  /**
   *
   * POST request method
   */
  post = async (apiPath: string, payload?: any, config?: any) => {
    const apiPathNew = this.checkAndSetBackUrl(apiPath);
    if (config) {
      return await APIService.axiosClient
        .post(apiPathNew, payload, config)
        .then((response: AxiosResponse) => {
          return response;
        });
    }
    return await APIService.axiosClient
      .post(apiPathNew, payload)
      .then((response: AxiosResponse) => {
        return response;
      });
  };

  /**
   *
   * PUT request method
   */
  put = async (apiPath: string, payload: any) => {
    const apiPathNew = this.checkAndSetBackUrl(apiPath);
    return await APIService.axiosClient
      .put(apiPathNew, payload)
      .then((response: AxiosResponse) => {
        return response;
      });
  };

  /**
   *
   * PATCH request method
   */
  patch = async (apiPath: string, payload: any) => {
    const apiPathNew = this.checkAndSetBackUrl(apiPath);
    return await APIService.axiosClient
      .patch(apiPathNew, payload)
      .then((response: AxiosResponse) => {
        return response;
      });
  };
}

export default APIService;
