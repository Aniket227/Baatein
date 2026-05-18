import { ENV_VARIABLES } from '../../config/aws-exports';
import { RefreshTokenResult } from '../../types/auth';
import { API_PATH, API_VERSION } from '../api-constants';
import APIService from '../api-service';

export class RefreshToken {
  /**
   * This would get invoke to buy and sell the player card.
   * @param transactionDetails : transactionDetails is the details about the player card which is purchasing
   * @returns BuySellTransactionResult
   */
  async invoke(refreshToken: string, deviceId: string): Promise<RefreshTokenResult> {
    const path = `${API_VERSION}${API_PATH.REFRESH_TOKEN}`;
    const apiInstance = await APIService.getInstance();
    const result: RefreshTokenResult = await apiInstance.post(
      path,
      { deviceId, refreshToken }
    );
    return result;
  }
}
