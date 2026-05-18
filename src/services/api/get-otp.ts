import { API_PATH, API_VERSION } from '../api-constants';
import APIService from '../api-service';
import { ENV_VARIABLES } from '../../config/aws-exports';
import { Config } from 'react-native-config';
import { APP_TYPE, isPlaystoreApp } from '../../components/constants/Constants';
export class GetOtp {
  /**
   * This would get invoke to get the otp for the netcore login flow.
   * @param phoneNumber : phoneNumber is the phone number of the user.
   * @returns the otp
   */
  async invoke(phoneNumber: string): Promise<any> {
    const path = `${API_VERSION}${API_PATH.GET_OTP}`;
    const fantasyTrue = isPlaystoreApp ? 'true': Config.APP_TYPE === APP_TYPE.TRADE? 'false':'mix';
    const apiInstance = await APIService.getInstance();
    const result: any = await apiInstance.post(
      path,
      { phoneNumber, fantasyTrue },
      {
        headers: {
          'x-api-key': ENV_VARIABLES.X_API_KEY,
        },
      }
    );
    return result;
  }
}
