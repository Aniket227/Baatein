import { StyleSheet } from 'react-native';
import { getStatusBarHeight } from 'react-native-status-bar-height';
import { AppColors } from '../../theme/colors';

const styles = StyleSheet.create({
  containerStyle: {
    flex: 1,
  },
  bottomSafeAreaViewStyle: {
    alignSelf: 'stretch',
    backgroundColor: AppColors.palette.blueZodiacColor,
    bottom: 0,
    height: '50%',
    position: 'absolute',
    width: '100%',
    zIndex: -1,
  },
  disabledSafeAreaViewStyle: {
    flex: 1,
    marginTop: getStatusBarHeight(),
  },
});

export default styles;
