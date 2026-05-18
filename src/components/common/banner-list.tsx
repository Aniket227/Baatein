import { useNavigation } from '@react-navigation/core';
import React, { useEffect } from 'react';
import { Image, StyleSheet, TouchableOpacity, View } from 'react-native';
import Carousel from 'react-native-snap-carousel';
import { useDispatch, useSelector } from 'react-redux';
// import { BannerInfo, changeBannerClickLimit } from '../../redux/actions';

import { RootState } from '../../store';
import {
  buyStarsLogService,
  BUY_PLAYER_PAGE_NAME,
  CLICK_EVENT,
  EVENT_KEY,
  FANTASY_HOME_PAGE_NAME,
  SIDE_MENU_CONTENT_NAME,
  CLOSE_CLICK_EVENT,
  HOMEPAGE_POPUP_BANNER_SHOWN,
  HOMEPAGE_POPUP_BANNER_CLICK,
} from '../../services/analyticsService';
import { getAppTypeEventName, handleBannerRedirection } from '../../utils/common';
import { scaleWidth } from '../../utils/normalize-styles';
import { SCREEN_HEIGHT, SCREEN_WIDTH, WINDOW_WIDTH } from '../constants/Constants';
import FastImage from '@d11/react-native-fast-image';
import { ImageConstants } from '../../constants/image-constants';
import { isEmpty } from 'lodash';
import { BannerInfo } from '../../types/banners';

interface IBannerList {
  carouselRef: React.MutableRefObject<Carousel<BannerInfo> | undefined>;
  banners: BannerInfo[];
  isMatchTab: boolean;
  isNewNavigation?: boolean;
  isHomepageBanner?: boolean;
  toggleBanner?: () => void
}

