import { RecentTransactionResult } from '../../types/walletTypes';
import { API_PATH, API_VERSION } from '../api-constants';
import APIService from '../api-service';

export class GetRecentTransaction {
  /**
   * This would get invoke to get recent transaction of the user .
   * @param offset : offset is to handle pagination
   * @returns RecentTransactionResult
   */
  async invoke(offSet: number = 0, limit: number): Promise<RecentTransactionResult> {
    const path = `${API_VERSION}${API_PATH.GET_RECENT_TRANSACTION}?limit=${limit}&offset=${offSet}`;

    const apiInstance = await APIService.getInstance();
    const result: RecentTransactionResult = await apiInstance.get(path);

    return result;
  }
}
