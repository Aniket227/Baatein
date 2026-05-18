import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { ICLMyContest } from '../../redux/actions/ludo-contests/action/cl-my-contests-action-types';
import { palette } from '../../../theme/palette';
import { FONT_WEIGHT } from '../../../theme/typography';
import { WINDOW_WIDTH } from '../../../components/constants/Constants';
import { ContestCardShimmerComponent } from '../../../components/common/contest-card-shimmer';

interface Props {
  contest: ICLMyContest;
}

export const LudoLiveMyContestCard: React.FC<Props> = ({ contest }) => {
  if (!contest) {
    return <ContestCardShimmerComponent />;
  }

  return (
    <View style={styles.container}>
      <View style={styles.headerContainer}>
        <View style={styles.titleContainer}>
          <Text style={styles.title}>{contest.contestFormatName}</Text>
          <Text style={styles.category}>{contest.tcContestCategoryName}</Text>
        </View>
        <Text style={styles.description}>Game Start: {new Date(contest.gameStartTime).toLocaleString()}</Text>
      </View>
      <View style={styles.detailsContainer}>
        <View style={styles.prizeContainer}>
          <Text style={styles.prizeLabel}>Winnings</Text>
          <Text style={styles.prizeValue}>₹{contest.winnings}</Text>
        </View>
        <View style={styles.entryContainer}>
          <Text style={styles.entryLabel}>Rank</Text>
          <Text style={styles.entryValue}>{contest.userRank}/{contest.userRankOutOf}</Text>
        </View>
        <View style={styles.sizeContainer}>
          <Text style={styles.sizeLabel}>Points</Text>
          <Text style={styles.sizeValue}>{contest.points}</Text>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    width: WINDOW_WIDTH - 32,
    backgroundColor: palette.alabasterColor,
    borderRadius: 8,
    padding: 16,
    marginHorizontal: 16,
    shadowColor: palette.blackColor,
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  headerContainer: {
    marginBottom: 12,
  },
  titleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  title: {
    fontSize: 16,
    fontWeight: FONT_WEIGHT.SEMI_BOLD,
    color: palette.blackColor,
    flex: 1,
  },
  category: {
    fontSize: 14,
    color: palette.mineShaftColor,
    marginLeft: 8,
  },
  description: {
    fontSize: 12,
    color: palette.mineShaftColor,
    marginTop: 4,
  },
  detailsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    borderTopWidth: 1,
    borderTopColor: palette.dimGrayBorderColor,
    paddingTop: 12,
  },
  prizeContainer: {
    flex: 1,
  },
  entryContainer: {
    flex: 1,
    alignItems: 'center',
  },
  sizeContainer: {
    flex: 1,
    alignItems: 'flex-end',
  },
  prizeLabel: {
    fontSize: 12,
    color: palette.mineShaftColor,
  },
  prizeValue: {
    fontSize: 14,
    fontWeight: FONT_WEIGHT.SEMI_BOLD,
    color: palette.blackColor,
    marginTop: 2,
  },
  entryLabel: {
    fontSize: 12,
    color: palette.mineShaftColor,
  },
  entryValue: {
    fontSize: 14,
    fontWeight: FONT_WEIGHT.SEMI_BOLD,
    color: palette.blackColor,
    marginTop: 2,
  },
  sizeLabel: {
    fontSize: 12,
    color: palette.mineShaftColor,
  },
  sizeValue: {
    fontSize: 14,
    fontWeight: FONT_WEIGHT.SEMI_BOLD,
    color: palette.blackColor,
    marginTop: 2,
  },
}); 