import { API_PATH, API_VERSION, PUBLIC_API_GATEWAY_V2, SERVICE_PATH } from '../../api-constants';
import APIService from '../../api-service';

export interface LudoLiveStatusPayload {
  isLive: boolean;
}

export interface LudoLiveStatusResponse {
  data: any;
  statusText: string;
  status: number;
  errorMsg: string;
  code: number;
  errorDesc: string;
}

export class UpdateLudoLiveStatus {
  async invoke(payload: LudoLiveStatusPayload): Promise<LudoLiveStatusResponse> {
    const path = `${PUBLIC_API_GATEWAY_V2}${SERVICE_PATH.PLAYER_SERVICE}${API_VERSION}${API_PATH.LUDO_LIVE}/creator/live-status`;
    
    const apiInstance = await APIService.getInstance();
    const result = await apiInstance.put(path, payload);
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