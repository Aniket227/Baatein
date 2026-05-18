import { useNavigation } from '@react-navigation/core';
import { isEmpty } from 'lodash';
import React, { useMemo } from 'react';
import { StyleSheet, TouchableOpacity } from 'react-native';
import FastImage from '@d11/react-native-fast-image';
import {
  BUY_PLAYER_PAGE_NAME,
  buyStarsLogService,
  CLICK_EVENT,
  EVENT_KEY,
  SIDE_MENU_CONTENT_NAME,
} from '../../services/analyticsService';
import { getAppTypeEventName, handleBannerRedirection } from '../../utils/common';
import { SCREEN_HEIGHT } from '../constants/Constants';
import { BannerInfo } from '../../types/banners';

interface IPSBanner {
  banners?: BannerInfo[]
}

export const PSBanner: React.FC<IPSBanner> = (props: IPSBanner) => {
  const navigation = useNavigation();
  const { banners = [] } = props;

  if (isEmpty(banners) || !banners[0]) {
    return null;
  }

  const handleBannerClick = (
    redirectionURL: string,
    bannerName: string,
    index: number,
    leaderboardWebUrl: string,
    leaderboardHeaderName: string,
  ) => {
    const url: string = redirectionURL || '';

    handleBannerRedirection(url, navigation, leaderboardWebUrl, leaderboardHeaderName);
    buyStarsLogService(CLICK_EVENT, {
      [EVENT_KEY.PAGE_NAME_KEY]: BUY_PLAYER_PAGE_NAME,
      [EVENT_KEY.WIDGET_NAME_KEY]: SIDE_MENU_CONTENT_NAME.LOBBY_BANNER,
      [EVENT_KEY.CONTENT_NAME_KEY]: bannerName,
      [EVENT_KEY.CONTENT_POSITION_KEY]: index + 1,
      [EVENT_KEY.APP_TYPE_KEY]: getAppTypeEventName(),
    });
  };

  const { imageUrl, name, position, redirectionUrl, leaderboardUrl, leaderboardHeaderName } = banners[0];

  if (!imageUrl) {
    return null;
  }

  const memoizedImageSource = useMemo(() => {
    return { uri: imageUrl }
  }, [imageUrl]); 

  return (
    <TouchableOpacity
      onPress={() => handleBannerClick(redirectionUrl, name, position, leaderboardUrl, leaderboardHeaderName)}>
      <FastImage
        source={memoizedImageSource}
        resizeMode='contain'
        style={styles.psMarketNewNavigationStyle}
      />
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
    psMarketNewNavigationStyle: {
        height: SCREEN_HEIGHT * 0.7,
        width: '100%',
        zIndex: 1000,
      },
});
