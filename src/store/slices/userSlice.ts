import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
// import { cloneDeep, isEmpty } from 'lodash';
import firestore from '@react-native-firebase/firestore';
import dayjs from 'dayjs';
import {
  IUserSignupState,
  UserSignUpData,
  UserInfo,
  GetAddFundAccessResult,
  ReactivationBonusResponse,
  UserSetAvatarResult,
  UserAvatarData,
  KYC_STATUS_TYPE
} from '../../types/auth';
import { Api } from '../../services/api';
import { API_STATUS } from '../../services/api-constants';
import { isPlaystoreApp } from '../../components/constants/Constants';
import crashlytics from '@react-native-firebase/crashlytics';

// Initial state
const initialState: IUserSignupState = {
  currentAppVersion: 0,
  userPhoneNumber: 0,
  userProfileName: '',
  isLoading: false,
  showBlockedModal: false,
  showUserTokenMismatchModal: false,
  showUserExceedModal: false,
  activeStatus: true,
  authUid: '',
  contactNumber: '',
  email: '',
  firstName: '',
  id: 0,
  isInternalUser: false,
  isNewUser: false,
  isRegistered: false,
  kycVerificationStatus: KYC_STATUS_TYPE.REJECTED,
  lastName: '',
  profileName: '',
  suspiciousUser: false,
  userBlocked: false,
  verify: '',
  userPhoneKey: '',
  isUserLocationVerified: '',
  isForceLogout: true,
  fcmToken: '',
  isFantasyJoinSuccessful: false,
  pnwExperimentUpdateDate: '2022-09-30',
  hasEnrolledInTrumpcard: false,
  isAadharVerified: false,
  isUserLocationError: false,
  isUserFirstTime: true,
  isUserFirstTimeV2: true,
  isUpdateAppDownloaded: false,
  isUserFirstTimeV4: true,
  isUserFirstTimeCP: true,
  isUserNumberOfTimesYN: 0,
  isUserShownV4FTUEBanner: false,
  referralCode: '',
  geoLongitude: null,
  geoLatitude: null,
  enrollMap: {},
  isLocationPresent: false,
  limitMap: {},
  clickLimitLeft: 0,
  isUserFirstTimeHC: true,
  showReviewModal: false,
  reviewResponse: undefined,
  isReviewSubmitted: false,
  isUserFirstTimeCLV1: true,
  appReviewDatePopup: -1,
  userAvatars: [],
  useremail: '',
  isSetAvatarLoading: false,
  userAvatar: '',
  isSetAvatarFailed: false,
  isCreator: false,
  locationVerifiedSummary: {
    YES_NO_JOIN: true,
  },
  showLocationRestrictionModal: false,
  location: '',
  googleUserData: {
    userProfileName: "",
    userAvatar: ""
  },
  isUserTapPlayButton: false,
};

// Async thunks
export const getAddFundAccess = createAsyncThunk(
  'user/getAddFundAccess',
  async (params: {
    latitude: string;
    longitude: string;
    successHandler: () => void;
    failureHandler: () => void;
    isCheckRequest?: boolean;
    isLocationRestrictionModal?: boolean;
  }, { rejectWithValue }) => {
    try {
      const { latitude, longitude, successHandler, failureHandler, isCheckRequest = false, isLocationRestrictionModal = false } = params;

      // TODO: Implement these API calls when the methods are available
      // For now, using mock data
      let getAddFundAccessResult: GetAddFundAccessResult = {
        status: API_STATUS.SUCCESSFUL,
        statusText: 'OK',
        data: {
          authUid: 'mock_user_id',
          userblocked: false,
          locationVerifiedSummary: { YES_NO_JOIN: true }
        }
      };

      if (getAddFundAccessResult.status === API_STATUS.SUCCESSFUL) {
        if (getAddFundAccessResult.data.userblocked === false) {
          successHandler();
        } else {
          failureHandler();
        }
        return {
          data: getAddFundAccessResult.data,
          isCheckRequest,
          isLocationRestrictionModal,
          userblocked: getAddFundAccessResult.data.userblocked
        };
      } else {
        return rejectWithValue('Add fund access failed');
      }
    } catch (error) {
      return rejectWithValue('Add fund access failed');
    }
  }
);

