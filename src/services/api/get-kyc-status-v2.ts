import { KYCStatusResult } from '../../types/walletTypes';
import { API_PATH, API_V2_VERSION } from '../api-constants';
import APIService from '../api-service';
export class GetKYCStatusV2 {
  /**
   * This would get invoke to get the kyc status for a user.
   * @returns StatusKYCResult
   */
  async invoke(): Promise<KYCStatusResult> {
    const path = `${API_V2_VERSION}${API_PATH.VERIFY_KYC}`;
    const apiInstance = await APIService.getInstance();
    const result: KYCStatusResult = await apiInstance.get(path);
    return result;
  }
}
