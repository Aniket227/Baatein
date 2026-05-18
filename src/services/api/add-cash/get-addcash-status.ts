import { addCashStatusResponse } from '../../../types/addCashTypes';
import { API_PATH, API_V3_VERSION, BAATEIN_AI_MOHAN } from '../../api-constants';
import APIService from '../../api-service';

export class GetAddCashStatus {
  async invoke(transactionId: number): Promise<addCashStatusResponse> {
    const path = `${API_V3_VERSION}${API_PATH.WALLETS}${API_PATH.DEPOSITS}${API_PATH.ORDER_STATUS}/${transactionId}`;
    const apiInstance = await APIService.getInstance();
    const result: addCashStatusResponse = await apiInstance.get(path);
    return result;
  }
}
