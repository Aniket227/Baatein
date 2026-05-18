import { Platform } from 'react-native';
import Config from 'react-native-config';
import DeviceInfo from 'react-native-device-info';
import { ENV_VARIABLES } from '../config/aws-exports';
import { getCodePushVersion } from '../utils/common';
import store from '../store';


export const commonHeaders = async (): Promise<any> => {
  const sessionToken =  store.getState().userRegister.userData?.sessionToken
  const commonHeadersData: Record<string, string> = {
    'Content-Type': 'application/json',
    Accept: 'application/json',
    'App-Version': DeviceInfo.getVersion(),
    'OS-Name': Platform.OS,
    'OS-Version': Platform.Version.toString(),
    'Device-Id': await DeviceInfo.getUniqueId(),
    'Code-Push-Version': await getCodePushVersion(),
    'App-Type': Config.APP_TYPE || '',
    'x-api-key': ENV_VARIABLES.X_API_KEY,
    'auth-type': 'Internal',
    'authorization': `${sessionToken}`
  };

  return commonHeadersData;
};
// Axios config
export const getApiConfig = async () => {
  return {
    baseURL:
      Config.ENV === 'DEV'
        ? `http://buystar-player-micro-service-1.ap-south-1.elasticbeanstalk.com`
        : ENV_VARIABLES.BASE_URL,
    headers: await commonHeaders(),
    timeout: 60000,
  };
};

//API Version
export const API_VERSION = '/v1';
export const API_V2_VERSION = '/v2';
export const API_V3_VERSION = '/v3';
export const API_V4_VERSION = '/v4';
export const PUBLIC_API_GATEWAY_V2 = '/apiv2';
export const DISCOVERY_SERVICE = '/apiv2/discovery-service';
export const ORDER_SERVICE = '/apiv2/order-service';
export const BAATEIN_AI_MOHAN = '/baateinAI-Mohan';
export const BAATEIN_AI_BASE = 'https://baatien-backend-orpin.vercel.app';

// API name constant
export enum API_PATH {
  PLAYER_CARDS = '/player-cards',
  API = '/api',
  TRUMP_CARD = '/trumpcard',
  AGENTS = '/agents',
  AGENTS_V2 = '/agents_v2',
  CONVERSATION = '/conversations',
  MESSAGES = '/messages',
  MESSAGES_V2 = '/messagesV2',
  CONTEST_FORMAT = '/contest-format',
  GET_USER_STATUS = '/user',
  GET_WALLET_DEPOSIT_TOKEN = '/wallets/deposits',
  JUSPAY_ORDER_STATUS = '/wallets/deposits/order-status/{transactionId}',
  GET_RECENT_TRANSACTION = '/wallets/transactions',
  WITHDRAW_MONEY = '/wallets/withdrawals',
  PAYMENT_OPTIONS_PATH = '/withdrawal/paymentoptions',
  TRANSACTION_STATUS = '/wallets/transactions/{transactionId}',
  VERIFY_KYC = '/kycverification',
  GET_WALLET_BALANCE = '/wallets',
  GET_WALLET_CONFIGS = '/wallets/configs',
  GET_COMMON_CONFIGS = '/orders/config',
  GET_CONFIG = '/app-config',
  USER_REGISTER = '/user/register',
  USER_REGISTER_EMAIL = '/user/registerEmail',
  USER_REGISTER_EMAIL_V2 = '/user/registerEmailV2',
  USER_SIGNUP = '/user/login',
  GET_OTP = '/user/otp',
  JOIN_CONTEST = '/join-contest',
  LUDO = '/ludo',
  LUDO_LIVE = '/ludo-live',
  CONTEST = '/contest',
  CHECK_LOCATION = '/user/check-location',
  BOTTOM_TAB_CONFIG = '/apiv2/experiment-service/v1/fe-component/ab-experiments',
  LIVE_STREAM = '/timtim',
  STREAMS = '/streams',
  STREAMS_V2 = '/streams-v2',
  SUBSCRIPTION = '/subscription',
  EARNINGS = '/earnings',
  SUBSCRIPTION_PLAN_ID = '/{subscriptionPlanId}',
  SUBSCRIBE = '/subscribe',
  AGORA = '/agora',
  TOKEN = '/token',
  CO_HOST = '/co-host',
  USER_NAME = '/user-name',
  GET_APP_INIT_DATA = '/apiv2/aggregator-service/v1/page/fantasy-home',
  AGGREGATION = '/aggregation',
  WITHDRAW_TO_DEPOSIT = '/wallets/offers',
  TC_FTUE_WINNINGS = '/dispatch-ftue-winnings',
  LS_CHAT = '/chat',
  LS_CHAT_HISTORY = '/chat/{channelName}',
  OFFERS = '/offers',
  DEFAULT_STREAM = '/pip',
  CHANNEL_NAME = '/{channelName}',
  RECORDING_METADATA = '/recording/metadata',
  LIVE_GAME = '/livegame',
  NEXT_GAME_SETUP = '/next-game-setup',
  REFRESH_TOKEN = '/auth/token/refresh',
  MIGRATE_USER = '/user/migrate-auth',
  CREATOR_DETAILS = '/creator/details',
  TRUMP = '/trump-card',
  STORIES = '/stories',
  RECENT = '/recent',
  COMMENT = '/comment',
  WALLETS = '/wallets',
  DEPOSITS = '/deposits',
  CONFIGS = '/configs',
  ORDER_STATUS = '/order-status',
  VOICE_MODE_CONFIG = '/voiceModeConfig',
  GET_VOICE_CONFIG = '/getConfig',
  UPDATE_VOICE_PREFERENCE = '/updateVoicePreference',
  TRANSACTIONS = '/transactions',
  AB_EXPERIMENT = '/ab-experiment',
  CONFIG = "/config",
  KUNDLIS = "/kundlis",
  LOCATION_AUTOCOMPLETE = "/location-autocomplete",
  FE_COMPONENT = "/fe-component",
  AB_EXPERIMENTS = "/ab-experiments"
}

export enum API_STATUS {
  SUCCESSFUL = 200,
  INVALID = 400,
}

export enum SERVICE_PATH {
  PLAYER_SERVICE = '/player-service',
}
