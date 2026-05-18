import AsyncStorage from '@react-native-async-storage/async-storage';
import analytics from '@react-native-firebase/analytics';
import { useNavigation, useRoute } from '@react-navigation/core';
import CleverTap from 'clevertap-react-native';
import isEmpty from 'lodash/isEmpty';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Alert, Dimensions, Image, ImageBackground, Keyboard, Platform, Pressable, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import Config from 'react-native-config';
import DeviceInfo from 'react-native-device-info';
import RNOtpVerify from 'react-native-otp-verify';
import publicIP from 'react-native-public-ip';
import { useDispatch, useSelector } from 'react-redux';
import { APP_TYPE, AUTH_TOKEN, REFRESH_TOKEN, USER_PHONE_KEY, isPlaystoreApp } from '../../components/constants/Constants';
import { envConstants } from '../../constants/env-contants';
import { ImageConstants } from '../../constants/image-constants';
import { ROUTE_NAMES } from '../../navigation/constants';
import { userRegister, userSignup } from '../../store/slices';
import {
  CLICK_EVENT,
  ERROR_DISPLAYED_EVENT,
  EVENT_KEY,
  LOGIN_FIRST_TIME,
  LOGIN_SCREEN_CONTENT_NAME,
  LOGIN_SCREEN_ERROR_TYPE,
  LOGIN_SCREEN_PAGE_NAME,
  LOGIN_SCREEN_TYPE,
  LOGIN_SCREEN_WIDGET_NAME,
  LOGIN_SUCCESSFUL_EVENT,
  buyStarsLogService
} from '../../services/analyticsService';
import { Api } from '../../services/api';
import APIService from '../../services/api-service';
import { buyStarsDataTrackingService } from '../../services/dataTrackingService/buy-stars-data-tracking-service';
import { checkIsSuspiciousUser, getAppTypeEventName, isAndroid } from '../../utils/common';
import { confirmToken } from '../../utils/login-flow-utility';
import { loginErrorEvent } from './login-screen';
import { setUserPhoneKey, setUserPhoneNumber } from '../../store/slices';
import { RootState } from '../../store';
import { UserRegisterData, UserSignUpData } from '../../types/auth';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ButtonWithImage } from '../../components/common/button-with-image';
import { palette } from '../../theme/palette';
import { FONT_WEIGHT, Typography } from '../../theme/typography';
import { AppColors } from '../../theme/colors';
import { ActivityIndicator } from '../../components/common/activity-indicator';
import FastImage from '@d11/react-native-fast-image';
import { fonts } from '../../utils/fonts';
import { useAppSelector } from '../../store';

//interface for parameter from route
interface IParams {
  phoneNumber: string;
}

const INITIAL_TIMER = 20;
const TIMER_UPDATE_INTERVAL = 1000; // in milliseconds
const OTP_LENGTH = 6;
const { width, height } = Dimensions.get("window");
const banners = [1, 2, 3]; // dummy data

//this function used for getting the resend time for OTP
const getResendTime = (duration: number) => {
  const minutes = Math.floor(duration / 60);
  const seconds = duration - minutes * 60;
  const minuteValue = `${minutes}`.padStart(2, '0');
  const secondsValue = `${seconds}`.padStart(2, '0');
  return `${minuteValue}:${secondsValue}`;
};

