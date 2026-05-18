import React, { memo, useEffect, useMemo } from 'react';
import { createDrawerNavigator } from '@react-navigation/drawer';
import { View, Text, Image, I18nManager } from 'react-native';
import TabNavigator from './TabNavigator';
import { AppColors } from '../theme/colors';
import { Typography } from '../theme/typography';
import styles from './drawer-navigator-style';
import { palette } from '../theme/palette';
import { useTranslation } from 'react-i18next';
import { useRoute } from '@react-navigation/native';
import { useDispatch, useSelector } from 'react-redux';
import get from 'lodash/get';
import { ROUTE_NAMES } from './constants';
import { RootState } from '../store';
import { UserDetails } from '../components/common/user-details';
import Config from 'react-native-config';
import { envConstants } from '../constants/env-contants';
import { ContactUsScreen } from '../screens/contact-us-screen';
import { ImageConstants } from '../constants/image-constants';
import { DrawerMenuAppUpdate } from '../components/drawer-menu/drawer-menu-app-update';
import { Logout } from '../components/common/Logout';
import { fetchWalletBalance } from '../store/slices';
const { CONTACT_US, DOWNLOAD_ICON, FILTER_ICON, LOGOUT } = ImageConstants;
const Drawer = createDrawerNavigator();
const drawerLabelStyle = [styles.drawerLabelStyle, { color: palette.blackColor, fontFamily: Typography.interRegular, fontSize: 12, letterSpacing: 0 }]
const {
  accountBalanceIconStyle,
  contactIconStyle,
  howToPlayIconStyle,
  logoutIconStyle,
  myOrderIconStyle,
  onBlur,
  onFocus,
  drawerHeaderStyle,
  drawerSelectedItemStyle,
  screenContainerStyle,
  developerOptionsIconStyle,
} = styles;
const DrawerLabel = memo(({ focused, label, style }: { focused: boolean; label: string; style: any }) => (
  <Text style={[drawerLabelStyle, focused ? onFocus : onBlur]}>
    {label}
  </Text>
));
const getDrawerScreenOptions = (icon: any, label: string) => ({
  headerShown: false,
  drawerLabelStyle: drawerLabelStyle,
  drawerIcon: () => <Image source={icon} style={howToPlayIconStyle} />,
  drawerLabel: ({ focused }: { focused: boolean }) => (
    <DrawerLabel focused={focused} label={label} style={drawerLabelStyle} />
  ),
});

const DrawerNavigator = () => {
  const { t } = useTranslation();
  const route = useRoute();
  const dispatch = useDispatch();

  const selectedOrdersTab = useMemo(() =>
    get(route, ['params', 'params', 'selectedOrdersTab'], 1),
    [route]
  );

  const tabScreenName = useMemo(() =>
    get(route, ['params', 'params', 'screen'], undefined),
    [route]
  );

  const initialRouteName = useMemo(() =>
    get(route, ['params', 'screen'], ROUTE_NAMES.TAB_NAVIGATOR),
    [route]
  );

  const isRtl = I18nManager.isRTL;
  const isInternalUser = useSelector((state: RootState) => state.user.isInternalUser);
  const userId = useSelector((state: RootState) => state.user.authUid);
  const isInternalUserOnLogin = useSelector(
    (state: RootState) => state.userSignup.userDetails.isInternalUser,
  );

  const isAppUpdateAvailable = useSelector(
    (state: RootState) => state.appConfig.isAppUpdateAvailable,
  );

  useEffect(() => {
    dispatch(fetchWalletBalance());
  }, []);

  const drawerScreenOptions = useMemo(() => ({
    drawerItemStyle: drawerSelectedItemStyle,
    drawerActiveBackgroundColor: AppColors.palette.drawerActiveBackgroundColor,
    drawerType: 'front' as const,
    drawerStyle: drawerHeaderStyle,
    drawerPosition: isRtl ? 'right' as const : 'left' as const
  }), [isRtl]);

  return (
    <Drawer.Navigator
      initialRouteName={initialRouteName}
      drawerContent={props => <UserDetails {...props} />}
      screenOptions={drawerScreenOptions}
      detachInactiveScreens={false}>
      <Drawer.Screen
        name="TabNavigator"
        component={TabNavigator}
        options={{ headerShown: false, drawerItemStyle: { height: 0 } }}
        initialParams={{ selectedOrdersTab, screen: tabScreenName }}
      />
      {/* <Drawer.Screen
        name="Account Balance"
        component={WalletNavigator}
        initialParams={{ screen: 'Wallet', fromDrawer: true }}
        options={getDrawerScreenOptions(ACCOUNT_BALANCE, t('drawer_options.account_balance'))}
      /> */}

      {/* {Config.APP_TYPE !== APP_TYPE.TRADE && (
        <>
          <Drawer.Screen
            name="How it Works"
            component={HowItWorksScreen}
            initialParams={{ screen: 'How it Works', fromDrawer: true }}
            options={getDrawerScreenOptions(HOW_TO_PLAY, t('drawer_options.how_it_works'))}
          />
          <Drawer.Screen
            name="Responsible Gaming"
            component={ResponsibleGaming}
            initialParams={{ screen: 'Responsible Gaming', fromDrawer: true }}
            options={getDrawerScreenOptions(HOW_TO_PLAY, t('drawer_options.responsible_gaming'))}
          />
        </>
      )} */}

      <Drawer.Screen
        name="ContactUs"
        component={ContactUsScreen}
        initialParams={{ screen: 'ContactUs', fromDrawer: true }}
        options={getDrawerScreenOptions(CONTACT_US, t('drawer_options.contact_us'))}
      />

      {isAppUpdateAvailable && (
        <Drawer.Screen
          name="AppUpdate"
          component={DrawerMenuAppUpdate}
          options={{
            headerShown: false,
            drawerLabelStyle: drawerLabelStyle,
            drawerIcon: () => (
              <Image
                source={DOWNLOAD_ICON}
                style={developerOptionsIconStyle}
                resizeMode="center"
              />
            ),
            drawerLabel: ({ focused }) => (
              <View>
                <Text style={[drawerLabelStyle, focused ? onFocus : onBlur]}>
                  {isAppUpdateAvailable
                    ? 'App Update Available'
                    : 'Your app is upto date'}
                </Text>
                {isAppUpdateAvailable && (
                  <Text style={[drawerLabelStyle, focused ? onFocus : onBlur]}>
                    Update the app
                  </Text>
                )}
              </View>
            ),
          }}
        />
      )}

      <Drawer.Screen
        name="Logout"
        component={Logout}
        options={getDrawerScreenOptions(LOGOUT, t('drawer_options.logout'))}
      />

      {/* {(Config.ENV !== envConstants.prod ||
        __DEV__ ||
        isInternalUser ||
        isInternalUserOnLogin) && (
          <Drawer.Screen
            name="DeveloperOptions"
            component={DevOps}
            options={getDrawerScreenOptions(FILTER_ICON, 'Dev Options')}
          />
        )} */}
    </Drawer.Navigator>
  );
};



export default DrawerNavigator;
