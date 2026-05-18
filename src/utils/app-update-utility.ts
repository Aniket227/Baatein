import { AWS_CONFIG } from '../config/aws-exports';
import * as UpdateAPK from '../native-modules/apk-updater';
import { setPerformUpdate, setUpdateModalVisible, setUpdateProgress } from '../store/slices/appConfigSlice';
import {
    appDownloaded,
    updateAppVersionToStoreHelper
} from '../store/thunks/appConfigThunks';

import {
    APP_UPDATE_ERROR,
    EVENT_KEY, UPDATED_APP_DOWNLOADED, UPDATE_MODAL_SHOWN,
    buyStarsLogService
} from './../services/analyticsService';


export const handleAppUpdate = () => {
    GetAPkUpdator.checkUpdate(false);
};




const configuration = {


    // The name of this 'fileProviderAuthority' is defined in AndroidManifest.xml. THEY MUST MATCH.
    // By default other modules like rn-fetch-blob define one (conveniently named the same as below)
    // but if you don't match the names you will get an odd-looking XML exception:
    // "Attempt to invoke virtual method 'android.content.res.XmlResourceParser ....' on a null object reference"
    fileProviderAuthority: AWS_CONFIG.apkProvider,

    // This callback is called if there is a new version but it is not a forceUpdate.
    needUpdateApp: (performUpdate: any) => {
        buyStarsLogService(UPDATE_MODAL_SHOWN);
        updateAppVersionToStoreHelper();
        setUpdateModalVisible(true);
        setPerformUpdate(performUpdate);
    },

    // This will be called before the download/update where you defined forceUpdate: true in the version JSON
    forceUpdateApp: () => {
        buyStarsLogService(UPDATE_MODAL_SHOWN);
        updateAppVersionToStoreHelper();
        setUpdateModalVisible(true);
    },

    downloadApkProgress: (progress: number) => {

        // This is your opportunity to provide feedback to users on download progress
        // If you hae a state variable it is trivial to update the UI
        setUpdateProgress(progress);
        if (Number(progress) === 100) {
            appDownloaded(true);
        }
    },



    // This is passed to react-native-fs as a callback
    downloadApkStart: () => { },

    // This is called prior to the update. If you throw it will abort the update
    downloadApkEnd: () => {
        // This could be an opportunity to check the APK signature thumbprints,
        // If they mismatch your update will fail, the user will have to uninstall first.

        // If you implement SHAsums on the file you could detect tampering here as well

        // Finally for APK25+ you should check REQUEST_INSTALL_PACKAGES permission
        // prior to the attempt at some point, and provide guidance about "unknown sources" etc
        buyStarsLogService(UPDATED_APP_DOWNLOADED);
        appDownloaded(true);
    },

    // This is called if the fetch of the version or the APK fails, so should be generic
    onError: (err: { message: string | undefined }) => {
        buyStarsLogService(APP_UPDATE_ERROR, {
            [EVENT_KEY.ERROR_MESSAGE]: err.message,
        });
    },
}

export const GetAPkUpdator = new UpdateAPK.UpdateAPK(configuration)