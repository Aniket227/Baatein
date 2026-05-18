import { Platform, PermissionsAndroid, Alert, Linking } from 'react-native';
import { check, request, PERMISSIONS, RESULTS } from 'react-native-permissions';
import { PermissionStatus } from 'react-native/Libraries/PermissionsAndroid/PermissionsAndroid';

export interface PermissionResult {
  result: boolean;
  showOpenSettings: boolean;
}

/**
 * Request audio permission with proper handling for Android's permission flow
 * This function handles the case where permissions are permanently denied
 */
export const requestAudioPermission = async (): Promise<PermissionResult> => {
  let permission = { result: false, showOpenSettings: false };

  if (Platform.OS === 'android') {
    try {
      // First check if permission is already granted

      // 'granted' | 'denied' | 'never_ask_again'
      const requestResult: PermissionStatus = await PermissionsAndroid.request(
        PermissionsAndroid.PERMISSIONS.RECORD_AUDIO,
        {
          title: 'Microphone Permission Required',
          message: 'We need microphone access to facilitate in-game audio calls and voice chat during live games.',
          buttonNeutral: 'Ask Me Later',
          buttonNegative: 'Cancel',
          buttonPositive: 'OK',
        }
      );

      if (requestResult === 'never_ask_again') {
        // Permission is permanently denied, user needs to go to settings
        permission = { result: false, showOpenSettings: true };
      }
      else if (requestResult === 'granted') {
        permission = { result: true, showOpenSettings: false };
      }
      return permission;

    } catch (error) {
      console.error('Error requesting audio permission:', error);
      permission = { result: false, showOpenSettings: false };
    }
  } else {
    // For iOS, use react-native-permissions
    try {
      const checkResult = await check(PERMISSIONS.IOS.MICROPHONE);

      if (checkResult === RESULTS.GRANTED) {
        permission = { result: true, showOpenSettings: false };
      } else if (checkResult === RESULTS.DENIED || checkResult === RESULTS.UNAVAILABLE) {
        const requestResult = await request(PERMISSIONS.IOS.MICROPHONE);
        if (requestResult === RESULTS.GRANTED) {
          permission = { result: true, showOpenSettings: false };
        } else {
          permission = { result: false, showOpenSettings: false };
        }
      } else if (checkResult === RESULTS.BLOCKED) {
        permission = { result: false, showOpenSettings: true };
      }
    } catch (error) {
      console.error('Error requesting iOS audio permission:', error);
      permission = { result: false, showOpenSettings: false };
    }
  }

  return permission;
};

/**
 * Show settings dialog when permission is permanently denied
 */
export const showAudioPermissionSettingsDialog = (
  onSettingsOpen?: () => void,
  onCancel?: () => void
) => {
  Alert.alert(
    'Microphone Permission Required',
    'Microphone permission is required for voice chat in live games. Please enable it in your device settings.',
    [
      {
        text: 'Cancel',
        onPress: onCancel,
        style: 'cancel'
      },
      {
        text: 'Open Settings',
        onPress: () => {
          Linking.openSettings();
          onSettingsOpen?.();
        }
      }
    ],
    { cancelable: true }
  );
};

/**
 * Request audio permission and handle the complete flow including settings redirection
 */
export const requestAudioPermissionAndProceed = async (
  onPermissionGranted: () => void,
  onPermissionDenied?: () => void,
  onSettingsOpen?: () => void
) => {
  const permission = await requestAudioPermission();

  if (permission.result) {
    onPermissionGranted();
  } else {
    if (permission.showOpenSettings) {
      showAudioPermissionSettingsDialog(onSettingsOpen, onPermissionDenied);
    } else {
      onPermissionDenied?.();
    }
  }
};
