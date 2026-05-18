import { StyleSheet } from 'react-native';
import { WINDOW_WIDTH } from '../../../components/constants/Constants';
import { AppColors } from '../../../theme/colors';
import { palette } from '../../../theme/palette';
import { FONT_WEIGHT } from '../../../theme/typography';
import { scale360Width } from '../../../utils/normalize-styles';

export const styles = StyleSheet.create({

  userInfoContainer: {
    // paddingTop: scale360Width(20),
    height: 'auto',
  },
  roundState: {
    alignSelf: 'center',
    justifyContent: 'center',
    alignItems: 'center',
  },
  roundStateText: {
    fontSize: 14,
    color: AppColors.palette.whiteColor,
    fontWeight: FONT_WEIGHT.SEMI_BOLD,
  },
  capVCContainer: {
    alignSelf: 'center',
    justifyContent: 'center',
    alignItems: 'center'
    // height: scale360Width(75)
  },
  capVCText: {
    fontSize: 16,
    color: AppColors.palette.whiteColor,
    fontWeight: FONT_WEIGHT.BOLD,
    alignSelf: 'center',
  },
  userCardContainer: {
    alignSelf: 'center',
    justifyContent: 'space-between',
  },
  progressContainer: {
    alignSelf: 'center',
    justifyContent: 'center',
    alignItems: 'center',
    height: scale360Width(50)
  },
  statNotContainer: {
    alignSelf: 'center',
    justifyContent: 'center',
    alignItems: 'center',
  },
  noStatText: {
    fontSize: 13,
    fontWeight: FONT_WEIGHT.BOLD,
    textAlign: 'center'
  },
  capTextContatiner: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingTop: scale360Width(1)
  },
  multiplierContainer: {
    flexDirection: 'row',
    height: scale360Width(72),
    width: WINDOW_WIDTH
  },
  multiplierIndividialContainer: {
    flex: 1,
    justifyContent: 'space-around',
    alignItems: 'center',
  },
  multiplierIndividialInnerContainer: {
    justifyContent: 'space-around',
    alignItems: 'center',
  },
  multiplierTextContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  captainChip: {
    height: scale360Width(35),
    width: scale360Width(35),
    borderRadius: scale360Width(17.5)
  },
  multiplierIcon: {
    height: scale360Width(11),
    width: scale360Width(11)
  },
  captainChipText: {
    fontSize: 12.5
  },
  multiplierText: {
    fontSize: 17,
    fontWeight: FONT_WEIGHT.MEDIUM,
    color: '#FEE897',
    paddingHorizontal: scale360Width(5)
  },
  scoreWheelsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between'
  },
  scoreWheelIndividialContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center'
  },
  scoreWheenBg: {
    height: scale360Width(43),
    width: scale360Width(72),
    justifyContent: 'center',
    alignItems: 'center'
  },
  scoreWheelText: {
    fontSize: 21,
    fontWeight: FONT_WEIGHT.BOLD,
    color: palette.whiteColor
  },
  scoreWheelSmall: {
    fontSize: 10
  }
});
