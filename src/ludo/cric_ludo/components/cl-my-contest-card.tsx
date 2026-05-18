import React from 'react';
import { Text, View, ViewStyle } from 'react-native';
import FastImage from '@d11/react-native-fast-image';
import LinearGradient from 'react-native-linear-gradient';
import { SYMBOLS } from '../../../components/constants/Constants';
import { ImageConstants } from '../../../constants/image-constants';
import { StyleSheet } from 'react-native';
import { palette } from '../../../theme/palette';
import { FONT_WEIGHT, Typography } from '../../../theme/typography';
import { AppColors } from '../../../theme/colors';
import { ICLMyContest } from '../../../ludo/redux/actions/ludo-contests/action/cl-my-contests-action-types';
import { useTranslation } from 'react-i18next';

interface ICLMyContestCard {
  contest: ICLMyContest;
  trumpContestCardContainerStyle?: ViewStyle;
}

export const CLMyContestCard: React.FC<ICLMyContestCard> = (props) => {
  const { contest } = props;

  const {t} = useTranslation()

  const contestWinningsTextStyle = React.useMemo(() => [
    contest.winnings > 0 ? styles.winnerContestFormatTextStyle : styles.contestFormatTextStyle
  ], [contest.winnings]);

  return (
    <View style={styles.trumpContestCardContainerStyle}>
      <LinearGradient
        start={{ x: 0, y: 0 }}
        end={{ x: 0, y: 1 }}
                    colors={[palette.ludoCardGradientStart,
            palette.ludoCardGradientMid,
            palette.ludoCardGradientEnd,]}
        locations={[0, 0.6, 1]}
        style={styles.upperContainerStyle}
      > 
         <View style={styles.leftContainerStyle}>
          <Text style={styles.marketingTextContainerStyle}>{contest.gameStartTime}</Text>
          <View style={styles.marketingNumberContainerStyle}>
            <Text style={styles.contestFormatTextStyle}>{contest.contestFormatName}</Text>
          </View>
          <View style={styles.entryNumberContainerStyle}>
            <Text style={styles.entryTextStyle}>{t('single-entry')} <Text style={styles.entryNumberStyle}>{SYMBOLS.RUPEES}{contest.entryFee}</Text></Text>
          </View>
         </View>
         <View style={styles.rightContainerStyle}>
            <Text style={styles.winningsTextContainerStyle}>{t('winnings')}</Text>
            <View style={styles.winningNumberContainerStyle}>
              <Text style={contestWinningsTextStyle}>{SYMBOLS.RUPEES}</Text>
              <Text style={contestWinningsTextStyle}>{contest.winnings}</Text>
              {contest.winnings > 0 ? <FastImage style={styles.winningIcon} source={ImageConstants.WINNING_ICON} /> : null}
            </View>
         </View>
         <View style={styles.middleContainer}>
            <View style={styles.middleContainerChild}>
              <Text style={styles.rankTextStyle}>{contest.contestFormatName === t('cl_format_name') ? t('runs') : t('score')}</Text>
              <Text style={styles.contestFormatTextStyle}>{contest.points}</Text>
            </View>
            <View style={styles.middleContainerChild}>
              <Text style={styles.rankTextStyle}>{t('rank')}</Text>
              <Text style={styles.contestFormatTextStyle}>{contest.userRank}</Text>
            </View>
         </View>
      </LinearGradient>
      
    </View>
  );
};

export const styles = StyleSheet.create({
  trumpContestCardContainerStyle: {
    elevation: 5,
    width: '95%',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderRadius: 8,
    backgroundColor: palette.whiteColor,
    margin: 10,
    alignSelf: 'center',
  },
  upperContainerStyle: {
    borderRadius: 8,
    elevation: 5,
    paddingHorizontal: 10,
    // paddingVertical: 6,
    flexDirection: 'row',
    width: '100%',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  leftContainerStyle: {
    alignItems: 'flex-start'
  },
  rightContainerStyle: {
    // paddingVertical: 10
    alignItems: 'flex-end',
  },
  lowerContainerStyle: {
    width: '100%',
    // height: 25,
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
    position: "absolute"
  },
  playerCountContainerStyle: {
    marginHorizontal: 8,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    // height: 21,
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
    marginTop: 6,
    fontSize: 10,
    fontWeight: FONT_WEIGHT.MEDIUM,
    color: palette.trumpContestCardMarketingTextColor,
  },
  winningsTextContainerStyle: {
    marginTop: 4,
    fontSize: 10,
    fontWeight: FONT_WEIGHT.MEDIUM,
    color: palette.trumpContestCardMarketingTextColor,
  },
  marketingNumberContainerStyle: {
    flexDirection: 'column',
    alignItems: 'flex-start',
    justifyContent: 'center',
    marginVertical: 4,
  },
  entryNumberContainerStyle: {
    flexDirection: 'column',
    alignItems: 'flex-start',
    justifyContent: 'center',
    paddingBottom: 4
  },
  entryTextStyle: {
    fontSize: 8,
    color: palette.softBlue,
    fontWeight: FONT_WEIGHT.MEDIUM,
    fontFamily: Typography.interMedium,
    marginRight: 4
  },
  entryNumberStyle: {
    fontSize: 8,
    color: palette.softBlue,
    fontWeight: FONT_WEIGHT.BOLD,
    fontFamily: Typography.interSemiBold
  },
  winningNumberContainerStyle: {
    marginTop: 2,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  middleContainer: {position: 'absolute', left: '46%', flexDirection: 'row', gap: 20},
  middleContainerChild: {
    alignItems: 'center'
  },
  rankTextStyle: {
    fontSize: 10,
    fontWeight: FONT_WEIGHT.MEDIUM,
    color: palette.trumpContestCardMarketingTextColor,
  },
  marketingNumberTextStyle: {
    fontSize: 12,
    fontWeight: FONT_WEIGHT.BOLD,
    color: palette.greyLabelColor,
  },
  contestFormatTextStyle: {
    fontSize: 12,
    fontFamily: Typography.interExtraBold,
    fontWeight: FONT_WEIGHT.BOLD,
  },
  entryNumberTextStyle: {
    fontSize: 8,
    color: palette.softBlue,
    fontWeight: FONT_WEIGHT.BOLD,
    fontFamily: Typography.interSemiBold
  },
  winnerContestFormatTextStyle: {
    fontSize: 12,
    fontFamily: Typography.interSemiBold,
    fontWeight: FONT_WEIGHT.SEMI_BOLD,
    color: AppColors.palette.greenBadgeColor,
    textAlign: 'right'
  },
  winningIcon: {
    width: 10,
    height: 10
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
    // height: 21,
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
  right10: {
    right: 10,
  },
  textAlignRight: {
    textAlign: "right"
  }
});
