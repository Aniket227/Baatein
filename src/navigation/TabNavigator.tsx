// TabNavigator.js
import React, { useMemo } from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import {
  View,
  Text,
  StyleSheet,
  Image,
  TouchableOpacity,
  Platform,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { HomeScreen } from '../screens/authScreens';
import { ImageConstants } from '../constants/image-constants';
import { palette } from '../theme/palette';
import { ActiveChatsScreen } from '../screens/chat/active-chats/ActiveChatsScreen';
import { AddCoinsScreen } from '../screens/addCoins/addCoinsScreen';
import { buyStarsLogService, CLICK_EVENT, EVENT_KEY } from '../services/analyticsService';
import { ROUTE_NAMES } from './constants';
import { NAVIGATION_SCREEN_WIDGET_NAME } from '../services/analyticsService/event-constants';
import { useSelector } from 'react-redux';
import { RootState, useAppSelector } from '../store';
import { UpdatesScreen } from '../screens/agentUpdates/updatesScreen';
import { useTranslation } from 'react-i18next';
import ChangeLanguage from '../screens/changeLanguage/ChangeLanguage';
import { fonts } from '../utils/fonts';

const Tab = createBottomTabNavigator();

// Stable list so Fabric never sees a change in number of screens (avoids RetryableMountingLayerException)
const TAB_CONFIG_STABLE: { name: string; label: string; icon: any; component: any }[] = [
  { name: 'Home', label: 'Home', icon: ImageConstants.HOME_ICON, component: HomeScreen },
  { name: 'ActiveChats', label: 'Chats', icon: ImageConstants.ACTIVE_CHATS_ICON, component: ActiveChatsScreen },
  { name: 'Updates', label: 'Stories', icon: ImageConstants.UPDATES_ICON, component: UpdatesScreen },
  { name: 'Language', label: 'Language', icon: ImageConstants.LANGUAGE_ICON , component: ChangeLanguage },
  { name: 'AddCash', label: 'Add Cash', icon: ImageConstants.ADD_CASH_COIN_ICON, component: AddCoinsScreen },
];

const TAB_TRANSLATION_KEYS = {
  Home: 'tab.home',
  ActiveChats: 'tab.chats',
  Updates: 'tab.stories',
  Language: 'tab.language',
  AddCash: 'tab.add_cash'
};

function CustomTabBar({ state, descriptors, navigation, isStoriesEnabled, isAddCashEnabled }: { state: any; descriptors: any; navigation: any; isStoriesEnabled: boolean, isAddCashEnabled: boolean }) {
    const {totalUnreadMessages} = useSelector((state: RootState) => state.ai)
    const { t } = useTranslation();
    const isHindiEnabled = useAppSelector((s: RootState) => s.developerOptions.isHindiEnabled);
    const styles = useMemo(() => createStyles(), [isHindiEnabled]);
  const visibleRoutes = state?.routes?.filter((route: any) => {
    if (route.name === 'Updates' && !isStoriesEnabled) return false;
    if (route.name === 'AddCash' && !isAddCashEnabled) return false;
    return true;
  });
  
  return (
    <View style={styles.tabBarContainer}>
      {visibleRoutes?.map((route: any, index: number) => {
        const focused = state?.routes?.[state?.index]?.key === route?.key;
        const config = TAB_CONFIG_STABLE.find((t) => t.name === route.name) ?? TAB_CONFIG_STABLE[0];
        const label = t(TAB_TRANSLATION_KEYS?.[route?.name] || route.name);

        const onPress = () => {
          if (route.name === "AddCash") {
            try {
              buyStarsLogService(CLICK_EVENT, {
                [EVENT_KEY.PAGE_NAME_KEY]: ROUTE_NAMES.TAB_NAVIGATOR,
                [EVENT_KEY.WIDGET_NAME_KEY]:
                  NAVIGATION_SCREEN_WIDGET_NAME.BOTTOM_NAVIGATION_BAR,
                [EVENT_KEY.CONTENT_NAME_KEY]: label,
              });
            } catch (e) { }

            navigation.navigate(ROUTE_NAMES.ADD_FUNDS_SCREEN);
            return;
          }
          const event = navigation.emit({
            type: 'tabPress',
            target: route.key,
            canPreventDefault: true,
          });
          if (!event.defaultPrevented) {
            try {
              buyStarsLogService(CLICK_EVENT, {
                [EVENT_KEY.PAGE_NAME_KEY]: ROUTE_NAMES.TAB_NAVIGATOR,
                [EVENT_KEY.WIDGET_NAME_KEY]: NAVIGATION_SCREEN_WIDGET_NAME.BOTTOM_NAVIGATION_BAR,
                [EVENT_KEY.CONTENT_NAME_KEY]: label,
              });
            } catch (e) { }
            navigation.navigate(route.name);
          }
        };

        const onLongPress = () => {
          navigation.emit({
            type: 'tabLongPress',
            target: route.key,
          });
        };

        return (
          <TouchableOpacity
            key={route.key}
            accessibilityRole="button"
            accessibilityState={focused ? { selected: true } : {}}
            accessibilityLabel={descriptors[route.key]?.options?.tabBarAccessibilityLabel}
            testID={descriptors[route.key]?.options?.tabBarTestID}
            onPress={onPress}
            onLongPress={onLongPress}
            style={styles.tabButtonWrapper}
            activeOpacity={0.9}
          >
            <LinearGradient
              colors={focused ? [palette.peachOrange5, palette.lightPeach] : [palette.transparent, palette.transparent]}
              style={styles.tabButton}
            >
              <View>
              <Image
                source={config.icon}
                style={styles.icon}
                resizeMode="contain"
              />
              {(route.name == "ActiveChats" && totalUnreadMessages > 0) && <View style={styles.unreadMessages}>
                <Text allowFontScaling={false} style={styles.unreadText}>{totalUnreadMessages}</Text>
              </View>}
              </View>
              <Text style={[styles.label, { color: focused ? "#582727" : "#7A7A7A" }]}>{label}</Text>
            </LinearGradient>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

const TabNavigator = () => {
  const isStoriesEnabled = useAppSelector((state: RootState) => state?.remoteConfig?.isStoryEnabled);
  const addCashConfig = useSelector((state: RootState)=>state.abExp.addCashExp)
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false
      }}
      tabBar={(props) => <CustomTabBar isAddCashEnabled={addCashConfig?.enabled || false} isStoriesEnabled={isStoriesEnabled === true} {...(props as any)} />}
    >
      {TAB_CONFIG_STABLE.map((t) => (
        <Tab.Screen
          key={t.name}
          name={t.name}
          component={t.component}
          options={{
            title: t.label,
            ...(t.name === 'Updates' && isStoriesEnabled !== true ? { tabBarButton: () => null } : {}),
          }}
        />
      ))}
    </Tab.Navigator>
  );
};

const createStyles = () => StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  contentContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  text: { fontSize: 18, fontWeight: 'bold', color: '#333' },

  tabBarContainer: {
    flexDirection: 'row',
    height: 80,
    backgroundColor: palette.whiteColor,
    boxShadow: [
      {
        offsetX: 0,
        offsetY: -4,
        blurRadius: '25px',
        spreadDistance: '0px',
        color: 'rgba(0,0,0,0.2)',
        inset: false,
      },
    ],
  },
  tabButtonWrapper: {
    flex: 1,
  },
  tabButton: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  icon: { width: 40, height: 30, marginBottom: 4 },
  label: { fontSize: 12, fontFamily: fonts.semibold() },
  unreadMessages: {
    backgroundColor: "#159E5E",
    height: 20,
    borderRadius:50,
    aspectRatio: 1,
    position: "absolute",
    top: -6,
    right: -3,
    alignItems: "center",
    justifyContent: "center"
  },
  unreadText: {
    color: palette.whiteColor,
    fontSize: 11,
    fontFamily: "Inter-SemiBold"
  }
});

export default TabNavigator;
