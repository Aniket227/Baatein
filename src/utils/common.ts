import { firebase } from '@react-native-firebase/auth';
import DeviceInfo from 'react-native-device-info';
import APIService from '../services/api-service';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Dimensions, Platform } from 'react-native';
import { Dispatch } from '@reduxjs/toolkit';
import Config from 'react-native-config';
import { APP_TYPE } from '../components/constants/Constants';
import { enableBlockedModal, resetUserRegisterState } from '../store/slices';
import CodePush from '@revopush/react-native-code-push';
import { NavigationProp } from '@react-navigation/native';
import { ROUTE_NAMES } from '../navigation/constants';
import dayjs from 'dayjs';
import store from '../store';
import i18next from 'i18next';
const { width } = Dimensions.get('window');

export const getCodePushVersion = async (): Promise<string> => {
  const update = await CodePush.getUpdateMetadata();
  return update ? update.label.substring(1) : 'N/A';
};

export const getAppVersion = async (): Promise<string> => {
  const appVersion = DeviceInfo.getVersion();
  const codePushVersion = await getCodePushVersion();
  return codePushVersion !== 'N/A'
    ? `v${appVersion} rev.${codePushVersion}`
    : `v${appVersion}`;
};

export const handleLogout = async () => {
  try {
    await firebase.auth().signOut();
    store.dispatch(resetUserRegisterState());
  } catch (e) {
    // Send error to sentry
  }
  APIService.resetAuthorization();
  await resetAsyncStorage();
  return;
};

export const resetAsyncStorage = async () => {
  try {
    await AsyncStorage.clear();
  } catch (error) {
    // do nothing
  }
};

/* This function is used for checking if user is suspicious user or not */
export const checkIsSuspiciousUser = (
  dispatch: Dispatch<any>,
  isSuspiciousUser: boolean,
) => {
  try {
    if (isSuspiciousUser) {
      dispatch(enableBlockedModal(true));
      return true;
    }
    return false;
  } catch (error) {}
};

export function getAppTypeEventName() {
  return undefined;
}

export const isAndroid = () => Platform.OS === 'android';

/**
 * this function is used to format the rupee
 * @param num: number
 * @returns string
 */
export const rupeeFormatter = (
  num: number,
  isShort: boolean = false,
  shortenThousand: boolean = false,
) => {
  if (num >= 10000000) {
    const crores = num / 10000000;
    const suffix = isShort ? ' Cr' : ' Crore';
    return (
      (num % 10000000 > 0 ? crores.toFixed(2).toString() : crores.toString()) +
      suffix
    );
  }
  if (num >= 100000) {
    const lakhs = num / 100000;
    const suffix = isShort ? ' L' : ' Lakh';
    return (
      (num % 100000 > 0 ? lakhs.toFixed(2).toString() : lakhs.toString()) +
      suffix
    );
  }
  if (shortenThousand && num >= 10000) {
    const thousands = num / 10000;
    const suffix = 'K';
    return (
      (num % 10000 > 0
        ? thousands.toFixed(2).toString()
        : thousands.toString()) + suffix
    );
  }
  return parseFloat(num.toFixed(2)).toString();
};

export const getSecondsLeftTimedContests = (timerModSecond: number) => {
  const now = new Date();
  const minutes = now.getMinutes();
  const seconds = now.getSeconds();
  const secondsPassed = minutes * 60 + seconds;
  const remainder = secondsPassed % timerModSecond;
  return remainder == 0 ? 0 : timerModSecond - remainder + 2;
};

export const capitalizeWord = (word: string) => {
  return word?.length
    ? word[0].toUpperCase() + word.slice(1).toLowerCase()
    : '';
};

export const handleBannerRedirection = (
  url: string,
  navigation: NavigationProp<{}>,
  leaderboardWebUrl: string,
  leaderboardHeaderName: string,
) => {
  // if ((url?.includes('www.') || url?.includes('app.link')) && (!url?.includes(ROUTE_NAMES.ALL_GAMES) && !url?.includes(ROUTE_NAMES.GENERIC_BANNER_PAGE) && !AllGamesDeepLinks.includes(url))) {
  //   const path = extractPathFromURL(DeeplinkOrigins, url);
  //   if (path && IntegratedDeepLinks.includes(url))
  //     navigation.navigate(path)
  //   else
  //     Linking.openURL(url).catch((err) => { });
  // } else {
  //   const route = url?.replace(/.*?:\/\//g, '');
  //   const id = route?.match(/\/([^\/]+)\/?$/)?.[1];
  //   const routeName = AllGamesDeepLinks.includes(url)
  //     ? ROUTE_NAMES.ALL_GAMES
  //     : route?.split('/')[1];
  //   redirectToRoute(routeName, id, navigation, leaderboardWebUrl, leaderboardHeaderName, true);
  // }
};