//Renders OTP Validation Screen
export const OTPScreen = () => {
  const { t } = useTranslation();
  const navigation = useNavigation();
  const route = useRoute();
  const dispatch = useDispatch();
  const isHindiEnabled = useAppSelector((state: RootState) => state.developerOptions.isHindiEnabled);
  const styles = useMemo(() => createStyles(), [isHindiEnabled]);
  const { isUserSignedUp, isLoginError, userDetails } = useSelector((state: RootState) => state.userSignup);
  const { showBlockedModal, showUserExceedModal, showUserTokenMismatchModal, geoLongitude, geoLatitude, authUid } = useSelector((state: RootState) => state.user);
  const { isNewUser, suspiciousUser } = userDetails as UserSignUpData;

  const { phoneNumber } = route.params as IParams;
  const [timer, setTimer] = useState(INITIAL_TIMER);
  const [resendTime, updateResendTime] = useState(`00:${timer}`);
  const [isOTPResent, setIsOTPResent] = useState(false);
  const [isFirstTimeLoading, setFirstTimeLoading] = useState(true);
  const [otp, setOTP] = useState('');
  const otpRef = useRef<any>()
  const [isError, setError] = useState(false);
  const [otpVerification, setOtpVerification] = useState(false);
  const [puplicIpAdd, setPublicIpAdd] = useState("");
  const [isAutoFilled, setIsAutoFilled] = useState(false);

  const os = Platform.OS.toUpperCase();
  const deviceId = useRef<string>("");
  const active = true;

  /**
   * this function is used for navigate user to home page after OTP verification
   * @param isLoggedIn
   */
  const navigateToHomeScreen = async (isLoggedIn: boolean | undefined) => {
    if (checkIsSuspiciousUser(dispatch, suspiciousUser)) {
      return;
    }
    buyStarsDataTrackingService(os, phoneNumber, deviceId.current, 'Mobile');
    const appType = Config.APP_TYPE === APP_TYPE.TRADE ? 'Trading' : 'Fantasy';
    const facebookEventName = `Login Successful(${appType})`;
    const customProperties = {
      LoginType: 'Sign_Up',
      Platform: 'App',
    };

    if (isLoggedIn) {
      if (isNewUser) {

        // Branch Login Event
        const branchLoginEvent = new BranchEvent(BranchEvent.Login);
        branchLoginEvent.customData = {
          LoginType: 'Login_In',
          userId: authUid || '',
        };
        branchLoginEvent.logEvent();
        analytics().logSignUp({
          method: 'phoneNumber'
        }).then((resp: void) => { });
      }
      CleverTap.onUserLogin({ Phone: phoneNumber, 'Identity': authUid, userId: authUid, "MSG-whatsapp": true, app_type: isPlaystoreApp ? APP_TYPE.FANTASY_PLAYSTORE : Config.APP_TYPE, appType: isPlaystoreApp ? APP_TYPE.FANTASY_PLAYSTORE : Config.APP_TYPE, deviceId: deviceId.current });

      navigation.reset({
        index: 1,
        routes: [{ name: ROUTE_NAMES.DRAWER_NAVIGATOR }],
      });

      setOtpVerification(false);
      dispatch(setUserPhoneNumber(phoneNumber));
      dispatch(setUserPhoneKey(phoneNumber))
    }
  };

  /**
   * this function navigates the user back to the login screen
   */
  const editPress = () => {
    // User edits phone number
    buyStarsLogService(CLICK_EVENT, {
      [EVENT_KEY.PAGE_NAME_KEY]: LOGIN_SCREEN_PAGE_NAME,
      [EVENT_KEY.WIDGET_NAME_KEY]: LOGIN_SCREEN_WIDGET_NAME,
      [EVENT_KEY.CONTENT_NAME_KEY]: LOGIN_SCREEN_CONTENT_NAME.EDIT_PHONE_NUMBER,
    });
    isAndroid() && RNOtpVerify.removeListener();
    navigation.navigate(ROUTE_NAMES.LOGIN_SCREEN);
  };

  /**
   * this function used for resend OTP to the user
   */
  const resendOtp = async () => {
    if (timer) return;
    try {
      // User presses resend OTP
      buyStarsLogService(CLICK_EVENT, {
        [EVENT_KEY.PAGE_NAME_KEY]: LOGIN_SCREEN_PAGE_NAME,
        [EVENT_KEY.WIDGET_NAME_KEY]: LOGIN_SCREEN_WIDGET_NAME,
        [EVENT_KEY.CONTENT_NAME_KEY]: LOGIN_SCREEN_CONTENT_NAME.RESEND_OTP,
      });
      setOtpVerification(true);
      setOTP('')
      const getOtpResponse = await Api.getOtp(phoneNumber.replace('+91 ', '91'));
      if (getOtpResponse?.data?.otpresponse !== 'SUCCESS') {
        Alert.alert('Something Went Wrong!!');
      }

      setTimer(INITIAL_TIMER);
      setIsOTPResent(true);
      otpRef.current?.focus()
    } catch (error) {
    } finally {
      setOtpVerification(false);
    }
  };


  const validateOtpViaNetcore = (code: string) => {
    setOtpVerification(true);
    const obj = {
      data: {
        phone: phoneNumber.replace(' ', ''),
        otp: code,
      },
      onSuccess: async (res: UserRegisterData) => {
        setOTP('');
        if (res.otpresponse !== 'OTPFAILED') {
          APIService.resetAuthorization();
          await AsyncStorage.setItem(AUTH_TOKEN, res.sessionToken);
          await AsyncStorage.setItem(USER_PHONE_KEY, phoneNumber.replace(' ', ''));
          APIService.updateAuthToken(res.sessionToken);
          const isLoggedIn = await confirmToken("");
          if (isLoggedIn) {
            dispatch(userSignup({
              deviceId: deviceId.current,
              os,
              active,
              otpAutoRead: isAutoFilled,
              ipAddress: puplicIpAdd,
              latitude: geoLatitude || null,
              longitude: geoLongitude || null
            }));
          }
        } else {
          // User types an invalid OTP
          buyStarsLogService(ERROR_DISPLAYED_EVENT, {
            [EVENT_KEY.PAGE_NAME_KEY]: LOGIN_SCREEN_PAGE_NAME,
            [EVENT_KEY.ERROR_TYPE_KEY]: LOGIN_SCREEN_ERROR_TYPE.INVALID_OTP,
            [EVENT_KEY.OTP_KEY]: otp,
            [EVENT_KEY.PHONE_NUMBER_KEY]: phoneNumber,
          });
          setOtpVerification(false);
          setError(true);
        }
      },
      onFail: () => {
        setOtpVerification(false);
      },
    };
    dispatch(userRegister(obj));
  };

  /**
   * this function is used for navigating the user back to login screen
   */
  const handleAlertButtonPress = () => {
    navigation.reset({
      index: 1,
      routes: [{ name: ROUTE_NAMES.LOGIN_NAVIGATOR }],
    });
  };

  /**
  * this function triggers when user types OTP
  * @param value
  */
  const handleOTPChange = (value: string) => {
    const chr = value.trim()
    if (chr === 'Backspace') {
      const newValue = otp.slice(0, otp.length - 1)
      setOTP(newValue || '')
    }
    if (isNaN(chr)) return
    else {
      const newValue = otp + chr
      setOTP(newValue)
      if (newValue.length === OTP_LENGTH)
        validateOtpViaNetcore(newValue)
    }
  };

  const otpHandler = async (message: string) => {
    if (isEmpty(message)) {
      return;
    }
    const msgOtp = message?.slice(0, 6);
    if (parseInt(msgOtp)) {
      // Keyboard.dismiss();
      setIsAutoFilled(true)
      setOtpVerification(true);
      validateOtpViaNetcore(msgOtp);
    }
  };

  //useEffect for navigate the user after successful login and triggered the login events
  useEffect(() => {
    if (isFirstTimeLoading) {
      return setFirstTimeLoading(false);
    }
    if (isUserSignedUp) {
      Keyboard.dismiss()
      const loginTypeEvent = isNewUser ? LOGIN_SCREEN_TYPE.SIGN_UP : LOGIN_SCREEN_TYPE.LOGIN_IN;
      const firstTimeLoginEvent = isNewUser ? LOGIN_FIRST_TIME.YES : LOGIN_FIRST_TIME.NO;
      // Login successful using TrueCaller
      buyStarsLogService(
        LOGIN_SUCCESSFUL_EVENT,
        {
          [EVENT_KEY.LOGIN_TYPE_KEY]: loginTypeEvent,
          [EVENT_KEY.FIRST_TIME_LOGIN_KEY]: firstTimeLoginEvent,
          [EVENT_KEY.LOGIN_MEDIUM_KEY]: LOGIN_SCREEN_CONTENT_NAME.ENTER_PHONE_NUMBER,
        },
        false,
        {
          [EVENT_KEY.DEVICE_KEY]: deviceId.current,
          [EVENT_KEY.APP_TYPE_KEY]: getAppTypeEventName(),
        }
      );
      navigateToHomeScreen(isUserSignedUp);
    } else if (isLoginError) {
      Alert.alert('Error', 'Something Went Wrong!', [
        {
          text: t('ok'),
          onPress: handleAlertButtonPress,
        },
      ]);
    }
  }, [isUserSignedUp, isLoginError]);

  const publicIp = async () => {
    try {
      const ip = await publicIP()
      setPublicIpAdd(ip)
    }
    catch (error) {
    }
  }

  useEffect(() => {
    publicIp()
    DeviceInfo.getUniqueId().then((value: string) => {
      deviceId.current = value;
    });
    if (isAndroid()) {
      const getHash = () => {
        RNOtpVerify.getHash();
      };
      getHash();
    }
    if (otpRef.current) otpRef.current?.focus()
    if (Config.ENV === envConstants.qa) {
      // otpHandler("156333");
    }
  }, []);

  // useEffect for Otp auto read
  useEffect(() => {
    if (isAndroid()) {
      RNOtpVerify.getOtp()
        .then(() => RNOtpVerify.addListener(otpHandler))
        .catch((err) => { });
    }

    return function cleanup() {
      if (isAndroid()) RNOtpVerify.removeListener();
    };
  }, [isOTPResent]);

  useEffect(() => {
    const timerInterval = setInterval(() => {
      if (!timer) {
        clearInterval(timerInterval);
        return;
      }
      setTimer(timer - 1);
    }, TIMER_UPDATE_INTERVAL);
    updateResendTime(getResendTime(timer));

    return () => clearInterval(timerInterval);
  }, [timer]);

  //useEffect for fire the login error event for user blocked and device limit exceeded
  useEffect(() => {
    if (showBlockedModal || showUserExceedModal || showUserTokenMismatchModal) {
      const loginErrorType = showBlockedModal
        ? LOGIN_SCREEN_ERROR_TYPE.USER_BLOCKED
        : showUserExceedModal
          ? LOGIN_SCREEN_ERROR_TYPE.DEVICE_LIMIT_EXCEEDED
          : LOGIN_SCREEN_ERROR_TYPE.FIREBASE_TOKEN_MISMATCH;
      loginErrorEvent(LOGIN_SCREEN_PAGE_NAME, loginErrorType, phoneNumber);
    }
  }, [showBlockedModal, showUserExceedModal, showUserTokenMismatchModal]);

  const otpDigits = useMemo(() => {
    const digits = []
    for (let i = 0; i < OTP_LENGTH; i++) {
      digits.push(
        <View key={'otp-' + i} style={styles.codeInputFieldStyle} >
          <Text style={styles.otpText}>{otp[i] || ''}</Text>
        </View >
      )
    }
    return digits

  }, [otp])

  return (
    <SafeAreaView style={styles.container}>
      <ImageBackground source={ImageConstants.BG_IMAGE} style={styles.container}>
        {/* Banner Carousel */}
        <View style={styles.bannerContainer}>
          <FastImage resizeMode='contain' source={ImageConstants.VERTICAL_LOGO_IMAGE} style={styles.logoImage} />
        </View>

        {/* Card Content */}
        <View style={styles.card}>
          <View style={styles?.subContainer}>
            <Text style={styles.heading}>{t('login.auto_detecting_otp')}</Text>
            <View style={styles?.editIconContainer}>
              <Text style={styles.contactNumText}>{phoneNumber}</Text>
              <TouchableOpacity onPress={editPress}><Image source={ImageConstants.EDIT_ICON} style={styles.editIcon} /></TouchableOpacity>
            </View>
          </View>
          <View style={!isError ? styles.otpContainerStyle : {}}>
            <TextInput
              ref={otpRef}
              autoFocus
              onKeyPress={({ nativeEvent: { key: keyValue } }) => {
                setError(false);
                handleOTPChange(keyValue);
              }}
              value={otp}
              keyboardType='phone-pad'
              style={{ height: 0, width: 0 }}
            />
            <Pressable onPress={() => otpRef.current?.focus()} style={styles.otpStyle}>
              {otpDigits}
            </Pressable>
          </View>
          {isError && <Text style={styles.invalidOtpStyle}>{t('otp.invalid_otp')}</Text>}
          <TouchableOpacity disabled={timer != 0} onPress={resendOtp}>
            <Text style={[styles.resendText, timer == 0 ? { color: palette.darkYellow } : {}]}>{t('otp.resend') + (timer !== 0 ? t('in', { resendTime }) : '')}</Text>
          </TouchableOpacity>
          <View style={styles.buttonContainer}>
            <ButtonWithImage disableContainerStyle={styles.secondaryBtn} disableTextStyle={styles.secondaryBtnText} touchEnabled={timer == 0} buttonTitle={t('otp.resend') + (timer !== 0 ? t('in', { resendTime }) : '')} containerStyle={styles.secondaryBtn} buttonTitleStyle={styles.secondaryBtnText} onButtonPress={resendOtp} />
            <ButtonWithImage imageStyle={styles.imageStyle} imageSource={ImageConstants.RIGHT_ARROW_ICON} touchEnabled={otp.length == OTP_LENGTH} buttonTitle={t('login.submit-otp')} containerStyle={styles.primaryBtn} buttonTitleStyle={styles.btnText} onButtonPress={() => validateOtpViaNetcore(otp)} />
          </View>
          <Text style={styles.footerText}>
            {t('login.by_proceeding_i_accept') + "\n"}
            <Text style={styles.link}>{t('login.community_guidelines')}</Text> &{" "}
            <Text style={styles.link}>{t('login.term_of_use')}</Text>
          </Text>
        </View>
        <ActivityIndicator isLoaderActive={otpVerification} shouldShowOverlay={true} />
      </ImageBackground>
    </SafeAreaView>
  );
};

