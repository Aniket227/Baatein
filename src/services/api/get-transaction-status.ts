import { WithdrawMoneyFromWalletResult } from '../../types/walletTypes';
import { API_PATH, API_VERSION } from '../api-constants';
import APIService from '../api-service';

export class GetTransactionStatus {
  /**
   * This would get invoke to get status of the transaction.
   * @param transactionId : transactionId for which we want to fetch the status
   * @returns WithdrawMoneyFromWalletResult
   */
  async invoke(transactionId: number): Promise<WithdrawMoneyFromWalletResult> {
    const apiPath = API_PATH.TRANSACTION_STATUS.replace('{transactionId}', transactionId.toString());
    const path = `${API_VERSION}${apiPath}`;
    const apiInstance = await APIService.getInstance();
    const result: WithdrawMoneyFromWalletResult = await apiInstance.get(path);
    return result;
  }
}
