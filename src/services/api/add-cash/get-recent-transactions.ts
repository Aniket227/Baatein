import { recentTransactionResponse } from '../../../types/addCashTypes';
import { API_PATH, API_VERSION } from '../../api-constants';
import APIService from '../../api-service';

export class GetRecentTransactions {
  async invoke(offset: number,limit: number): Promise<recentTransactionResponse> {
    const path = `${API_VERSION}${API_PATH.WALLETS}${API_PATH.TRANSACTIONS}?offset=${offset}&limit=${limit}`;
    const apiInstance = await APIService.getInstance();
    const result: recentTransactionResponse = await apiInstance.get(path);
    return result;
  }
}
