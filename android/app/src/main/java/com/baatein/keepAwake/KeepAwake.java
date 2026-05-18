package com.baatein.keepAwake;

import android.app.Activity;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.util.Log;
import android.view.WindowManager;

import androidx.annotation.NonNull;

import com.baatein.MainApplication;
import com.facebook.react.bridge.Arguments;
import com.facebook.react.bridge.WritableMap;
import com.facebook.react.bridge.ReactContext;
import com.facebook.react.bridge.ReactApplicationContext;
import com.facebook.react.bridge.ReactContextBaseJavaModule;
import com.facebook.react.bridge.ReactMethod;
import com.google.android.gms.tasks.OnCompleteListener;
import com.google.android.gms.tasks.Task;
import com.facebook.react.modules.core.DeviceEventManagerModule;
import com.google.android.play.core.review.ReviewInfo;
import com.google.android.play.core.review.ReviewManager;
import com.google.android.play.core.review.ReviewManagerFactory;
import com.google.android.play.core.review.testing.FakeReviewManager;
import com.facebook.react.bridge.Promise;
import java.io.IOException;
import java.net.InetAddress;
import java.net.UnknownHostException;
import java.util.Timer;
import java.util.TimerTask;

public class KeepAwake extends ReactContextBaseJavaModule {
    private Timer timer;
    private ReviewInfo reviewInfo;
    private ReviewManager reviewManager;
    private final ReactApplicationContext reactContext;

    public KeepAwake(ReactApplicationContext reactContext) {
        super(reactContext);
        this.reactContext = reactContext;
        reviewManager = ReviewManagerFactory.create(reactContext);
        Task<ReviewInfo> reviewInfoTask = reviewManager.requestReviewFlow();

        reviewInfoTask.addOnCompleteListener(new OnCompleteListener<ReviewInfo>() {
            @Override
            public void onComplete(@NonNull Task<ReviewInfo> task) {
                if (task.isSuccessful()) {
                    reviewInfo = task.getResult();

                } else if (task.isComplete()) {
                } else if (task.isCanceled()) {;
                }
            }
        });
    }

    @Override
    public String getName() {
        return "KeepAwake";
    }

    @ReactMethod
    public void activate() {
        final Activity activity = getCurrentActivity();

        if (activity != null) {
            activity.runOnUiThread(new Runnable() {
                @Override
                public void run() {
                    activity.getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
                }
            });
        }
    }

    @ReactMethod
    public void deactivate() {
        final Activity activity = getCurrentActivity();

        if (activity != null) {
            activity.runOnUiThread(new Runnable() {
                @Override
                public void run() {
                    activity.getWindow().clearFlags(android.view.WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
                }
            });
        }
    }

    @ReactMethod
    public void triggerAppRestart() {
        Activity activity = getCurrentActivity();
        if (activity == null) {
            return;
        }
        Context context = activity.getApplicationContext();
        PackageManager packageManager = context.getPackageManager();
        Intent intent = packageManager.getLaunchIntentForPackage(context.getPackageName());
        ComponentName componentName = intent.getComponent();
        Intent mainIntent = Intent.makeRestartActivityTask(componentName);
        context.startActivity(mainIntent);
        Runtime.getRuntime().exit(0);
    }

    @ReactMethod
    public void isReviewReady(Promise promise) {
      promise.resolve(reviewInfo != null);
    }

    @ReactMethod
    public void triggerAppReview() {
        Activity activity = getCurrentActivity();
        if (activity == null) {
           Log.e("AppReview", "Activity is null. Cannot start review");
           return;
        }

        if (reviewInfo == null) {
           Log.e("AppReview", "ReviewInfo is null. Requesting again...");
           Task<ReviewInfo> reviewInfoTask = reviewManager.requestReviewFlow();
            reviewInfoTask.addOnCompleteListener(task -> {
            if (task.isSuccessful()) {
                reviewInfo = task.getResult();
                startReviewFlow(activity); // Retry after reviewInfo ready
            } else {
                Log.e("AppReview", "Failed to fetch ReviewInfo");
            }
              });
        } else {
        startReviewFlow(activity);
        }
    }

    private void startReviewFlow(Activity activity) {
    Task<Void> launchFlow = reviewManager.launchReviewFlow(activity, reviewInfo);
    launchFlow.addOnCompleteListener(task -> {
        Log.i("AppReview", "Review completed or dismissed");
    });
}

    @ReactMethod
    public void startPinging(int interval) { // Add Callback parameter
        if (timer != null) {
            timer.cancel();
            timer.purge();
        }
        timer = new Timer();
        timer.schedule(new TimerTask() {
            private final boolean reactContext = this.reactContext;

            @Override
            public void run() {
                long startTime = System.currentTimeMillis();
                WritableMap params = Arguments.createMap();
                long ping = 0L;
                String error = "";
                params.putDouble("ping", ping);
                params.putString("error", error);

                try {
                    InetAddress inetAddress = InetAddress.getByName("8.8.8.8");
                    boolean reachable = inetAddress.isReachable(5000);
                    long endTime = System.currentTimeMillis();
                    long responseTime = endTime - startTime;
                    if (reachable) {
                        System.out.println("Ping time: " + responseTime + " ms");
                        ping = responseTime;
                    } else {
                        System.out.println("Ping failed");
                        error = "Ping Failed"; // Call callback with error
                    }
                    params.putDouble("ping", ping);
                    params.putString("error", error);
                    getReactApplicationContext().getJSModule(DeviceEventManagerModule.RCTDeviceEventEmitter.class)
                                .emit("PingerValue", params);
                } catch (UnknownHostException e) {
                    System.err.println("Unknown host: " + e.getMessage());
                    error = e.getMessage();
                    getReactApplicationContext().getJSModule(DeviceEventManagerModule.RCTDeviceEventEmitter.class)
                                .emit("PingerValue", params);
                } catch (IOException e) {
                    System.err.println("IO Exception: " + e.getMessage());
                    error = e.getMessage();
                    getReactApplicationContext().getJSModule(DeviceEventManagerModule.RCTDeviceEventEmitter.class)
                                    .emit("PingerValue", params);

                }

            }
        }, 0, interval);
    }

    @ReactMethod
    public void stopPinging() {
        if (timer != null) {
            timer.cancel();
            timer.purge();
            timer = null;
        }
    }
}