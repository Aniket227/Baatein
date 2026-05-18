import { appTypeForApis } from "../../../components/constants/Constants";
import { CLAllContestsResponse, CLAllContestsResponseData } from "../../../ludo/redux/actions/ludo-contests/action/cl-all-contests-action-types";
import { API_PATH, API_VERSION, PUBLIC_API_GATEWAY_V2, SERVICE_PATH } from "../../api-constants";
import APIService from "../../api-service";

export class CLGetAllContests {
  async invoke(formatId: number = 0, version: string): Promise<CLAllContestsResponseData> {
    const apiPath = API_PATH.CONTEST_FORMAT + `/${formatId}` + `?version=${version}&pleaseAllowTournament=true&appType=${appTypeForApis}`;
    const path = `${PUBLIC_API_GATEWAY_V2}${SERVICE_PATH.PLAYER_SERVICE}${API_VERSION}${API_PATH.LUDO}${apiPath}`;
    const apiInstance = await APIService.getInstance();
    const clAllContestsResponse: CLAllContestsResponse = await apiInstance.get(path);
    return {
      contestCategoryData: clAllContestsResponse?.data.contestCategoryData,
      contestData: clAllContestsResponse?.data.contestData,
      contestFormatData: clAllContestsResponse.data.contestFormatData,
      contestFormatId: clAllContestsResponse.data.contestFormatId
    }
  }
}