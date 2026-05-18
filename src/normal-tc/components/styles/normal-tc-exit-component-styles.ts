import { StyleSheet } from 'react-native';
import { AppColors } from '../../../theme/colors';
import { FONT_WEIGHT, Typography } from '../../../theme/typography';
const styles = StyleSheet.create({
  containerMena: {
    borderTopWidth: 2,
    borderColor: '#DDC890'
  },
  mainContainerStyle: {
    backgroundColor: AppColors.palette.darkBlack,
    borderTopLeftRadius: 10,
    borderTopRightRadius: 10,
    borderColor: AppColors.palette.trumpCardPlayerSelectionMinusText,
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  imageStyle: {
    width: 25,
    height: 20,
  },
  messageText: {
    fontSize: 20,
    color: AppColors.palette.whiteColor,
    fontFamily: Typography.interSemiBold,
    fontWeight: FONT_WEIGHT.SEMI_BOLD,
    marginBottom: 8,
    marginTop: 16
  },
  detailContainer: {
    width: '80%',
    marginVertical: 10,
  },
  detailText: {
    textAlign: 'center',
    fontSize: 18,

    color: AppColors.palette.whiteColor,
    fontFamily: Typography.interMedium,
    fontWeight: FONT_WEIGHT.SEMI_BOLD
  },
  buttonsContainerStyle: {
    width: '70%',
    marginVertical: 22,
    borderRadius: 18,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',

    backgroundColor: AppColors.palette.azureRadianceColor
  },
  buttonTextStyle: {
    marginVertical: 8,
    color: AppColors.palette.whiteColor,
    fontSize: 16,
    textAlign: 'center',
    fontFamily: Typography.interBlack,
    fontWeight: FONT_WEIGHT.BOLD,
  },
  tableButtonContainer: {
  },
  leaveTableText: {
    marginBottom: 8,
    color: AppColors.palette.redColor,
    fontSize: 16,
    fontWeight: FONT_WEIGHT.SEMI_BOLD,
    textAlign: 'center',
    fontFamily: Typography.interMedium,
    textDecorationLine: 'underline',
  }
});
export default styles;