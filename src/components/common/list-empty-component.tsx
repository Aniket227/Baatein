import get from 'lodash/get';
import React from 'react';
import { useTranslation } from 'react-i18next';
import { Image, ImageSourcePropType, ImageStyle, StyleSheet, Text, TextStyle, View } from 'react-native';

import { ImageConstants } from '../../constants/image-constants';
import { AppColors } from '../../theme/colors';
import { isAndroid } from '../../utils/common';
import { FONT_WEIGHT, Typography } from '../../theme/typography';
import { WINDOW_HEIGHT } from '../constants/Constants';

interface IListEmptyComponent {
  customImageStyle?: ImageStyle;
  emptyComponentImage?: ImageSourcePropType;
  textComponentImage?: ImageSourcePropType;
  titleTextFontSize?: number;
  height?: string | number;
  message?: string;
  messageStyle?: TextStyle;
  title?: string;
}
export const ListEmptyComponent: React.FC<IListEmptyComponent> = (props: IListEmptyComponent) => {
  const { t } = useTranslation();
  const message: string = get(props, ['message'], '');
  const emptyComponentImage = get(props, ['emptyComponentImage'], ImageConstants.LOCKER_EMPTY);
  const customImageStyle = get(props, ['customImageStyle'], {});
  const title = get(props, ['title'], t('no_result_found'));
  const { containerStyle, headerTextStyle, imageStyle, messageTextStyle, subContainerStyle, imageTextStyle, titleTextStyle } =
    styles;
  const { height, textComponentImage, titleTextFontSize, messageStyle } = props;
  const heightStyle = height ? { height } : {};
  const titleStyle = titleTextFontSize ? [titleTextStyle, { fontSize: titleTextFontSize }] : headerTextStyle;
  return (
    <View style={[containerStyle, heightStyle]}>
      <View style={[subContainerStyle]}>
        <Image source={emptyComponentImage} style={[imageStyle, customImageStyle]} />
        {title ? <Text style={titleStyle}>{`${title}`}</Text> : null}
        {message ? <Text style={[messageTextStyle, messageStyle]}>{message}</Text> : null}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  containerStyle: {
    alignItems: 'center',
    justifyContent: 'center',
    height: WINDOW_HEIGHT * 0.72,
  },
  headerTextStyle: {
    color: AppColors.tertiary,
    marginBottom: 12,
    marginTop: 24,
    fontWeight: isAndroid() ? FONT_WEIGHT.EXTRA_BOLD : FONT_WEIGHT.BOLD,
    fontSize: 18,
    lineHeight: 21,
  },

  titleTextStyle: {
    color: AppColors.tertiary,
    marginBottom: 12,
    marginTop: 24,
    fontWeight: isAndroid() ? FONT_WEIGHT.BOLD : FONT_WEIGHT.SEMI_BOLD,
    lineHeight: 21,
    fontFamily: isAndroid() ? Typography.interBlack : Typography.interSemiBold,
  },

  imageStyle: { height: 189, width: 266 },
  messageTextStyle: {
    color: AppColors.tertiaryLight,
    fontWeight: isAndroid() ? FONT_WEIGHT.SEMI_BOLD : FONT_WEIGHT.MEDIUM,
    fontSize: 12,
    lineHeight: 18,
  },
  subContainerStyle: { justifyContent: 'center', alignItems: 'center' },

  imageTextStyle: {
    height: 80,
    width: 285,
    marginTop: 31,
  },
});
