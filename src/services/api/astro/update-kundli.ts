import { UpdateKundliReq, UpdateKundliResponse } from '../../../types/astroTypes';
import { API_PATH, BAATEIN_AI_MOHAN } from '../../api-constants';
import APIService from '../../api-service';

export class UpdateKundli {
  async invoke(
    kundliId: string,
    userId: string,
    payload: Partial<UpdateKundliReq>
  ): Promise<UpdateKundliResponse> {

    const path = `${BAATEIN_AI_MOHAN}${API_PATH.KUNDLIS}/${kundliId}?user_id=${userId}`;

    const apiInstance = await APIService.getInstance();

    const result: UpdateKundliResponse = await apiInstance.patch(path, payload);

    return result;
  }
}