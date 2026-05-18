import { INormalTCJoinRequestPayload, INormalTCJoinResponse } from '../../../normal-tc/types/normalTCMatchMakingTypes';
import { API_PATH, API_V4_VERSION, PUBLIC_API_GATEWAY_V2, SERVICE_PATH } from '../../api-constants';
import APIService from '../../api-service';

export class JoinNormalTCContest {
  async invoke(payload: INormalTCJoinRequestPayload): Promise<INormalTCJoinResponse> {
    const path = `${PUBLIC_API_GATEWAY_V2}${SERVICE_PATH.PLAYER_SERVICE}${API_V4_VERSION}${API_PATH.TRUMP}${API_PATH.JOIN_CONTEST}`;
    const apiInstance = await APIService.getInstance();
    const result: INormalTCJoinResponse = await apiInstance.post(path, payload);
    return result;
  }
}

