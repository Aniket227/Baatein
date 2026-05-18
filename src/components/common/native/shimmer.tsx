import React from 'react';
import { requireNativeComponent, StyleSheet } from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import ShimmerPlaceholder from 'react-native-shimmer-placeholder';
import { palette } from '../../../theme/palette';
import { isAndroid } from '../../../utils/common';

const NativeShimmer = requireNativeComponent('BuystarsShimmer');
export enum SHIMMER_TYPES {
  ALL_MATCHES,
  FANTASY_ALL_CONTEST,
  TAB_SHIMMER,
}

interface ShimmerProps {
  style: any;
  visible?: boolean;
  children?: React.ReactNode;
}

export const Shimmer: React.FC<ShimmerProps> = (props: ShimmerProps) => {
  return <ShimmerPlaceholder LinearGradient={LinearGradient} style={[styles.defaultStyle, props.style]}>
    {props.visible && props.children}
  </ShimmerPlaceholder>

};

const styles = StyleSheet.create({
  defaultStyle: {
    backgroundColor: palette.baateinThemeColor2,
    opacity: 0.5,
  },
});
