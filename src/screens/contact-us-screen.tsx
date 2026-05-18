import React, { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Image, Linking, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useSelector } from 'react-redux';
import { GradientWrapper } from '../components/common/gradient-wrapper';
import { CONTACT_MAIL_URL, SCREEN_HEIGHT, SCREEN_WIDTH } from '../components/constants/Constants';
import { ImageConstants } from '../constants/image-constants';
// import FantasyHeader from '../fantasy/components/common/fantasy-header';
import { RootState } from '../store';
import {
  buyStarsLogService,
  CLICK_EVENT,
  EVENT_KEY,
  SIDE_MENU_CONTENT_NAME,
  SIDE_MENU_PAGE_NAME,
  SIDE_MENU_WIDGET_NAME,
} from '../services/analyticsService';
import { AppColors } from '../theme/colors';
import { FONT_WEIGHT, Typography } from '../theme/typography';

//Renders Contact Us Screen
export const ContactUsScreen = () => {
  const { t } = useTranslation();


  useEffect(() => {
    //   When a user Click on the contact us tab
    buyStarsLogService(CLICK_EVENT, {
      [EVENT_KEY.PAGE_NAME_KEY]: SIDE_MENU_PAGE_NAME,
      [EVENT_KEY.WIDGET_NAME_KEY]: SIDE_MENU_WIDGET_NAME,
      [EVENT_KEY.CONTENT_NAME_KEY]: SIDE_MENU_CONTENT_NAME.CONTACT_US,
    });
  }, []);
  const {
    buttonStyle,
    buttonTextStyle,
    containerStyle,
    emailTextStyle,
    imageStyle,
    titleTextStyle,
    subContainerStyle,
    subTitleTextStyle,
  } = styles;
  const { EMAIL_ICON } = ImageConstants;
  const { userPhoneNumber } = useSelector((state: RootState) => state.user);

  /**
   * Function used for redirect the user to mail client
   */
  const onMailPress = () => {
    const subject = `Mail from ${userPhoneNumber}`;
    Linking.openURL(`mailto:${CONTACT_MAIL_URL}?subject=${subject}`);
  };

  return  <GradientWrapper>
          <View style={containerStyle}>
            {/* <FantasyHeader isFromWallet={true} title={t('drawer_options.contact_us')} /> */}
            <View style={subContainerStyle}>
              <Text style={titleTextStyle}>{t('contact_us.title')}</Text>
              <Text style={subTitleTextStyle}>{t('contact_us.subtitle')}</Text>
              <Text style={emailTextStyle} onPress={onMailPress}>
                {CONTACT_MAIL_URL}
              </Text>
              <Image source={EMAIL_ICON} style={imageStyle} />
            </View>
            <TouchableOpacity style={buttonStyle} onPress={onMailPress}>
              <Text style={buttonTextStyle}>{t('contact_us.send')}</Text>
            </TouchableOpacity>
          </View>
        </GradientWrapper>
};


