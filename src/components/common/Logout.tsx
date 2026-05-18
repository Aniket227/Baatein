import React, { useEffect } from 'react';
import { ImageBackground } from 'react-native';
import { ActivityIndicator } from './activity-indicator';
import { ImageConstants } from '../../constants/image-constants';
import styles from '../../screens/authScreens/login-screen-style';
import {
  CLICK_EVENT,
  EVENT_KEY,
  SIDE_MENU_CONTENT_NAME,
  SIDE_MENU_PAGE_NAME,
  SIDE_MENU_WIDGET_NAME,
  buyStarsLogService,
} from '../../services/analyticsService';
import { handleLogout } from '../../utils/common';

export const Logout = () => {
  const { DARK_BACKGROUND } = ImageConstants;
  const { backgroundImageContainerStyle } = styles;

  useEffect(() => {
    buyStarsLogService(CLICK_EVENT, {
      [EVENT_KEY.PAGE_NAME_KEY]: SIDE_MENU_PAGE_NAME,
      [EVENT_KEY.WIDGET_NAME_KEY]: SIDE_MENU_WIDGET_NAME,
      [EVENT_KEY.CONTENT_NAME_KEY]: SIDE_MENU_CONTENT_NAME.LOGOUT,
    });
    handleLogout().then(resp => {}).catch();
  }, [])

  return (
    <ImageBackground
      source={DARK_BACKGROUND}
      style={backgroundImageContainerStyle}>
      <ActivityIndicator isLoaderActive={true} />
    </ImageBackground>
  );
};
