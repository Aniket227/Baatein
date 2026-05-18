import { NativeModules, Platform } from "react-native";
import DeviceInfo from 'react-native-device-info';
import { isPlaystoreApp } from "../../components/constants/Constants";
import {
  setUpdateCancel
} from '../../store/slices/appConfigSlice';
import {
  appDownloaded,
} from '../../store/thunks/appConfigThunks';
import store from '../../store';

const { APKUpdater, DownloadFile } = NativeModules;

let jobId = -1;

export class UpdateAPK {
  constructor(options) {
    this.options = options;
  }

  checkAppConfig = (isDevTest) => {
    if (jobId !== -1) {
      return;
    }
    const { tradeFantasyMinVersion, playStoreMinVersion, iosMinVersion } = store.getState().appConfig;
    const versionCode = DeviceInfo.getBuildNumber();
    let outdated = false;
    if (isPlaystoreApp && (playStoreMinVersion > versionCode)) {
      outdated = true;
    }
    else if (Platform.OS === "ios" && (iosMinVersion > versionCode)) {
      outdated = true;
    }
    else if (!isPlaystoreApp && Platform.OS !== "ios" && tradeFantasyMinVersion && (tradeFantasyMinVersion > versionCode)) {
      outdated = true;
    }
    const { isUpdateAppDownloaded } = store.getState().user;
    if (outdated || isDevTest) {
      if (!isUpdateAppDownloaded && !isPlaystoreApp && Platform.OS !== "ios") {
        this.downloadApk(isDevTest);
      } else {
        this.installApp(isDevTest);
      }
      // TODO: playstore and IOS app should not download and show popup modal with click-to-open-app-stores-logic in updates pop
    } else {
      appDownloaded(false);
      APKUpdater.deleteApk("NewApp.apk")
    }
  };

  downloadApk = async (isDevTest) => {
    const { forceUpdateEnabled, releaseNotes, blockingForceUpdateVersion } = store.getState().appConfig;
    this.installApp(false);
    DownloadFile.downloadFile(releaseNotes.apkDownloadLink, "NewApp.apk");
  };


  downloadDoneInstall = () => {
    this.options.downloadApkEnd();
    this.installApp(false);
  }

  updateProgress = (progress) => {
    if (this.options.downloadApkProgress) {
      this.options.downloadApkProgress(progress);
    }
  }

  installApp = (isDevTest) => {
    const { forceUpdateEnabled, releaseNotes, blockingForceUpdateVersion, tradeFantasyMinVersion } = store.getState().appConfig;
    if (this.options.needUpdateApp) {
      setUpdateCancel(!forceUpdateEnabled || !blockingForceUpdateVersion || tradeFantasyMinVersion > blockingForceUpdateVersion || isDevTest);
      this.options.needUpdateApp(isUpdate => {
        if (isUpdate) {
          APKUpdater.installApk(
            "NewApp.apk",
            this.options.fileProviderAuthority
          );
        }
      }, releaseNotes.title);
    }
    else {
      this.options.onError("Failed to get needUpdateApp function");
    }
  }

  downloadApkError = err => {
    this.options.onError(err);
  };

  checkUpdate = (isDevTest) => {
    this.checkAppConfig(isDevTest);
  };
}

export function getInstalledVersionName() {
  return APKUpdater.versionName;
}
export function getInstalledVersionCode() {
  return APKUpdater.versionCode;
}
export function getInstalledPackageName() {
  return APKUpdater.packageName;
}
export function getInstalledFirstInstallTime() {
  return APKUpdater.firstInstallTime;
}
export function getInstalledLastUpdateTime() {
  return APKUpdater.lastUpdateTime;
}
export function getInstalledPackageInstaller() {
  return APKUpdater.packageInstaller;
}
export function getInstalledSigningInfo() {
  return APKUpdater.signatures;
}
export async function getApps() {
  if (Platform.OS === "android") {
    return APKUpdater.getApps();
  } else {
    return Promise.resolve([]);
  }
}
export async function getNonSystemApps() {
  if (Platform.OS === "android") {
    return APKUpdater.getNonSystemApps();
  } else {
    return Promise.resolve([]);
  }
}
