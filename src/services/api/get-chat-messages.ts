import { MessagesResponse } from '../../types/aiTypes';
import { API_PATH, BAATEIN_AI_MOHAN } from '../api-constants';
import APIService from '../api-service';

export class GetChatsMessages {
  async invoke(conversationId: string, limit: number, offset: number | null): Promise<MessagesResponse> {
    const path = `${BAATEIN_AI_MOHAN}${API_PATH.CONVERSATION}/${conversationId}${API_PATH.MESSAGES_V2}?limit=${limit || 20}&offset=${offset}&systemMessages=true`;
    const apiInstance = await APIService.getInstance();
    const result: MessagesResponse = await apiInstance.get(path);
    return result;
  }
}
