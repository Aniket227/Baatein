package com.baatein

import android.app.Application
import com.facebook.react.PackageList
import com.facebook.react.ReactApplication
import com.facebook.react.ReactHost
import com.facebook.react.ReactNativeApplicationEntryPoint.loadReactNative
import com.facebook.react.ReactNativeHost
import com.facebook.react.ReactPackage
import com.facebook.react.defaults.DefaultReactHost.getDefaultReactHost
import com.facebook.react.defaults.DefaultReactNativeHost
import com.microsoft.codepush.react.CodePush
import com.baatein.viewpackage.BuystarsViewPackage
import com.lugg.RNCConfig.RNCConfigPackage;
import com.baatein.keepAwake.KeepAwakePackage
import com.baatein.MatchTimerHeader.MatchTimerHeaderPackage
import com.baatein.sound.SoundPlayerPackage
import com.clevertap.android.pushtemplates.PushTemplateNotificationHandler
import com.clevertap.android.sdk.ActivityLifecycleCallback
import com.clevertap.android.sdk.CleverTapAPI
import com.clevertap.android.sdk.interfaces.NotificationHandler
import android.app.NotificationChannel
import android.app.NotificationManager
import android.os.Build

class MainApplication : Application(), ReactApplication {

  override val reactNativeHost: ReactNativeHost =
      object : DefaultReactNativeHost(this) {
        override fun getPackages(): List<ReactPackage> =
            PackageList(this).packages.apply {
              add(BuystarsViewPackage())
              add(RNCConfigPackage())
              //add(TruecallerAuthPackage())
              add(KeepAwakePackage())
              add(MatchTimerHeaderPackage())
              add(SoundPlayerPackage())
              // Packages that cannot be autolinked yet can be added manually here, for example:
              // add(MyReactNativePackage())
            }

        override fun getJSMainModuleName(): String = "index"

        override fun getUseDeveloperSupport(): Boolean = BuildConfig.DEBUG

        override val isNewArchEnabled: Boolean = BuildConfig.IS_NEW_ARCHITECTURE_ENABLED
        override val isHermesEnabled: Boolean = BuildConfig.IS_HERMES_ENABLED
        override fun getJSBundleFile(): String {
            return CodePush.getJSBundleFile() 
        }
      }

  override val reactHost: ReactHost
    get() = getDefaultReactHost(applicationContext, reactNativeHost)

  override fun onCreate() {
    super.onCreate()
    loadReactNative(this)
    CleverTapAPI.setNotificationHandler(PushTemplateNotificationHandler() as NotificationHandler)
    CleverTapAPI.getDefaultInstance(applicationContext)!!.enableDeviceNetworkInfoReporting(true)
    createCleverTapNotificationChannel()
  }

  private fun createCleverTapNotificationChannel() {
      if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
        CleverTapAPI.createNotificationChannel(getApplicationContext(),"1","Baatein Notifications","Baatein Notifications",NotificationManager.IMPORTANCE_MAX,true)
      }
  }
}
