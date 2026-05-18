import { ManageBeneficiaryRequest, ManageBeneficiaryResult } from '../../types/walletTypes';
import { API_PATH, API_V2_VERSION } from '../api-constants';
import APIService from '../api-service';

export class ManageBeneficiary {
  /**
   * This would get invoke to withdraw money from wallet.
   * @param amount : amount is how much amount he want to get withdraw
   * @param transferMode : through which mode he want to withdraw
   * @returns WithdrawMoneyFromWalletResult
   */
  async invoke(request: ManageBeneficiaryRequest): Promise<ManageBeneficiaryResult> {
    const path = `${API_V2_VERSION}${API_PATH.PAYMENT_OPTIONS_PATH}`;
    const apiInstance = await APIService.getInstance();
    const result: ManageBeneficiaryResult = await apiInstance.post(path, request);
    return result;
  }
}