export const formatDateAndTime = (date: Date) => {
  const currentTime = new Date();

  const oneDayInMs = 24 * 60 * 60 * 1000;
  const isMoreThan24Hours = date.getTime() - currentTime.getTime() > oneDayInMs;

  const timeString = date.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
  });
  const dateString = date.toLocaleDateString('en-US', {
    day: 'numeric',
    month: 'short',
  });

  return isMoreThan24Hours ? `${timeString}, ${dateString}` : timeString;
};

export function formatTimestamp(ts?: number | string | Date): string {
  if (!ts) return '';

  const date = new Date(ts);
  const now = new Date();

  if (isNaN(date.getTime())) return '';

  const diffMs = now.getTime() - date.getTime();
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

  const locale = i18next.language === 'hi' ? 'hi-IN' : 'en-US';

  // < 24 hours → show time (AM/PM)
  if (diffDays === 0 && date.getDate() === now.getDate()) {
    return date.toLocaleTimeString(locale, {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
    });
  }

  // yesterday
  const yesterday = new Date(now);
  yesterday.setDate(now.getDate() - 1);
  if (
    date.getDate() === yesterday.getDate() &&
    date.getMonth() === yesterday.getMonth() &&
    date.getFullYear() === yesterday.getFullYear()
  ) {
    return i18next.t('chat.yesterday');
  }

  // within last 7 days → weekday
  if (diffDays < 7) {
    return date.toLocaleDateString(locale, { weekday: 'long' });
  }

  // older → localized date
  return date.toLocaleDateString(locale, {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });
}

export const checkGracePeriod = (
  endTime: number = 0,
  startTime: number = 0,
  extraTime: number = 0,
) => {
  const givenDate = new Date(endTime);
  const startDate = new Date(startTime);

  // Add 15 minutes to the given time
  const graceTime = new Date(givenDate.getTime() + extraTime * 60000);

  const currentTime = new Date();

  let isGraceTimeInactive = false;
  let isGraceTimeActive = false;
  let isGraceTimeOver = false;
  let isGameLive = false;
  let gaveOverWithoutGraceTime = false;

  if (currentTime < givenDate) {
    isGraceTimeInactive = true;
  } else if (currentTime >= givenDate && currentTime < graceTime) {
    isGraceTimeActive = true;
  } else {
    isGraceTimeOver = true;
  }

  if (currentTime >= startDate && currentTime < givenDate) {
    isGameLive = true;
  }

  if (currentTime > givenDate) {
    gaveOverWithoutGraceTime = true;
  }

  const endsAt = formatDateAndTime(givenDate);
  const startsAt = formatDateAndTime(startDate);

  return {
    isGraceTimeInactive,
    isGraceTimeActive,
    isGraceTimeOver,
    endsAt,
    startsAt,
    graceTime,
    isGameLive,
    gaveOverWithoutGraceTime,
  };
};

export const isWithinHalfHour = (targetEpoch: number) => {
  const currentTime = Date.now();

  const timeDifference = Math.abs(targetEpoch - currentTime);

  const thirtyMinutesInMs = 30 * 60 * 1000; // 3600000

  return timeDifference <= thirtyMinutesInMs;
};

export const convertDateTimeFromUTC = (date: string) => {
  const todayDate = dayjs();
  const matchDate = dayjs(date);
  const mDate = matchDate.format('DD');
  const mMonth = matchDate.format('MM');
  const mYear = matchDate.format('YYYY');
  const day = dayjs(date).format('dddd');
  const time = dayjs(date).format('hh:mm a');
  const hoursLeft =
    todayDate.diff(matchDate, 'hours') < 0
      ? todayDate.diff(matchDate, 'hours') * -1
      : 0;
  const minutesLeft =
    todayDate.diff(matchDate, 'minutes') < 0
      ? todayDate.diff(matchDate, 'minutes') * -1
      : 0;
  const secondsLeft =
    todayDate.diff(matchDate, 'seconds') < 0
      ? todayDate.diff(matchDate, 'seconds') * -1
      : 0;
  const daysLeft =
    todayDate.diff(matchDate, 'days') < 0
      ? todayDate.diff(matchDate, 'days') * -1
      : 0;
  return {
    day,
    time,
    hoursLeft,
    minutesLeft,
    secondsLeft,
    daysLeft,
    matchDate: mDate,
    matchMonth: mMonth,
    matchYear: mYear,
  };
};

