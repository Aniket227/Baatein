import { TransactionOrderDetailResult } from '../../types/walletTypes';
import { API_PATH, API_VERSION } from '../api-constants';
import APIService from '../api-service';
export class TransactionDetailsOrderId {
  /**
   * This would get invoke to get the card detail for a specific card.
   * @param transactionId : cardId is the ID for which we need card details
   * @returns PlayerCardResult
   */
  async invoke(transactionId: number): Promise<TransactionOrderDetailResult> {
    const apiPath = API_PATH.GET_RECENT_TRANSACTION + '/' + transactionId;
    const path = `${API_VERSION}${apiPath}`;
    const apiInstance = await APIService.getInstance();
    const result: TransactionOrderDetailResult = await apiInstance.get(path);
    return result;
  }
}
