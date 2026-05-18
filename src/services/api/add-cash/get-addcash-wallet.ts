

import { addCashWallet } from '../../../types/addCashTypes';
import { API_PATH, API_V2_VERSION } from '../../api-constants';
import APIService from '../../api-service';

export class GetAddCashWallet {
  async invoke(): Promise<addCashWallet> {
    const path = `${API_V2_VERSION}${API_PATH.WALLETS}`;
    const apiInstance = await APIService.getInstance();
    const result: addCashWallet = await apiInstance.get(path);
    return result;
  }
}