// export const getReactivationBonus = createAsyncThunk(
//   'user/getReactivationBonus',
//   async (userId: string, { rejectWithValue }) => {
//     try {
//       // TODO: Implement this API call when the method is available
//       // For now, using mock data
//       const reactivationBonusResponse: ReactivationBonusResponse = {
//         status: API_STATUS.SUCCESSFUL,
//         statusText: 'OK',
//         data: { mock: 'reactivation_bonus_data' }
//       };

//       if (reactivationBonusResponse.status === API_STATUS.SUCCESSFUL && reactivationBonusResponse.data) {
//         return reactivationBonusResponse.data;
//       }
//       return rejectWithValue('No reactivation bonus data');
//     } catch (error) {
//       return rejectWithValue('Reactivation bonus failed');
//     }
//   }
// );

export const getUserAvatars = createAsyncThunk(
  'user/getUserAvatars',
  async (_, { rejectWithValue }) => {
    try {
      const docSnapshot = await firestore().collection('configs').doc('userAvatars').get();
      if (docSnapshot.exists()) {
        const allAvatars = docSnapshot.data();
        return allAvatars?.avatars || [];
      } else {
        return [];
      }
    } catch (error) {
      return rejectWithValue('Failed to fetch avatars');
    }
  }
);

export const setUsernamAndAvatar = createAsyncThunk(
  'user/setUsernamAndAvatar',
  async (params: { profileName?: string; userAvatar?: string }, { rejectWithValue }) => {
    try {
      const { profileName, userAvatar } = params;

      // TODO: Implement this API call when the method is available
      // For now, using mock data
      const profilenameAnduserAvatarResult: UserSetAvatarResult = {
        status: 200,
        statusText: 'OK',
        data: {
          authUid: 'mock_user_id',
          userDetails: {
            activeStatus: true,
            authUid: 'mock_user_id',
            contactNumber: '9876543210',
            email: 'user@example.com',
            firstName: 'John',
            id: 1,
            isInternalUser: false,
            isNewUser: true,
            isRegistered: true,
            kycVerificationStatus: 'APPROVED' as any,
            lastName: 'Doe',
            profileName: profileName || 'Default Profile',
            suspiciousUser: false,
            userBlocked: false,
            verify: 'verified',
            isAadharVerified: true,
            userLocationVerified: true,
            isLocationPresent: true,
            isCreator: false,
            locationVerifiedSummary: { YES_NO_JOIN: true },
            location: 'Mumbai',
            userAvatar: userAvatar || 'default_avatar'
          }
        }
      };

      if (profilenameAnduserAvatarResult.status === 201 || profilenameAnduserAvatarResult.status === 200) {
        return {
          profileName: profilenameAnduserAvatarResult?.data?.userDetails?.profileName || '',
          userAvatar: profilenameAnduserAvatarResult?.data?.userDetails?.userAvatar || ''
        };
      } else {
        return rejectWithValue('Set username and avatar failed');
      }
    } catch (error) {
      return rejectWithValue('Set username and avatar failed');
    }
  }
);

