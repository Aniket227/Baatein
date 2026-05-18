import React from 'react';
import { Text, View, ViewStyle } from 'react-native';
import FastImage from '@d11/react-native-fast-image';
import LinearGradient from 'react-native-linear-gradient';
import { SYMBOLS } from '../../components/constants/Constants';
import { ImageConstants } from '../../constants/image-constants';
import { styles } from './styles/hc-my-contest-card-styles';
import { IHCMyContest } from '../action/hc-my-contest-action-types';
import { useTranslation } from 'react-i18next';

interface IHCMyContestCard {
  contest: IHCMyContest;
  trumpContestCardContainerStyle?: ViewStyle;
}

export const HCMyContestCard: React.FC<IHCMyContestCard> = (props) => {
  const { contest } = props;

  const {t} = useTranslation()

  return (
    <View style={styles.trumpContestCardContainerStyle}>
      <LinearGradient
        start={{ x: 0, y: 0 }}
        end={{ x: 0, y: 1 }}
        colors={['rgba(233, 243, 255, 1)',
             'rgba(233, 243, 255, 0.8)',
             'rgba(255, 255, 255, 1)',]}
        locations={[0, 0.6, 1]}
        style={styles.upperContainerStyle}
      > 
         <View style={styles.leftContainerStyle}>
          <Text style={styles.marketingTextContainerStyle}>{contest.gameStartTime}</Text>
          <View style={styles.marketingNumberContainerStyle}>
            <Text style={styles.contestFormatTextStyle}>{contest.tcContestCategoryName}</Text>
          </View>
          <View style={styles.entryNumberContainerStyle}>
            <Text style={styles.entryTextStyle}>{t('single-entry')} <Text style={styles.entryNumberStyle}>{SYMBOLS.RUPEES}{contest.entryFee}</Text></Text>
          </View>
         </View>
         <View style={styles.rightContainerStyle}>
            <Text style={styles.winningsTextContainerStyle}>Winnings</Text>
            <View style={styles.winningNumberContainerStyle}>
              <Text style={contest.winnings > 0 ? styles.winnerContestFormatTextStyle : styles.contestFormatTextStyle}>{SYMBOLS.RUPEES}</Text>
              <Text style={contest.winnings > 0 ? styles.winnerContestFormatTextStyle : styles.contestFormatTextStyle}>{contest.winnings}</Text>
              {contest.winnings > 0 ? <FastImage style={styles.winningIcon} source={ImageConstants.WINNING_ICON} /> : null}
            </View>
         </View>
         <View style={styles.middleContainer}>
            <View style={styles.middleContainerChild}>
              <Text style={styles.rankTextStyle}>Runs</Text>
              <Text style={styles.contestFormatTextStyle}>{contest.points}</Text>
            </View>
            <View style={styles.middleContainerChild}>
              <Text style={styles.rankTextStyle}>Rank</Text>
              <Text style={styles.contestFormatTextStyle}>{contest.userRank}</Text>
            </View>
         </View>
      </LinearGradient>
      
    </View>
  );
};
