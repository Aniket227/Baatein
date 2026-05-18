import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Shimmer } from '../../components/common/native/shimmer';
import { AppColors } from '../../theme/colors';
import { WINDOW_WIDTH } from '../../components/constants/Constants';

export const ContestCardShimmerComponent = () => {

  return (
    <View style={styles.containerStyle}>
      <Shimmer style={styles.imageStyle} visible={false} />
      <Shimmer style={styles.imageStyle} visible={false} />
      <Shimmer style={styles.imageStyle} visible={false} />
      <Shimmer style={styles.imageStyle} visible={false} />
      <Shimmer style={styles.imageStyle} visible={false} />
      <Shimmer style={styles.imageStyle} visible={false} />
      <Shimmer style={styles.imageStyle} visible={false} />
      <Shimmer style={styles.imageStyle} visible={false} />
      <Shimmer style={styles.imageStyle} visible={false} />
      <Shimmer style={styles.imageStyle} visible={false} />
      <Shimmer style={styles.imageStyle} visible={false} />
      <Shimmer style={styles.imageStyle} visible={false} />
    </View>
  );
};

const styles = StyleSheet.create({
  containerStyle: {
    backgroundColor: AppColors.palette.transparent,
    paddingVertical: 10,
    width: "100%",
    justifyContent: "center",
    alignItems: "center",
    borderRadius: 8,
  },
  imageStyle: {
    width: WINDOW_WIDTH * 0.9,
    height: 60,
    marginVertical: 12,
    borderRadius: 8,
  },
})