import { ConfigDataItemResult } from '../../store/slices';
import { API_PATH, API_VERSION } from '../api-constants';
import APIService from '../api-service';
export class CommonConfig {
  /**
   * This would cancel order  for a pending orders.
   * @param orderId : offset is used to handle pagination
   * @returns BuySellTransactionResult
   */
  async invoke(): Promise<ConfigDataItemResult> {
    const path = `${API_VERSION}${API_PATH.GET_COMMON_CONFIGS}`;
    const apiInstance = await APIService.getInstance();
    const result: ConfigDataItemResult = await apiInstance.get(path);
    return result || null;
  }
}
