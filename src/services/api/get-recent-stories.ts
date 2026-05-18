import { StoriesApiResponse } from '../../types/stories';
import { API_PATH, BAATEIN_AI_MOHAN } from '../api-constants';
import APIService from '../api-service';

export class GetRecentStories {
  async invoke(user_id: string, limit: number = 100, offset: number = 0): Promise<StoriesApiResponse> {
    const path = `${BAATEIN_AI_MOHAN}${API_PATH.STORIES}${API_PATH.RECENT}?game_story=true&user_id=${user_id}&limit=${limit}&offset=${offset}`;
    const apiInstance = await APIService.getInstance();
    const result: StoriesApiResponse = await apiInstance.get(path);
    return result;
  }
}
