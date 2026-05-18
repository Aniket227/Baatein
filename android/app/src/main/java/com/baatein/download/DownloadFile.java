package com.baatein.download;


import android.app.DownloadManager;
import android.content.Context;
import android.database.Cursor;
import android.net.Uri;
import android.os.Environment;
import android.util.Log;

import androidx.annotation.NonNull;

// import com.bugsnag.android.Bugsnag;
import com.baatein.MainApplication;
import com.facebook.react.bridge.Arguments;
import com.facebook.react.bridge.ReactApplicationContext;
import com.facebook.react.bridge.ReactContext;
import com.facebook.react.bridge.ReactContextBaseJavaModule;
import com.facebook.react.bridge.ReactMethod;
import com.facebook.react.bridge.WritableMap;
import com.facebook.react.modules.core.DeviceEventManagerModule;

import java.io.File;
import java.util.Objects;


public class DownloadFile extends ReactContextBaseJavaModule {

    public DownloadFile(ReactApplicationContext reactContext) {
        super(reactContext);
    }

    @NonNull
    @Override
    public String getName() {
        return "DownloadFile";
    }

    private long downloadId;
    private DownloadManager downloadManager;

    @ReactMethod
    public void downloadFile(String url, String fileName) {
        downloadFileNew(url, fileName);
    }

    private void downloadFileNew(String url, String fileName) {

        Uri uri = Uri.parse(url);
        DownloadManager.Request request = new DownloadManager.Request(uri);
        request.setTitle("Downloading update");
        request.setDescription("Downloading...");
        request.setNotificationVisibility(DownloadManager.Request.VISIBILITY_VISIBLE);
        request.setDestinationInExternalPublicDir(Environment.DIRECTORY_DOWNLOADS, fileName);
        downloadManager = (DownloadManager) getReactApplicationContext().getApplicationContext().getSystemService(Context.DOWNLOAD_SERVICE);
        downloadId = downloadManager.enqueue(request);

        // Start tracking progress
        trackDownloadProgress();
    }

    private void trackDownloadProgress() {
        new Thread(() -> {
            boolean downloading = true;
            while (downloading) {
                DownloadManager.Query query = new DownloadManager.Query();
                query.setFilterById(downloadId);
                Cursor cursor = downloadManager.query(query);
                if (cursor.moveToFirst()) {
                    int status = cursor.getInt(cursor.getColumnIndex(DownloadManager.COLUMN_STATUS));
                    if (status == DownloadManager.STATUS_SUCCESSFUL || status == DownloadManager.STATUS_FAILED) {
                        downloading = false;
                        if (status == DownloadManager.STATUS_SUCCESSFUL) {
                            WritableMap params = Arguments.createMap();
                            ReactContext reactContext = ((MainApplication) Objects.requireNonNull(getCurrentActivity()).getApplication()).getReactNativeHost().getReactInstanceManager().getCurrentReactContext();
                            assert reactContext != null;
                            reactContext.getJSModule(DeviceEventManagerModule.RCTDeviceEventEmitter.class)
                                    .emit("FileDownloadComplete", params);
                        }

                    } else {
                        int bytesDownloaded = cursor.getInt(cursor.getColumnIndex(DownloadManager.COLUMN_BYTES_DOWNLOADED_SO_FAR));
                        int bytesTotal = cursor.getInt(cursor.getColumnIndex(DownloadManager.COLUMN_TOTAL_SIZE_BYTES));
                        if (bytesTotal > 0) {
                            final int progress = (int) ((bytesDownloaded * 100L) / bytesTotal);
                            WritableMap params = Arguments.createMap();
                            params.putInt("progress", progress);
                            ReactContext reactContext = ((MainApplication) Objects.requireNonNull(getCurrentActivity()).getApplication()).getReactNativeHost().getReactInstanceManager().getCurrentReactContext();
                            assert reactContext != null;
                            reactContext.getJSModule(DeviceEventManagerModule.RCTDeviceEventEmitter.class)
                                    .emit("FileDownloadProgress", params);
                        }
                    }
                }
                cursor.close();
                try {
                    Thread.sleep(200); // Poll every second
                } catch (InterruptedException e) {
                    // Bugsnag.notify(e);
                }
            }
        }).start();
    }

}