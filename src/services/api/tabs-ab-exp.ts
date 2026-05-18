import { TabsABExpConfigResponse } from '../../types/abExpTypes';
import { API_PATH, API_VERSION } from '../api-constants';
import APIService from '../api-service';
export class GetTabsAbExpConfig {
  /**
   * This API will be fetch Games Ab experiment config data.
   */
  async invoke(): Promise<TabsABExpConfigResponse> {
    const path = `${API_VERSION}${API_PATH.FE_COMPONENT}${API_PATH.AB_EXPERIMENTS}`;
    const apiInstance = await APIService.getInstance();
    const result: TabsABExpConfigResponse = await apiInstance.put(path,{});
    return result || null;
  }
}
