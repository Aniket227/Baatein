import { HcMultiJoinRequestPayload, HcMultiJoinResponse } from '../../../hand-cricket-multi/action/hc-contest-action-types';
import { HCJoinRequestPayload, HCJoinResponse } from '../../../hand-cricket/action/hc-contest-action-types';
import { API_PATH, API_V4_VERSION, PUBLIC_API_GATEWAY_V2, SERVICE_PATH } from '../../api-constants';
import APIService from '../../api-service';

export class JoinHCContest {
  /**
   * This would get invoke to join contest.
   */
  async invoke(contestDetails: HCJoinRequestPayload | HcMultiJoinRequestPayload): Promise<HCJoinResponse | HcMultiJoinResponse> {
    const path = `${PUBLIC_API_GATEWAY_V2}${SERVICE_PATH.PLAYER_SERVICE}${API_V4_VERSION}${API_PATH.TRUMP}${API_PATH.JOIN_CONTEST}`;
    const apiInstance = await APIService.getInstance();
    const result: HCJoinResponse = await apiInstance.post(path, contestDetails);
    return result;
  }
}