const styles = StyleSheet.create({
    buttonStyle: {
      backgroundColor: AppColors.palette.dodgerBlueColor,
      borderRadius: 4,
      marginBottom: 20,
      marginHorizontal: 20,
      paddingVertical: 12,
    },
    buttonTextStyle: {
      color: AppColors.palette.whiteColor,
      fontFamily: Typography.interSemiBold,
      fontSize: 17,
      fontWeight: FONT_WEIGHT.SEMI_BOLD,
      letterSpacing: -0.4,
      textAlign: 'center',
    },
    containerStyle: {
      backgroundColor: AppColors.palette.whiteColor,
      flex: 1,
    },
    emailTextStyle: {
      color: AppColors.palette.dodgerBlueColor,
      fontFamily: Typography.interBlack,
      fontSize: 20,
      fontWeight: FONT_WEIGHT.BOLD,
      lineHeight: 24,
      marginBottom: 51,
      textAlign: 'center',
    },
    imageStyle: {
      height: 165,
      marginBottom: 79,
      width: 200,
    },
    titleTextStyle: {
      color: AppColors.palette.mineShaftColor,
      fontFamily: Typography.interSemiBold,
      fontSize: 18,
      fontWeight: FONT_WEIGHT.SEMI_BOLD,
      lineHeight: 22,
      marginBottom: 32,
      textAlign: 'center',
    },
    subContainerStyle: {
      alignItems: 'center',
      flex: 1,
      paddingTop: 60,
    },
    subTitleTextStyle: {
      color: AppColors.palette.quickLightSilverColor,
      fontFamily: Typography.interMedium,
      fontSize: 16,
      fontWeight: FONT_WEIGHT.MEDIUM,
      lineHeight: 20,
      marginBottom: 6,
      textAlign: 'center',
    },
    bannerImageStyle: {
      marginLeft: -5,
      marginBottom: 10,
      marginTop: 2
    },
    dropdownContainer: {
      marginHorizontal: 14,
      marginVertical: 16,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between'
    },
    mainContainer: {
      marginHorizontal: 14,
      marginVertical: 16,
      flex: 1,
    },
    headerStyle: {
      fontWeight: FONT_WEIGHT.MEDIUM,
      color: AppColors.palette.mineShaftColor,
      fontSize: 12,
      fontFamily: Typography.interMedium,
      letterSpacing: 0,
      marginBottom: 4
    },
    scrollView: {
      maxHeight: SCREEN_HEIGHT * 0.15,
      borderColor: "#ececec",
      borderWidth: 1,
      borderRadius: 5,
      backgroundColor: "#f5f7fb",
    },
    issueDescText: { 
      textAlignVertical: 'top',
      color: AppColors.palette.mineShaftColor,
      fontSize: 12,
      fontWeight: FONT_WEIGHT.SEMI_BOLD,
      fontStyle: 'italic',
      paddingHorizontal: 16,
      paddingVertical: 17
    },
    uploadPhotoContainer: {
      marginTop: 20,
      marginBottom: 10
    },
    iconStyle: {
      width: 17,
      height: 18
    },
    bottomPaddingStyle: {
      paddingBottom: 40
    },
    imageNameStyle: {
      fontSize: 14,
      letterSpacing: 0,
      fontWeight: FONT_WEIGHT.SEMI_BOLD,
      fontFamily: Typography.interSemiBold,
      color: AppColors.palette.mineShaftColor,
      marginLeft: 15
    },
    crossIconStyle: {
      width: 19,
      height: 20
    },
    title: {
      fontWeight: FONT_WEIGHT.MEDIUM,
      color: AppColors.palette.mineShaftColor,
      fontSize: 12,
      fontFamily: Typography.interMedium,
      letterSpacing: 0,
      marginBottom: 4
    },
    footerContainer: {
      position: 'absolute', 
      bottom: 10, 
      width: SCREEN_WIDTH*0.94, 
      marginHorizontal: 12 
    },
    sendContainerStyle: {
      borderRadius: 4,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: AppColors.palette.greenBadgeColor,
      flexDirection: 'row',
    },
    sendTextColor:{
      fontSize: 16,
      letterSpacing: 0,
      fontWeight: FONT_WEIGHT.SEMI_BOLD,
      fontFamily: Typography.interSemiBold,
      color: AppColors.palette.whiteColor,
      marginVertical: 12,
      textTransform: 'uppercase',
      textAlign: 'center'
    },
    callIconStyle: {
      width: 18,
      height: 18,
      justifyContent: 'center',
      alignItems: 'center',
      alignSelf: 'center',
    },
    callbackTextStyle: {
      color: AppColors.palette.quickLightSilverColor,
      fontSize: 12,
      fontFamily: Typography.interMedium,
      fontWeight: FONT_WEIGHT.MEDIUM,
      textAlign: 'center',
      marginTop: 8,
      marginBottom: 8
    },
    tabBarStyle: { width: 240, alignSelf: 'center', height: 32, backgroundColor: 'white', borderRadius: 20 },
      tabBarContentContainerStyle: { marginTop: 1 },
      tabBarIndicatorStyle: { height: '100%', width: '50%', backgroundColor: AppColors.palette.dodgerBlue, borderRadius: 20 },
      tabBarIndicatorContainerStyle: { marginBottom: 0 },
      tabBarButtonStyle: { height: 28, width: 120, alignItems: 'center', justifyContent: 'center' },
      tabBarButtonTextFocussedStyle: {
          color: AppColors.palette.whiteColor,
          fontSize: 11,
          fontFamily: Typography.interBlack,
          fontWeight: FONT_WEIGHT.BOLD,
      },
      tabBarButtonTextBlurredStyle: {
          color: AppColors.palette.quickSilverColor,
          fontSize: 11,
          fontFamily: Typography.interMedium,
          fontWeight: FONT_WEIGHT.MEDIUM,
      },
      contactContainer: {
          borderRadius: 4,
          backgroundColor: AppColors.palette.greenBadgeColor,
          borderStyle: "solid",
          borderColor: AppColors.palette.greenBadgeColor,
          borderWidth: 1,
          width: "100%",
          justifyContent: 'center',
          alignItems: 'center',
          marginBottom: 20,
          padding: 8
      },
      contactTextStyle: {
        color: AppColors.palette.whiteColor,
          fontSize: 17,
          fontFamily: Typography.interSemiBold,
          fontWeight: FONT_WEIGHT.SEMI_BOLD,
      },
      contactBelowTextStyle: {
        color: AppColors.palette.whiteColor,
          fontSize: 13,
          fontFamily: Typography.interMedium,
          fontWeight: FONT_WEIGHT.MEDIUM,
      },
      sendMailStyle: {
        color: AppColors.palette.mineShaftColor,
          fontSize: 12,
          fontFamily: Typography.interMedium,
          fontWeight: FONT_WEIGHT.MEDIUM, 
      },
      sendIconStyle: {
        width: 10, 
        height: 14, 
        tintColor: AppColors.palette.whiteColor
      },
      starStyle: {
        color: AppColors.palette.redColor
      },
      orTextStyle: {
        color: AppColors.palette.blackColor,
        fontSize: 12,
        fontFamily: Typography.interMedium,
        fontWeight: FONT_WEIGHT.MEDIUM,
      },
      sendTextStyle: {
        color: AppColors.palette.greenBadgeColor,
        fontSize: 12,
        fontFamily: Typography.interMedium,
        fontWeight: FONT_WEIGHT.MEDIUM,
        textDecorationLine: 'underline'
      },
      headerContainer: {
        alignSelf: 'center',
        justifyContent: 'center',
        alignItems: 'center',
        marginTop: 16,
      },
      getInTouch: {
        fontSize: 20,
        fontWeight: FONT_WEIGHT.SEMI_BOLD,
        fontFamily: Typography.interSemiBold,
        color: AppColors.palette.dodgerBlueColor,
        textAlign: 'center'
      },
      ifYouHave: {
        fontSize: 12,
        width: SCREEN_WIDTH*0.7,
        lineHeight: 18,
        fontFamily: Typography.interRegular,
        color: AppColors.palette.mineShaftColor,
        textAlign: "center",
        flexWrap: 'wrap'
      },
      divider: {
        height: 3,
        alignSelf: 'center',
        width: SCREEN_WIDTH*0.9, 
        backgroundColor: "#ececec",
        marginTop: 20,
        marginBottom: 14
      }
  });