import messaging, {
  AuthorizationStatus,
  FirebaseMessagingTypes,
} from '@react-native-firebase/messaging';
import CleverTap from 'clevertap-react-native';
import { Platform } from 'react-native';
import {
  RESULTS,
  check,
  request,
  type Permission,
} from 'react-native-permissions';

const ANDROID_NOTIFICATION_PERMISSION =
  'android.permission.POST_NOTIFICATIONS' as Permission;
const DEFAULT_CHANNEL_ID = 'baatein_default_channel';
const DEFAULT_CHANNEL_NAME = 'General';
const DEFAULT_CHANNEL_DESCRIPTION = 'General notifications';

let listenersAttached = false;

const ensureNotificationPermission = async (): Promise<boolean> => {
  if (Platform.OS === 'android') {
    if (Platform.Version < 33) {
      return true;
    }
    try {
      const status = await check(ANDROID_NOTIFICATION_PERMISSION);
      if (status === RESULTS.GRANTED || status === RESULTS.LIMITED) {
        return true;
      }
      const updatedStatus = await request(ANDROID_NOTIFICATION_PERMISSION);
      return (
        updatedStatus === RESULTS.GRANTED || updatedStatus === RESULTS.LIMITED
      );
    } catch (error) {
      console.warn('[Notifications] Unable to verify Android notification permission', error);
      return false;
    }
  }

  try {
    const authorizationStatus = await messaging().hasPermission();
    if (
      authorizationStatus === AuthorizationStatus.AUTHORIZED ||
      authorizationStatus === AuthorizationStatus.PROVISIONAL
    ) {
      return true;
    }
    const requestedStatus = await messaging().requestPermission();
    return (
      requestedStatus === AuthorizationStatus.AUTHORIZED ||
      requestedStatus === AuthorizationStatus.PROVISIONAL
    );
  } catch (error) {
    console.warn('[Notifications] Unable to request iOS permission', error);
    return false;
  }
};

const createDefaultNotificationChannel = () => {
  if (Platform.OS !== 'android') {
    return;
  }
  CleverTap.createNotificationChannel(
    DEFAULT_CHANNEL_ID,
    DEFAULT_CHANNEL_NAME,
    DEFAULT_CHANNEL_DESCRIPTION,
    4,
    true,
  );
};

const registerTokenWithCleverTap = async () => {
  try {
    const token = await messaging().getToken();
    if (token) {
      CleverTap.setFCMPushToken(token);
    }
  } catch (error) {
    console.warn('[Notifications] Failed to fetch FCM token', error);
  }
};

const handleIncomingMessage = async (
  remoteMessage: FirebaseMessagingTypes.RemoteMessage,
) => {
  if (remoteMessage?.data) {
    CleverTap.createNotification(remoteMessage.data);
  }
};

const attachMessagingListeners = () => {
  if (listenersAttached) {
    return;
  }
  messaging().onTokenRefresh(token => {
    CleverTap.setFCMPushToken(token);
  });
  messaging().onMessage(handleIncomingMessage);
  listenersAttached = true;
};

export const initializeCleverTapPush = async () => {
  const permissionGranted = await ensureNotificationPermission();
  if (!permissionGranted) {
    return;
  }
  createDefaultNotificationChannel();
  await registerTokenWithCleverTap();
  attachMessagingListeners();
};

