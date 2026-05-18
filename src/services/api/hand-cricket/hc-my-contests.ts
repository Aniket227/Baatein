import { IHCMyContestsResponse } from "../../../hand-cricket/action/hc-my-contest-action-types";
import { API_PATH, API_V4_VERSION, PUBLIC_API_GATEWAY_V2, SERVICE_PATH } from '../../api-constants';
import APIService from '../../api-service';

export class HCGetMyContests {
  /**
   * This would get trump card players for a contestId.
   */
  async invoke(pageNumber: number): Promise<IHCMyContestsResponse> {
    const apiPath = API_PATH.CONTEST;
    const path = `${PUBLIC_API_GATEWAY_V2}${SERVICE_PATH.PLAYER_SERVICE}${API_V4_VERSION}${API_PATH.TRUMP}${apiPath}` + `?tcVersion=HAND_CRICKET&offset=${pageNumber}&size=10&hcV1=true`;
    const apiInstance = await APIService.getInstance();
    const result: any = await apiInstance.get(path);
    return result;
  }
}
