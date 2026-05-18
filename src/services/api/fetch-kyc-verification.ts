import { KycVerificationResult, KycVerificationToken } from '../../types/walletTypes';
import { API_PATH, API_VERSION, API_V2_VERSION } from '../api-constants';
import APIService from '../api-service';

export class FetchKycVerification {
  /**
   * This would get invoke to get the min max range for add fund to wallet .
   * @returns WalletConfigResult
   */
  async invoke(payload: KycVerificationToken): Promise<KycVerificationResult> {
    const path = `${API_V2_VERSION}${API_PATH.VERIFY_KYC}`;
    const apiInstance = await APIService.getInstance();
    const result: KycVerificationResult = await apiInstance.post(path, payload);
    return result;
  }
}
