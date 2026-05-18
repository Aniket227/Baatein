import isNumber from 'lodash/isNumber';
import React from 'react';
import { Insets, StyleSheet, Text, TextStyle, TouchableOpacity, View, ViewStyle } from 'react-native';
import { AppColors } from '../../theme/colors';
import { capitalizeWord } from '../../utils/common';
import { HIT_SLOP, ORDER_TYPE, SYMBOLS } from '../constants/Constants';
import { FONT_WEIGHT, Typography } from '../../theme/typography';

interface IButton {
  buttonContainerStyle?: ViewStyle;
  buttonTextStyle?: TextStyle;
  cost?: number | undefined;
  hitSlop?: Insets;
  isDisabled?: boolean;
  onButtonPress?: () => void;
  title: string;
  disabledButtonStyle?: ViewStyle;
}

export const Button: React.FC<IButton> = (props: IButton) => {
  const { buttonContainerStyle, buttonTextStyle, cost, hitSlop, isDisabled, onButtonPress, title, disabledButtonStyle = {} } = props;
  const { containerStyle, partitionStyle, textTitleStyle, titleContainerStyle } = styles;
  const partitionColor: string = title === ORDER_TYPE.SELL ? AppColors.palette.transparentWhite : AppColors.palette.darkGreen;

  return (
    <TouchableOpacity
      disabled={isDisabled}
      onPress={onButtonPress}
      hitSlop={hitSlop}
      style={[containerStyle, buttonContainerStyle, isDisabled ? disabledButtonStyle : {}]}
    >
      {!isNumber(cost) && <Text style={[textTitleStyle, buttonTextStyle]}>{title}</Text>}
      {isNumber(cost) && (
        <View style={titleContainerStyle}>
          <Text style={[textTitleStyle, buttonTextStyle]}>{capitalizeWord(title)}</Text>
          <View
            style={{
              ...partitionStyle,
              backgroundColor: partitionColor,
            }}
          />
          <Text style={[textTitleStyle, buttonTextStyle]}>{`${SYMBOLS.RUPEES}${cost}`}</Text>
        </View>
      )}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
    containerStyle: {
      alignItems: 'center',
      backgroundColor: AppColors.primary,
      borderRadius: 4,
      flex: 1,
      flexDirection: 'column',
      justifyContent: 'center',
      paddingVertical: 12,
    },
    partitionStyle: {
      height: 22,
      width: 1,
      marginHorizontal: 14,
    },
    textTitleStyle: {
      color: AppColors.text,
      fontFamily: Typography.interSemiBold,
      fontSize: 17,
      fontWeight: FONT_WEIGHT.SEMI_BOLD,
      letterSpacing: 0,
      lineHeight: 22,
      paddingHorizontal: 0,
      textAlign: 'center',
    },
    titleContainerStyle: { flexDirection: 'row' },
  });

Button.defaultProps = {
  isDisabled: false,
  onButtonPress: () => {},
  hitSlop: HIT_SLOP.hitSlopFive,
};
