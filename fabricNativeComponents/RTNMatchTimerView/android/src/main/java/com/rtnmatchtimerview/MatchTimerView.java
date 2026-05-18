package com.rtnmatchtimerview;

import android.annotation.SuppressLint;
import android.content.Context;
import android.graphics.Color;
import android.os.Build;
import android.os.CountDownTimer;
import android.util.Log;
import android.view.Gravity;
import android.view.LayoutInflater;
import android.view.View;
import android.view.ViewGroup;
import android.widget.LinearLayout;
import android.widget.TextView;

import androidx.annotation.Nullable;
import androidx.annotation.RequiresApi;

import com.rtnmatchtimerview.R;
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

public class MatchTimerView extends LinearLayout {
    private CountDownTimer countDownTimer;
    private TextView textView;
    private boolean enableEverySecondUpdate = false;

    public MatchTimerView(Context context) {
        super(context);
        setLayoutParams(new ViewGroup.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT));
        LinearLayout linearLayout = (LinearLayout) LayoutInflater.from(context).inflate(R.layout.match_timer, this);
        linearLayout.setOnClickListener(new View.OnClickListener() {
            @Override
            public void onClick(View v) {
                WritableMap map = Arguments.createMap();
                final ReactContext context = (ReactContext) getContext();
                context.getJSModule(RCTEventEmitter.class).receiveEvent(
                        getId(),
                        "onClick",
                        map
                );
            }
        });
        linearLayout.setGravity(Gravity.CENTER);
        textView = linearLayout.findViewById(R.id.matchTimeText);
        textView.setLayoutParams(new LinearLayout.LayoutParams(300, ViewGroup.LayoutParams.WRAP_CONTENT));
        textView.setGravity(Gravity.CENTER);
    }

    public void setTextColor(String textColor) {
        textView.setTextColor(Color.parseColor(textColor));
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
                textView.setText(TimeUtils.getFormattedMatchTime(matchTime, false));
            }
        } catch (ParseException e) {
            e.printStackTrace();
        }
    }

    public void setEverySecondUpdate(boolean isEverySecondUpdateEnabled) {
        enableEverySecondUpdate = isEverySecondUpdateEnabled;
    }

    public void seIsPnw(Boolean isPnw) {
        if(Boolean.TRUE.equals(isPnw))
        {
            textView.setTextColor(Color.parseColor("#ED1C24"));
            textView.setTextAlignment(TEXT_ALIGNMENT_VIEW_START);
            ((LinearLayout) textView.getParent()).setGravity(Gravity.START);
        }
    }

    public void startTimer(Long interval, Long duration) {
        stopTimer();

        if(duration<=0) {
            WritableMap map = Arguments.createMap();
            textView.setText("0m 0s left");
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
               if (enableEverySecondUpdate) {
                    WritableMap map = Arguments.createMap();
                    map.putInt("secondsLeft", (int) (millisUntilFinished/1000));
                    final ReactContext context = (ReactContext) getContext();
                    context.getJSModule(RCTEventEmitter.class).receiveEvent(
                            getId(),
                            "onTimeLeftCallback",
                            map
                    );
                }
            }

            @Override
            public void onFinish() {
                WritableMap map = Arguments.createMap();
                countDownTimer = null;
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
