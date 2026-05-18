import Config from 'react-native-config';
import { gclDataConstants } from '../../constants/app-constants';
import { getChannelId } from '../../utils/gcl-utility';
import { API_PATH, API_VERSION } from '../api-constants';
import APIService from '../api-service';
import { UserSignUpResult } from '../../types/auth';

export class UserSignUp {
  /**
   * This would get invoke to buy and sell the player card.
   * @param transactionDetails : transactionDetails is the details about the player card which is purchasing
   * @returns BuySellTransactionResult
   */

  async invoke(deviceId: string, os: string, active: boolean, otpAutoRead: boolean, ipAddress: string, latitude: string, longitude: string, email?: string ): Promise<UserSignUpResult> {
    const appChannelId = getChannelId(Config.APP_TYPE);
    const appReferrerCodeVersion = gclDataConstants.appReferrerCodeVersion;
    const path = `${API_VERSION}${API_PATH.USER_SIGNUP}`;
    const apiInstance = await APIService.getInstance();
    const result: UserSignUpResult = await apiInstance.post(path, {
      deviceId,
      os,
      active,
      undefined,
      appChannelId,
      appReferrerCodeVersion,
      otpAutoRead,
      ipAddress,
      latitude,
      longitude,
      email
    });
    return result;
  }
}
