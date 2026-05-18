import { StyleSheet } from 'react-native';
import { STATUS_BAR_HEIGHT, WINDOW_HEIGHT, isPlaystoreApp } from '../../components/constants/Constants';
import { AppColors } from '../../theme/colors';
import { FONT_WEIGHT, Typography } from '../../theme/typography';
import { isAndroid } from '../../utils/common';

const BG_IMG_PADDING_TOP = isAndroid() ? STATUS_BAR_HEIGHT - 20 : STATUS_BAR_HEIGHT - 10;

const styles = StyleSheet.create({
  appleButtonStyle: {
    height: 47,
    width: '100%',
  },
  backgroundImageContainerStyle: {
    height: WINDOW_HEIGHT,
    justifyContent: 'space-between',
    paddingTop: BG_IMG_PADDING_TOP,
  },
  backgroundImagePlaystoreContainerStyle: {
    height: WINDOW_HEIGHT,
    paddingTop: BG_IMG_PADDING_TOP,
  },

  buttonContainerStyle: {
    marginTop: 16,
  },

  buttonStyle: {
    alignItems: 'center',
    backgroundColor: AppColors.palette.shuttleGrey,
    borderRadius: 4,
    justifyContent: 'center',
  },

  buyStarImageStyle: {
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 43,
    top: 32,
  },

  countryCodeTextStyle: {
    color: AppColors.text,
    fontFamily: Typography.interExtraBold,
    fontSize: 17,
    fontWeight: FONT_WEIGHT.BOLD,
  },

  otpButtonContainerStyle: {
    top: 24,
  },

  textInputContainerStyle: {
    alignItems: 'center',
    backgroundColor: AppColors.palette.shuttleGrey,
    borderRadius: 4,
    flexDirection: 'row',
    marginTop: 43,
    paddingHorizontal: 19,
    paddingVertical: 14,
  },

  errorTextStyle: {
    color: AppColors.primary,
    fontSize: 14,
    top: 4,
  },

  invalidNumberStyle: {
    borderColor: AppColors.primary,
    borderWidth: 1,
  },

  buyStarTopImageStyle: {
    height: 70,
    width: 120,
  },
  buyStarTopImageStyleLudo: {
    height: 63,
    width: 223,
  },
  textInputStyle: {
    color: AppColors.text,
    fontFamily: Typography.interMedium,
    fontSize: 17,
    fontWeight: FONT_WEIGHT.MEDIUM,
    marginLeft: 16,
    padding: 0,
    width: '80%',
  },

  textInputPlaceHolderStyle: {
    color: AppColors.palette.whiteColor,
    opacity: 0.6,
  },

  textOtpButtonContainerStyle: {
    paddingHorizontal: 16,
  },

  otherLoginButtonContainerStyle: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: 16,
  },

  otpButtonTextContainerStyle: {
    alignItems: 'center',
    backgroundColor: AppColors.secondary,
    borderRadius: 4,
    justifyContent: 'center',
  },
  disabledOtpButtonTextContainerStyle: {
    backgroundColor: AppColors.palette.azureRadianceBackgroundColor
  },

  otpTextStyle: {
    color: AppColors.text,
    fontFamily: Typography.interSemiBold,
    fontWeight: FONT_WEIGHT.SEMI_BOLD,
    paddingVertical: 14,
  },

  loginButtonStyle: {
    justifyContent: 'center',
    alignItems: 'center',
    paddingBottom: isAndroid() ? 42 : 32,
    paddingHorizontal: 32,
    flexDirection: 'row',
    marginTop: isPlaystoreApp ? 16 : 0
  },

  bottomTextContainerStyle: {
    alignItems: 'center',
    marginTop: 24,
  },

  buttonTextStyle: {
    color: AppColors.text,
    fontWeight: FONT_WEIGHT.SEMI_BOLD,
    paddingVertical: 14,
  },

  bottomTextStyle: {
    color: AppColors.palette.Gray81Color,
    fontFamily: Typography.interRegular,
    fontSize: 12,
    fontWeight: FONT_WEIGHT.NORMAL,
    lineHeight: 22,
    paddingBottom: 5,
  },

  imageHeightStyle: {
    height: 47,
  },

  buttonImageStyle: {
    borderRadius: 4,
  },

  termsServiceStyle: {
    borderBottomColor: AppColors.palette.Gray81Color,
    borderBottomWidth: 1,
  },

  textDecoration: {
    textDecorationLine: 'underline',
  },
  trueCallerButtonStyle: {
    backgroundColor: 'rgba(106, 108, 111, 0.4)',
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 4,
    marginBottom: 12,
  },
  trueCallerIconStyle: {
    width: 24,
    height: 24,
    position: 'absolute',
    left: 16,
  },
  otpDisabledButtonTextContainerStyle: {
    alignItems: 'center',
    backgroundColor: AppColors.palette.greyLabelColor,
    borderRadius: 4,
    justifyContent: 'center',
  },
  appUpdateViewStyle: {
    alignItems: "center",
    justifyContent: "center",
    flex: 1
  },
  downloadingTextStyle: {
    color: "#ffffff",
    marginTop: 100
  },
  proberLogoStyle: {
    resizeMode: "contain",
    height: 63,
    width: 200,
  }
});
export default styles;
