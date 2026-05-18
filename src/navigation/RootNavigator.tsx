import React, { useEffect, useRef } from 'react';
import { CommonActions, NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { RootState, useAppSelector, useAppDispatch } from '../store';
import { useSelector } from 'react-redux';
import LoginNavigator from './login-navigator';
import { TermsAndPrivacyScreen } from '../screens/terms-and-privacy-screen';
import { CRIC_LUDO_NAMES, HAND_CRICKET_NAMES, ROUTE_NAMES, TRUMP_ROUTE_NAMES } from './constants';
import LiveLudoGamePlayScreen from '../ludo/ludo_live/screens/live-ludo-game-play-screen';
import TabNavigator from './TabNavigator';
import SplashScreen from 'react-native-splash-screen';
import { ChatScreen } from '../screens/chat/ChatScreen';
import ProfileScreen from '../screens/profile/ProfileScreen';
import ChatLudoGamePlayScreen from '../ludo/ludo-with-chat/screens/chat-ludo-game-play-screen';
import { GamePlayScreen } from '../hand-cricket/screens/game-play-screen';
import CleverTap from 'clevertap-react-native';
import DeviceInfo from 'react-native-device-info';
import CricLudoGameplayLobby from '../ludo/cric_ludo/cric-ludo-gameplay-scene/cric-ludo-gameplay-lobby';
import { HCGameWinnerScreen } from '../hand-cricket/screens/hc-winners-screen/hc-game-winner-screen';
import GamesResultsScreen from '../components/common/games-winner-screen';
import TrumpGamePlayScreenV4 from '../normal-tc/screens/normal-tc-game-play-screen';
import { linking } from './linking';
import i18next from 'i18next';
import ChatGamePlayScreen from '../components/common/games-with-chat/games-with-chat';
import { fetchRemoteConfig } from '../store/slices/remoteConfigSlice';
import WebViewScreen from '../screens/WebviewScreen';
import { StoryViewerScreen } from '../screens/agentUpdates/components/StoryViewerModal';
import ChangeLanguage from '../screens/changeLanguage/ChangeLanguage';
import { setAppLanguage } from '../utils/fonts';
import { AddCoinsScreen } from '../screens/addCoins/addCoinsScreen';
import { Transactions } from '../screens/recentTransactions/Transactions';
import { AstroOnboardingJourney } from '../screens/astro/AstroOnboardingJourney';
import { ViewKundli } from '../screens/astro/ViewKundliScreem';
import { EditKundli } from '../screens/astro/EditKundli';

const Stack = createNativeStackNavigator();
export const navigationRef = { current: null }

const RootNavigator = () => {
  const dispatch = useAppDispatch()
  const sessionToken = useSelector((state: RootState) => state.userRegister.userData?.sessionToken);
  const userEmail = useSelector((state: RootState) => state.user.useremail);
  const userData = useSelector((state: RootState) => state.userRegister.userData);
  const isHindiEnabled = useAppSelector((state: RootState) => state.developerOptions.isHindiEnabled);
  const prevSessionTokenRef = useRef<string | undefined>(undefined);
  const isMountedRef = useRef(false);

  useEffect(() => {
    dispatch(fetchRemoteConfig());
  }, []);

  const onAppInit = (deviceId:string) => {
    CleverTap.onUserLogin({
      Email: userEmail,
      Identity: userData?.userId,
      userId: userData?.userId,
      'MSG-whatsapp': true,
      deviceId: deviceId,
    });
  } 

  useEffect(() => {
    SplashScreen.hide()
    if (userEmail && userData?.userId) {
      DeviceInfo.getUniqueId().then((value: string) => {
        onAppInit(value)
      });
    }
  }, [userData, userEmail])

  useEffect(() => {
    if (isHindiEnabled) {
      setAppLanguage('hi')
      i18next.changeLanguage('hi');
    } else {
      i18next.changeLanguage('en');
      setAppLanguage('en')
    }
  }, [isHindiEnabled]);

  // Keep stable screen list and reset root route when session token changes.
  useEffect(() => {
    if (!isMountedRef.current) {
      isMountedRef.current = true;
      prevSessionTokenRef.current = sessionToken;
      return;
    }
    if (prevSessionTokenRef.current === sessionToken) return;
    prevSessionTokenRef.current = sessionToken;
    const rootName = sessionToken ? ROUTE_NAMES.TAB_NAVIGATOR : ROUTE_NAMES.LOGIN_NAVIGATOR;
    requestAnimationFrame(() => {
      navigationRef.current?.dispatch(
        CommonActions.reset({ index: 0, routes: [{ name: rootName }] })
      );
    });
  }, [sessionToken]);

  // Reset root to correct screen when session changes. Keeps a stable list of Stack.Screen
  // so Fabric never sees a change in number of screens (avoids RetryableMountingLayerException).
  useEffect(() => {
    if (!isMountedRef.current) {
      isMountedRef.current = true;
      prevSessionTokenRef.current = sessionToken;
      return;
    }
    if (prevSessionTokenRef.current === sessionToken) return;
    prevSessionTokenRef.current = sessionToken;
    const rootName = sessionToken ? ROUTE_NAMES.TAB_NAVIGATOR : ROUTE_NAMES.LOGIN_NAVIGATOR;
    requestAnimationFrame(() => {
      navigationRef.current?.dispatch(
        CommonActions.reset({ index: 0, routes: [{ name: rootName }] })
      );
    });
  }, [sessionToken]);

  const headerOptions = {
    headerShown: false,
  };

  return (
    <NavigationContainer ref={navigationRef} linking={linking}>
      <Stack.Navigator>
        {(!sessionToken) ? (
          <Stack.Screen
            component={LoginNavigator}
            name={ROUTE_NAMES.LOGIN_NAVIGATOR}
            options={{
              ...headerOptions,
            }}
          />
        ) : (
          <>
            <Stack.Screen
              name={ROUTE_NAMES.TAB_NAVIGATOR}
              component={TabNavigator}
              options={headerOptions}
            />
            <Stack.Screen
              name={ROUTE_NAMES.CHAT_SCREEN}
              component={ChatScreen}
              options={headerOptions}
            />
            <Stack.Screen
              name={ROUTE_NAMES.PROFILE_SCREEN}
              component={ProfileScreen}
              options={headerOptions}
            />
            <Stack.Screen
              name={ROUTE_NAMES.ADD_FUNDS_SCREEN}
              component={AddCoinsScreen}
              options={headerOptions}
            />
            <Stack.Screen
              name={ROUTE_NAMES.TRANSACTIONS}
              component={Transactions}
              options={headerOptions}
            />
            <Stack.Screen
              component={TermsAndPrivacyScreen}
              name={ROUTE_NAMES.TERMS_PRIVACY_SCREEN}
              options={{ ...headerOptions }}
            />
            <Stack.Screen
              name={CRIC_LUDO_NAMES.CHAT_LUDO_GAME_PLAY_SCREEN}
              component={ChatLudoGamePlayScreen}
              options={headerOptions}
             />
            <Stack.Screen
              name={CRIC_LUDO_NAMES.CL_GAME_PLAY_LOBBY}
              component={CricLudoGameplayLobby}
              options={headerOptions}
             />
            <Stack.Screen
              name={HAND_CRICKET_NAMES.HC_GAME_PLAY_SCREEN}
              component={GamePlayScreen}
              options={headerOptions}
            />
            <Stack.Screen
              name={HAND_CRICKET_NAMES.HC_GAME_WINNER_SCREEN}
              component={HCGameWinnerScreen}
              options={headerOptions}
            />
            <Stack.Screen
              name={ROUTE_NAMES.GAMES_WINNER_SCREEN}
              component={GamesResultsScreen}
              options={headerOptions}
            />
            <Stack.Screen
              name={CRIC_LUDO_NAMES.LIVE_LUDO_GAME_PLAY_SCREEN}
              component={LiveLudoGamePlayScreen}
              options={headerOptions}
            />
            <Stack.Screen
              name={ROUTE_NAMES.WEBVIEW_SCREEN}
              component={WebViewScreen}
              options={headerOptions}
            />
            <Stack.Screen 
            name={TRUMP_ROUTE_NAMES.TRUMP_GAME_PLAY_SCREENV4}
            component={TrumpGamePlayScreenV4}
            options={headerOptions}/>
            <Stack.Screen
              name={ROUTE_NAMES.LANGUAGE}
              component={ChangeLanguage}
              options={headerOptions}
            />
            <Stack.Screen 
            name={ROUTE_NAMES.CHAT_GAMEPLAY_SCREEN}
            component={ChatGamePlayScreen}
            options={headerOptions}/>
              <Stack.Screen
                name="StoryViewerScreen"
                component={StoryViewerScreen}
                options={{
                  headerShown: false,
                  presentation: "modal",
                  animation: "fade"
                }}
              />
              <Stack.Screen
                name={ROUTE_NAMES.ASTRO_ONBOARDING_JOURNEY}
                component={AstroOnboardingJourney}
                options={headerOptions}
              />
              <Stack.Screen
                name={ROUTE_NAMES.ASTRO_VIEW_KUNDLI}
                component={ViewKundli}
                options={headerOptions}
              />
              <Stack.Screen
                name={ROUTE_NAMES.EDIT_KUNDLI}
                component={EditKundli}
                options={headerOptions}
              />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
};

export default RootNavigator;
