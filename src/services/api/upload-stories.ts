import { StoriesResponse, UploadStoriesRequest } from '../../types/stories';
import { API_PATH, BAATEIN_AI_MOHAN } from '../api-constants';
import APIService from '../api-service';

export class UploadStories {
  async invoke(payload: UploadStoriesRequest): Promise<StoriesResponse> {
    const path = `${BAATEIN_AI_MOHAN}${API_PATH.STORIES}`;
    const apiInstance = await APIService.getInstance();
    const result: StoriesResponse = await apiInstance.post(path, payload);
    return result;
  }
}
