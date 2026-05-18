import { GetAddFundAccessResult } from '../../redux/actions';
import { API_PATH, API_VERSION } from '../api-constants';
import APIService from '../api-service';

export class CheckUserLocation {
  /**
   * This would get invoke to block some of the location to add fund to wallet.
   * @returns GetAddFundAccessResult
   */
  async invoke(latitude: string, longitude: string): Promise<GetAddFundAccessResult> {
    const path = `${API_VERSION}${API_PATH.CHECK_LOCATION}`+`?latitude=${latitude}&longitude=${longitude}`;
    const apiInstance = await APIService.getInstance();
    const result: GetAddFundAccessResult = await apiInstance.get(path);
    
    return result;
  }
}
