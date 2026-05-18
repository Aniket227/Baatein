import { API_PATH, API_VERSION } from '../api-constants';
import APIService from '../api-service';
import { AppConfigResult } from './../../redux/actions/app-config/app-config-types';
export class AppConfig {
  /**
   * This API will be fetch app config data.
   */
  async invoke(): Promise<AppConfigResult> {
    const path = `${API_VERSION}${API_PATH.GET_CONFIG}`;
    const apiInstance = await APIService.getInstance();
    const result: AppConfigResult = await apiInstance.get(path);
    return result || null;
  }
}
