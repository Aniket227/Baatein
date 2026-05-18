import React from 'react';
import { View, StyleSheet } from 'react-native';
import { Shimmer } from '../../../components/common/native/shimmer';
import { palette } from '../../../theme/palette';

export const ExpertCardSkeleton = () => {
  return (
    <View style={styles.cardWrapper}>
      <View>
        <View style={styles.headerRow}>
          <Shimmer style={styles.onlineText} />
          <Shimmer style={styles.locationContainer} />
        </View>

        <Shimmer style={styles.image} />

        <View style={styles.content}>
          <Shimmer style={styles.nameLine} />
          <Shimmer style={styles.pillLine} />
          <Shimmer style={styles.descLine} />

          <View style={styles.footerRow}>
            <View style={styles.priceCol}>
              <Shimmer style={styles.strikeText} />
              <View style={styles.offerTextContainer}>
                <Shimmer style={styles.addCoinIcon} />
                <Shimmer style={styles.offerText} />
              </View>
            </View>
            <Shimmer style={styles.chatBubble} />
          </View>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  cardWrapper: {
    width: '94%',
    backgroundColor: palette.whiteColor,
    borderRadius: 16,
    padding: 12,
    shadowColor: palette.blackColor,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 6,
    elevation: 3,
    marginVertical: 5,
    alignSelf: 'center',
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  onlineText: {
    width: 60,
    height: 12,
    borderRadius: 6,
  },
  locationContainer: {
    width: 80,
    height: 12,
    borderRadius: 6,
  },
  image: {
    width: '100%',
    height: 150,
    borderRadius: 12,
  },
  content: {
    flex: 1,
    marginTop: 8,
  },
  nameLine: {
    width: '55%',
    height: 14,
    borderRadius: 7,
    marginTop: 8,
  },
  pillLine: {
    width: 70,
    height: 16,
    borderRadius: 8,
    marginTop: 6,
  },
  descLine: {
    width: '80%',
    height: 10,
    borderRadius: 5,
    marginTop: 4,
  },
  footerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    marginTop: 10,
  },
  priceCol: {
    flexDirection: 'column',
    gap: 4,
  },
  strikeText: {
    width: 70,
    height: 10,
    borderRadius: 5,
  },
  offerTextContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  offerText: {
    width: 50,
    height: 14,
    borderRadius: 7,
  },
  addCoinIcon: {
    width: 16,
    height: 16,
    borderRadius: 8,
  },
  chatBubble: {
    width: 40,
    height: 40,
    borderRadius: 20,
  },
});

export default ExpertCardSkeleton;


