import { CommentPayload, CommmentResponse } from '../../types/stories';
import { API_PATH, BAATEIN_AI_MOHAN } from '../api-constants';
import APIService from '../api-service';

export class CommentStory {

  async invoke(story_id: string, payload: CommentPayload): Promise<CommmentResponse> {
    const path = `${BAATEIN_AI_MOHAN}${API_PATH.STORIES}/${story_id}${API_PATH.COMMENT}`;
    const apiInstance = await APIService.getInstance();
    const result: CommmentResponse = await apiInstance.post(path, payload);
    return result;
  }
}
