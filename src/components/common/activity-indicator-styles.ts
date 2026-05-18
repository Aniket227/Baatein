import { StyleSheet } from 'react-native';
import { AppColors } from '../../theme/colors';
import { WINDOW_HEIGHT, WINDOW_WIDTH } from '../constants/Constants';

const styles = StyleSheet.create({
  containerStyle: {
    alignItems: 'center',
    height: '100%',
    justifyContent: 'center',
    position: 'absolute',
    width: '100%',
    zIndex: 999
  },
  loaderStyle: {
    height: 50,
    width: 50,
  },
  loaderStyleMena: {
    height: 80,
    width: 80
  },
  overlayStyle: {
    backgroundColor: AppColors.palette.partialTransparentColor,
    height: WINDOW_HEIGHT,
    width: WINDOW_WIDTH,
  },
});

export default styles;
