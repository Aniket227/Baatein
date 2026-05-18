import { Dimensions, PixelRatio } from 'react-native';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('screen');

const widthBaseScale = SCREEN_WIDTH / 375;
const heightBaseScale = SCREEN_HEIGHT / 735;

const normalize = (size: number, based: string = 'width') => {
  const newSize = based === 'height' ? size * heightBaseScale : size * widthBaseScale;
  return Math.round(PixelRatio.roundToNearestPixel(newSize));
};

//for width  pixel
const scaleWidth = (size: number) => {
  return normalize(size, 'width');
};

//for height  pixel
const scaleHeight = (size: number) => {
  return normalize(size, 'height');
};

//for font  pixel
const scaleFont = (size: number) => {
  return scaleHeight(size);
};

const scale720Height = (size: number) => {
  return (SCREEN_HEIGHT / 720) * size;
};

const scale360Width = (size: number) => {
  return (SCREEN_WIDTH / 360) * size;
};

export { scaleFont, scaleHeight, scaleWidth, scale720Height, scale360Width, normalize };
