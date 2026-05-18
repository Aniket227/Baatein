import { INormalTCAllContestsResponse } from '../../../redux/actions/normal-tc/normal-tc-all-contests/action/normal-tc-all-contests-action-types';
import { API_PATH, API_V4_VERSION, PUBLIC_API_GATEWAY_V2, SERVICE_PATH } from '../../api-constants';
import APIService from '../../api-service';
import { appTypeForApis } from '../../../components/constants/Constants';

export class NormalTCGetAllContests {
  /**
   * This would get Normal TC contests.
   */
  async invoke(formatId: number = 0): Promise<INormalTCAllContestsResponse> {
    const apiPath = API_PATH.CONTEST_FORMAT + `/${formatId}` + `?version=TRUMP_V4&includeLiveContests=true&appType=${appTypeForApis}&pleaseAllowTournament=true`;
    const path = `${PUBLIC_API_GATEWAY_V2}${SERVICE_PATH.PLAYER_SERVICE}${API_V4_VERSION}${API_PATH.TRUMP}${apiPath}`;
    const apiInstance = await APIService.getInstance();
    const result: INormalTCAllContestsResponse = await apiInstance.get(path);
    return result;
  }
}

