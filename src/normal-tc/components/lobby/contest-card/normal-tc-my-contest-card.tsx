import React, { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { Text, View, ViewStyle } from 'react-native';
import FastImage from '@d11/react-native-fast-image';
import LinearGradient from 'react-native-linear-gradient';
import { SYMBOLS } from '../../../../components/constants/Constants';
import { ImageConstants } from '../../../../constants/image-constants';
import { NormalTCMyContestStatus, INormalTCMyContest } from '../../../../redux/actions/normal-tc/normal-tc-my-contests/normal-tc-my-contests-action-types';
import { palette } from '../../../../theme/palette';
import { styles } from './styles/normal-tc-my-contest-card-styles';
import { FONT_WEIGHT } from '../../../../theme/typography';

interface INormalTCMyContestCard {
  contest: INormalTCMyContest;
  trumpContestCardContainerStyle?: ViewStyle;
}

export const NormalTCMyContestCard: React.FC<INormalTCMyContestCard> = (props) => {
  const { contest, trumpContestCardContainerStyle = {} } = props;
  const { t } = useTranslation();

  const statusTitle = useMemo(() => {
    switch (contest.status) {
      case NormalTCMyContestStatus.JOIN_FAILED_AND_REFUNDED:
      case NormalTCMyContestStatus.JOIN_FAILED:
      case NormalTCMyContestStatus.ABANDONMENT_COMPLETE:
      case NormalTCMyContestStatus.ABANDON:
        return "Status";
      case NormalTCMyContestStatus.DISBURSEMENT_COMPLETE:
      case NormalTCMyContestStatus.DISBURSEMENT_FAILED:
        return contest.winnings > 0 ? t('you_won_title') : "";
    }
  }, [contest]);

  const statusText = useMemo(() => {
    switch (contest.status) {
      case NormalTCMyContestStatus.JOIN_FAILED_AND_REFUNDED:
      case NormalTCMyContestStatus.JOIN_FAILED:
        return "Join Failed";
      case NormalTCMyContestStatus.ABANDONMENT_COMPLETE:
      case NormalTCMyContestStatus.ABANDON:
        return "Contest Abandoned";
      case NormalTCMyContestStatus.DISBURSEMENT_FAILED:
      case NormalTCMyContestStatus.DISBURSEMENT_COMPLETE:
        return contest.winnings > 0 ? `${SYMBOLS.RUPEES}${contest.winnings.toString()}` : "Better luck\nnext time";
    }
  }, [contest]);

  const subStatus = useMemo(() => {
    switch (contest.status) {
      case NormalTCMyContestStatus.JOIN_FAILED_AND_REFUNDED:
      case NormalTCMyContestStatus.ABANDONMENT_COMPLETE:
        return "Entry fee Refund"
      case NormalTCMyContestStatus.JOIN_FAILED:
      case NormalTCMyContestStatus.ABANDON:
        return "Refund in Progress";
      case NormalTCMyContestStatus.DISBURSEMENT_COMPLETE:
      case NormalTCMyContestStatus.DISBURSEMENT_FAILED:
        return "Score " + contest.points;
    }
  }, [contest]);

  const showRank = useMemo(() => {
    switch (contest.status) {
      case NormalTCMyContestStatus.DISBURSEMENT_COMPLETE:
      case NormalTCMyContestStatus.DISBURSEMENT_FAILED:
        return true;
    }
    return false;
  }, [contest]);

  return (
    <View style={[styles.trumpContestCardContainerStyle, trumpContestCardContainerStyle]}>
      <View style={styles.upperContainerStyle}>
        <View style={[styles.marketingContainerStyle, styles.left10]}>
          <Text style={styles.marketingTextContainerStyle}>{contest.gameStartTime}</Text>
          <View style={styles.marketingNumberContainerStyle}>
            <Text style={styles.contestFormatTextStyle}>{contest.contestFormatName}</Text>
          </View>
          <Text style={styles.marketingTextContainerStyle}>{t('title_entry')}<Text style={{ fontWeight: FONT_WEIGHT.BOLD }}>{` ${SYMBOLS.RUPEES}${contest.entryFee}`}</Text></Text>
        </View>
        <View style={styles.marketingContainerStyle}>
          <Text style={styles.marketingTextContainerStyle}>Table Size</Text>
          <View style={styles.playerCountContainerStyle}>
            <Text style={styles.playerCountTextStyle}>{contest.userRankOutOf}</Text>
            <FastImage
              style={styles.playerCountIconStyle}
              source={ImageConstants.CONTEST_CARD_USER_AVATAR}
              resizeMode="contain"
            />
          </View>
        </View>
        <View style={[styles.marketingContainerStyle, styles.right10]}>
          <Text style={[styles.marketingTextContainerStyle, styles.textAlignRight]}>{statusTitle}</Text>
          <Text style={[showRank ? styles.marketingNumberTextStyle : styles.contestStatusStyle, contest.winnings > 0 ? styles.contestStatusStyleWinnings : null]}>{statusText}</Text>
        </View>
      </View>
      <LinearGradient
        colors={[palette.trumpContestCardLowerGradientStart, palette.whiteColor]}
        start={{ x: 0, y: 0 }}
        end={{ x: 0, y: 1 }}
        style={styles.lowerContainerStyle}
      >
        <Text style={styles.categoryLabelTextStyle}>{contest.tcContestCategoryName}</Text>
        <View style={styles.onlineContainerStyle}>
          <Text style={[styles.onlineNumberStyle, !showRank ? styles.onlineNumberRefundStyle : null]}>{subStatus}</Text>
        </View>
      </LinearGradient>
    </View>
  );
};
