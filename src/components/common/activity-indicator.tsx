import LottieView from 'lottie-react-native';
import React from 'react';
import { View, ViewStyle } from 'react-native';
import styles from './activity-indicator-styles.ts';
import { ImageConstants } from '../../constants/image-constants.ts';

//Interface for Activity Indicator Component
interface IActivityIndicator {
  indicatorStyle?: ViewStyle;
  isLoaderActive: boolean;
  shouldShowOverlay?: boolean;
}

// Renders Activity Indicator Component
export const ActivityIndicator: React.FC<IActivityIndicator> = (props: IActivityIndicator) => {
  const { indicatorStyle, isLoaderActive, shouldShowOverlay } = props;
  const { containerStyle, loaderStyle, overlayStyle } = styles;
  const overlayStyling = shouldShowOverlay ? overlayStyle : {};

  if (isLoaderActive) {
    return (
      <View style={[containerStyle, overlayStyling]}>
        <LottieView style={[loaderStyle, indicatorStyle]} source={ImageConstants.LOTTIE_LOADER} autoPlay loop />
      </View>
    );
  } else {
    return null;
  }
};

ActivityIndicator.defaultProps = {
  indicatorStyle: {},
  shouldShowOverlay: true,
};
