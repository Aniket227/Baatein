// Auth related types

import { ExperimentsMap } from "./abExpTypes";

// KYC Status enum (since it's not found in the codebase, defining it here)
export enum KYC_STATUS_TYPE {
  APPROVED = 'APPROVED',
  PENDING = 'PENDING',
  REJECTED = 'REJECTED',
  UNFILLED = 'UNFILLED',
  INVALID_PAN = 'INVALID_PAN',
  DUPLICATE_PAN = 'DUPLICATE_PAN',
}

// User action types (simplified for Redux Toolkit)
export interface ISetUserData {
  type: 'SET_USER_DATA';
  payload: UserSignUpData;
}

export interface IShowBlockedModal {
  type: 'SHOW_BLOCKED_MODAL';
  payload: boolean;
}

export interface IUserExceedModal {
  type: 'USER_EXCEED_MODAL';
  payload: boolean;
}

// Original action type constants (for reference)
export const USER_SIGNUP_IN_PROGRESS = 'USER_SIGNUP_IN_PROGRESS';
export const USER_SIGNUP_FAIL = 'USER_SIGNUP_FAIL';
export const USER_SIGNUP_SUCCESS = 'USER_SIGNUP_SUCCESS';
export const RESET_USER_SIGNUP_STATE = 'RESET_USER_SIGNUP_STATE';

// User action type constants (for reference - Redux Toolkit will handle these automatically)
export const SET_USER_PHONE_KEY = 'SET_USER_PHONE_KEY';
export const SET_USER_PHONE_NUMBER = 'SET_USER_PHONE_NUMBER';
export const SET_USER_DATA = 'SET_USER_DATA';
export const ENABLE_BLOCKED_MODAL = 'ENABLE_BLOCKED_MODAL';
export const SET_USER_PROFILE_NAME = 'SET_USER_PROFILE_NAME';
export const RESET_USER_PROFILE_NAME = 'RESET_USER_PROFILE_NAME';
export const RESET_USER_PHONE_KEY = 'RESET_USER_PHONE_KEY';
export const SET_IS_INTERNAL_USER = 'SET_IS_INTERNAL_USER';
export const RESET_IS_INTERNAL_USER = 'RESET_IS_INTERNAL_USER';
export const SET_USER_LOCATION_VERIFIED = 'SET_USER_LOCATION_VERIFIED';
export const SET_USER_LOCATION_VERIFIED_SUMMARY = 'SET_USER_LOCATION_VERIFIED_SUMMARY';
export const SET_SHOW_LOCATION_RESTRICTION_MODAL = 'SET_SHOW_LOCATION_RESTRICTION_MODAL';
export const SET_FORCE_LOGOUT = 'SET_FORCE_LOGOUT';
export const RESET_FORCE_LOGOUT = 'RESET_FORCE_LOGOUT';
export const SET_FCM_TOKEN = 'SET_FCM_TOKEN';
export const RESET_FCM_TOKEN = 'RESET_FCM_TOKEN';
export const RESET_DATA = 'RESET_DATA';
export const ADD_FUND_ACCESS_LOADING = 'ADD_FUND_ACCESS_LOADING';
export const ADD_FUND_ACCESS_SUCCESS = 'ADD_FUND_ACCESS_SUCCESS';
export const ADD_FUND_ACCESS_FAIL = 'ADD_FUND_ACCESS_FAIL';
export const SET_APP_CURRENT_VERSION = 'SET_APP_CURRENT_VERSION';
export const USER_DEVICE_LIMIT_EXCEEDED = 'USER_DEVICE_LIMIT_EXCEEDED';
export const USER_TOKEN_MISMATCH = 'USER_TOKEN_MISMATCH';
export const CLOSE_MODAL = 'CLOSE_MODAL';
export const FANTASY_CONTEST_JOIN_SUCCESSFUL = "FANTASY_CONTEST_JOIN_SUCCESSFUL";
export const ENROLL_TRUMP_CARD_BUZZ = "ENROLL_TRUMP_CARD_BUZZ";
export const IS_USER_FIRST_TIME = "IS_USER_FIRST_TIME";
export const IS_USER_FIRST_TIME_V2 = "IS_USER_FIRST_TIME_V2";
export const IS_USER_FIRST_TIME_V4 = "IS_USER_FIRST_TIME_V4";
export const IS_USER_FIRST_TIME_CP = "IS_USER_FIRST_TIME_CP";
export const IS_USER_FIRST_TIME_YN = "IS_USER_FIRST_TIME_YN";
export const IS_USER_FIRST_TIME_HC = "IS_USER_FIRST_TIME_HC";
export const IS_USER_FIRST_TIME_CLV1 = "IS_USER_FIRST_TIME_CLV1";
export const SET_APP_UPDATE_DOWNLOADED = "SET_APP_UPDATE_DOWNLOADED";
export const IS_USER_SHOWN_TCV4_FTUE_BANNER = "IS_USER_SHOWN_TCV4_FTUE_BANNER";
export const SET_IS_APP_REVIEWED = 'SET_IS_APP_REVIEWED';
export const SHOW_REVIEW_MODAL = "SHOW_REVIEW_MODAL";
export const SET_USER_GEO_LOC = 'SET_USER_GEO_LOC';
export const SET_USER_AVATARS = 'SET_USER_AVATARS';
export const SET_USER_EMAIL = 'SET_USER_EMAIL';
export const SET_USER_PROFILE_AVATAR_LOADING = 'SET_USER_PROFILE_AVATAR_LOADING';
export const SET_USER_PROFILE_AVATAR_SUCCESS = 'SET_USER_PROFILE_AVATAR_SUCCESS';
export const SET_USER_PROFILE_AVATAR_FAILURE = 'SET_USER_PROFILE_AVATAR_FAILURE';

