import APIService from '../../api-service';
import { createDepositResponse } from '../../../types/addCashTypes';
import { API_V3_VERSION, API_PATH } from '../../api-constants';

export class CreateDeposit {
  async invoke(amount: number, tileId: string): Promise<createDepositResponse> {
    const path = `${API_V3_VERSION}${API_PATH.WALLETS}${API_PATH.DEPOSITS}`;
    const apiInstance = await APIService.getInstance();
    const result: createDepositResponse = await apiInstance.post(
      path,
      {
        amount,
        tileId
      }
    );

    return result;
  }
}
