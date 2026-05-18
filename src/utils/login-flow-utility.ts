// import Bugsnag from '@bugsnag/react-native';
import auth from '@react-native-firebase/auth';
import { API_ERROR, buyStarsLogService, EVENT_KEY } from '../services/analyticsService';


export const confirmToken = async (token: string) => {
  let isAuthenticated = false;
  try {
    await auth().signInAnonymously();
    isAuthenticated = true;
  } catch (error) {
    isAuthenticated = false;
    buyStarsLogService(API_ERROR, {
      [EVENT_KEY.API_ERROR_ENDPOINT]: "signInWithCustomToken",
      [EVENT_KEY.API_ERROR_ACTUAL_MESSAGE]: error?.toString()
    });

    try {
      await auth().signOut();
      await auth().signInAnonymously();
      isAuthenticated = true;
    } catch (e) {
      // Bugsnag.notify(e);
      isAuthenticated = false;
      buyStarsLogService(API_ERROR, {
        [EVENT_KEY.API_ERROR_ENDPOINT]: "signInWithCustomToken",
        [EVENT_KEY.API_ERROR_ACTUAL_MESSAGE]: e?.toString()
      });
    }
  }
  return isAuthenticated;
};

/**
 * this function used for validate the phone Number
 * @param phoneNumber
 * @returns
 */
export const validateNumber = (phoneNumber: string): boolean => {
  return /^\d*$/.test(phoneNumber);
};
