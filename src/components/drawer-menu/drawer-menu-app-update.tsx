import { StackActions, useFocusEffect, useNavigation } from '@react-navigation/core';
import { ImageBackground, StyleSheet, Text, View } from 'react-native';
import { ImageConstants } from '../../constants/image-constants';
import { ROUTE_NAMES } from '../../navigation/constants';
import {
  CLICK_EVENT,
  EVENT_KEY,
  SIDE_MENU_CONTENT_NAME,
  SIDE_MENU_PAGE_NAME,
  SIDE_MENU_WIDGET_NAME,
  buyStarsLogService,
} from '../../services/analyticsService';
import { GetAPkUpdator } from '../../utils/app-update-utility.ts';
import { ActivityIndicator } from '../common/activity-indicator';
import { useTranslation } from 'react-i18next';
import { STATUS_BAR_HEIGHT, WINDOW_HEIGHT } from '../constants/Constants';
import { isAndroid } from '../../utils/common';

export const DrawerMenuAppUpdate = () => {
  const { t } = useTranslation();
  const { DARK_BACKGROUND } = ImageConstants;
  const navigation = useNavigation();

  useFocusEffect(() => {
    // When user clicks on logout from Hamburger Menu
    buyStarsLogService(CLICK_EVENT, {
      [EVENT_KEY.PAGE_NAME_KEY]: SIDE_MENU_PAGE_NAME,
      [EVENT_KEY.WIDGET_NAME_KEY]: SIDE_MENU_WIDGET_NAME,
      [EVENT_KEY.CONTENT_NAME_KEY]: SIDE_MENU_CONTENT_NAME.APP_UPDATE,
    });
    GetAPkUpdator.checkUpdate(true);
    setTimeout(() => {
      StackActions.pop(1);
      navigation.navigate(ROUTE_NAMES.TAB_NAVIGATOR);
    }, 2000);
  });

  return (
    <ImageBackground source={DARK_BACKGROUND} style={appUpdatestyles.backgroundImageContainerStyle}>
      <View style={appUpdatestyles.containerStyle}>
        <ActivityIndicator isLoaderActive={true} />
        <Text style={appUpdatestyles.textStyle}>{t('downloading_app')}</Text>
        <Text style={appUpdatestyles.textDescriptionStyle}>{t('download_notify')}</Text>
      </View>
    </ImageBackground>
  );
};

const appUpdatestyles = StyleSheet.create({
  containerStyle: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center"
  },
  textStyle: {
    color: "white",
    paddingTop: 100,
    fontSize: 12
  },
  textDescriptionStyle: {
    color: "white",
    paddingTop: 5,
    fontSize: 12
  },
  backgroundImageContainerStyle: {
    height: WINDOW_HEIGHT,
    justifyContent: 'space-between',
    paddingTop: isAndroid() ? STATUS_BAR_HEIGHT - 20 : STATUS_BAR_HEIGHT - 10,
  },
})