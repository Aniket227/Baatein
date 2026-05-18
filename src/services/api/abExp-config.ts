import { ABExpConfigResponse } from '../../types/abExpTypes';
import { API_PATH } from '../api-constants';
import APIService from '../api-service';
export class GetAbExpConfig {
  /**
   * This API will be fetch Ab experiment config data.
   */
  async invoke(): Promise<ABExpConfigResponse> {
    const path = `${API_PATH.AB_EXPERIMENT}${API_PATH.CONFIG}`;
    const apiInstance = await APIService.getInstance();
    const result: ABExpConfigResponse = await apiInstance.get(path);
    return result || null;
  }
}
