// import { INormalTCGetPlayersAPIResponse } from '../../../redux/actions';
import { INormalTCGetPlayersAPIResponse } from '../../../normal-tc/types/normalTCMatchMakingTypes';
import { API_PATH, API_V4_VERSION, PUBLIC_API_GATEWAY_V2, SERVICE_PATH } from '../../api-constants';
import APIService from '../../api-service';

export class NormalTCGetPlayersForContest {
  /**
   * This would get trump card players for a contestId.
   */
  async invoke(contestId: number): Promise<INormalTCGetPlayersAPIResponse> {
    const apiPath = `${API_V4_VERSION}${API_PATH.TRUMP}${API_PATH.CONTEST}/${contestId}${API_PATH.PLAYER_CARDS}`
    const apiInstance = await APIService.getInstance();
    const result: INormalTCGetPlayersAPIResponse = await apiInstance.get(apiPath);
    return result;
  }
}
