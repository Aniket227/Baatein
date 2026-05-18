package com.baatein.MatchTimerHeader;

import android.content.Context;
import android.graphics.Color;
import android.os.Build;
import android.os.Bundle;
import android.os.CountDownTimer;
import android.util.Log;
import android.util.TypedValue;
import android.view.Gravity;
import android.view.LayoutInflater;
import android.view.ViewGroup;
import android.widget.LinearLayout;
import android.widget.TextView;

import androidx.annotation.RequiresApi;

import com.baatein.R;
import com.facebook.react.bridge.Arguments;
import com.facebook.react.bridge.ReactContext;
import com.facebook.react.bridge.WritableMap;
import com.facebook.react.uimanager.events.RCTEventEmitter;

import java.text.ParseException;
import java.text.SimpleDateFormat;
import java.time.LocalDateTime;
import java.time.temporal.ChronoUnit;
import java.util.Date;
import java.util.concurrent.TimeUnit;

public class MatchTimerHeaderView extends LinearLayout {
    private CountDownTimer countDownTimer;
    private TextView textView;

    public MatchTimerHeaderView(Context context) {
        super(context);
        setLayoutParams(new ViewGroup.LayoutParams(300, 100));
        LinearLayout linearLayout = (LinearLayout) LayoutInflater.from(context).inflate(R.layout.match_timer_header, this);
        linearLayout.setGravity(Gravity.START);
        textView = linearLayout.findViewById(R.id.matchTimeHeader);
        textView.setLayoutParams(new LayoutParams(300, 100));
        textView.setTextColor(Color.parseColor("#FFFFFF"));
        textView.setTextSize(TypedValue.COMPLEX_UNIT_SP, 10);
    }


    public void setMatchDateTime(String matchDateTime1){
        try {
            String pattern ="yyyy-MM-dd'T'HH:mm:ss.SSSZ";
            SimpleDateFormat simpleDateFormat = new SimpleDateFormat(pattern);
            Date matchTime = simpleDateFormat.parse(matchDateTime1);
            Date now = new Date();
            if(matchTime.before(TimeUtils.addHoursToJavaUtilDate(now, 1)))
            {
                startTimer(1000L, TimeUtils.getDateDifference(now, matchTime, TimeUnit.MILLISECONDS));
            }
            else if(matchTime.before(TimeUtils.addHoursToJavaUtilDate(now, 6)))
            {
                startTimer(60000L, TimeUtils.getDateDifference(now, matchTime, TimeUnit.MILLISECONDS));
            }
            else
            {
                textView.setText(TimeUtils.getFormattedMatchTime(matchTime, true));
            }
        } catch (ParseException e) {
            e.printStackTrace();
        }
    }

    public void startTimer(Long interval, Long duration) {
        stopTimer();
        if (duration <= 0) {
            countDownTimer = null;
            WritableMap map = Arguments.createMap();
            final ReactContext context = (ReactContext) getContext();
            context.getJSModule(RCTEventEmitter.class).receiveEvent(
                    getId(),
                    "onCountdownDone",
                    map
            );
            return;
        }
        countDownTimer = new CountDownTimer(duration, interval) {
            @Override
            public void onTick(long millisUntilFinished) {
                textView.setText(TimeUtils.getFormattedCountdownTime(millisUntilFinished/1000));
            }

            @Override
            public void onFinish() {
                countDownTimer = null;
                WritableMap map = Arguments.createMap();
                final ReactContext context = (ReactContext) getContext();
                context.getJSModule(RCTEventEmitter.class).receiveEvent(
                        getId(),
                        "onCountdownDone",
                        map
                );
            }
        }.start();
    }

    public void stopTimer() {
        if (countDownTimer != null) {
            countDownTimer.cancel();
        }
        textView.setText("");
    }
}
