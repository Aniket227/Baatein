import analytics from '@react-native-firebase/analytics';
import { ENV_VARIABLES } from '../../config/aws-exports';
import { API_PATH, API_V2_VERSION } from '../api-constants';
import APIService from '../api-service';
import { userGoogleRegister, UserRegisterResult } from '../../types/auth';

export class UserGoogleRegister {
  async invoke(userObj: userGoogleRegister): Promise<UserRegisterResult> {
    const path = `${API_V2_VERSION}${API_PATH.USER_REGISTER_EMAIL_V2}`;
    const apiInstance = await APIService.getInstance();
    const firebaseAppInstanceId = await analytics().getAppInstanceId();
    const result: UserRegisterResult = await apiInstance.post(
      path,
      {
        ...userObj,
        appInstanceId: firebaseAppInstanceId
      },
      {
        headers: {
          'x-api-key': ENV_VARIABLES.X_API_KEY,
        },
      }
    );

    return result;
  }
}
