import React from 'react';
import { View, StyleSheet } from 'react-native';
import { Shimmer } from '../../../../components/common/native/shimmer';
import { palette } from '../../../../theme/palette';

export const ActiveChatItemSkeleton = () => {
  return (
    <View style={styles.container}>
      <Shimmer style={styles.avatar} />
      <View style={styles.center}>
        <Shimmer style={styles.nameLine} />
        <Shimmer style={styles.messageLine} />
      </View>
      <View style={styles.right}>
        <Shimmer style={styles.timeLine} />
        <Shimmer style={styles.badge} />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    backgroundColor: palette.whiteColor,
    borderRadius: 12,
    marginBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#D9D9D94D'
  },
  avatar: {
    width: 52,
    height: 52,
    borderRadius: 26,
    marginRight: 12,
  },
  center: {
    flex: 1,
    rowGap: 6,
  },
  nameLine: {
    width: '60%',
    height: 14,
    borderRadius: 7,
  },
  messageLine: {
    width: '80%',
    height: 10,
    borderRadius: 5,
  },
  right: {
    alignItems: 'flex-end',
    rowGap: 6,
  },
  timeLine: {
    width: 36,
    height: 10,
    borderRadius: 5,
  },
  badge: {
    width: 22,
    height: 22,
    borderRadius: 11,
  },
});


