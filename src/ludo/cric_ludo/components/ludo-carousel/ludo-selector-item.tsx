import React, { useMemo } from 'react';
import { Text, TouchableOpacity, Image, ImageBackground } from 'react-native';
import { StyleSheet } from 'react-native';
import { ImageConstants } from '../../../../constants/image-constants';
import { AppColors } from '../../../../theme/colors';
import { FONT_WEIGHT } from '../../../../theme/typography';
import { INormalTCContestFormat } from '../../../../types/clTypes';
import { useDispatch } from 'react-redux';
import { buyStarsLogService, EVENT_KEY, LUDO_CONTENT_NAME, LUDO_TAB_CLICK_EVENT, TC_WIDGET_NAMES } from '../../../../services/analyticsService';
import { setCLSelectedFormat } from '../../../../ludo/redux/actions/ludo-contests/reducer/cl-all-contests-reducer';

interface IFormatCarouselItem {
  format: INormalTCContestFormat;
  selected?: boolean;
  count: number;
}

const LudoSelectorItem: React.FC<IFormatCarouselItem> = (props) => {

  const { format, selected } = props;
  const dispatch = useDispatch();

  const onFormatChange = () => {
    buyStarsLogService(LUDO_TAB_CLICK_EVENT, {
      [LUDO_CONTENT_NAME.FORMAT_PAGE_NAME]: format?.name,
      [LUDO_CONTENT_NAME.FORMAT_ID]: format?.contestFormatId,
      [LUDO_CONTENT_NAME.LUDO_VERSION]: format?.description,
      [TC_WIDGET_NAMES.TC_WIDGET_NAME]: TC_WIDGET_NAMES?.DECK,
      [EVENT_KEY.PAGE_NAME_KEY]: LUDO_CONTENT_NAME?.HOME,
    });
    dispatch(setCLSelectedFormat({formatId: format.contestFormatId, version: format.description }));
  };

  const touchableOpacityStyle = useMemo(() => {
    return [
      styles.card,
      selected ? styles.selectedCard : styles.unselectedCard
    ];
  }, [selected]);

  const imageBackgroundSource = useMemo(() => {
    return (selected ? ImageConstants.SELECTED_LUDO_CAROUSEL : ImageConstants.UNSELECTED_LUDO_CAROUSEL);
  }, [selected]);

  const imageSource = useMemo(() => {
    return (format?.image ? { uri: format?.image } : ImageConstants.UNSELECTED_LUDO_CAROUSEL);
  }, [format?.image]);

  const imageStyle = useMemo(() => {
    return [
      styles.image,
      selected ? styles.selectedImage : styles.unselectedImage
    ];
  }, [selected]);

  const textStyle = useMemo(() => {
    return [
      styles.text,
      selected ? styles.selectedText : styles.unselectedText,
    ];
  }, [selected]);

  return (
    <TouchableOpacity
      style={touchableOpacityStyle}
        onPress={onFormatChange}
    >
      <ImageBackground 
        source={imageBackgroundSource}
        style={styles.innerContainer}
      >
      <Image
        source={imageSource} // Replace with your actual image path
        style={imageStyle}
      />
      <Text
        style={textStyle}
      >
        {format?.name}
      </Text>
      </ImageBackground>
    </TouchableOpacity>
  );
};

export default LudoSelectorItem;

export const styles = StyleSheet.create({
  innerContainer: {
    width: "100%", 
    height: "100%", 
    justifyContent: 'space-between', 
    alignItems: 'center',
    paddingVertical: 1
  },
  selected: {
    backgroundColor: AppColors.palette.transparent,

  },
  text: {
    fontSize: 11,
    fontWeight: FONT_WEIGHT.BOLD,
  },
  selectedText: {
    color: AppColors.palette.whiteColor,
    bottom: 19
  },
  unselectedText: {
    color: AppColors.palette.formatUnselectedText,
    bottom: 11
  },
  card: {
    aspectRatio: 1.9,
    borderRadius: 12,
    justifyContent: 'flex-start',
    alignItems: 'flex-start',
    position: "relative",
  },
  selectedCard: {
    height: "98%",
    marginTop: 4
  },
  unselectedCard: {
    height: "92%",
    marginTop: 0
  },
  image: {
    width: "44%",
    height: 46,
    resizeMode: "contain",
  },
  selectedImage: {marginTop: 0},
  unselectedImage: {marginTop: 2}
});
