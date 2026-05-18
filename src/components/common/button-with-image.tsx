import React from 'react';
import {
  Image,
  ImageSourcePropType,
  ImageStyle,
  StyleProp,
  StyleSheet,
  Text,
  TextStyle,
  TouchableOpacity,
  View,
  ViewStyle,
} from 'react-native';
import { AppColors } from '../../theme/colors';

interface IButtonWithImage {
  imageSource?: ImageSourcePropType;
  leftImageSource?: ImageSourcePropType;
  containerStyle: ViewStyle;
  leftButtonIconContainerStyle?: ViewStyle;
  textContainerStyle?: ViewStyle;
  imageStyle?: StyleProp<ImageStyle>;
  leftImageStyle?: StyleProp<ImageStyle>;
  onButtonPress: () => void;
  touchEnabled?: boolean;
  buttonTitle?: string;
  buttonTitleStyle?: TextStyle;
  disableContainerStyle?: ViewStyle;
  disableTextStyle?: TextStyle;
}

export const ButtonWithImage: React.FC<IButtonWithImage> = (props: IButtonWithImage) => {
  const {
    containerStyle,
    imageSource,
    imageStyle,
    buttonTitle,
    onButtonPress,
    touchEnabled,
    buttonTitleStyle,
    leftImageSource,
    leftImageStyle,
    leftButtonIconContainerStyle,
    textContainerStyle,
    disableContainerStyle,
    disableTextStyle
  } = props;
  const { disabledContainerStyle, disabledTextStyle, disabledIconStyle } = styles;

  const isDisabledStyle = touchEnabled ? {} : disabledIconStyle;
  const buttonContainerStyle = touchEnabled ? containerStyle : { ...containerStyle, ...(disableContainerStyle !== undefined ? disableContainerStyle : disabledContainerStyle) };
  const buttonTextStyle = touchEnabled ? buttonTitleStyle : { ...buttonTitleStyle, ...(disableTextStyle !== undefined ? disableTextStyle : disabledTextStyle) };
  const renderButtonTitle = () => {
    if (buttonTitle) {
      return (
        <View style={textContainerStyle}>
          <Text style={buttonTextStyle}>{buttonTitle}</Text>
        </View>
      );
    }
    return null;
  };
  return (
    <TouchableOpacity disabled={!touchEnabled} onPress={onButtonPress} style={buttonContainerStyle}>
      <View style={leftButtonIconContainerStyle}>
        {leftImageSource ? <Image source={leftImageSource} style={[leftImageStyle, isDisabledStyle]} /> : null}
      </View>
      {renderButtonTitle()}
      {imageSource ? <Image source={imageSource} style={[imageStyle, isDisabledStyle]} /> : null }
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
    disabledContainerStyle: {
      backgroundColor: AppColors.palette.disabledPurpleColor,
    },
    disabledTextStyle: {
      color: AppColors.palette.whiteColor,
    },
    disabledIconStyle: {
      tintColor: AppColors.palette.whiteColor,
    },
  });

ButtonWithImage.defaultProps = {
  touchEnabled: true,
  buttonTitle: '',
  buttonTitleStyle: {},
};
