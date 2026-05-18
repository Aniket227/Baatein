import { AgentsResponse } from '../../types/aiTypes';
import { API_PATH, BAATEIN_AI_MOHAN } from '../api-constants';
import APIService from '../api-service';

export class GetAiAgents {
  async invoke(isExpert?:boolean): Promise<AgentsResponse> {
    const path = `${BAATEIN_AI_MOHAN}${API_PATH.AGENTS}?isExpert=${isExpert}`;
    const apiInstance = await APIService.getInstance();
    const result: AgentsResponse = await apiInstance.get(path);
    return result;
  }
}
