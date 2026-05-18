
import { IBottomNavigationResult } from '../../store/slices';
import { API_PATH } from '../api-constants';
import APIService from '../api-service';
export class BottomTabConfig {
  /**
   * This would cancel order  for a pending orders.
   * @param orderId : offset is used to handle pagination
   * @returns BuySellTransactionResult
   */
  async invoke(): Promise<IBottomNavigationResult> {
    const path = `${API_PATH.BOTTOM_TAB_CONFIG}`;
    const apiInstance = await APIService.getInstance();
    const result: IBottomNavigationResult = await apiInstance.put(path, {});
    return result || null;
  }
}
