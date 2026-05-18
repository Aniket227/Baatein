import React from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, Text, View } from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { useSelector } from 'react-redux';
import { isMenaApp } from '../../components/constants/Constants';
// import { RootState } from '../../redux/reducers';
import { AppColors } from '../../theme/colors';
import { FONT_WEIGHT, Typography } from '../../theme/typography';
import { scale360Width } from '../../utils/normalize-styles';
import { UserPosition } from '../normal-tc-redux/actions/type-definitions/normal-tc-game-state';
import RoundInfo from './round-info';
import FastImage from '@d11/react-native-fast-image';
import { RootState } from '../../store';
import { ImageConstants } from '../../constants/image-constants';

interface UsersProps {
  users: any
}

const NormalTCPlayingUsersInfo: React.FC<UsersProps> = ({ users }) => {

  const { t } = useTranslation();
  const missedChances = useSelector((state: RootState) => state.nTCLiveGameReducer.missedChances);
  const currentRound = useSelector((state: RootState) => state.nTCLiveGameReducer.currentRound);

  const myMissedColor = isMenaApp ? '#0A854B' : '#6A3937'
  const opponentMissedColor = isMenaApp ? '#854CDC' : '#415469'

  const getMissedChancesUI = (position: UserPosition) => {
    const missedChancesByPlayer = missedChances[users[position]?.userId]
    return (
      <View>
        {missedChancesByPlayer > 0 ? <View style={[styles.missedChancesContainer, { backgroundColor: position === UserPosition.right ? myMissedColor : opponentMissedColor }]}>
          <View>
            <Text style={styles.turnMissed}>{t('turn')}</Text>
            <Text style={styles.turnMissed}>{t('missed')}</Text>
          </View>
          <View style={styles.turnMissedFirstContainer}>
            <Text style={styles.turnMissedFirst}>{t('1st')}</Text>
          </View>
          <View style={missedChancesByPlayer > 1 ? styles.turnMissedActiveGameOverContainer : styles.turnMissedGameOverContainer}>
            <Text style={missedChancesByPlayer > 1 ? styles.turnMissedActiveGameOverColor : styles.turnMissedGameOver}>{t('game_over')}</Text>
          </View>
        </View> : null}
      </View>
    )
  }

  const myColors = isMenaApp ? ['#0ABA66', '#0A5632'] : ['#462f2c', '#9d3433']
  const opponentColors = isMenaApp ? ['#995FE0', '#7139D7'] : ['#46474b', '#21507f']
  const myBorderColor = isMenaApp ? 'rgba(76,195,138,1)' : '#FC7777'
  const opponentBorderColor = isMenaApp ? 'rgba(212,189,249,1)' : '#89C1F7'

  const myScore = users['right']?.score
  const opponentScore = users['left']?.score
  return (
    <View style={styles.scoreAndTurnMissContainer}>
      <View style={styles.container}>
        <View style={[styles.columnContainer]} >
          {!isMenaApp ? myScore < opponentScore ? <FastImage source={ImageConstants.CROWN_ICON} style={[styles.crownStyle]} resizeMode='cover' /> : null : null}
          <LinearGradient style={[styles.scoreContainer, { borderColor: opponentBorderColor }]} colors={opponentColors} locations={[0, 1]} useAngle={true} angle={180}>
            <Text style={styles.score}>{`${users['left']?.score ? users['left']?.score : 0}`}</Text>
            <Text style={styles.scorePts}>{t('pts').toUpperCase()}</Text>
          </LinearGradient>
          <LinearGradient style={[styles.scoreNameContainer, { borderColor: opponentBorderColor }]} colors={opponentColors} locations={[0, 1]} useAngle={true} angle={180}>
            <Text style={styles.scoreName}>{users['left']?.displayName}</Text>
          </LinearGradient>
        </View>
        {Number(currentRound) > 0 ?
          <View style={styles.roundContainer}>
            <RoundInfo />
          </View> :
          null}
        <View style={[styles.columnContainer, styles.columnContainerReverse]} >
          {!isMenaApp ? myScore > opponentScore ? <FastImage source={ImageConstants.CROWN_ICON} style={[styles.crownStyle, styles.crownStyleReverse]} resizeMode='cover' /> : null : null}
          <LinearGradient style={[styles.scoreContainer, { borderColor: myBorderColor }]} colors={myColors} locations={[0, 1]} useAngle={true} angle={180}>
            <Text style={styles.score}>{`${users['right']?.score ? users['right']?.score : 0}`}</Text>
            <Text style={styles.scorePts}>{t('pts').toUpperCase()}</Text>
          </LinearGradient>
          <LinearGradient style={[styles.scoreNameContainer, styles.scoreNameContainerReverse, { borderColor: myBorderColor, backgroundColor:"red" }]} colors={myColors} locations={[0, 1]} useAngle={true} angle={180}>
            <Text style={styles.scoreName}>{t('your_score')}</Text>
          </LinearGradient>
        </View>


      </View>
      <View style={styles.turnMissContainer}>
        {getMissedChancesUI(UserPosition.left)}
        {getMissedChancesUI(UserPosition.right)}
      </View>

    </View>

  );
};

