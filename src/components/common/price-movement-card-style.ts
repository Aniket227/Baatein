/*Platform Import*/
import { StyleSheet } from 'react-native';
import { FONT_WEIGHT, Typography } from '../../theme/typography';

const styles = StyleSheet.create({
  percentContainerStyle: {
    flexDirection: 'row',
    alignItems: 'center',
  },

  totalAmountFontStyle: {
    fontFamily: Typography.interBlack,
    fontWeight: FONT_WEIGHT.BOLD,
  },

  percentageTextStyle: {
    fontFamily: Typography.interSemiBold,
    fontSize: 14,
    fontWeight: FONT_WEIGHT.SEMI_BOLD,
    lineHeight: 24,
  },

  flexDirectionRowStyle: {
    flexDirection: 'row',
    alignItems: 'center',
  },

  flexDirectionColumnStyle: {
    flexDirection: 'column',
  },

  totalAmountContainerStyle: {
    flexDirection: 'row',
  },

  totalAmountRupeeStyle: {
    fontFamily: Typography.interRegular,
    fontWeight: FONT_WEIGHT.NORMAL,
  },

  upDownIconBigStyle: {
    height: 6,
    width: 8,
    justifyContent: 'center',
    alignSelf: 'center',
  },

  upDownIconSmallStyle: {
    height: 4,
    width: 7,
    justifyContent: 'center',
    alignSelf: 'center',
  },
});

export default styles;
