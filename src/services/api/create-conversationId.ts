import { CreateConversationRequest, CreateConversationResponse, MessageRequest, ReplyResponse } from '../../types/aiTypes';
import { API_PATH, BAATEIN_AI_MOHAN } from '../api-constants';
import APIService from '../api-service';

export class CreateConversationId {
  async invoke(payload: CreateConversationRequest): Promise<{ data: CreateConversationResponse }> {
    const path = `${BAATEIN_AI_MOHAN}${API_PATH.CONVERSATION}`;
    const apiInstance = await APIService.getInstance();
    const result: { data: CreateConversationResponse } = await apiInstance.post(path, payload);
    return result;
  }
}
