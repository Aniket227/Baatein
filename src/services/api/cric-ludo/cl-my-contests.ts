
import { ICLMyContestsResponse, ICLMyContestsResponseData } from '../../../ludo/redux/actions/ludo-contests/action/cl-my-contests-action-types';
import { API_PATH, API_VERSION, PUBLIC_API_GATEWAY_V2, SERVICE_PATH } from '../../api-constants';
import APIService from '../../api-service';

export class CLGetMyContests {
  /**
   * This would get trump card players for a contestId.
   */
  async invoke(pageNumber: number, isRefresh: boolean): Promise<ICLMyContestsResponseData> {
    const apiPath = API_PATH.CONTEST;
    const path = `${PUBLIC_API_GATEWAY_V2}${SERVICE_PATH.PLAYER_SERVICE}${API_VERSION}${API_PATH.LUDO}${apiPath}` + `?tcVersion=LUDO_V1&offset=${pageNumber}&size=10&pleaseAllowTournament=true`;
    const apiInstance = await APIService.getInstance();
    const clMyContestsResponse: ICLMyContestsResponse = await apiInstance.get(path);

    return { data: clMyContestsResponse?.data.data, pageNumber: pageNumber, isRefresh: isRefresh, totalSize:  clMyContestsResponse.data.totalSize }
  }
}
