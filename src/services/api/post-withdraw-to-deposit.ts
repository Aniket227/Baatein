import { WalletConfigResult, WithdrawToDepositPayload } from '../../types/walletTypes';
import { API_PATH, API_VERSION } from '../api-constants';
import APIService from '../api-service';

export class PostWithdrawToDeposit {
  /**
   * This would get invoke to get the min max range for add fund to wallet .
   * @returns WalletConfigResult
   */
  async invoke(payload: WithdrawToDepositPayload): Promise<WalletConfigResult> {
    const path = `/apiv2/wallet-service${API_VERSION}${API_PATH.WITHDRAW_TO_DEPOSIT}`;
    const apiInstance = await APIService.getInstance();
    const result: WalletConfigResult = await apiInstance.post(path, payload);
    return result;
  }
}
