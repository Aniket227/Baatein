
import CodePush from '@revopush/react-native-code-push';
import CleverTap from 'clevertap-react-native';
import React, { useEffect } from 'react';
import 'react-native-gesture-handler';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { Provider } from 'react-redux';
import { PersistGate } from 'redux-persist/integration/react';
import AppRestartTimer from './src/components/app-restart-timer';
import { AppStartHandler } from './src/components/AppStartHandler';
import { CODE_PUSH_OPTIONS } from './src/constants/app-constants';
import RootNavigator from './src/navigation/RootNavigator';
import { persistor, store } from './src/store';
import { initializeJuspay } from './src/utils/juspay-init';
import DevOpsControls from './src/screens/developerOptions/DeveloperOptionControl';
import { Settings } from 'react-native-fbsdk-next';
import crashlytics from '@react-native-firebase/crashlytics';
import Config from 'react-native-config';
import { initCrashlytics } from './src/utils/crashlytics';

Settings.initializeSDK()

function App() {
  useEffect(() => {
    try {
      initCrashlytics()
      initializeJuspay()
      CleverTap.promptForPushPermission(true);
    } catch (err) {
      console.log("global error")
    }
  }, [])

  return (
    <Provider store={store}>
      <PersistGate loading={null} persistor={persistor}>
        <SafeAreaProvider>
          <SafeAreaView style={{ flex: 1 }} edges={['top', 'bottom', 'left', 'right']}>
            <AppStartHandler />
            <AppRestartTimer />
            <RootNavigator />
            <DevOpsControls />
          </SafeAreaView>
        </SafeAreaProvider>
      </PersistGate>
    </Provider>
  );
}

export default CodePush(CODE_PUSH_OPTIONS)(App);
