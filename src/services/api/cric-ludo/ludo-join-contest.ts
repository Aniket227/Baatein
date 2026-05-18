import { LudoJoinRequest, LudoJoinRequestPayload, LudoJoinResponse } from '../../../ludo/redux/actions/ludo-contests/action/cl-all-contests-action-types';
import { API_PATH, API_VERSION, SERVICE_PATH } from '../../api-constants';
import APIService from '../../api-service';

export class JoinLudoContest {
  /**
   * This would get invoke to join contest.
   */
  async invoke(contestDetails: LudoJoinRequest): Promise<LudoJoinResponse> {
    const payload: LudoJoinRequestPayload = {
      contestId: contestDetails.contestId,
      agentId: contestDetails.agentId,
      userId: contestDetails.userId,
      appType: "TRADEANDFANTASY",
      tcVersion: "LUDO_V1",
      conversationId: contestDetails?.conversation_id,
      gameType: contestDetails?.gameType
    }
    const path = `${SERVICE_PATH.PLAYER_SERVICE}${API_VERSION}${API_PATH.LUDO}${API_PATH.JOIN_CONTEST}`;
    const apiInstance = await APIService.getInstance();
    const result: LudoJoinResponse = await apiInstance.post(path, payload);
    return result
  }
}
