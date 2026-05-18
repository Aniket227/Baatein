import { store } from '../../store';

/**
 *Buy stars data tracker service
 * @param platform
 * @param mobile
 * @param deviceId
 * @param loginType
 * @param appVersion
 * @param clientId (firebase uid)
 */

export const buyStarsDataTrackingService = (platform: string, mobile: string, deviceId: string, loginType: string) => {
  const userId = store.getState().user.authUid || '';

    branchDataTrackingService(userId);
};


/**
 * track branch custom data attributes
 */
const branchDataTrackingService = (clientId: string) => {
  branch.setIdentity(clientId);
};
