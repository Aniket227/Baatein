package com.baatein.sound;

import android.content.Context;
import android.media.MediaPlayer;
import android.util.Log;

import androidx.annotation.NonNull;

import com.facebook.react.bridge.ReactApplicationContext;
import com.facebook.react.bridge.ReactContextBaseJavaModule;
import com.facebook.react.bridge.ReactMethod;
import com.facebook.react.bridge.Promise;

import java.util.HashMap;
import java.util.Map;

public class SoundPlayer extends ReactContextBaseJavaModule {
  private static final String TAG = "SoundPlayer";
  private final ReactApplicationContext reactContext;
  private MediaPlayer currentPlayer;
  private final Map<String, Integer> soundResourceMap = new HashMap<>();

  public SoundPlayer(ReactApplicationContext reactContext) {
    super(reactContext);
    this.reactContext = reactContext;
    initializeSoundResources();
  }

  @Override
  public String getName() {
    return "SoundPlayer";
  }

  @ReactMethod
  public void playSound(String soundName, Promise promise) {
    try {
      // Stop any currently playing sound
      stopCurrentSound();

      Integer resourceId = soundResourceMap.get(soundName);
      if (resourceId == null || resourceId == 0) {
        Log.e(TAG, "Sound resource not found: " + soundName);
        promise.reject("SOUND_NOT_FOUND", "Sound file not found: " + soundName);
        return;
      }

      currentPlayer = MediaPlayer.create(reactContext, resourceId);
      if (currentPlayer == null) {
        Log.e(TAG, "Failed to create MediaPlayer for: " + soundName);
        promise.reject("MEDIAPLAYER_ERROR", "Failed to create MediaPlayer");
        return;
      }

      currentPlayer.setOnCompletionListener(new MediaPlayer.OnCompletionListener() {
        @Override
        public void onCompletion(MediaPlayer mp) {
          releasePlayer();
        }
      });

      currentPlayer.setOnErrorListener(new MediaPlayer.OnErrorListener() {
        @Override
        public boolean onError(MediaPlayer mp, int what, int extra) {
          Log.e(TAG, "MediaPlayer error: what=" + what + ", extra=" + extra);
          releasePlayer();
          return true;
        }
      });

      currentPlayer.start();
      promise.resolve(true);
      Log.d(TAG, "Playing sound: " + soundName);
    } catch (Exception e) {
      Log.e(TAG, "Error playing sound: " + soundName, e);
      promise.reject("PLAY_ERROR", "Error playing sound: " + e.getMessage());
    }
  }

  @ReactMethod
  public void stopSound() {
    stopCurrentSound();
  }

  @ReactMethod
  public void stopAllSounds() {
    stopCurrentSound();
  }

  private void initializeSoundResources() {
    Context context = reactContext.getApplicationContext();
    String packageName = context.getPackageName();

    // Map sound names to their resource IDs
    // Resources are in res/raw/ and are accessible via getIdentifier
    soundResourceMap.put("round_correct", getResourceId(context, "round_correct", "raw", packageName));
    soundResourceMap.put("round_wrong", getResourceId(context, "round_wrong", "raw", packageName));
    soundResourceMap.put("click", getResourceId(context, "click", "raw", packageName));
    soundResourceMap.put("toss", getResourceId(context, "toss", "raw", packageName));
    soundResourceMap.put("clapping", getResourceId(context, "clapping", "raw", packageName));
    soundResourceMap.put("out", getResourceId(context, "out", "raw", packageName));
    soundResourceMap.put("hc_select", getResourceId(context, "hc_select", "raw", packageName));
    soundResourceMap.put("timer_red", getResourceId(context, "timer_red", "raw", packageName));
    soundResourceMap.put("extra_time_warning", getResourceId(context, "extra_time_warning", "raw", packageName));
    soundResourceMap.put("ludo_dice_roll", getResourceId(context, "ludo_dice_roll", "raw", packageName));
    soundResourceMap.put("ludo_six", getResourceId(context, "ludo_six", "raw", packageName));
    soundResourceMap.put("ludo_home_1", getResourceId(context, "ludo_home_1", "raw", packageName));
    soundResourceMap.put("ludo_home_2", getResourceId(context, "ludo_home_2", "raw", packageName));
    soundResourceMap.put("ludo_token_move_single",
        getResourceId(context, "ludo_token_move_single", "raw", packageName));
    soundResourceMap.put("ludo_token_out", getResourceId(context, "ludo_token_out", "raw", packageName));
    soundResourceMap.put("ludo_4_seconds_warning",
        getResourceId(context, "ludo_4_seconds_warning", "raw", packageName));
  }

  private int getResourceId(Context context, String name, String defType, String packageName) {
    return context.getResources().getIdentifier(name, defType, packageName);
  }

  private void stopCurrentSound() {
    if (currentPlayer != null) {
      try {
        if (currentPlayer.isPlaying()) {
          currentPlayer.stop();
        }
      } catch (Exception e) {
        Log.e(TAG, "Error stopping sound", e);
      }
      releasePlayer();
    }
  }

  private void releasePlayer() {
    if (currentPlayer != null) {
      try {
        currentPlayer.release();
      } catch (Exception e) {
        Log.e(TAG, "Error releasing MediaPlayer", e);
      }
      currentPlayer = null;
    }
  }
}
