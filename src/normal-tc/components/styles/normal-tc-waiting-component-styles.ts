import { StyleSheet } from 'react-native';
import { AppColors } from '../../../theme/colors';
import { palette } from '../../../theme/palette';
import { FONT_WEIGHT } from '../../../theme/typography';
import { SCREEN_HEIGHT, SCREEN_WIDTH, WINDOW_WIDTH } from '../../../components/constants/Constants';

export const styles = StyleSheet.create({
  container: {
    width: SCREEN_WIDTH,
    height: SCREEN_HEIGHT,
    justifyContent: 'space-around',
    alignItems: 'center',
  },
  abandonedContainer: {
  },
  actionButtonContainer: {
    flexDirection: 'row',
    backgroundColor: AppColors.palette.transparent,
    marginTop: "12%",
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  exitButtonContainer: {
    flexDirection: 'row',
    backgroundColor: AppColors.palette.transparent,
    marginTop: "12%",
    alignItems: 'center',
    justifyContent: 'center',
  },
  touchableOpacityStyle: {
    marginTop: 10,
    flex: 1,
  },
  rejoinContainer: {
    backgroundColor: AppColors.palette.greenBadgeColor,
    paddingVertical: 8,
    paddingHorizontal: 4,
    alignSelf: 'center',
    justifyContent: 'center',
    borderRadius: 4,
    width: '90%',
  },
  joinStyle: {
    color: AppColors.palette.whiteColor,
    fontWeight: FONT_WEIGHT.SEMI_BOLD,
    fontSize: 12,
    alignSelf: 'center',
  },
  leaveTableText: {
    marginBottom: 8,
    color: AppColors.palette.whiteColor,
    fontSize: 16,
    fontWeight: FONT_WEIGHT.SEMI_BOLD,
    textAlign: 'center',
  },
  searchingText: {
    fontSize: 16,
    fontWeight: FONT_WEIGHT.BOLD,
    color: palette.whiteColor,
    textAlign: 'center',
    lineHeight: 20,
  },
  readyText: {
    fontSize: 12,
    fontWeight: FONT_WEIGHT.MEDIUM,
    color: palette.whiteColor,
    marginTop: 29,
    textAlign: 'center',
    marginBottom: 5
  },
  proContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    width: WINDOW_WIDTH * 0.9,    
    marginBottom: 50
  },
  proTextContainer: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 5,
    borderBottomLeftRadius: 8,
    borderTopLeftRadius:  8,
    height: '100%',
  },
  proSubTextContainer: {
    flex: 3,
    padding: 5,
    borderTopRightRadius: 8,
    borderBottomRightRadius: 8,
    paddingLeft: 20
  },
  proText: {
    fontSize: 11,
    fontWeight: FONT_WEIGHT.SEMI_BOLD,
    color: '#FFF0AD',
    textAlign: 'left',
    paddingLeft: 5
  },
  proSubText: {
    fontSize: 13,
    fontWeight: FONT_WEIGHT.SEMI_BOLD,
    color: palette.whiteColor,
    textAlign: 'left',
  },
  timerStyle: {
    fontSize: 24,
    fontWeight: FONT_WEIGHT.BOLD,
    alignSelf: 'center',
    color: palette.whiteColor,
  },
  timerNativeStyle: {
    height: 70,
    width: SCREEN_WIDTH,
    alignSelf: 'center',
  },
  trumpCardsBigIcon: {
    width: 238,
    height: 195,
  },
  tipBulbIcon:{
    width: 14,
    height: 20
  }
});