// User slice
const userSlice = createSlice({
  name: 'user',
  initialState,
  reducers: {
    // Basic setters
    setUserData: (state, action: PayloadAction<UserSignUpData>) => {
      const payload = action.payload;
      return {
        ...state,
        ...payload,
        userProfileName: payload?.profileName || state.userProfileName,
        isInternalUser: state.isInternalUser,
        isLoading: false,
        isUserLocationVerified: !isPlaystoreApp ? payload?.userLocationVerified?.toString() : 'false',
        referralCode: payload?.referralCode || "",
        locationVerifiedSummary: Object.keys(payload?.locationVerifiedSummary || {}).length === 0 ? initialState.locationVerifiedSummary : payload?.locationVerifiedSummary,
        showLocationRestrictionModal: false
      };
    },
    closeModal: (state) => {
      state.showBlockedModal = false;
      state.showUserExceedModal = false;
      state.showUserTokenMismatchModal = false;
    },
    enableBlockedModal: (state, action: PayloadAction<boolean>) => {
      state.showBlockedModal = action.payload;
      state.isLoading = false;
    },
    userDeviceLimitExceeded: (state, action: PayloadAction<boolean>) => {
      state.showUserExceedModal = action.payload;
      state.isLoading = false;
    },
    userTokenMismatch: (state, action: PayloadAction<boolean>) => {
      state.showUserTokenMismatchModal = action.payload;
      state.isLoading = false;
    },
    setUserPhoneNumber: (state, action: PayloadAction<number>) => {
      state.userPhoneNumber = action.payload;
    },
    setUserEmail: (state, action: PayloadAction<string>) => {
      state.useremail = action.payload;
    },
    setUserAvatars: (state, action: PayloadAction<string[]>) => {
      state.userAvatars = action.payload;
    },
    setUserProfile: (state, action: PayloadAction<any>) => {
      state.googleUserData = { userProfileName: action.payload.userAvatar, userAvatar: action.payload.userProfileName };
    },
    setUserProfileName: (state, action: PayloadAction<string>) => {
      state.userProfileName = action.payload;
    },
    resetUserProfileName: (state) => {
      state.userProfileName = '';
    },
    setUserPhoneKey: (state, action: PayloadAction<string>) => {
      state.userPhoneKey = action.payload;
    },
    setUserAuthId: (state, action: PayloadAction<string>) => {
      crashlytics().setUserId(action.payload),
      state.authUid = action.payload;
    },
    resetUserPhoneKey: (state) => {
      state.userPhoneKey = '';
    },
    setIsInternalUser: (state, action: PayloadAction<boolean>) => {
      state.isInternalUser = action.payload;
    },
    resetIsInternalUser: (state) => {
      state.isInternalUser = false;
    },
    setUserLocationVerified: (state, action: PayloadAction<string>) => {
      state.isUserLocationVerified = action.payload;
    },
    setUserLocationVerifiedSummary: (state, action: PayloadAction<{ [key: string]: boolean }>) => {
      state.locationVerifiedSummary = action.payload;
    },
    setShowLocationRestrictionModal: (state, action: PayloadAction<boolean>) => {
      state.showLocationRestrictionModal = action.payload;
    },
    setForceLogout: (state, action: PayloadAction<boolean>) => {
      state.isForceLogout = action.payload;
    },
    resetForceLogout: (state) => {
      state.isForceLogout = false;
    },
    setAppCurrentVersion: (state, action: PayloadAction<number>) => {
      state.currentAppVersion = action.payload;
    },
    setFCMToken: (state, action: PayloadAction<string>) => {
      state.fcmToken = action.payload;
    },
    setUserTapPlayButton: (state, action: PayloadAction<boolean>) => {
      state.isUserTapPlayButton = action.payload;
    },
    resetFCMToken: (state) => {
      state.fcmToken = '';
    },
    resetData: () => initialState,
    fantasyContestJoinSuccessful: (state) => {
      state.isFantasyJoinSuccessful = true;
    },
    enrollTrumpCardBuzz: (state, action: PayloadAction<string>) => {
      const newEnrollMap = { ...state.enrollMap };
      newEnrollMap[action.payload] = true;
      state.enrollMap = newEnrollMap;
    },
    userFirstTime: (state, action: PayloadAction<boolean>) => {
      state.isUserFirstTime = action.payload;
    },
    userFirstTimeV2: (state, action: PayloadAction<boolean>) => {
      state.isUserFirstTimeV2 = action.payload;
    },
    userFirstTimeV4: (state, action: PayloadAction<boolean>) => {
      state.isUserFirstTimeV4 = action.payload;
    },
    userFirstTimeCP: (state, action: PayloadAction<boolean>) => {
      state.isUserFirstTimeCP = action.payload;
    },
    userFirstTimeHC: (state) => {
      state.isUserFirstTimeHC = false;
    },
    userFirstTimeCLV1: (state) => {
      state.isUserFirstTimeCLV1 = false;
    },
    userFirstTimeYN: (state) => {
      state.isUserNumberOfTimesYN = state.isUserNumberOfTimesYN + 1;
    },
    setAppUpdateDownloaded: (state, action: PayloadAction<boolean>) => {
      state.isUpdateAppDownloaded = action.payload;
    },
    userShownTCV4FTUEBanner: (state, action: PayloadAction<boolean>) => {
      state.isUserShownV4FTUEBanner = action.payload;
    },
    setUserGeoLoc: (state, action: PayloadAction<{ lat: any; long: any }>) => {
      state.geoLongitude = action.payload.long;
      state.geoLatitude = action.payload.lat;
    },
    setShowReviewModal: (state, action: PayloadAction<boolean>) => {
        state.showReviewModal = action.payload;
    },
    setAppReviewDatePopup: (state, action: PayloadAction<number>) => {
        state.appReviewDatePopup = action.payload;
    },
    setReviewResponse: (state, action: PayloadAction<string>) => {
      state.reviewResponse = action.payload;
    },
    setIsAppReviewed: (state, action: PayloadAction<boolean>) => {
      state.isReviewSubmitted = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder
      // getAddFundAccess
      .addCase(getAddFundAccess.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(getAddFundAccess.fulfilled, (state, action) => {
        state.isLoading = false;
        const { data, isCheckRequest, isLocationRestrictionModal, userblocked } = action.payload;

        if (!isCheckRequest) {
          state.authUid = data.authUid;
          state.userBlocked = data.userblocked;
          state.locationVerifiedSummary = data.locationVerifiedSummary;
        }

        if (userblocked === false) {
          state.isUserLocationVerified = 'true';
        } else {
          state.isUserLocationVerified = 'false';
        }
      })
      .addCase(getAddFundAccess.rejected, (state) => {
        state.isLoading = false;
        state.isUserLocationVerified = 'false';
      })
      // getUserAvatars
      .addCase(getUserAvatars.fulfilled, (state, action) => {
        state.userAvatars = action.payload || [];
      })
      .addCase(getUserAvatars.rejected, (state) => {
        state.userAvatars = [];
      })
      // setUsernamAndAvatar
      .addCase(setUsernamAndAvatar.pending, (state) => {
        state.isSetAvatarLoading = true;
        state.isSetAvatarFailed = false;
      })
      .addCase(setUsernamAndAvatar.fulfilled, (state, action) => {
        state.isSetAvatarLoading = false;
        state.userAvatar = action.payload.userAvatar;
        state.userProfileName = action.payload.profileName;
        state.isSetAvatarFailed = false;
      })
      .addCase(setUsernamAndAvatar.rejected, (state) => {
        state.isSetAvatarLoading = false;
        state.isSetAvatarFailed = true;
      });
  },
});

// Export actions
export const {
  setUserData,
  closeModal,
  enableBlockedModal,
  userDeviceLimitExceeded,
  userTokenMismatch,
  setUserPhoneNumber,
  setUserEmail,
  setUserAvatars,
  setUserProfileName,
  resetUserProfileName,
  setUserPhoneKey,
  resetUserPhoneKey,
  setIsInternalUser,
  resetIsInternalUser,
  setUserLocationVerified,
  setUserLocationVerifiedSummary,
  setShowLocationRestrictionModal,
  setForceLogout,
  resetForceLogout,
  setAppCurrentVersion,
  setFCMToken,
  resetFCMToken,
  resetData,
  fantasyContestJoinSuccessful,
  enrollTrumpCardBuzz,
  userFirstTime,
  userFirstTimeV2,
  userFirstTimeV4,
  userFirstTimeCP,
  userFirstTimeHC,
  userFirstTimeCLV1,
  userFirstTimeYN,
  setAppUpdateDownloaded,
  userShownTCV4FTUEBanner,
  setUserGeoLoc,
  setShowReviewModal,
  setReviewResponse,
  setIsAppReviewed,
  setUserProfile,
  setUserAuthId,
  setAppReviewDatePopup,
  setUserTapPlayButton
} = userSlice.actions;

export default userSlice.reducer;
