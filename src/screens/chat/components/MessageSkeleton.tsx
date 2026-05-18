import React from 'react';
import { View, StyleSheet } from 'react-native';
import { Shimmer } from '../../../components/common/native/shimmer';

interface Props {
  align?: 'left' | 'right';
}

export const MessageSkeleton = ({ align = 'left' }: Props) => {
  const isLeft = align === 'left';
  return (
    <View style={[styles.container, isLeft ? styles.leftContainer : styles.rightContainer]}>
      {/* {!isLeft && <View style={styles.avatarSpacer} />}
      {isLeft && <Shimmer style={styles.avatar} />} */}
      <View style={styles.bubbleWrapper}>
        <Shimmer style={[styles.bubble, isLeft ? styles.bubbleLeft : styles.bubbleRight]} />
        <Shimmer style={[styles.timeLine, isLeft ? styles.timeLeft : styles.timeRight]} />
      </View>
      {/* {!isLeft && <Shimmer style={styles.avatar} />}
      {isLeft && <View style={styles.avatarSpacer} />} */}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    marginBottom: 12,
    alignItems: 'flex-start',
  },
  leftContainer: {
    justifyContent: 'flex-start',
  },
  rightContainer: {
    justifyContent: 'flex-end',
  },
  avatar: {
    width: 35,
    height: 35,
    borderRadius: 50,
    marginHorizontal: 5,
  },
  avatarSpacer: {
    width: 45,
  },
  bubbleWrapper: {
    flex: 1,
  },
  bubble: {
    maxWidth: '70%',
    borderRadius: 15,
    height: 44,
  },
  bubbleLeft: {
    marginRight: 'auto',
  },
  bubbleRight: {
    marginLeft: 'auto',
  },
  timeLine: {
    width: 60,
    height: 10,
    borderRadius: 6,
    marginTop: 6,
  },
  timeLeft: {
    marginRight: 'auto',
  },
  timeRight: {
    marginLeft: 'auto',
  },
});


