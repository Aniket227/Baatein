
import publicIP from 'react-native-public-ip';
import { IAppInitResult } from '../../redux/actions/common-config/common-config-action-types';
import { API_PATH } from '../api-constants';
import APIService from '../api-service';
export class AppInitConfig {
  /**
   * This would cancel order  for a pending orders.
   * @param orderId : offset is used to handle pagination
   * @returns BuySellTransactionResult
   */
  async invoke(): Promise<IAppInitResult> {
    let ip = ""
    try {
      ip = await publicIP();
    } catch (error) {
    }
    const path = `${API_PATH.GET_APP_INIT_DATA}?ip=${ip}`;
    const apiInstance = await APIService.getInstance();
    const result: any = await apiInstance.get(path);
    return result || null;
  }
}
