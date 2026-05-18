import { CreateKundliReq, CreateKundliResponse } from '../../../types/astroTypes';
import { API_PATH, BAATEIN_AI_MOHAN } from '../../api-constants';
import APIService from '../../api-service';

export class CreateKundli {
  async invoke(payload: CreateKundliReq): Promise<CreateKundliResponse> {
    const path = `${BAATEIN_AI_MOHAN}${API_PATH.KUNDLIS}`;
    const apiInstance = await APIService.getInstance();
    const result: CreateKundliResponse = await apiInstance.post(path, payload);
    return result;
  }
}