export const USER_REGISTER_REQUEST = 'USER_REGISTER_REQUEST';
export const USER_REGISTER_FAIL = 'USER_REGISTER_FAIL';
export const USER_REGISTER_SUCCESS = 'USER_REGISTER_SUCCESS';

// Action interfaces (for reference)
export interface IUserSignupInProgress {
  type: typeof USER_SIGNUP_IN_PROGRESS;
}

export interface IUserSignupFail {
  type: typeof USER_SIGNUP_FAIL;
}

export interface IUserSignupSuccess {
  type: typeof USER_SIGNUP_SUCCESS;
  payload: UserSignUpData;
}

export interface IUserRegisterRequest {
  type: typeof USER_REGISTER_REQUEST;
}

export interface IUserRegisterFail {
  type: typeof USER_REGISTER_FAIL;
}

export interface IUserRegisterSuccess {
  type: typeof USER_REGISTER_SUCCESS;
  payload: string;
}

export interface IResetUserSignupState {
  type: typeof RESET_USER_SIGNUP_STATE;
}

// Main data interfaces
export interface UserSignUpData {
  activeStatus: boolean;
  authUid: string;
  contactNumber: string;
  email: string | null;
  firstName: string | null;
  id: number;
  isInternalUser: boolean;
  isNewUser: boolean;
  isRegistered: boolean;
  kycVerificationStatus: KYC_STATUS_TYPE;
  lastName: string | null;
  profileName: string;
  suspiciousUser: boolean;
  userBlocked: boolean;
  verify: string;
  details?: string;
  message?: string;
  timestamp?: string;
  isAadharVerified: boolean;
  userLocationVerified: boolean;
  referralCode?: string;
  isLocationPresent?: boolean;
  isCreator?: boolean;
  userAvatar?: string;
  locationVerifiedSummary: {
    [key: string]: boolean;
  };
  location: string;
}

export interface UserSignUpResult {
  data: UserSignUpData;
  status: number;
  statusText: string;
}

export interface UserRegisterData {
  sessionToken: string;
  sessionTokenExpiry: string;
  isAlreadyPresent: string;
  userId: string;
  isNewUser?: boolean;
  featureExperiments?: { experiments: ExperimentsMap }
}

export interface UserRegisterResult {
  data: UserRegisterData;
  status: number;
  statusText: string;
}

export interface userGoogleRegister {
  "displayName": string;
  "email": string;
  "emailVerified": boolean;
  "isAnonymous": boolean
  "metadata": string;
  "creationTime": number;
  "lastSignInTime": number;
  "phoneNumber"?: number;
  "photoURL"?: string;
  "providerId": string;
  "uid": string;
}