export const BannerList: React.FC<IBannerList> = React.memo((props: IBannerList) => {
  let timeout: NodeJS.Timeout | undefined;
  const navigation = useNavigation();
  const { banners, isMatchTab, carouselRef, isNewNavigation = false, isHomepageBanner = false, toggleBanner } = props;
  const { bannerImageStyle, marketImageStyle, marketNewNavigationStyle, hpBannerImageStyle, crossMainContainer, crossContainer, crossText } = styles;
  const { lobbyBannerAutoScrollTimeInterval, lobbyBannerShouldAutoScroll } = useSelector((state: RootState) => state.appConfig);
  const homepageBannerLimit = useSelector((state: RootState) => state.remoteConfig.homepageBannerLimit);
  const homepageBanners = useSelector((state: RootState) => state.homeBanner?.homepageBanners) || [];
  const clickLimitLeft = useSelector((state: RootState) => state.user.clickLimitLeft)

  const dispatch = useDispatch();

  const snapToFirstIndex = () => {
    carouselRef?.current?.snapToItem(0, true);
  };

  const onSnapToItem = (slideIndex: number) => {
    clearTimeout(timeout);
    if (slideIndex === banners.length - 1 && carouselRef?.current) {
      timeout = setTimeout(snapToFirstIndex, lobbyBannerAutoScrollTimeInterval * 1000);
    }
  };
  const handleBannerClick = (
    redirectionURL: string,
    bannerName: string,
    index: number,
    leaderboardWebUrl: string,
    leaderboardHeaderName: string,
    isHomepageBanner: boolean,
    id: number
  ) => {
    const url: string = redirectionURL || '';

    handleBannerRedirection(url, navigation, leaderboardWebUrl, leaderboardHeaderName);
    // When a user clicks on home banner
    if(isHomepageBanner){
      toggleBanner()
    //   dispatch(changeBannerClickLimit(id, clickLimitLeft))
      buyStarsLogService(HOMEPAGE_POPUP_BANNER_CLICK, {
        [EVENT_KEY.BANNER_ID]: id,
      [EVENT_KEY.BANNER_NAME]: bannerName,
      });
    }else{
      buyStarsLogService(CLICK_EVENT, {
        [EVENT_KEY.PAGE_NAME_KEY]: isMatchTab ? FANTASY_HOME_PAGE_NAME : BUY_PLAYER_PAGE_NAME,
        [EVENT_KEY.WIDGET_NAME_KEY]: SIDE_MENU_CONTENT_NAME.LOBBY_BANNER,
        [EVENT_KEY.CONTENT_NAME_KEY]: bannerName,
        [EVENT_KEY.CONTENT_POSITION_KEY]: index + 1,
        [EVENT_KEY.APP_TYPE_KEY]: getAppTypeEventName(),
      });
    }
  };

  const renderBanner = ({ item }: { item: BannerInfo }) => {
    const { imageUrl, name, position, redirectionUrl, leaderboardUrl, leaderboardHeaderName, id } = item;

    const handleHomepageClick = () => {
      buyStarsLogService(CLOSE_CLICK_EVENT, {
        [EVENT_KEY.BANNER_ID]: id,
        [EVENT_KEY.BANNER_NAME]: name,
      });
      toggleBanner()
    //   dispatch(changeBannerClickLimit(id, homepageBannerLimit));
    }

    return (
      <TouchableOpacity
        onPress={() => handleBannerClick(redirectionUrl, name, position, leaderboardUrl, leaderboardHeaderName, isHomepageBanner, id)}
        style={lobbyBannerShouldAutoScroll ? isHomepageBanner ? hpBannerImageStyle : bannerImageStyle : {}}
      > 
        
        {isHomepageBanner ?
        <>
          <FastImage source={{ uri: imageUrl }} style={isNewNavigation ? marketNewNavigationStyle : marketImageStyle} /> 
          <TouchableOpacity style={crossMainContainer} onPress={handleHomepageClick}>
            <View style={crossContainer}>
              <Image source={ImageConstants.CROSS_ICON} style={crossText} />
            </View>
          </TouchableOpacity>
          </>
        : 
        <FastImage source={{ uri: imageUrl }} style={isNewNavigation ? marketNewNavigationStyle : marketImageStyle} />
        }
      </TouchableOpacity>
    );
  };

  useEffect(() => {
    if(isHomepageBanner && !isEmpty(homepageBanners)){
      buyStarsLogService(HOMEPAGE_POPUP_BANNER_SHOWN, {
        [EVENT_KEY.BANNER_ID]: banners[0].id,
      [EVENT_KEY.BANNER_NAME]: banners[0].name,
      });
    }
  }, [isHomepageBanner])


  return (
    <Carousel
      ref={carouselRef}
      activeSlideAlignment={'center'}
      lockScrollWhileSnapping
      decelerationRate={0.5}
      loopClonesPerSide={banners?.length || 0}
      data={banners || []}
      itemWidth={WINDOW_WIDTH - scaleWidth(40)}
      keyExtractor={(_, index) => `banner#${index}`}
      scrollEnabled={banners?.length > 1}
      sliderWidth={WINDOW_WIDTH}
      renderItem={renderBanner}
      enableSnap
      autoplay={lobbyBannerShouldAutoScroll}
      autoplayDelay={lobbyBannerAutoScrollTimeInterval}
      onSnapToItem={onSnapToItem}
    />
  );
});

const styles = StyleSheet.create({
    bannerImageStyle: {
      width: SCREEN_WIDTH - scaleWidth(32),
    },
    hpBannerImageStyle: {
      width: SCREEN_WIDTH * 0.96,
      alignSelf: 'center'
    },
    fangameImage: {
      alignSelf: 'flex-end',
      height: 12,
      marginLeft: 3,
      width: 184,
      marginTop: 4,
    },
    marketImageStyle: {
      aspectRatio: 328 / 102,
      borderRadius: 6,
      width: '100%',
      //aspect ration ImageWidth/ImageHeight
    },
    marketNewNavigationStyle: {
      aspectRatio: 300 / 50,
      borderRadius: 4,
      width: '100%',
    },
    crossMainContainer: {
      width: "15%",
      height: '100%',
      position: 'absolute',
      right: 0,
      alignItems: 'center',
      alignSelf: 'center',
      zIndex: 100
    },
    crossContainer: {
      width: 34,
      height: 34,
      borderRadius: 17,
      marginTop: 16,
      backgroundColor: 'rgba(0,0,0,0.4)',
      justifyContent: 'center',
      alignItems: 'center',
    },
    crossText: {
      width: 12,
      height: 9,
      tintColor: 'white'
    },
    psMarketNewNavigationStyle: {
      height: SCREEN_HEIGHT * 0.7,
      width: '100%',
      zIndex: 1000,
    },
  });
