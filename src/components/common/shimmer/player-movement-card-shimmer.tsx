import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Shimmer } from '../native/shimmer';


export const PlayerMovementCardShimmer = () => {
  const { bottomCardShimmerStyle, containerStyle, topCardShimmerStyle } = styles;
  return (
    <View style={containerStyle}>
      <Shimmer  style={bottomCardShimmerStyle} />
      <Shimmer  style={topCardShimmerStyle} />
    </View>
  );
};

const styles = StyleSheet.create({
  bottomCardShimmerStyle: {
    height: 13,
    width: 30,
    borderRadius: 2,
  },
  containerStyle: {
    alignItems: 'center',
    flexDirection: 'row',
  },
  topCardShimmerStyle: {
    height: 32,
    width: 80,
    borderRadius: 2,
    marginLeft: 5,
  },
});
