import { StyleSheet } from 'react-native';
import { WINDOW_HEIGHT, WINDOW_WIDTH } from '../../../components/constants/Constants';
import { palette } from '../../../theme/palette';
import { AppColors } from '../../../theme/colors';
import { FONT_WEIGHT, Typography } from '../../../theme/typography';
import { scale360Width } from '../../../utils/normalize-styles';
export const styles = StyleSheet.create({
  exitTextContainerStyle: {
    borderBottomColor: '#D6B4FF',
    borderBottomWidth: 1,
    width: 30,

    position: 'absolute',
    bottom: 20,
    left: 20,
    zIndex: 1,
  },
  exitTextStyle: {
    fontSize: 14,
    color: '#D6B4FF',
    fontWeight: FONT_WEIGHT.SEMI_BOLD,
    paddingBottom: 3
  },
  tableContainerStyle: {
    height: "100%",
    width: "100%",
    paddingTop: 20
  },
  gamePlayIssuePopupContainer: {
    justifyContent: 'center',
    alignItems: 'center',
    top: WINDOW_HEIGHT / 2 - 175,
    position: 'absolute',
    zIndex: 10,
    left: WINDOW_WIDTH / 2 - 150
  },
  findingTableContainer: {
    backgroundColor: AppColors.palette.trumpCardPlayerSelectionItemBackgroundOdd,
    borderColor: AppColors.palette.trumpCardPlayerSelectionMinusText,
    borderWidth: 1,
    borderRadius: 10
  },
  findingTableTextStyle: {
    marginHorizontal: 42,
    marginVertical: 30,
    color: AppColors.palette.whiteColor,
    fontSize: 14,
    fontFamily: Typography.interMedium,
    fontWeight: FONT_WEIGHT.MEDIUM
  },
  containerStyle: {
    backgroundColor: palette.transparent,
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  floatingContainer: {
    position: 'absolute',
    zIndex: 1,
    justifyContent: 'space-between',
    width: WINDOW_WIDTH,
    padding: 10,
    flexDirection: 'row',
    alignItems: 'center',
    top: 10,
    left: 4
  },
  exitIconStyle: {
    height: 18,
    width: 18,
  },
  exitContainerStyle: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  positionStyle: {
    position: 'absolute',
    right: "2%",
    top: "2%"
  },
  bottomSecondContainer: {position: 'absolute', bottom: scale360Width(38), left: scale360Width(14)},
  bottomSecondContainerExtraHeight: {bottom: scale360Width(98)},
  emptyContainer: {},
  soundStyle: {width: 26, height: 30},
});