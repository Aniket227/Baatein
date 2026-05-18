import React from 'react';
import { View } from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { AppColors } from '../../theme/colors';
import styles from './gradient-wrapper-style';
import { SafeAreaView } from 'react-native-safe-area-context';

interface IGradientWrapper {
  children: JSX.Element;
  enableSafeAreaView?: boolean;
}
export const GradientWrapper: React.FC<IGradientWrapper> = (props: IGradientWrapper) => {
  const { children, enableSafeAreaView } = props;
  const { containerStyle, bottomSafeAreaViewStyle, disabledSafeAreaViewStyle } = styles;

  return (
    <LinearGradient
      style={containerStyle}
      colors={[AppColors.palette.blueZodiacColor, AppColors.palette.deepCoveColor, AppColors.palette.blueZodiacColor]}
      start={{ x: 0, y: 0.5 }}
      end={{ x: 1, y: 0.5 }}
    >
      {enableSafeAreaView ? (
        <SafeAreaView style={[containerStyle]}>{children}</SafeAreaView>
      ) : (
        <View style={disabledSafeAreaViewStyle}>{children}</View>
      )}
      <View style={bottomSafeAreaViewStyle} />
    </LinearGradient>
  );
};

GradientWrapper.defaultProps = {
  enableSafeAreaView: true,
};
