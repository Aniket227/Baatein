import { UserSignUpResult } from '../../redux/actions';
import { API_PATH, API_VERSION } from '../api-constants';
import APIService from '../api-service';

export class GetUserDetails {
  /**
   * This would get invoke fetch user details.
   * @returns GetUserDetails
   */
  async invoke(): Promise<UserSignUpResult> {
    const path = `${API_VERSION}${API_PATH.GET_USER_STATUS}`;
    const apiInstance = await APIService.getInstance();
    const result: UserSignUpResult = await apiInstance.get(path);
    return result;
  }
}