export interface RefreshTokenResult {
  data: {
    accessExpiry: string;
    accessToken: string;
    refreshExpiry: string;
    refreshToken: string;
    userId: string;
  };
  status: number;
  statusText: string;
}

export interface UserAvatarData {
  authUid: string | null;
  userDetails: UserSignUpData;
}

export interface UserSetAvatarResult {
  data: UserAvatarData;
  status: number;
  statusText: string;
}

// User state interface for Redux Toolkit
export interface IUserSignupState {
  userPhoneNumber: number;
  userProfileName: string;
  showBlockedModal: boolean;
  showUserTokenMismatchModal: boolean;
  showUserExceedModal: boolean;
  isLoading: boolean;
  activeStatus: boolean;
  authUid: string;
  contactNumber: string;
  email: string | null;
  firstName: string | null;
  id: number;
  isInternalUser: boolean;
  isNewUser: boolean;
  isRegistered: boolean;
  kycVerificationStatus: KYC_STATUS_TYPE;
  lastName: string | null;
  profileName: string;
  suspiciousUser: boolean;
  userBlocked: boolean;
  verify: string;
  details?: string;
  message?: string;
  timestamp?: string;
  currentAppVersion: number;
  userPhoneKey: string;
  isUserLocationVerified: string;
  isForceLogout: boolean;
  fcmToken: string;
  isFantasyJoinSuccessful: boolean;
  pnwExperimentUpdateDate: string;
  hasEnrolledInTrumpcard: boolean;
  isAadharVerified: boolean;
  isUserLocationError: boolean;
  isUserFirstTime: boolean;
  isUserFirstTimeV2: boolean;
  isUpdateAppDownloaded: boolean;
  isUserFirstTimeV4: boolean;
  isUserFirstTimeCP: boolean;
  isUserNumberOfTimesYN: number;
  isUserShownV4FTUEBanner: boolean;
  referralCode: string;
  geoLongitude: string | null;
  geoLatitude: string | null;
  enrollMap: { [url: string]: boolean };
  isLocationPresent?: boolean;
  limitMap: { [id: number]: number };
  clickLimitLeft: number;
  isUserFirstTimeHC: boolean;
  showReviewModal: boolean;
  reviewResponse?: string;
  isReviewSubmitted: boolean;
  isUserFirstTimeCLV1: boolean;
  appReviewDatePopup: number;
  userAvatars: string[];
  useremail: string;
  isSetAvatarLoading: boolean;
  userAvatar: string;
  isSetAvatarFailed: boolean;
  isCreator: boolean;
  locationVerifiedSummary: {
    [key: string]: boolean;
  };
  showLocationRestrictionModal: boolean;
  location: string;
  googleUserData: {
    userProfileName: string,
    userAvatar: string
  }
  isUserTapPlayButton: boolean
}

// Redux Toolkit state interfaces
export interface UserSignupState {
  isLoading: boolean;
  isLoginError: boolean;
  isUserSignedUp: boolean;
  userDetails: UserSignUpData;
}

export interface UserRegisterState {
  isLoading: boolean;
  isError: boolean;
  isSuccess: boolean;
  userData: UserRegisterData | null;
  isNewUser?: boolean
}

// Additional types for user actions
export interface UserInfo {
  authUid: string;
  userblocked: boolean;
  locationVerifiedSummary: {
    [key: string]: boolean;
  };
}

export interface GetAddFundAccessResult {
  status: number;
  statusText: string;
  data: UserInfo;
}

export interface ReactivationBonusResponse {
  status: number;
  statusText: string;
  data: any; // IShowReactivationBonusPopupPayload - you can define this type if needed
}

export interface UserSetAvatarResult {
  data: UserAvatarData;
  status: number;
  statusText: string;
}

// Union type for all dispatch types (for reference)
export type UserSignupDispatchTypes =
  | IUserSignupInProgress
  | IUserSignupFail
  | IUserSignupSuccess
  | IUserRegisterRequest
  | IUserRegisterFail
  | IUserRegisterSuccess
  | IResetUserSignupState
  | ISetUserData
  | IShowBlockedModal
  | IUserExceedModal;
