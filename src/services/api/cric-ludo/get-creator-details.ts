import { API_PATH, API_VERSION, PUBLIC_API_GATEWAY_V2, SERVICE_PATH } from '../../api-constants';
import APIService from '../../api-service';
import { CreatorRank } from '../../../ludo/redux/actions/ludo-live-contests/action/ludo-live-contests-action-types';

export interface CreatorDetailsResponse {
  creatorDisplayName: string;
  creatorAvatar: string;
  creatorIsLive: boolean;
  creatorLanguages: string[];
  creatorRank?: CreatorRank;
}

export interface CreatorDetailsResult {
  data: CreatorDetailsResponse;
  statusText: string;
  status: number;
  errorMsg?: string;
  code?: number;
  errorDesc?: string;
}

export class GetCreatorDetails {
  async invoke(): Promise<CreatorDetailsResult> {
    const path = `${PUBLIC_API_GATEWAY_V2}${SERVICE_PATH.PLAYER_SERVICE}${API_VERSION}${API_PATH.LUDO_LIVE}${API_PATH.CREATOR_DETAILS}`;
    
    const apiInstance = await APIService.getInstance();
    const result = await apiInstance.get(path);
    
    if (!result) {
      throw new Error('API call failed');
    }
    
    return {
      data: result.data,
      statusText: result.statusText,
      status: result.status,
      errorMsg: result.data?.errorMsg || '',
      code: result.data?.code || 0,
      errorDesc: result.data?.errorDesc || ''
    };
  }
} 