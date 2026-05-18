import { API_PATH, API_VERSION, PUBLIC_API_GATEWAY_V2, SERVICE_PATH } from '../../api-constants';
import { UpdateLiveGameRequestPayload, UpdateLiveGameRequestResponse } from '../../../ludo/redux/actions/ludo-contests/action/cl-all-contests-action-types';
import APIService from '../../api-service';

export class UpdateLiveGameRequest {
  async invoke(requestId: string, payload: UpdateLiveGameRequestPayload): Promise<UpdateLiveGameRequestResponse> {
    const path = `${PUBLIC_API_GATEWAY_V2}${SERVICE_PATH.PLAYER_SERVICE}${API_VERSION}${API_PATH.LUDO_LIVE}/requests/${requestId}`;
    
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