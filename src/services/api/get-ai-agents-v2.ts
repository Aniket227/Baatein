import { AgentsResponseV2 } from '../../types/aiTypes';
import { API_PATH, BAATEIN_AI_MOHAN } from '../api-constants';
import APIService from '../api-service';

export class GetAiAgentsV2 {
  async invoke(isExpert?: boolean, isNewUser?: boolean): Promise<AgentsResponseV2> {
    const path = `${BAATEIN_AI_MOHAN}${API_PATH.AGENTS_V2}?mode=display_mode${isNewUser ? '&isNewUser=true' : ''}`;
    const apiInstance = await APIService.getInstance();
    const result: any = await apiInstance.get(path);
    return result;
  }
}
