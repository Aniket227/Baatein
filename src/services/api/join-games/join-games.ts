import { JoinRequest, JoinRequestPayload, JoinResponse, LudoJoinRequest, LudoJoinRequestPayload, LudoJoinResponse } from '../../../ludo/redux/actions/ludo-contests/action/cl-all-contests-action-types';
import { API_PATH, API_VERSION, SERVICE_PATH } from '../../api-constants';
import APIService from '../../api-service';

export class JoinGame {
  /**
   * This would get invoke to join contest.
  gameType: "CRIC_LUDO" | "CLASSIC_LUDO"  | "HAND_CRICKET" | "STAT_CLASH"
   */

  async invoke(contestDetails: JoinRequest): Promise<JoinResponse> {
    const payload: JoinRequestPayload = {
      contestId: contestDetails.contestId,
      agentId: contestDetails.agentId,
      userId: contestDetails.userId,
      appType: "TRADEANDFANTASY",
      tcVersion: contestDetails.tcVersion,
      conversationId: contestDetails?.conversation_id,
      gameType: contestDetails.gameType
    }
    const path = `${SERVICE_PATH.PLAYER_SERVICE}${API_VERSION}${API_PATH.LUDO}${API_PATH.JOIN_CONTEST}`;
    const apiInstance = await APIService.getInstance();
    const result: LudoJoinResponse = await apiInstance.post(path, payload);
    return result
  }
}
