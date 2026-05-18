// import Bugsnag from '@bugsnag/react-native';
import CleverTap from 'clevertap-react-native';
import Config from 'react-native-config';
import DeviceInfo from 'react-native-device-info';
import { APP_TYPE, isPlaystoreApp } from '../../components/constants/Constants';
import { addAnalytics } from '../../services/developer-options-service';
import store from '../../store';
import { getCodePushVersion } from '../../utils/common';
import { HC_MULTI_EVENT_KEY, LS_EVENT_KEY } from './event-constants';
import publicIP from 'react-native-public-ip';
import { LUDO_SUB_FUNCTION_TYPES } from '../../ludo/cric_ludo/ludo-firebase-subscribers-manger';
import { CL_EVENT_KEY } from './cric-ludo-event-constants';
import { HC_EVENT_KEY } from './hc-event-constants';
// import { LUDO_SUB_FUNCTION_TYPES } from '../../ludo/cric_ludo/ludo-firebase-subscribers-manger';

interface IUserProperties {
  [key: string]: string | number;
}

let codePushVersion: string = '';
let deviceId: string = '';
let publicIPAddress: string = '';
/**
 * Function used for initialize the analytics service
 */
export async function initBuyStarsAnalyticsService() {
  try {
    codePushVersion = await getCodePushVersion();
    deviceId = await DeviceInfo.getUniqueId();
  } catch (error) {
    // Bugsnag.notify('Error in Analytics Services Initialization');
  }
  try {
    publicIPAddress = await publicIP();
  } catch (error) {
    // Bugsnag.notify(error);
  }
}

export async function logToDevTools(
  eventName: string,
  customProperties: object = {},
) {
  try {
    buyStarsLogService(eventName, customProperties, true, {});
  } catch (error) {
    // ignore error
  }
}

/**
 * Function is used for trigger the log event of Analytics service
 * @param eventName : Name of the event
 * @param customProperties : Additional properties wants to send
 */
export async function buyStarsLogService(
  eventName: string,
  customProperties: object = {},
  isDebuggingEvent: boolean = false,
  userProperties: IUserProperties = {},
) {
  let lsCommonProperties;
  let lsHcMultiCommonProperties;
  try {
    const streamReducer = store.getState()?.streamsReducer;
    const streamInfo = streamReducer?.streamInfo;
    const isDefaultPip = streamReducer?.defaultPip;
    const inPip = streamReducer?.showPip;
    const hcMultiReducer = store.getState()?.hcGameReducerMulti;
    const hcLiveLog = hcMultiReducer?.hcLiveLog;
    const hcMultiGameId = hcMultiReducer?.gameId;
    const hcMultiCurrentRound = hcMultiReducer?.currentRound;

    lsHcMultiCommonProperties = hcLiveLog ?
      {
        [HC_MULTI_EVENT_KEY.IS_HC_LIVE_GAME]: hcLiveLog,
        [HC_MULTI_EVENT_KEY.GAME_ID]: hcMultiGameId,
        [HC_MULTI_EVENT_KEY.CURRENT_ROUND]: hcMultiCurrentRound,
      }
      : {};
    lsCommonProperties = streamInfo?.channelName
      ? {
        [LS_EVENT_KEY.CHANNEL_NAME]: streamInfo?.channelName,
        [LS_EVENT_KEY.IS_RECORDED]: !!streamInfo?.recordingUrl,
        [LS_EVENT_KEY.SHOWN_BY_DEFAULT]: !!isDefaultPip,
        [LS_EVENT_KEY.IN_PIP]: !!inPip,
      }
      : {};
    if (store.getState().developerOptions.isActive) {
      addAnalytics({
        eventName,
        ...lsHcMultiCommonProperties,
        customProperties: {
          ...customProperties,
          codePushVersion,
          ...lsCommonProperties,
        },
      });
    }
  } catch (error) {
    console.log("Error in fetching common properties for analytics: ", error);
    // ignore error
  }

  customProperties = {
    ...lsHcMultiCommonProperties,
    ...customProperties,
    codePushVersion,
    ...lsCommonProperties,
  };

  logCleverTapEvent(eventName, customProperties, { ...userProperties, timeStamp: Date.now() });
}

const logCleverTapEvent = (
  eventName: string,
  customProperties: object = {},
  userProperties: IUserProperties = {},
) => {
  CleverTap.recordEvent(eventName, {
    ...customProperties,
    ...userProperties,
    deviceId: deviceId,
    ip: publicIPAddress,
    app_type: "Baatein",
  });
};

export enum TRUMP_FUNCTION_TYPES {
  SUBSCRIPTION = 'SUBSCRIPTION',
  GETTER = 'GETTER',
  SETTER = 'SETTER',
  SUBSCRIPTION_REMOVAL = 'SUBSCRIPTION_REMOVAL',
  GET_SUCCESSFUL = 'GET_SUCCESSFUL',
  SUBSCRIPTION_CALLBACK = 'SUBSCRIPTION_CALLBACK',
}

export const logTrumpFunction = (
  type: TRUMP_FUNCTION_TYPES | LUDO_SUB_FUNCTION_TYPES,
  name: string,
  nodeAdress: any,
) => {
  logToDevTools(name, {
    [CL_EVENT_KEY.NODE_ADRESS]: nodeAdress,
    [CL_EVENT_KEY.TYPE]: type,
  });
};

export const logTrumpValue = (
  type: TRUMP_FUNCTION_TYPES,
  name: string,
  value: any,
  nodeAdress: any,
) => {
  logToDevTools(name, {
    [HC_EVENT_KEY.VALUE]: JSON.stringify(value),
    [HC_EVENT_KEY.TYPE]: type,
    [HC_EVENT_KEY.NODE_ADRESS]: nodeAdress,
  });
};
