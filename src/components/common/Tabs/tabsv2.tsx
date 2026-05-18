import React, { useEffect, useState, useTransition } from 'react';
import { StyleSheet, Text, TouchableOpacity } from 'react-native';
import { TabBar, TabView } from 'react-native-tab-view';

import { AppColors } from '../../../theme/colors';
import { FONT_WEIGHT, Typography } from '../../../theme/typography';
import { WINDOW_WIDTH } from '../../constants/Constants';
import { Shimmer } from '../native/shimmer';

interface ITabsV2 {
  handleIndexChange?: any;
  routes: {
    key: any;
    title: string;
  }[];
  renderScene: ({
    route,
  }: {
    route: { key: string; title: string };
  }) => JSX.Element | null | React.JSX.Element | undefined;
  showTabBarShimmer?: boolean;
  swipeEnabled?: boolean;
  tabBarPosition?: boolean;
  defaultIndex?: number;
  tabContainerStyle?: any;
  labelStyleWithImageBackground?: any;
  imageBackgroundSource?: any;
  renderImageBackround?: any;
  renderImageBackgroundKeys?: any;
  routeDataCount?: any;
  initialLayout?: any;
  tabViewHeight?: any;
  renderTabBar?: any;
  tabBarFooter?: any;
  renderLabel?: any;
  fontSize?: any;
  lazy?: boolean;
  isContactUs?: boolean;
  sceneMap?: any;
}

export const TabsV2: React.FC<ITabsV2> = (props: ITabsV2) => {
  const {
    handleIndexChange: handleIndexChangeProp = (index: number) => { },
    routes,
    renderScene,
    showTabBarShimmer = false,
    swipeEnabled = true,
    defaultIndex = -1,
    tabViewHeight,
    fontSize,
    renderTabBar: renderTabBarProp,
    renderLabel,
    tabBarFooter,
    lazy = true,
    isContactUs = false,
    sceneMap = null
  } = props;

  const [currentIndex, setIndex] = useState(defaultIndex >= 0 ? defaultIndex : 0);
  const [inTransition, transition] = useTransition();
  const handleIndexChange = (key: string | number) => {
    let selectedIndex;
    if (typeof key === 'number') {
      selectedIndex = key;
    } else selectedIndex = routes.findIndex(route => route.key === key);
    transition(() => {
      setIndex(selectedIndex);
    });
    handleIndexChangeProp(selectedIndex);
  };

  useEffect(() => {
    if (defaultIndex === 1 && isContactUs) {
      handleIndexChange('MY_TICKETS');
    }
  }, [defaultIndex, isContactUs]);

  const renderTabBarItem = (props: any) => {
    const { route, navigationState } = props;
    const { title, key } = route;
    const { routes, index } = navigationState;
    const isFocused = routes[index]?.key === key;
    const child = renderLabel
      ? renderLabel({ route: route, focused: isFocused })
      : title;
    return (
      <TouchableOpacity
        onPress={() => handleIndexChange(key)}
        style={[
          {
            ...styles.tabBarButtonContainerStyle,
            width: WINDOW_WIDTH / routes.length,
          },
          tabViewHeight ? { height: tabViewHeight } : {},
          isFocused ? styles.indicatorStyle : {},
        ]}>
        <Text
          adjustsFontSizeToFit={true}
          numberOfLines={
            title.length > 10 && title.split(' ').length > 1 ? 2 : 1
          }
          style={[
            isFocused
              ? styles.tabBarButtonTextFocussedStyle
              : styles.tabBarButtonTextBlurredStyle,
            title.length <= 10 && title.split(' ').length === 1
              ? { fontSize: 12 }
              : {},
            fontSize ? { fontSize: fontSize } : {},
          ]}>
          {child}
        </Text>
      </TouchableOpacity>
    );
  };

  const renderTabBar = (props: any) => {
    const footerToTabBar = tabBarFooter ? tabBarFooter() : null;

    return showTabBarShimmer ? (
      <Shimmer style={styles.tabViewStyle} visible={false} />
    ) : (
      <>
        <TabBar
          {...props}
          style={styles.tabViewStyle}
          indicatorStyle={{
            ...styles.tabIndicatorStyle,
          }}
          indicatorContainerStyle={styles.tabIndicatorContainerStyle}
          contentContainerStyle={[
            styles.tabContentContainerStyle,
            tabViewHeight ? { height: tabViewHeight } : {},
          ]}
          renderTabBarItem={renderTabBarItem}
        />
        {footerToTabBar}
      </>
    );
  };



  return (
    <TabView
      renderScene={sceneMap || renderScene}
      lazy={lazy}
      navigationState={{ index: currentIndex, routes }}
      onIndexChange={handleIndexChange}
      renderTabBar={renderTabBarProp || renderTabBar}
      swipeEnabled={swipeEnabled}
    />
  );
};

const styles = StyleSheet.create({
  tabBarButtonContainerStyle: {
    height: 28,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabBarButtonTextFocussedStyle: {
    fontFamily: Typography.interMedium,
    fontSize: 14,
    fontWeight: FONT_WEIGHT.BOLD,
    textAlign: 'center',
    color: AppColors.palette.dodgerBlue,
  },
  tabBarButtonTextBlurredStyle: {
    color: AppColors.palette.quickSilverColor,
    fontSize: 14,
    fontWeight: FONT_WEIGHT.BOLD,
    textAlign: 'center',
  },
  tabIndicatorContainerStyle: { marginBottom: 0 },
  tabContentContainerStyle: { marginTop: 1 },
  tabIndicatorStyle: {
    height: 0,
    width: 0,
  },
  tabViewStyle: {
    width: WINDOW_WIDTH,
    backgroundColor: AppColors.palette.dullGrey,
    paddingTop: 3
  },
  indicatorStyle: {
    borderBottomWidth: 2,
    borderBottomColor: AppColors.palette.dodgerBlue,
  },
});
