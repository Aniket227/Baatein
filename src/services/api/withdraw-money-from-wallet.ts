import { WithdrawMoneyFromWalletResult } from '../../types/walletTypes';
import { API_PATH, API_VERSION } from '../api-constants';
import APIService from '../api-service';

export class WithdrawMoneyFromWallet {
  /**
   * This would get invoke to withdraw money from wallet.
   * @param amount : amount is how much amount he want to get withdraw
   * @param transferMode : through which mode he want to withdraw
   * @returns WithdrawMoneyFromWalletResult
   */
  async invoke(amount: number, transferMode: string): Promise<WithdrawMoneyFromWalletResult> {
    const path = `${API_VERSION}${API_PATH.WITHDRAW_MONEY}`;
    const apiInstance = await APIService.getInstance();
    const result: WithdrawMoneyFromWalletResult = await apiInstance.post(path, { amount, transferMode });
    return result;
  }
}
