import dayjs from 'dayjs';
import {convertDateTimeFromUTC, GetDayTextForMatch} from './common';

export const getTimeLeft = (
    endTime: string,
    threshold: number | string,
    isPnw: boolean = true,
    isHeader: boolean = false,
    isRefreshTimer: boolean = false,
  ) => {
    const today = dayjs();
    const gameDate = dayjs(endTime);
  
    const hours =
      today.diff(gameDate, 'hours') < 0 ? today.diff(gameDate, 'hours') * -1 : 0;
    const minutes =
      today.diff(gameDate, 'minutes') < 0
        ? today.diff(gameDate, 'minutes') * -1
        : 0;
    const seconds =
      today.diff(gameDate, 'seconds') < 0
        ? today.diff(gameDate, 'seconds') * -1
        : 0;
    const daysLeft =
      today.diff(gameDate, 'days') < 0 ? today.diff(gameDate, 'days') * -1 : 0;
  
    const hourThreshold = isPnw ? 1 : 6;
  
    const showTimer =
      daysLeft < 1 && hours < hourThreshold
        ? minutes % 60 <= Number(threshold)
        : false;
    const interval = hours < 1 ? 1000 : 60000;
  
    if (!showTimer) {
      const {day, time, matchDate, matchMonth, matchYear, daysLeft} =
        convertDateTimeFromUTC(endTime);
      return {
        formattedTime: GetDayTextForMatch(
          day,
          matchDate,
          matchMonth,
          matchYear,
          daysLeft,
        )
          .concat(isHeader ? ' ' : '\n')
          .concat(time),
        shouldTimerStop: false,
        showTimer,
        interval,
      };
    } else {
      return {
        formattedTime:
          hours > 0
            ? `${hours % 24}h ${minutes % 60 > 0 ? minutes % 60 : 0}m${isRefreshTimer ? '' : ' left'}`
            : `${minutes % 60 > 0 ? minutes % 60 : 0}m ${seconds % 60 > 0 ? seconds % 60 : 0}s${isRefreshTimer ? '' : ' left'}`,
        shouldTimerStop: hours <= 0 && minutes <= 0 && seconds <= 0,
        showTimer,
        interval,
      };
    }
  };