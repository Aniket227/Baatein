import React from 'react';
import { Text, View, TouchableOpacity } from 'react-native';
import FastImage from '@d11/react-native-fast-image';
import { styles } from './format-carausel-item-styles';
import { ImageConstants } from '../../../../constants/image-constants';
import { useDispatch } from 'react-redux';
import { WINDOW_WIDTH } from '../../../../components/constants/Constants';
import { palette } from '../../../../theme/palette';
import { buyStarsLogService, CLICK_EVENT, EVENT_KEY, SC_CONTENT_NAME, TC_WIDGET_NAMES } from '../../../../services/analyticsService';
import { INormalTCContestFormat, setNormalTCSelectedFormat } from '../../../../redux/actions';

interface IFormatCarouselItem {
  format: INormalTCContestFormat;
  selected?: boolean;
  count: number;
}

export const FormatCarouselItem: React.FC<IFormatCarouselItem> = (props) => {
  const { format, selected } = props;
  const dispatch = useDispatch();

  const onFormatChange = () => {
    buyStarsLogService(CLICK_EVENT, {
      [SC_CONTENT_NAME.FORMAT_PAGE_NAME]: format.name,
      [SC_CONTENT_NAME.FORMAT_ID]: format.contestFormatId,
      [TC_WIDGET_NAMES.TC_WIDGET_NAME]: TC_WIDGET_NAMES.DECK,
      [EVENT_KEY.PAGE_NAME_KEY]: SC_CONTENT_NAME.HOME
    });
    dispatch(setNormalTCSelectedFormat(format.contestFormatId));
  };

  return (
    <View
      style={
        selected
          ? [
            styles.formatCarouselItemCommonStyle,
            styles.formatCarouselSelectedItemStyle,
            { width: WINDOW_WIDTH * 0.35},
          ]
          : [styles.formatCarouselItemCommonStyle, { width: WINDOW_WIDTH * 0.35 }]
      }
    >
      <TouchableOpacity style={styles.formatItemTouchableStyle} onPress={() => onFormatChange()} disabled={selected}>
        <FastImage source={format.image ? {uri: format.image} : ImageConstants.TRUMP_DECK_ICON} style={styles.formatCarouselItemIconStyle} resizeMode={'contain'} />
        <View>
          <Text
            adjustsFontSizeToFit
            style={
              selected
                ? [styles.formatCarouselItemTextStyle, { color: palette.whiteColor }]
                : [styles.formatCarouselItemTextStyle]
            }
          >
            {format.name}
          </Text>
        </View>
      </TouchableOpacity>
    </View>
  );
};
