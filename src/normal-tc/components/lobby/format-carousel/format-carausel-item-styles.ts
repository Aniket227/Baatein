import { StyleSheet } from 'react-native';
import { palette } from '../../../../theme/palette';
import { FONT_WEIGHT } from '../../../../theme/typography';

export const styles = StyleSheet.create({
  formatCarouselItemCommonStyle: {
    justifyContent: 'space-between',
    borderRadius: 4,
    elevation: 5,
    height: 55,
    marginHorizontal: 5,
    backgroundColor: palette.whiteColor,
  },
  formatCarouselSelectedItemStyle: {
    backgroundColor: palette.selectedFormatBackground,
  },
  formatCarouselItemIconStyle: {
    height: 40,
    width: 55,
  },
  formatCarouselItemTextStyle: {
    fontSize: 14,
    fontWeight: FONT_WEIGHT.MEDIUM,
    color: palette.blackColor,
  },
  formatCarouselItemDeckStyle: {
    fontSize: 12,
    fontWeight: FONT_WEIGHT.NORMAL,
    color: palette.blackColor,
  },
  formatItemTouchableStyle: {
    flexDirection: 'row',
    alignItems: 'center',
    height: '100%',
  },
});
