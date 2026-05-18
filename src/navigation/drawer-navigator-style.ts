import { StyleSheet } from 'react-native';

import { AppColors } from '../theme/colors';
import { FONT_WEIGHT, Typography } from '../theme/typography';

const styles = StyleSheet.create({
  screenContainerStyle: {
    flex: 1,
  },
  drawerLabelStyle: {
    marginLeft: -18,
    fontSize: 12,
    lineHeight: 18,
    fontFamily: Typography.madaSemiBold,
    fontWeight: FONT_WEIGHT.SEMI_BOLD,
    color: AppColors.palette.whiteColor,
  },
  headerTextStyle: {
    color: AppColors.palette.quickSilverColor,
    fontFamily: Typography.interSemiBold,
    fontSize: 18,
    fontWeight: FONT_WEIGHT.SEMI_BOLD,
    lineHeight: 21,
  },

  drawerHeaderStyle: {
    backgroundColor: AppColors.palette.whiteBackgroundColor,
    borderTopRightRadius: 12,
    borderBottomRightRadius: 12,
  },

  drawerSelectedItemStyle: {
    marginLeft: 0,
    marginRight: 0,
    paddingLeft: 10,
  },

  onFocus: {
    fontWeight: FONT_WEIGHT.BOLD,
  },

  onBlur: {
    fontWeight: FONT_WEIGHT.NORMAL,
  },

  iconStyle: {
    height: 18,
    width: 19,
  },

  profileIconStyle: {
    height: 19,
    width: 19,
  },

  myOrderIconStyle: {
    height: 13,
    width: 18,
    tintColor: AppColors.palette.blackColor
  },

  accountBalanceIconStyle: {
    height: 19,
    width: 19,
  },

  portfolioIconStyle: {
    height: 18,
    width: 20,
  },

  howToPlayIconStyle: {
    height: 24,
    width: 20,
    marginRight: 20
  },

  helpCenterIconStyle: {
    height: 28,
    width: 20,
  },

  contactIconStyle: {
    height: 24,
    width: 20,
  },

  aboutIconStyle: {
    height: 19,
    width: 20,
  },

  developerOptionsIconStyle: {
    height: 20,
    width: 20,
  },

  logoutIconStyle: {
    height: 19,
    width: 20,
    marginLeft: 2,
  },
});

export default styles;
