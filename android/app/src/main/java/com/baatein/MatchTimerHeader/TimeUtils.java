package com.baatein.MatchTimerHeader;

import android.os.Build;
import android.util.Log;

import androidx.annotation.RequiresApi;


import java.text.SimpleDateFormat;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.time.temporal.ChronoUnit;
import java.util.Calendar;
import java.util.Date;
import java.util.concurrent.TimeUnit;

public class TimeUtils {

    public static String getFormattedCountdownTime(long secondsLeft){
        long hours = secondsLeft / 3600;
        long minutes = (secondsLeft % 3600) / 60;
        long seconds = secondsLeft % 60;
        if(hours > 0)
            return String.format("%sh %sm left", hours, minutes);
        else
            return String.format("%sm %ss left", minutes, seconds);
    }

    public static String getFormattedMatchTime(Date matchDateTime, Boolean isFantasyHeader){
        Calendar cal = Calendar.getInstance();
        cal.setTime(matchDateTime);
        String[] days = new String[] { "Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday" };
        Date now = new Date();
        String pattern ="hh:mm aa";
        SimpleDateFormat simpleDateFormat = new SimpleDateFormat(pattern);
        String nextLineText = " ";
        if(Boolean.FALSE.equals(isFantasyHeader))
            nextLineText="\n";
        if(getDateDifference(truncateDate(now), matchDateTime, TimeUnit.HOURS )< 24)
        {
            return String.format("Today%s%s", nextLineText, simpleDateFormat.format(matchDateTime));
        }
        else if(getDateDifference(truncateDate(now), matchDateTime, TimeUnit.HOURS )< 48)
        {
           return String.format("Tomorrow%s%s", nextLineText, simpleDateFormat.format(matchDateTime));
        }
        else
        {
            return String.format("%s%s%s",days[cal.get(Calendar.DAY_OF_WEEK) - 1]
                    , nextLineText,
                    simpleDateFormat.format(matchDateTime));
        }
    }

    public static Date addHoursToJavaUtilDate(Date date, int hours) {
        Calendar calendar = Calendar.getInstance();
        calendar.setTime(date);
        calendar.add(Calendar.HOUR_OF_DAY, hours);
        return calendar.getTime();
    }

    public static long getDateDifference(Date date1, Date date2, TimeUnit timeUnit) {
        long diffInMillies = date2.getTime() - date1.getTime();
        return timeUnit.convert(diffInMillies,TimeUnit.MILLISECONDS);
    }

    public static Date truncateDate(Date date) {
        Calendar cal = Calendar.getInstance(); // locale-specific
        cal.setTime(date);
        cal.set(Calendar.HOUR_OF_DAY, 0);
        cal.set(Calendar.MINUTE, 0);
        cal.set(Calendar.SECOND, 0);
        cal.set(Calendar.MILLISECOND, 0);
        return cal.getTime();
    }


}
