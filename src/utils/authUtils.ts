import AsyncStorage from '@react-native-async-storage/async-storage';
import { Api } from '../services/api';
import { AUTH_TOKEN, REFRESH_TOKEN } from '../components/constants/Constants';
import { RefreshTokenResult } from '../types/auth';

export const callRefreshToken = async (refreshToken: string, deviceId: string) => {
  try {
    const response = await Api.refreshToken(refreshToken, deviceId);
    if (response.status === 200) {
      await AsyncStorage.setItem(REFRESH_TOKEN, response.data.refreshToken);
      await AsyncStorage.setItem(AUTH_TOKEN, response.data.accessToken);
      return response.data;
    } else {
      throw new Error("Refresh Auth Error");
    }
  } catch (error) {
    throw error;
  }
};
