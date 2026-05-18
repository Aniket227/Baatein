import CodePush, { CodePushOptions } from "@revopush/react-native-code-push";

export const trueCallerErrorType = {
  notSupported: 'ERROR_TYPE_NOT_SUPPORTED',
  userDenied: 'ERROR_TYPE_USER_DENIED',
  nullType: 'ERROR_TYPE_NULL',
};

export const gclDataConstants = {
  tradeApp: 'Buystars_Trade_',
  fantasyApp: 'Buystars_Fantasy_',
  tradeAndFantasyApp: 'Buystars_Trade_And_Fantasy_',
  appReferrerCodeVersion: '2',
  errorMessage: 'Unknown - System Error',
  denialMessage: 'Unknown - Permission Denied',
  notAvailable: 'N/A',
};

export const aiRetryConstants = {
  maxRetryAttempts: 0,
  retryDelayMs: 0,
};

export const CODE_PUSH_OPTIONS: CodePushOptions = {
  checkFrequency: CodePush.CheckFrequency.ON_APP_RESUME,
  installMode: CodePush.InstallMode.ON_NEXT_RESTART,
  mandatoryInstallMode: CodePush.InstallMode.ON_NEXT_RESTART,
  minimumBackgroundDuration: 0,
  rollbackRetryOptions: {
    delayInHours: 1,
    maxRetryAttempts: 1000,
  },
};

export const timeData = {
  '2am-6am': [
    { 10: { min: 0, max: 5 } },
    { 20: { min: 0, max: 5 } },
    { 30: { min: 0, max: 5 } },
    { 50: { min: 0, max: 5 } },
    { 100: { min: 0, max: 5 } },
    { 500: { min: 0, max: 2 } },
    { 1000: { min: 0, max: 2 } },
    { 100000: { min: 0, max: 1 } },
  ],
  '7am-10am': [
    { 10: { min: 11, max: 20 } },
    { 20: { min: 11, max: 20 } },
    { 30: { min: 6, max: 10 } },
    { 50: { min: 6, max: 10 } },
    { 100: { min: 0, max: 5 } },
    { 500: { min: 0, max: 5 } },
    { 1000: { min: 0, max: 5 } },
    { 100000: { min: 0, max: 2 } },
  ],
  '11am-6pm': [
    { 10: { min: 20, max: 40 } },
    { 20: { min: 20, max: 40 } },
    { 30: { min: 11, max: 20 } },
    { 50: { min: 11, max: 20 } },
    { 100: { min: 6, max: 10 } },
    { 500: { min: 0, max: 10 } },
    { 1000: { min: 0, max: 10 } },
    { 100000: { min: 0, max: 2 } },
  ],
  '7pm-2am': [
    { 10: { min: 40, max: 60 } },
    { 20: { min: 40, max: 60 } },
    { 30: { min: 20, max: 35 } },
    { 50: { min: 20, max: 35 } },
    { 100: { min: 11, max: 20 } },
    { 500: { min: 0, max: 10 } },
    { 1000: { min: 0, max: 10 } },
    { 100000: { min: 0, max: 2 } },
  ],
};

export const getTimeRange = () => {
  const now = new Date();
  const hours = now.getHours();

  if (hours >= 2 && hours < 6) {
    return '2am-6am';
  } else if (hours >= 7 && hours < 10) {
    return '7am-10am';
  } else if (hours >= 11 && hours < 18) {
    return '11am-6pm';
  } else {
    return '7pm-2am';
  }
};