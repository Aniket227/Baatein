import { AstrologersResponse } from '../../../types/astroTypes';
import { API_PATH, BAATEIN_AI_MOHAN } from '../../api-constants';
import APIService from '../../api-service';

export class GetAstrologers {
  async invoke(expertCategory: string): Promise<AstrologersResponse> {
    const path = `${BAATEIN_AI_MOHAN}${API_PATH.AGENTS_V2}?is_expert=true&expert_category=${expertCategory}`;

    const apiInstance = await APIService.getInstance();
    const result: AstrologersResponse = await apiInstance.get(path);
    return result;
  }
}
