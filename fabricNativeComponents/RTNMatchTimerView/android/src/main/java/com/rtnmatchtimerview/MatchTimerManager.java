package com.rtnmatchtimerview;

import android.os.Build;
import android.util.Log;

import androidx.annotation.NonNull;
import androidx.annotation.Nullable;
import androidx.annotation.RequiresApi;

import com.facebook.react.bridge.ReactApplicationContext;
import com.facebook.react.common.MapBuilder;
import com.facebook.react.module.annotations.ReactModule;
import com.facebook.react.uimanager.SimpleViewManager;
import com.facebook.react.uimanager.ThemedReactContext;
import com.facebook.react.uimanager.ViewManagerDelegate;
import com.facebook.react.uimanager.annotations.ReactProp;
import com.facebook.react.viewmanagers.NativeMatchTimerViewManagerDelegate;
import com.facebook.react.viewmanagers.NativeMatchTimerViewManagerInterface;
import java.util.Map;

@ReactModule(name = MatchTimerManager.NAME)
public class MatchTimerManager extends SimpleViewManager<MatchTimerView>
        implements NativeMatchTimerViewManagerInterface<MatchTimerView> {

    private final ViewManagerDelegate<MatchTimerView> mDelegate;
    static final String NAME = "NativeMatchTimerView";

    public MatchTimerManager(ReactApplicationContext context) {
        mDelegate = new NativeMatchTimerViewManagerDelegate<>(this);
    }

    @Nullable
    @Override
    protected ViewManagerDelegate<MatchTimerView> getDelegate() {
        return mDelegate;
    }

    @NonNull
    @Override
    public String getName() {
        return MatchTimerManager.NAME;
    }

    @NonNull
    @Override
    protected MatchTimerView createViewInstance(@NonNull ThemedReactContext themedReactContext) {
        return new MatchTimerView(themedReactContext);
    }

    @Override
    @ReactProp(name = "matchDateTime")
    public void setMatchDateTime(MatchTimerView timerView, String matchDateTime) {
        if (matchDateTime != null) {
            timerView.setMatchDateTime(matchDateTime);
        }
    }

    @Override
    @ReactProp(name = "textColor")
    public void setTextColor(MatchTimerView timerView, String textColor) {
        timerView.setTextColor(textColor);
    }

    @Override
    @ReactProp(name = "isPnw")
    public void setIsPnw(MatchTimerView timerView, boolean isPnw) {
        timerView.seIsPnw(isPnw);
    }

    @Override
    @ReactProp(name = "enableEverySecondUpdate")
    public void setEnableEverySecondUpdate(MatchTimerView timerView, boolean enableEverySecondUpdate) {
        timerView.setEverySecondUpdate(enableEverySecondUpdate);
    }

    @Override
    public Map getExportedCustomBubblingEventTypeConstants() {
        return MapBuilder.builder().put(
                "onCountdownDone",
                MapBuilder.of(
                        "phasedRegistrationNames",
                        MapBuilder.of("bubbled", "onCountdownDone")))
                .put(
                        "onClick",
                        MapBuilder.of(
                                "phasedRegistrationNames",
                                MapBuilder.of("bubbled", "onClick")))
                .put(
                        "onTimeLeftCallback",
                        MapBuilder.of(
                                "phasedRegistrationNames",
                                MapBuilder.of("bubbled", "onTimeLeftCallback")))
                .build();
    }
}
