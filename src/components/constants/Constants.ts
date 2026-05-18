import { Dimensions } from "react-native";
import Config from "react-native-config";
import { getStatusBarHeight } from 'react-native-status-bar-height';

export const SCREEN_HEIGHT = Dimensions.get('screen').height;
export const SCREEN_WIDTH = Dimensions.get('screen').width;
export const WINDOW_WIDTH = Dimensions.get('window').width;
export const WINDOW_HEIGHT = Dimensions.get('window').height;
export const STATUS_BAR_HEIGHT = getStatusBarHeight();
export const USER_PHONE_KEY = 'USER_PHONE_KEY';
export const AUTH_TOKEN = 'AUTH_TOKEN';
export const REFRESH_TOKEN = 'REFRESH_TOKEN';
export const appTypeForApis = Config.APP_TYPE
export enum APP_TYPE {
    TRADE = 'TRADE',
    FANTASY = 'FANTASY',
    TRADE_AND_FANTASY = 'TRADEANDFANTASY',
    FANTASY_PLAYSTORE = 'FantasyPlaystore',
    MENA = 'MENA',
    NON_FANTASY_PS = 'NON_FANTASY_PS',
    PROBER_APP = 'PROBER_APP'
}
export const isPlaystoreApp = true
export enum COUNTRY_CODE {
    INDIA = '+91',
}

export enum TC_VERSION {
  TC_V2 = 'TRUMP_CARD_V2',
  HC = 'HC',
  SC = 'SC'
}

export const HIT_SLOP = {
    hitSlopFive: {
        top: 5,
        left: 5,
        bottom: 5,
        right: 5,
    },
    hitSlopTen: {
        top: 10,
        left: 10,
        bottom: 10,
        right: 10,
    },
    hitSlopFifteen: {
        top: 15,
        left: 15,
        bottom: 15,
        right: 15,
    },

    hitSlopTwenty: {
        top: 20,
        left: 20,
        bottom: 20,
        right: 20,
    },
};

export const CONTACT_MAIL_URL = 'support@buystars.com';

export enum SYMBOLS {
    AND = '&',
    BULLET = '•',
    COMMA = ',',
    FULL_STOP = '.',
    GREATER_THAN = '>',
    HASH = '#',
    LOSS = '-',
    PERCENT = '%',
    PROFIT = '+',
    RIGHT_FACE_ARROW = '→',
    RUPEES = '₹',
    SLASH = '/',
    CRACKERS = "🎉"
  }

  export enum KYC_DOCUMENT_TYPE {
    PAN = 'PAN',
    AADHAAR = 'AADHAAR',
  }
  export enum KYC_STATUS_TYPE {
    APPROVED = 'APPROVED',
    PENDING = 'PENDING',
    REJECTED = 'REJECTED',
    UNFILLED = 'UNFILLED',
    INVALID_PAN = 'INVALID_PAN',
    DUPLICATE_PAN = 'DUPLICATE_PAN',
  }

  export enum MODE_OF_TRANSFER {
    BANK = 'BANK',
    UPI = 'UPI',
    BANKTRANSFER = 'BANKTRANSFER',
  }

  export enum PAYMENT_STATUS {
    CANCELLED = 'CANCELLED',
    FAILED = 'FAILED',
    FLAGGED = 'FLAGGED',
    INCOMPLETE = 'INCOMPLETE',
    MANUAL_PENDING = 'MANUAL_PENDING',
    PENDING = 'PENDING',
    SUCCESS = 'SUCCESS',
    USER_DROPPED = 'USER_DROPPED',
    VOID = 'VOID',
  }

  export enum TRANSACTION_TYPE {
    CR = 'CR',
    DR = 'DR',
  }

  export enum ORDER_TYPE {
    SELL = 'SELL',
    BUY = 'BUY',
    BID = 'BID',
    ASK = 'ASK',
  }

  export const isMenaApp = false