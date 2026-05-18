import { StyleSheet } from 'react-native';
import { AppColors } from '../../theme/colors';
import { FONT_WEIGHT, Typography } from '../../theme/typography';

const styles = StyleSheet.create({
  backButtonContainerStyle: { flexDirection: 'column' },
  backButtonStyle: { height: 21, width: 12 },
  containerStyle: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 16,
    backgroundColor: AppColors.text,
  },
  drawerIconStyle: {
    width: 19,
    height: 18,
  },
  containerCenterStyle: {
    justifyContent: 'center',
  },

  containerSpaceBetweenStyle: {
    justifyContent: 'space-between',
  },
  shadowEffectStyle: {
    shadowColor: AppColors.palette.blackColor,
    shadowOpacity: 0.1,
    shadowOffset: { width: 0, height: 0.5 },
    elevation: 5,
    marginBottom: 2,
  },
  starIconStyle: { height: 22, width: 24 },
  startIconContainerStyle: { flexDirection: 'column' },
  titleContainer: {
    flexDirection: 'column',
    alignItems: 'center',
  },
  titleTextStyle: {
    fontFamily: Typography.interSemiBold,
    fontWeight: FONT_WEIGHT.SEMI_BOLD,
    color: AppColors.text,
    lineHeight: 20,
    fontSize: 18,
  },
});

export default styles;
