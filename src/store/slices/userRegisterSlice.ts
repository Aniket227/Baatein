import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { UserRegisterData, UserRegisterResult, UserRegisterState, userGoogleRegister } from '../../types/auth';
import { AUTH_TOKEN, REFRESH_TOKEN } from '../../components/constants/Constants';
import { Api } from '../../services/api';
import { UserGoogleRegister } from '../../services/api/user-google-register';

const initialState: UserRegisterState = {
  isLoading: false,
  isError: false,
  isSuccess: false,
  userData: null,
  isNewUser: false
};

// Async thunk for user register
export const userRegister = createAsyncThunk(
  'userRegister/userRegister',
  async (
    params: {
      data: {
        phone: string;
        email?: string;
        otp?: string;
      };
      onSuccess?: (data: UserRegisterData) => void;
      onFail?: () => void;
    },
    { rejectWithValue }
  ) => {
    try {
      const { data, onSuccess, onFail } = params;
      
      const response: UserRegisterResult = await Api.userRegister(
        data.phone,
        data.email,
        data.otp
      );
      if (response.status === 200) {
        if (onSuccess) {
          onSuccess(response.data);
        }
        return response.data;
      } else {
        if (onFail) {
          onFail();
        }
        return rejectWithValue('Registration failed');
      }
    } catch (error) {
      if (params.onFail) {
        params.onFail();
      }
      return rejectWithValue('Registration failed');
    }
  }
);

// Google register after Google sign-in
export const userGoogleRegisterThunk = createAsyncThunk(
  'userRegister/userGoogleRegister',
  async (
    params: { user: userGoogleRegister; onSuccess?: (data: UserRegisterData) => void; onFail?: () => void },
    { rejectWithValue }
  ) => {
    try {
      const api = new UserGoogleRegister();
      const response: UserRegisterResult = await api.invoke(params.user);
      if (response.status === 200) {
        params.onSuccess && params.onSuccess(response.data);
        return response.data;
      }
      params.onFail && params.onFail();
      return rejectWithValue('Google registration failed');
    } catch (e) {
      params.onFail && params.onFail();
      return rejectWithValue('Google registration failed');
    }
  }
);

// Async thunk for user register API call (without dispatch)
export const userRegisterApiCall = createAsyncThunk(
  'userRegister/userRegisterApiCall',
  async (params: { phone: string; email?: string; otp?: string }) => {
    try {
      const response: UserRegisterResult = await Api.userRegister(
        params.phone,
        params.email,
        params.otp
      );
      
      if (response.status === 200) {
        return response.data;
      } else {
        return null;
      }
    } catch (error) {
      return null;
    }
  }
);

// Utility function for refresh token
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

// Async thunk for getting reactivation bonus
export const getReactivationBonus = createAsyncThunk(
  'userRegister/getReactivationBonus',
  async (authUid: string) => {
    // This would call the actual reactivation bonus API
    // For now, just return the authUid
    return authUid;
  }
);

const userRegisterSlice = createSlice({
  name: 'userRegister',
  initialState,
  reducers: {
    resetUserRegisterState: (state) => {
      return initialState;
    },
    setUserRegisterLoading: (state, action: PayloadAction<boolean>) => {
      state.isLoading = action.payload;
    },
    setUserRegisterError: (state, action: PayloadAction<boolean>) => {
      state.isError = action.payload;
      state.isLoading = false;
    },
    updateNewUser: (state, action: PayloadAction<boolean>) => {
      state.isNewUser = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(userRegister.pending, (state) => {
        state.isLoading = true;
        state.isError = false;
        state.isSuccess = false;
      })
      .addCase(userRegister.fulfilled, (state, action) => {
        state.isLoading = false;
        state.isError = false;
        state.isSuccess = true;
        state.userData = action.payload;
      })
      .addCase(userRegister.rejected, (state) => {
        state.isLoading = false;
        state.isError = true;
        state.isSuccess = false;
      })
      .addCase(userRegisterApiCall.pending, (state) => {
        state.isLoading = true;
        state.isError = false;
      })
      .addCase(userRegisterApiCall.fulfilled, (state, action) => {
        state.isLoading = false;
        state.isError = false;
        if (action.payload) {
          state.userData = action.payload;
        }
      })
      .addCase(userRegisterApiCall.rejected, (state) => {
        state.isLoading = false;
        state.isError = true;
      })
      .addCase(userGoogleRegisterThunk.pending, (state) => {
        state.isLoading = true;
        state.isError = false;
        state.isSuccess = false;
      })
      .addCase(userGoogleRegisterThunk.fulfilled, (state, action) => {
        state.isLoading = false;
        state.isError = false;
        state.isSuccess = true;
        state.userData = action.payload;
        state.isNewUser = action.payload.isNewUser
      })
      .addCase(userGoogleRegisterThunk.rejected, (state) => {
        state.isLoading = false;
        state.isError = true;
        state.isSuccess = false;
      });
  },
});

export const { resetUserRegisterState, setUserRegisterLoading, setUserRegisterError, updateNewUser } = userRegisterSlice.actions;
export default userRegisterSlice.reducer;
