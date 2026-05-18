import Config from "react-native-config";
import { HCAllContestsResponse } from "../../../hand-cricket/action/hc-contest-action-types";
import { API_PATH, API_V4_VERSION, PUBLIC_API_GATEWAY_V2, SERVICE_PATH } from "../../../services/api-constants";
import APIService from "../../../services/api-service";
import { APP_TYPE, appTypeForApis } from "../../../components/constants/Constants";

export class HCGetAllContests {
  /**
   * This would get HC contests.
   */
  async invoke(formatId: number = 0): Promise<HCAllContestsResponse> {
    const apiPath = API_PATH.CONTEST_FORMAT + `/${formatId}` + '?version=HAND_CRICKET&includeLiveContests=true&appType=' + appTypeForApis + '&hcV1=true';
    const path = `${PUBLIC_API_GATEWAY_V2}${SERVICE_PATH.PLAYER_SERVICE}${API_V4_VERSION}${API_PATH.TRUMP}${apiPath}`;
    const apiInstance = await APIService.getInstance();
    const result: HCAllContestsResponse = await apiInstance.get(path);
    return result;
  }
}