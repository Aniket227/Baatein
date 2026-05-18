import { addCashResponse } from '../../../types/addCashTypes';
import { API_PATH, API_V3_VERSION } from '../../api-constants';
import APIService from '../../api-service';

export class GetAddCashTiles {
  async invoke(user_id: string): Promise<addCashResponse> {
    const path = `${API_V3_VERSION}${API_PATH.WALLETS}${API_PATH.DEPOSITS}${API_PATH.CONFIGS}?userId=${user_id}`;
    const apiInstance = await APIService.getInstance();
    const result: addCashResponse = await apiInstance.get(path);
    return result;
  }
}
