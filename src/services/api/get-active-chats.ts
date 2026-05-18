import { ConversationsResponse } from '../../types/aiTypes';
import { API_PATH, BAATEIN_AI_MOHAN } from '../api-constants';
import APIService from '../api-service';

export class GetActiveChats {
  async invoke(userId: string): Promise<ConversationsResponse> {
    const path = `${BAATEIN_AI_MOHAN}${API_PATH.CONVERSATION}/${userId}`;
    const apiInstance = await APIService.getInstance();
    const result: ConversationsResponse = await apiInstance.get(path);
    return result;
  }
}
