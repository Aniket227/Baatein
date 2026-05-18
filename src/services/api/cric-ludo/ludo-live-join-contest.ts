import { LudoLiveJoinRequestPayload, LudoLiveJoinResponse } from '../../../ludo/redux/actions/ludo-live-contests/action/ludo-live-contests-action-types';
import { API_PATH, API_VERSION, PUBLIC_API_GATEWAY_V2, SERVICE_PATH } from '../../api-constants';
import APIService from '../../api-service';

export class LudoLiveJoinContest {

  async invoke(contestDetails: LudoLiveJoinRequestPayload): Promise<LudoLiveJoinResponse> {
    const path = `${PUBLIC_API_GATEWAY_V2}${SERVICE_PATH.PLAYER_SERVICE}${API_VERSION}${API_PATH.LUDO_LIVE}${API_PATH.JOIN_CONTEST}`;
    const apiInstance = await APIService.getInstance();
    const result = await apiInstance.post(path, contestDetails);
    return {
      ...result.data
    };
  }
} 