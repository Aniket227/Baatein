import { WalletBalanceResult } from '../../types/walletTypes';
import { API_PATH, API_V2_VERSION } from '../api-constants';
import APIService from '../api-service';

export class GetWalletBalance {
  async invoke(): Promise<WalletBalanceResult> {
    const path = `${API_V2_VERSION}${API_PATH.GET_WALLET_BALANCE}`;

    const apiInstance = await APIService.getInstance();
    const result: WalletBalanceResult = await apiInstance.get(path);
    return result;
  }
}
