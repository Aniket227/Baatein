import { StyleSheet } from 'react-native';
import { palette } from '../../../../../theme/palette';
import { FONT_WEIGHT } from '../../../../../theme/typography';

export const styles = StyleSheet.create({
  trumpContestCardContainerStyle: {
    height: 84,
    elevation: 5,
    width: '95%',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderRadius: 5,
    backgroundColor: palette.whiteColor,
    margin: 10,
    alignSelf: 'center',
  },
  upperContainerStyle: {
    elevation: 5,
    height: 56,
    paddingHorizontal: 10,
    flexDirection: 'row',
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  lowerContainerStyle: {
    width: '100%',
    height: 25,
    elevation: 5,
    paddingHorizontal: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderBottomLeftRadius: 5,
    borderBottomRightRadius: 5,
  },
  marketingContainerStyle: {
    justifyContent: 'center',
    height: 39,
    position: "absolute"
  },
  playerCountContainerStyle: {
    marginHorizontal: 8,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    height: 21,
    borderRadius: 10.5,
    marginTop: 2,
    backgroundColor: palette.trumpContestCardPlayerCountBackground,
  },
  onlineContainerStyle: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  categoryLabelTextStyle: {
    fontSize: 8,
    fontWeight: FONT_WEIGHT.NORMAL,
    color: palette.blackColor,
  },
  marketingTextContainerStyle: {
    fontSize: 10,
    fontWeight: FONT_WEIGHT.MEDIUM,
    color: palette.trumpContestCardMarketingTextColor,
  },
  marketingNumberContainerStyle: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  marketingNumberTextStyle: {
    fontSize: 12,
    fontWeight: FONT_WEIGHT.BOLD,
    color: palette.greyLabelColor,
    textAlign: 'right'
  },
  contestFormatTextStyle: {
    fontSize: 18,
    fontWeight: FONT_WEIGHT.SEMI_BOLD,
    color: palette.blackColor,
    textAlign: 'right'
  },
  contestStatusStyle: {
    fontSize: 12,
    fontWeight: FONT_WEIGHT.SEMI_BOLD,
    color: palette.blackColor,
  },
  contestStatusStyleWinnings: {
    fontSize: 22,
    fontWeight: FONT_WEIGHT.BOLD,
    color: palette.greenColor,
  },
  marketingNumberArrowStyle: {
    height: 10,
    width: 10,
    marginHorizontal: 5
  },
  playerCountTextStyle: {
    fontSize: 13,
    fontWeight: FONT_WEIGHT.BOLD,
    color: palette.blackColor,
    paddingHorizontal: 2
  },
  playerCountIconStyle: {
    width: 15,
    height: 15,
    backgroundColor: palette.transparent,
    alignSelf: 'center',
  },
  onlineIndicatorStyle: {
    backgroundColor: palette.emeraldApproxColor,
    borderRadius: 2,
    height: 4,
    width: 4,
  },
  onlineNumberStyle: {
    textAlign: 'center',
    paddingHorizontal: 2,
    color: palette.blackColor,
    fontSize: 10,
    fontWeight: '600'
  },
  onlineNumberRefundStyle: {
    color : palette.trumpMyContestStatusTextColor
  },
  onlineTextStyle: {
    fontSize: 8,
    fontWeight: FONT_WEIGHT.NORMAL,
    color: palette.blackColor,
    textAlign: 'center'
  },
  joinButtonContainerStyle: {
    height: 21,
    backgroundColor: palette.emeraldApproxColor,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 5,
    borderRadius: 3
  },
  joinButtonTextStyle:{
    fontSize: 11,
    fontWeight: FONT_WEIGHT.SEMI_BOLD,
    color: palette.whiteColor,
    paddingHorizontal: 2
  },
  joinArrowStyle:{
    height: 6,
    width: 6
  },
  left10: {
    left: 10
  },
  right10: {
    right: 10,
  },
  textAlignRight: {
    textAlign: "right"
  }
});
