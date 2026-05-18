import { StyleSheet } from 'react-native';
import { AppColors } from '../../../theme/colors';
import { palette } from '../../../theme/palette';
import { FONT_WEIGHT, Typography } from '../../../theme/typography';
import { scale360Width } from '../../../utils/normalize-styles';

export const styles = StyleSheet.create({
  outerContainer: {
    width: scale360Width(180),
    marginHorizontal: scale360Width(10),
    justifyContent: 'center',
    alignItems: 'center'
  },
  playerCardContainerStyle: {
    height: scale360Width(248),
    width: scale360Width(185),
    borderRadius: scale360Width(10),
    justifyContent: 'space-around',
    alignItems: 'center'
  },
  boxContainer: {
    flexWrap: 'wrap',
    flexDirection: 'row',
    justifyContent: 'center',
  },
  containerStyle: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  playerIconStyleSmall: {
    height: scale360Width(41),
    width: scale360Width(32)
  },
  playerIconStyleBig: {
    height: scale360Width(57),
    width: scale360Width(44)
  },
  playerIconStyleMedium: {
    height: scale360Width(57),
    width: scale360Width(44)
  },
  nameTextStyle: {
    width:"90%",
    flexWrap : "wrap",
    overflow: "hidden",
    color: AppColors.palette.whiteColor,
    fontFamily: Typography.bebasNeueRegulare,
    textAlign: 'center',
  },
  smallStyle: {
    height: scale360Width(40),
    width: scale360Width(55)
  },
  bigStyle: {
    height: scale360Width(45),
    width: scale360Width(75),
  },
  mediumStyle: {
    height: scale360Width(47),
    width: scale360Width(67)
  },
  statContainer: {
    borderRadius: scale360Width(7),
    borderWidth: scale360Width(2),
    marginHorizontal: scale360Width(1),
    marginVertical: scale360Width(1),
    alignItems: 'center',
    justifyContent: 'center',
    width: "100%"
  },
  statContainerInner: {
    borderRadius: scale360Width(3),
    borderWidth: scale360Width(2),
    borderColor: '#635c43',
    justifyContent: 'space-evenly',
    alignItems: 'center',
  },
  statStyles: {
    fontSize: 10,
    fontWeight: FONT_WEIGHT.SEMI_BOLD,
    color: palette.whiteColor,
    textAlign: 'center',
  },
  valueStyles: {
    fontSize: 18,
    fontWeight: FONT_WEIGHT.SEMI_BOLD,
    color: palette.whiteColor,
    textAlign: 'center',
  },
  statSelectedStyles: {
    fontSize: 10,
    fontWeight: FONT_WEIGHT.SEMI_BOLD,
    color: palette.blackColor,
    textAlign: 'center',
  },
  valueSelectedStyles: {
    fontSize: 18,
    fontWeight: FONT_WEIGHT.SEMI_BOLD,
    color: palette.blackColor,
    textAlign: 'center',
  },
  selectContainer: {
    flexDirection: 'row',
    width: "90%",
    justifyContent: 'space-around',
    marginTop: scale360Width(10)
  },
  radioButtonStyle: {
    height: scale360Width(32),
    width: scale360Width(32),
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: scale360Width(16)
  },
  radioButtonInnerStyle: {
    height: scale360Width(28),
    width: scale360Width(28),
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: scale360Width(14)
  },
  radioTextStyle: {
    fontSize: 13,
    color: AppColors.palette.whiteColor,
    fontWeight: FONT_WEIGHT.BOLD,
  },
  scoreTextStyle: {
    fontSize: 8,
    color: AppColors.palette.whiteColor,
    fontWeight: FONT_WEIGHT.BOLD,
    width: scale360Width(15),
    height: scale360Width(12),
    borderBottomLeftRadius: scale360Width(2),
    borderTopRightRadius: scale360Width(2),
    textAlign: 'center',
    position: 'absolute',
    right: 0,
    bottom: -1,
  },
  opacityStyle: {
    opacity: 0.8
  },
  emptyStyle: {}
});
