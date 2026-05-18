import { MessageRequest, ReplyResponse } from '../../types/aiTypes';
import { API_PATH, BAATEIN_AI_MOHAN } from '../api-constants';
import APIService from '../api-service';

export class SendMessage {
  /**
   * This would get invoke to get the min max range for add fund to wallet .
   * @returns ReplyResponse
   */
  async invoke(payload: MessageRequest): Promise<ReplyResponse> {
    const path = `${BAATEIN_AI_MOHAN}${API_PATH.MESSAGES}?return_error=true`;
    const apiInstance = await APIService.getInstance();
    const result: ReplyResponse = await apiInstance.post(path, payload);
    return result;
  }
}