const createStyles = () => StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: palette.whiteColor,
  },
  bannerContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  card: {
    backgroundColor: palette.whiteColor,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 24,
    marginTop: -20,
    boxShadow: [
      {
        offsetX: 0,
        offsetY: -4,
        blurRadius: '25px',
        spreadDistance: '0px',
        color: 'rgba(0,0,0,0.3)',
        inset: false,
      },
    ],
  },
  heading: {
    flex: 1,
    fontSize: 14,
    fontFamily: fonts.semibold(),
    marginBottom: 8,
    color: palette.blackColor,
  },
  primaryBtn: {
    backgroundColor: palette.purpleColor,
    paddingVertical: 16,
    borderRadius: 30,
    alignItems: "center",
    marginBottom: 20,
    flexDirection: "row",
    gap: 5,
    justifyContent: "center",
    width: "50%",
  },
  secondaryBtn: {
    backgroundColor: palette.whiteColor,
    borderWidth: 1,
    borderColor: palette.purpleColor,
    paddingVertical: 16,
    borderRadius: 30,
    alignItems: "center",
    marginBottom: 20,
    flexDirection: "row",
    gap: 5,
    justifyContent: "center",
    width: "50%",
  },
  secondaryBtnText: {
    color: palette.purpleColor,
    fontSize: 16,
    fontFamily: fonts.semibold(),
  },
  btnText: {
    color: palette.whiteColor,
    fontSize: 16,
    fontFamily: fonts.semibold(),
  },
  footerText: {
    fontSize: 12,
    color: palette.lightGrayTextColor,
    fontFamily: fonts.regular(),
    textAlign: "center",
  },
  link: {
    fontFamily: fonts.semibold(),
    fontSize: 12,
    color: palette.blackColor,
  },
  imageStyle: {
    width: 14,
    height: 14,
    resizeMode: "contain"
  },
  textInputContainerStyle: {
    backgroundColor: palette.loginGrayColor,
    borderRadius: 50,
    paddingVertical: 15,
    paddingHorizontal: 20,
    flexDirection: "row"
  },
  countryCodeTextStyle: {
    color: palette.lightGreenTextColor,
    fontFamily: Typography.interExtraBold,
    fontSize: 17,
    fontWeight: FONT_WEIGHT.BOLD,
  },
  textInputStyle: {
    color: palette.blackColor,
    fontFamily: Typography.interMedium,
    fontSize: 17,
    fontWeight: FONT_WEIGHT.EXTRA_BOLD,
    marginLeft: 16,
    padding: 0,
    width: '80%',
  },
  codeInputFieldStyle: {
    borderRadius: 8,
    width: 45,
    backgroundColor: palette.loginGrayColor,
    alignItems: 'center',
    justifyContent: 'center',
  },
  otpText: {
    color: AppColors.palette.blackColor,
    fontSize: 17,
    textAlign: 'center',
    fontFamily: fonts.semibold(),
  },
  subContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center"
  },
  contactNumText: {
    color: palette.blackColor,
    fontSize: 14,
    fontFamily: fonts.semibold(),
  },
  changeNumberText: {
    color: palette.lightGreenTextColor,
    fontSize: 14,
    fontFamily: fonts.semibold(),
  },
  otpContainerStyle: {
    marginBottom: 10
  },
  otpStyle: {
    height: 60,
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  buttonContainer: {
    flexDirection: "row",
    justifyContent: "center",
    gap: 10
  },
  invalidOtpStyle: {
    color: AppColors.primary,
    fontSize: 14,
    fontWeight: FONT_WEIGHT.MEDIUM,
    marginTop: 10,
    marginBottom: 20,
  },
  logoImage: {
    width: 150,
    height: 150
  },
  editIconContainer: {
    flexDirection: "row",
    columnGap: 4
  },
  editIcon: {
    width: 15,
    height: 15,
    resizeMode: "contain"
  },
  resendText: {
    fontFamily: fonts.semibold(),
    fontSize: 12,
    color: "#909090",
    textDecorationLine: 'underline',
    textAlign: "right",
    marginBottom: 20
  }
});
