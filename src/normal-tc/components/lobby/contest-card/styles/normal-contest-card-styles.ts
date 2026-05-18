import { StyleSheet } from 'react-native';
import { WINDOW_WIDTH } from '../../../../../components/constants';
import { AppColors } from '../../../../../theme/colors';
import { palette } from '../../../../../theme/palette';
import { FONT_WEIGHT, Typography } from '../../../../../theme/typography';

export const playersTextstyles = StyleSheet.create({
  contestTypeAbsolute: {
    position: 'absolute', alignSelf: 'center', top: 0
  },
  contestTypeIconStyle: {
    height: 20,
  },
  ludoTourneyTrumpContestCardContainerStyle: {
    width: WINDOW_WIDTH,
    borderRadius: 5,
    flexDirection: "column"
  },
  trumpContestCardContainerStyle: {
    elevation: 5,
    width: '95%',
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 5,
    backgroundColor: palette.whiteColor,
    margin: 5,
    alignSelf: 'center',
    flexDirection: "column"
  },
  upperContainerStyle: {
    flexDirection: 'row',
    flex: 1,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderTopLeftRadius: 5,
    borderTopRightRadius: 5,
  },
  lowerContainerStyle: {
    flex: 1,
    elevation: 5,
    flexDirection: 'row',
    borderBottomLeftRadius: 5,
    borderBottomRightRadius: 5,
    backgroundColor: palette.whiteColor,
  },
  playButtonContainer: {
    flex: 1,
    justifyContent: "center",
    alignContent: "center"
  },
  playButtonInnerContainer: {
    width: 80,
    alignSelf: 'flex-end'
  },
  gradientContainer: {
    flex: 5,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center"
  },
  gradientNumberPlayerStyle: {
    width: 55,
    height: 18,
    alignSelf: "center",
    borderTopRightRadius: 9,
    borderBottomRightRadius: 9,
    marginLeft: 8
  },
  gradientNumberWinnerStyle: {
    width: 55,
    height: 18,
    alignSelf: "center",
    borderTopLeftRadius: 9,
    borderBottomLeftRadius: 9,
    marginRight: 8,
    marginLeft: 2
  },
  approxEntryContainer: {
    flexDirection: 'row',
    justifyContent: "flex-end",
    alignContent: "flex-end",
    alignItems: "center",
    marginRight: 2,
    paddingRight: 5,
  },
  approxEntryEndContainer: {
    flexDirection: 'row',
    justifyContent: "flex-start",
    alignContent: "center",
    alignItems: "center",
    marginLeft: 2,
    paddingLeft: 4,
  },
  winUptoContainer: {
    justifyContent: 'center',
    borderTopLeftRadius: 5,
    flex: 1,
  },
  winUptoText: {
    fontSize: 11,
    fontWeight: FONT_WEIGHT.SEMI_BOLD,
    color: AppColors.palette.tcWinnerText,
    textAlign: 'left'
  },
  prizeMoneyContainer: {
    flexDirection: "row",
    alignItems: "center"
  },
  prizeMoneyText: {
    fontSize: 22,
    fontWeight: FONT_WEIGHT.BOLD,
    color: palette.blackColor,
    textTransform: "uppercase",
  },
  playerCountContainerStyle: {
    marginHorizontal: 8,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    height: 21,
    borderRadius: 10.5,
    backgroundColor: palette.trumpContestCardPlayerCountBackground,
  },
  onlineContainerStyle: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    paddingRight: 13,
    flex: 1,
  },
  categoryLabelTextStyle: {
    fontSize: 8,
    fontWeight: FONT_WEIGHT.NORMAL,
    color: palette.blackColor,
    flex: 4,
    paddingLeft: 13,
    paddingVertical: 5,
  },
  tableSizeText: {
    fontSize: 10,
    fontWeight: FONT_WEIGHT.MEDIUM,
    color: palette.whiteColor,
    lineHeight: 12.46,
    textAlign: "center",
    opacity: 0.8,
    paddingLeft: 10,
  },
  approxEntryStyle: {
    fontSize: 11,
    fontWeight: FONT_WEIGHT.MEDIUM,
    color: AppColors.palette.tcWinnerText,
    lineHeight: 12.1,
    alignSelf: "center"
  },
  dotStyle: {
    fontSize: 10,
    marginHorizontal: 4
  },
  marketingTextStyle: {
    fontSize: 12,
    color: AppColors.palette.tcWinnerText,
    fontWeight: FONT_WEIGHT.MEDIUM,
  },
  marketingNumberStyle: {
    fontSize: 12,
    color: "#242424",
    fontWeight: FONT_WEIGHT.BOLD,
  },
  marketingNumberTextStyle: {
    fontSize: 22,
    fontWeight: FONT_WEIGHT.BOLD,
    color: palette.blackColor,
  },
  marketingNumberArrowStyle: {
    height: 15,
    width: 10,
    tintColor: palette.blackColor,
    marginLeft: 2,
  },
  playerCountTextStyle: {
    fontSize: 12,
    fontWeight: FONT_WEIGHT.BOLD,
    color: palette.whiteColor,
    lineHeight: 14.98,
    marginLeft: 4,
  },
  playerCountIconStyle: {
    width: 13,
    height: 10,
    backgroundColor: palette.transparent,
    marginRight: 4,
    marginLeft: 2
  },
  onlineIndicatorStyle: {
    backgroundColor: palette.emeraldApproxColor,
    borderRadius: 2,
    height: 4,
    width: 4,
  },
  onlineNumberStyle: {
    fontSize: 10,
    fontWeight: FONT_WEIGHT.BOLD,
    color: palette.blackColor,
    textAlign: 'center',
    paddingHorizontal: 2
  },
  onlineTextStyle: {
    fontSize: 8,
    fontWeight: FONT_WEIGHT.NORMAL,
    color: palette.blackColor,
    textAlign: 'center'
  },
  joinButtonContainerStyle: {
    backgroundColor: AppColors.secondary,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 5,
    borderRadius: 3,
    paddingVertical: 4,
    marginTop: 2,
  },
  joinButtonTextStyle: {
    fontSize: 13,
    fontWeight: FONT_WEIGHT.BOLD,
    color: palette.whiteColor,
  },
  joinArrowStyle: {
    height: 6,
    width: 6
  },
  dividerStyle: {
    height: 0.5,
    backgroundColor: palette.dodgerBlue,
    width: "100%",
    elevation: 5,
  },
  onlineContainerView: {
    flex: 3,
    elevation: 5,
    alignItems: "center",
    justifyContent: "center"
  },
  marginTop6: {
    marginTop: 6
  },
  bannerImageStyle: {
    height: 32,
    width: '100%'
  },
  joinPopupContainer: {
    justifyContent: "center",
    alignItems: "center",
    borderRadius: 15,
    padding: 20,
    paddingVertical: 40,
    borderColor: '#f4d38f',
    borderWidth: 3,
    width: WINDOW_WIDTH
  },
  popupTitle: {
    color: '#55288B',
    fontSize: 21,
    textAlign: "center",
    alignSelf: "center",
    fontWeight: FONT_WEIGHT.BOLD,
    marginVertical: 5,
  },
  blackText: {
    color: palette.blackColor
  },
  rectangleView: {
    borderRadius: 20,
    backgroundColor: "#d9d9d9",
    opacity: 0.2,
    width: "80%",
    marginTop: 12,
    paddingHorizontal: 8,
    paddingVertical: 12
  },
  gameRules: {
    fontSize: 11,
    letterSpacing: 2,
    textTransform: "uppercase",
    fontWeight: "700",
    fontFamily: "Inter-Bold",
    color: "#90a3b7",
    textAlign: "left",
    display: "flex",
    alignItems: "center",
  },
  youGet: {
    fontWeight: "500",
    fontFamily: "Inter-Medium"
  },
  games: {
    fontWeight: "700",
    fontFamily: "Inter-Bold"
  },
  youGet3Container1: {
    width: "100%"
  },
  youGet3Container: {
    fontSize: 12,
    color: "#5e758d",
    textAlign: "left",
    display: "flex",
    alignItems: "center",
    width: 216,
    height: 35
  },
  entryFeeContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    width: "88%",
    marginTop: 20,
    borderRadius: 10,
    paddingHorizontal: 20,
    backgroundColor: palette.whiteColor,
    height: 40,
    borderColor: palette.darkGrey,
    borderWidth: 1
  },
  entryFeeStrikeThrough: {
    color: AppColors.palette.blackColor,
    fontSize: 14,
    textDecorationLine: 'line-through',
    fontWeight: FONT_WEIGHT.LIGHT
  },
  entryFeeTitleMena: {
    color: '#55288B',
    lineHeight: 18,
    fontWeight: FONT_WEIGHT.MEDIUM
  },
  entryFeeTitle: {
    color: palette.blackColor,
    lineHeight: 18,
    fontWeight: FONT_WEIGHT.MEDIUM
  },
  entryFee: {
    color: '#55288B',
    fontSize: 19,
    fontWeight: FONT_WEIGHT.BOLD
  },
  bottomContainerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingLeft: 10,
  },
  bottomContainerRight: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'center',
  },
  bottomContainerParent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
    alignItems: 'center',
    backgroundColor: '#F6F6F6'
  },
  bottomContainerParentWithPadding: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
    alignItems: 'center',
    paddingVertical: 5,
    paddingRight: 10,
  },
  dividerFooterStyle: {
    height: 0.5,
    backgroundColor: palette.gray81Color,
    width: '100%',
    opacity: 0.5,
  },
  firstButtonContainerStyle: {
    alignItems: 'center',
    borderRadius: 4,
    justifyContent: 'center',
    backgroundColor: AppColors.palette.slimyGreenColor,
    marginTop: 10,
    marginBottom: 20,
    height: 40,
  },
  firstButtonTextStyle: {
    fontSize: 16,
    color: AppColors.text,
    fontFamily: Typography.interSemiBold,
    fontWeight: FONT_WEIGHT.SEMI_BOLD,
    letterSpacing: 0,
    lineHeight: 22,
    paddingHorizontal: 20,
    textTransform: "uppercase"
  },
  borderWidthZero: {
    borderWidth: 0,
  },
  emptyStyle: {},
  marginTop20: {
    marginTop: 20,
  },
  teamIcon: {
    width: 14,
    height: 9,
    marginRight: 4
  },
  sizeText: {
    color: "#051e39",
    fontSize: 9,
    fontFamily: "Inter-Bold",
    fontWeight: "700",
    backgroundColor: AppColors.palette.transparent,
  },
  playersText: {
    color: "#051e39",
    fontSize: 9,
    fontFamily: "Inter-Regular",
    marginLeft: 2,
  },
});
