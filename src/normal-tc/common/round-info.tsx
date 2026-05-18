import React from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, Text, View } from 'react-native';
import { useSelector } from 'react-redux';
import { AppColors } from '../../theme/colors';
import { FONT_WEIGHT } from '../../theme/typography';
import { RootState } from '../../store';


interface IRoundProps {
}

const RoundInfo: React.FC<IRoundProps> = () => {

  const currentRound: number = useSelector((state: RootState) => Number(state.nTCLiveGameReducer?.currentRound || '0'))
  const totalRounds: number = useSelector((state: RootState) => state.normalTCMatchMakingData?.rounds || 0);
  const { t } = useTranslation()

  return (
    <View style={styles.container}>
      <>
        <Text style={styles.round}>{(totalRounds + 1) - currentRound > 1 ? `${(totalRounds + 1) - currentRound}` : t('last')}</Text>
        <Text style={styles.text}>{(totalRounds + 1) - currentRound > 1 ? t('rounds_left') : t('round_left')}</Text>
      </>

    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    justifyContent: 'center',
    alignItems: 'center'
  },
  text: {
    color: AppColors.palette.whiteColor,
    fontSize: 12,
    fontWeight: FONT_WEIGHT.SEMI_BOLD,
    marginHorizontal: 8,
  },
  round: {
    color: AppColors.palette.whiteColor,
    fontSize: 20,
    fontWeight: FONT_WEIGHT.SEMI_BOLD,
    marginHorizontal: 8,
  }
});

export default RoundInfo;
