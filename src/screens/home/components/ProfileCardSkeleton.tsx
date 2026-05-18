import React from 'react';
import { View, StyleSheet } from 'react-native';
import { Shimmer } from '../../../components/common/native/shimmer';
import { palette } from '../../../theme/palette';

export const ProfileCardSkeleton = () => {
  return (
    <View style={styles.card}>
      <View style={styles.cardContent}>
        <Shimmer style={styles.imageContainer} />
        <View style={styles.contentContainer}>
          <Shimmer style={styles.headerLine} />
          <Shimmer style={styles.nameLine} />
          <Shimmer style={styles.bubbleLine} />
          <Shimmer style={styles.bubbleLine} />
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    flex: 1,
    backgroundColor: palette.whiteColor,
    borderRadius: 12,
    padding: 12,
    overflow: 'hidden',
    elevation: 5,
    shadowColor: palette.blackColor,
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    marginTop: 5,
    minHeight: 150,
  },
  cardContent: {
    flexDirection: 'row',
    flex: 1,
  },
  imageContainer: {
    width: 110,
    height: 150,
    borderRadius: 12,
    marginRight: 12,
  },
  contentContainer: {
    flex: 1,
    justifyContent: 'space-between',
    paddingLeft: 4,
  },
  headerLine: {
    width: '100%',
    height: 12,
    borderRadius: 6,
    marginBottom: 6,
  },
  nameLine: {
    width: '70%',
    height: 18,
    borderRadius: 9,
    marginBottom: 8,
  },
  bubbleLine: {
    width: '100%',
    height: 24,
    borderRadius: 5,
    marginBottom: 6,
  },
});


