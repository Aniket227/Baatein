import { createAsyncThunk } from '@reduxjs/toolkit';
import { NativeModules } from 'react-native';
import DeviceInfo from 'react-native-device-info';
import { AppConfig } from '../../services/api/app-config';
import { handleAppUpdate } from '../../utils/app-update-utility';
import { setAppCurrentVersion, setAppUpdateDownloaded } from '../slices';

const { APKUpdater } = NativeModules;

// Async thunk for getting app config
export const getAppConfig = createAsyncThunk(
  'appConfig/getAppConfig',
  async (_, { rejectWithValue }) => {
    try {
      const appConfigApi = new AppConfig();
    const appConfigResult = await appConfigApi.invoke();
      if (appConfigResult && appConfigResult.status === 200) {
        // Call handleAppUpdate after successful config fetch
        handleAppUpdate();
        return appConfigResult.data;
      } else {
        return rejectWithValue('Failed to load app config');
      }
    } catch (error) {
      return rejectWithValue('Failed to load app config');
    }
  }
);

// Async thunk for setting splash visible
export const setSplashVisible = createAsyncThunk(
  'appConfig/setSplashVisible',
  async (isVisible: boolean) => {
    return isVisible;
  }
);

// Async thunk for hiding reactivation bonus
export const hideReactivationBonus = createAsyncThunk(
  'appConfig/hideReactivationBonus',
  async () => {
    return true;
  }
);

// Async thunk for showing reactivation bonus
export const showReactivationBonus = createAsyncThunk(
  'appConfig/showReactivationBonus',
  async (payload: any) => {
    return payload;
  }
);

export const updateAppVersionToStore = createAsyncThunk(
  'appConfig/updateAppVersionToStore',
  async (newVersion: number, { dispatch }) => {
    dispatch(setAppCurrentVersion(newVersion));
    return newVersion;
  }
);

export const updateAppVersionToStoreHelper = createAsyncThunk(
  'appConfig/updateAppVersionToStoreHelper',
  async (_, { dispatch }) => {
    const appBuildNumber = Number(DeviceInfo.getBuildNumber());
    dispatch(setAppCurrentVersion(appBuildNumber));
    return appBuildNumber;
  }
);

export const appDownloaded = createAsyncThunk(
  'appConfig/appDownloaded',
  async (isDownloaded: boolean, { dispatch }) => {
    dispatch(setAppUpdateDownloaded(isDownloaded));
    return isDownloaded;
  }
);
