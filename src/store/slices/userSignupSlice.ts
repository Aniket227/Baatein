import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { UserSignUpData, UserSignUpResult, UserSignupState, KYC_STATUS_TYPE } from '../../types/auth';
import { Api } from '../../services/api';
import { RootState } from '../index';

const initialState: UserSignupState = {
  isLoading: false,
  isUserSignedUp: false,
  isLoginError: false,
  userDetails: {
    activeStatus: false,
    authUid: '',
    contactNumber: '',
    email: null,
    firstName: null,
    id: 0,
    isInternalUser: false,
    isNewUser: false,
    isRegistered: false,
    kycVerificationStatus: KYC_STATUS_TYPE.UNFILLED,
    lastName: null,
    profileName: '',
    suspiciousUser: false,
    userBlocked: false,
    verify: '',
    isAadharVerified: false,
    userLocationVerified: false,
    isLocationPresent: false,
    isCreator: false,
    locationVerifiedSummary: {},
    location: ''
  },
};

// Async thunk for user signup
export const userSignup = createAsyncThunk(
  'userSignup/userSignup',
  async (
    params: {
      deviceId: string;
      os: string;
      active: boolean;
      otpAutoRead: boolean;
      ipAddress: string;
      latitude?: string;
      longitude?: string;
      email?: string;
    },
    { rejectWithValue }
  ) => {
    try {
      const { deviceId, os, active, otpAutoRead, ipAddress, latitude, longitude, email } = params;
      const userSignUpResponse: UserSignUpResult = await Api.userSignUp(
        deviceId,
        os,
        active,
        otpAutoRead,
        ipAddress,
        latitude,
        longitude,
        email
      );

      if (userSignUpResponse.status === 201) {
        return userSignUpResponse.data;
      } else {
        return rejectWithValue('Signup failed');
      }
    } catch (error) {
      return rejectWithValue('Signup failed');
    }
  }
);

const userSignupSlice = createSlice({
  name: 'userSignup',
  initialState,
  reducers: {
    resetUserSignupState: (state) => {
      return initialState;
    },
    setUserSignupLoading: (state, action: PayloadAction<boolean>) => {
      state.isLoading = action.payload;
    },
    setUserSignupError: (state, action: PayloadAction<boolean>) => {
      state.isLoginError = action.payload;
      state.isLoading = false;
    },
    setLoginUserData: (state, action: PayloadAction<any>) => {
      state.isUserSignedUp = true;
      state.userDetails = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(userSignup.pending, (state) => {
        state.isLoading = true;
        state.isUserSignedUp = false;
        state.isLoginError = false;
      })
      .addCase(userSignup.fulfilled, (state, action) => {
        state.isLoading = false;
        state.isUserSignedUp = true;
        state.isLoginError = false;
        state.userDetails = action.payload;
      })
      .addCase(userSignup.rejected, (state) => {
        state.isLoading = false;
        state.isUserSignedUp = false;
        state.isLoginError = true;
      });
  },
});

export const { 
  resetUserSignupState, 
  setUserSignupLoading, 
  setUserSignupError,
  setLoginUserData
} = userSignupSlice.actions;
export default userSignupSlice.reducer;
