import { KundliResponse } from '../../../types/astroTypes';
import { API_PATH, BAATEIN_AI_MOHAN } from '../../api-constants';
import APIService from '../../api-service';

export class GetAllKundlis {
  async invoke(userId: string): Promise<KundliResponse> {
    const path = `${BAATEIN_AI_MOHAN}${API_PATH.KUNDLIS}?user_id=${userId}`;

    const apiInstance = await APIService.getInstance();
    const result: KundliResponse = await apiInstance.get(path);
    return result;
  }
}
