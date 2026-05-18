import APIService from '../api-service';
import { API_PATH, API_V2_VERSION } from '../api-constants';
import { ValidPaymentOptionResult } from '../../types/walletTypes';

export class GetValidPaymentOption {
  /**
   * This would get invoke to get the valid payment option for a user.
   * that is account number and upi
   * @returns ValidPaymentOptionResult
   */
  async invoke(): Promise<ValidPaymentOptionResult> {
    const path = `${API_V2_VERSION}${API_PATH.PAYMENT_OPTIONS_PATH}`;
    const apiInstance = await APIService.getInstance();
    const result: ValidPaymentOptionResult = await apiInstance.get(path);
    return result;
  }
}
