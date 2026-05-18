import { StyleSheet, View } from 'react-native';

import { GradientWrapper } from '../../components/common/gradient-wrapper';

import { isEmpty } from 'lodash';
import { useSelector } from 'react-redux';
import { PSBanner } from '../../components/common/banner-ps';
import { TabsV2 } from '../../components/common/Tabs/tabsv2';
import { isPlaystoreApp, SCREEN_HEIGHT } from '../../components/constants/Constants';
import { RootState } from '../../store';
import { HCAllContestsScreen } from './hc-all-contest-screen';
import { HCMyContestsScreen } from './hc-my-contest-screen';
import { AppColors } from '../../theme/colors';
import { JSX } from 'react';


export enum HCTabNames {
  ALL_CONTESTS = 'ALL_CONTESTS',
  MY_CONTESTS = 'My_CONTESTS',
}
export const HC_ROUTE: {
  key: HCTabNames;
  title: string;
}[] = [
    { key: HCTabNames.ALL_CONTESTS, title: 'ALL CONTESTS' },
    { key: HCTabNames.MY_CONTESTS, title: 'MY CONTESTS' },
  ];

export const HandCricketLobby = () => {

  const psHCBanners = useSelector((state: RootState) => state.homeBanner?.psHCBanners);

  const renderScene: ({
    route,
  }: {
    route: {
      key: string;
      title: string;
    };
  }) => JSX.Element | null = ({ route }) => {
    switch (route.key) {
      case HCTabNames.ALL_CONTESTS:
        return <HCAllContestsScreen />;
      case HCTabNames.MY_CONTESTS:
        return <HCMyContestsScreen />;
      default:
        return null;
    }
  };

  //TODO get ftue video

  return (
    !isPlaystoreApp ?
      <GradientWrapper>
        <>
          <View style={styles.tabContainerStyle}>
            <TabsV2
              renderScene={renderScene}
              routes={HC_ROUTE}
              swipeEnabled={false}
            />
          </View>
        </>
      </GradientWrapper>
      :
      !isEmpty(psHCBanners) ?
        <View style={styles.psBannerContainer}>
          <PSBanner banners={psHCBanners} />
        </View>
        : null
  );
};

const styles = StyleSheet.create({
  tabContainerStyle: {
    flex: 1,
    backgroundColor: AppColors.palette.whiteLilacColor
  },
  psBannerContainer: { width: "100%", height: SCREEN_HEIGHT*0.70}
});
