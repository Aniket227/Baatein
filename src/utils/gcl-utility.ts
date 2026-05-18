import DeviceInfo from 'react-native-device-info';
import {
  APP_TYPE,
} from '../components/constants/Constants';
import { gclDataConstants } from '../constants/app-constants';


export const getChannelId = (app_type?: string) => {
    
  const appBuildNumber = Number(DeviceInfo.getBuildNumber());

  switch (app_type) {
    case APP_TYPE.TRADE:
      return gclDataConstants.tradeApp + appBuildNumber;
      break;
    case APP_TYPE.FANTASY:
      return gclDataConstants.fantasyApp + appBuildNumber;
      break;
    case APP_TYPE.TRADE_AND_FANTASY:
      return gclDataConstants.tradeAndFantasyApp + appBuildNumber;
    default:
      return gclDataConstants.notAvailable;
  }
};