export const getStoryFormattedTime = (timestamp: number): string => {
  const now = Date.now();
  const diffMs = now - timestamp;

  const diffMinutes = Math.floor(diffMs / (1000 * 60));
  const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

  if (diffMinutes < 1) return 'Just now';
  if (diffMinutes < 60) return `${diffMinutes}m ago`;
  if (diffHours < 24) return `${diffHours}h ago`;
  if (diffDays === 1) return 'Yesterday';
  if (diffDays < 7) return `${diffDays}d ago`;

  return new Date(timestamp).toLocaleDateString(i18next.language, {
    day: '2-digit',
    month: 'short',
  });
};

export const GetDayTextForMatch = (
  matchDay: string,
  matchDate: string,
  matchMonth: string,
  matchYear: string = '0',
  daysLeft: number = 0,
) => {
  let dayText = '';
  const currentDate = dayjs();
  const todayDate = Number(currentDate.format('DD')) || 0;
  const todayMonth = Number(currentDate.format('MM')) || 0;
  const todayYear = Number(currentDate.format('YYYY')) || 0;
  const givenDate = Number(matchDate) || 0;
  const givenMonth = Number(matchMonth) || 0;
  const givenYear = Number(matchYear) || 0;
  if (todayYear === givenYear) {
    if (givenMonth === todayMonth) {
      if (todayDate + 1 === givenDate) {
        dayText = 'Tomorrow';
      } else if (todayDate === givenDate) {
        dayText = 'Today';
      } else {
        dayText = matchDay;
      }
    } else if (todayMonth + 1 === givenMonth) {
      if (
        todayDate > givenDate &&
        givenDate === 1 &&
        (daysLeft === 1 || daysLeft === 0)
      ) {
        if (givenDate === 1) {
          dayText = 'Tomorrow';
        } else {
          dayText = matchDay;
        }
      } else {
        dayText = matchDay;
      }
    } else {
      dayText = matchDay;
    }
  } else if (todayYear + 1 === givenYear) {
    if (givenMonth === 1 && givenDate === 1 && daysLeft === 1) {
      if (todayDate + 1 === givenDate) {
        dayText = 'Tomorrow';
      } else {
        dayText = matchDay;
      }
    } else {
      dayText = matchDay;
    }
  }
  return dayText;
};

export const isLudoApp = () => Config.APP_TYPE === APP_TYPE.FANTASY;
export const isProberApp = () => Config.APP_TYPE === APP_TYPE.PROBER_APP;

/**
 * Check if 12 hours have passed since the last popup was shown
 * @param lastPopupTimestamp - Timestamp in milliseconds of when popup was last shown/dismissed
 * @returns boolean - true if 24 hours have passed or if timestamp is invalid, false otherwise
 */
export const canShowReviewPopup = (lastPopupTimestamp: number): boolean => {
  if (!lastPopupTimestamp || lastPopupTimestamp <= 0) {
    return true; // Never shown before, allow showing
  }

  const now = dayjs().valueOf();
  const hoursSinceLastPopup = dayjs(now).diff(
    dayjs(lastPopupTimestamp),
    'hour',
  );

  return hoursSinceLastPopup >= 12;
};

export const isSmallWidthScreen = width <= 390;

export const formatTxnTime = (timestamp: number): string => {
  //return format 17 Aug, 10:30 PM
  if (!timestamp) return '';

  const date = new Date(timestamp * 1000);

  const day = date.getDate();
  const month = date.toLocaleString('en-IN', { month: 'short' });

  let hours = date.getHours();
  const minutes = date.getMinutes();
  const ampm = hours >= 12 ? 'PM' : 'AM';

  hours = hours % 12;
  hours = hours ? hours : 12;

  const formattedMinutes = minutes.toString().padStart(2, '0');

  return `${day} ${month}, ${hours}:${formattedMinutes} ${ampm}`;
};

export function convertTo24Hour(time12h: string) {
  try {
    const [time, modifier] = time12h.split(' ');
    let [hours, minutes] = time.split(':');

    if (modifier === 'AM') {
      if (hours === '12') {
        hours = '00';
      }
    } else if (modifier === 'PM') {
      if (hours !== '12') {
        hours = String(parseInt(hours, 10) + 12);
      }
    }

    return `${hours.padStart(2, '0')}:${minutes}`;
  } catch (err) {
    console.log('error converting to 24 H');
    return '';
  }
}

export const convertTo12Hour = (time24: string) => {
  try {
    if (!time24) return { hour: 12, minute: 0, period: 'AM' };

    let [hours, minutes] = time24.split(':').map(Number);

    const period = hours >= 12 ? 'PM' : 'AM';

    hours = hours % 12;
    hours = hours === 0 ? 12 : hours;

    return {
      hour: hours,
      minute: minutes,
      period,
    };
  } catch (err) {
    console.log('error converting to 12 H');
    return { hour: 12, minute: 0, period: 'AM' };
  }
};
