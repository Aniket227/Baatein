import { JuspayWalletDepositTokenResult, WalletDepositFundsData } from '../../types/walletTypes';
import { API_PATH, API_V2_VERSION } from '../api-constants';
import APIService from '../api-service';

export class FetchJuspayWalletDepositToken {
  /**
   * This would get invoke to get the min max range for add fund to wallet .
   * @returns WalletConfigResult
   */
  async invoke(payload: WalletDepositFundsData): Promise<JuspayWalletDepositTokenResult> {
    const path = `${API_V2_VERSION}${API_PATH.GET_WALLET_DEPOSIT_TOKEN}`;
    const apiInstance = await APIService.getInstance();
    const result: JuspayWalletDepositTokenResult = await apiInstance.post(path, payload);
    return result;
  }
}
