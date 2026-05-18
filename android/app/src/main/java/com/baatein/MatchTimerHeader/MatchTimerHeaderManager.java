package com.baatein.MatchTimerHeader;

import android.os.Build;
import android.util.Log;

import androidx.annotation.NonNull;
import androidx.annotation.RequiresApi;

import com.facebook.react.common.MapBuilder;
import com.facebook.react.uimanager.SimpleViewManager;
import com.facebook.react.uimanager.ThemedReactContext;
import com.facebook.react.uimanager.annotations.ReactProp;

import java.util.Map;

public class MatchTimerHeaderManager extends SimpleViewManager<MatchTimerHeaderView> {

    public static final String REACT_CLASS = "NativeMatchTimerHeaderView";

    @NonNull
    @Override
    public String getName() {
        return REACT_CLASS;
    }

    @NonNull
    @Override
    protected MatchTimerHeaderView createViewInstance(@NonNull ThemedReactContext themedReactContext) {
        return new MatchTimerHeaderView(themedReactContext);
    }

    @ReactProp(name = "matchDateTime")
    public void setMatchDateTime(MatchTimerHeaderView timerView, String matchDateTime) {
        if (matchDateTime != null) {
            timerView.setMatchDateTime(matchDateTime);
        }
    }

    @Override
    public Map getExportedCustomBubblingEventTypeConstants() {
        return MapBuilder.builder().put(
                "onCountdownDone",
                MapBuilder.of(
                        "phasedRegistrationNames",
                        MapBuilder.of("bubbled", "onCountdownDone")
                )
        ).build();
    }
}