const styles = StyleSheet.create({
  crownStyle: {
    width: scale360Width(32),
    height: scale360Width(18),
    position: 'absolute',
    zIndex: 999,
    top: -scale360Width(24),
    left: scale360Width(6)
  },
  crownStyleReverse: {
    left: undefined,
    right: scale360Width(6),
  },
  container: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginHorizontal: scale360Width(16),
  },
  columnContainer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
  },
  columnContainerReverse: {
    flexDirection: 'row-reverse'
  },
  rightAlign: {
    alignItems: 'flex-end'
  },
  text: {
    color: AppColors.palette.whiteColor,
    fontSize: 12,
    fontWeight: FONT_WEIGHT.SEMI_BOLD,
    marginHorizontal: scale360Width(8),
    marginTop: scale360Width(6)
  },
  scoreContainer: {
    height: scale360Width(45),
    width: scale360Width(45),
    borderRadius: scale360Width(22.5),
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: scale360Width(1),
    position: 'absolute',
    zIndex: 2,
  },
  score: {
    color: AppColors.palette.whiteColor,
    fontSize: 18,
    fontWeight: FONT_WEIGHT.SEMI_BOLD,
  },
  scorePts: {
    color: AppColors.palette.whiteColor,
    fontSize: 7,
    fontWeight: FONT_WEIGHT.SEMI_BOLD,
  },
  scoreNameContainer: {
    paddingLeft: 15,
    height: scale360Width(20),
    width: scale360Width(90),
    borderRadius: scale360Width(4),
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: scale360Width(1),
    position: 'absolute',
    zIndex: 1,
    left: scale360Width(25)
  },
  scoreNameContainerReverse:{
    paddingLeft: 0,
    right: scale360Width(25),
    left: undefined,
  },
  scoreName: {
    color: AppColors.palette.whiteColor,
    fontSize: 10,
    fontWeight: FONT_WEIGHT.SEMI_BOLD,
  },
  turnMissed: {
    fontSize: 10,
    fontWeight: FONT_WEIGHT.SEMI_BOLD,
    fontFamily: Typography.interSemiBold,
    color: AppColors.palette.whiteColor,
    textAlign: "left"
  },
  turnMissedFirstContainer: {
    height: scale360Width(24),
    width: scale360Width(24),
    borderRadius: scale360Width(12),
    marginLeft: scale360Width(4),
    borderColor: AppColors.palette.transparent,
    backgroundColor: AppColors.palette.turnMissedBg,
    alignContent: "center",
    justifyContent: "center"
  },
  turnMissedFirst: {
    fontSize: 10,
    fontWeight: FONT_WEIGHT.SEMI_BOLD,
    fontFamily: Typography.interSemiBold,
    color: AppColors.palette.whiteColor,
    textAlign: "center"
  },
  turnMissedGameOverContainer: {
    height: scale360Width(24),
    width: scale360Width(24),
    borderRadius: scale360Width(12),
    marginLeft: scale360Width(4),
    borderColor: AppColors.palette.transparent,
    backgroundColor: AppColors.palette.gainsboroColor,
    justifyContent: "center",
    alignItems: "center"
  },
  turnMissedGameOver: {
    fontSize: 6,
    fontWeight: FONT_WEIGHT.SEMI_BOLD,
    fontFamily: Typography.interSemiBold,
    color: AppColors.palette.lightBlack,
    textAlign: "center",
  },
  turnMissedActiveGameOverContainer: {
    height: scale360Width(24),
    width: scale360Width(24),
    borderRadius: scale360Width(12),
    marginLeft: scale360Width(4),
    borderColor: AppColors.palette.transparent,
    backgroundColor: AppColors.palette.turnMissedBg,
    justifyContent: "center",
    alignItems: "center"
  },
  turnMissedActiveGameOverColor: {
    fontSize: 6,
    fontWeight: FONT_WEIGHT.SEMI_BOLD,
    fontFamily: Typography.interSemiBold,
    color: AppColors.palette.whiteColor,
    textAlign: "center",
  },
  missedChancesContainer: {
    backgroundColor: AppColors.palette.whiteColor,
    borderRadius: scale360Width(4),
    justifyContent: "center",
    marginTop: scale360Width(10),
    padding: scale360Width(4),
    flexDirection: "row",
    alignItems: "center",
    width: scale360Width(110),
    marginLeft: scale360Width(7)
  },
  roundContainer: {
    flexDirection: 'row',
  },
  scoreAndTurnMissContainer: {
  },
  turnMissContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginHorizontal: scale360Width(20),
    height: scale360Width(40)
  }
});

export default NormalTCPlayingUsersInfo;
