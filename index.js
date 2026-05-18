/**
 * @format
 */

import 'react-native-gesture-handler';
import '@react-native-firebase/app';
import messaging from '@react-native-firebase/messaging';
import CleverTap from 'clevertap-react-native';
import { AppRegistry } from 'react-native';
import App from './App';
import { name as appName } from './app.json';
import './src/locales/i18n';

messaging().setBackgroundMessageHandler(async remoteMessage => {
  if (remoteMessage?.data) {
    CleverTap.createNotification(remoteMessage.data);
  }
});
if (__DEV__) {
    require("./ReactotronConfig");
}
AppRegistry.registerComponent(appName, () => App);
