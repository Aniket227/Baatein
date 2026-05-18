import APIService from '../api-service';
import { API_PATH, API_V2_VERSION } from '../api-constants';
import { TransactionOrderDetailResult } from '../../types/walletTypes';
export class GetJuspayOrderStatus {
  /**
   * @param transactionId 
   */
  async invoke(transactionId: number): Promise<TransactionOrderDetailResult> {
    const apiPath = API_PATH.JUSPAY_ORDER_STATUS.replace('{transactionId}', transactionId.toString());
    const path = `${API_V2_VERSION}${apiPath}`;
    const apiInstance = await APIService.getInstance();
    const result: TransactionOrderDetailResult = await apiInstance.get(path);
    return result;
  }
}