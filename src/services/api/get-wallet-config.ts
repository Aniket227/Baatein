import { WalletConfigResult } from '../../types/walletTypes';
import { API_PATH, API_VERSION } from '../api-constants';
import APIService from '../api-service';

export class GetWalletConfig {
  /**
   * This would get invoke to get the min max range for add fund to wallet .
   * @returns WalletConfigResult
   */
  async invoke(): Promise<WalletConfigResult> {
    const path = `${API_VERSION}${API_PATH.GET_WALLET_CONFIGS}`;
    const apiInstance = await APIService.getInstance();
    const result: WalletConfigResult = await apiInstance.get(path);
    return result;
  }
}
