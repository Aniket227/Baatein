import FastImage from '@d11/react-native-fast-image';
import AsyncStorage from '@react-native-async-storage/async-storage';
import analytics from '@react-native-firebase/analytics';
import auth, { FirebaseAuthTypes } from '@react-native-firebase/auth';
import { GoogleSignin } from '@react-native-google-signin/google-signin';
import { useNavigation } from '@react-navigation/core';
import CleverTap from 'clevertap-react-native';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Alert,
  ImageBackground,
  Keyboard,
  Linking,
  NativeModules,
  Platform,
  StyleSheet,
  Text,
  View
} from 'react-native';
import Config from 'react-native-config';
import DeviceInfo from 'react-native-device-info';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useDispatch, useSelector } from 'react-redux';
import { ActivityIndicator } from '../../components/common/activity-indicator';
import { ButtonWithImage } from '../../components/common/button-with-image';
import {
  APP_TYPE,
  AUTH_TOKEN,
  COUNTRY_CODE,
  USER_PHONE_KEY,
  isPlaystoreApp
} from '../../components/constants/Constants';
import { trueCallerErrorType } from '../../constants/app-constants';
import { Colors } from '../../constants/Colors';
import { ImageConstants } from '../../constants/image-constants';
import { ROUTE_NAMES } from '../../navigation/constants';
import {
  CLICK_EVENT,
  ERROR_DISPLAYED_EVENT,
  EVENT_KEY,
  LOGIN_FIRST_TIME,
  LOGIN_MEDIUM_TYPE,
  LOGIN_SCREEN_CONTENT_NAME,
  LOGIN_SCREEN_ERROR_TYPE,
  LOGIN_SCREEN_PAGE_NAME,
  LOGIN_SCREEN_PAGE_TYPE,
  LOGIN_SCREEN_TYPE,
  LOGIN_SCREEN_WIDGET_NAME,
  LOGIN_SUCCESSFUL_EVENT,
  PAGE_VISITED_EVENT,
  SIGN_UP_EVENT,
  buyStarsLogService,
} from '../../services/analyticsService';
import { Api } from '../../services/api';
import APIService from '../../services/api-service';
import { buyStarsDataTrackingService } from '../../services/dataTrackingService/buy-stars-data-tracking-service';
import { AppDispatch, RootState } from '../../store';
import {
  setUserAuthId,
  setUserEmail,
  setUserPhoneKey,
  setUserPhoneNumber,
  setUserProfile,
  userGoogleRegisterThunk,
  userRegister,
  userSignup
} from '../../store/slices';
import { palette } from '../../theme/palette';
import { FONT_WEIGHT, Typography } from '../../theme/typography';
import { UserRegisterData, UserSignUpData } from '../../types/auth';
import { checkIsSuspiciousUser, getAppTypeEventName } from '../../utils/common';
import {
  confirmToken,
  validateNumber
} from '../../utils/login-flow-utility';
import { fonts } from '../../utils/fonts';
import { setAddCashExp, setVoiceModeExp } from '../../store/slices/abExpConfigSlice';
import { AppEventsLogger } from 'react-native-fbsdk-next';

export const loginErrorEvent = (
  pageName: string,
  errorType: string,
  phoneNumber: string,
) => {
  buyStarsLogService(
    ERROR_DISPLAYED_EVENT,
    {
      [EVENT_KEY.PAGE_NAME_KEY]: pageName,
      [EVENT_KEY.ERROR_TYPE_KEY]: errorType,
      [EVENT_KEY.PHONE_NUMBER_KEY]: phoneNumber,
    },
    false,
  );
};

//Render Login Screen
export const LoginScreen = () => {
  const { t } = useTranslation();
  const navigation = useNavigation();
  const dispatch = useDispatch<AppDispatch>();
  const isHindiEnabled = useSelector((state: RootState) => state.developerOptions.isHindiEnabled);
  const styles = useMemo(() => createStyles(), [isHindiEnabled]);
  const { TruecallerAuthModule } = NativeModules;
  const [phoneNumber, setPhoneNumber] = useState('');
  const [isPhoneNumberLogin, updateIsPhoneNumberLogin] = useState(true);
  const [isLoading, updateIsLoading] = useState(false);
  const { isUserSignedUp, isLoginError, userDetails } = useSelector(
    (state: RootState) => state.userSignup,
  );
  const { suspiciousUser, userBlocked, authUid } = userDetails;
  const { showBlockedModal, showUserExceedModal } = useSelector(
    (state: RootState) => state.user,
  );
  const { isNewUser } = userDetails as UserSignUpData;
  const [isFirstTimeLoading, setFirstTimeLoading] = useState(true);
  const [isNumberInvalid, setInvalidNumber] = useState(false);
  const [isTCsupported, setTCsupported] = useState(false);
  const [trueCallerNumber, updateTrueCallerNumber] = useState('');
  const os = Platform.OS.toUpperCase();
  const deviceId = useRef<string>("");
  const active = true;
  function onAuthStatusChanged(user: FirebaseAuthTypes.User | null) {
    if (user?.email != undefined) {
      // dispatch(setUserEmail(user.email));
    }
  }
  // configure Google Sign-In once
  useEffect(() => {
    try {
      GoogleSignin.configure({
        iosClientId: (Config as any)?.IOS_CLIENT_ID || '818182852883-f9lkukpsj6rfnl2r7kjuefc3u7lu137b.apps.googleusercontent.com',
        webClientId: (Config as any)?.GOOGLE_WEB_CLIENT_ID || '',
        offlineAccess: false,
        forceCodeForRefreshToken: false,
      });
    } catch (e) {
      // no-op; config optional
    }
    const subscriber = auth().onAuthStateChanged(onAuthStatusChanged);
    return subscriber; // unsubscribe on unmount
  }, []);

  const metaRegisterEvent = useCallback(()=>{
    AppEventsLogger.logEvent(
      'fb_mobile_complete_registration',
      {
        fb_registration_method: 'email',
      }
    );
  },[])

  const signInWithGoogle = async () => {
    try {
      updateIsLoading(true);
      await GoogleSignin.hasPlayServices({ showPlayServicesUpdateDialog: true });
      const { type, data } = await GoogleSignin.signIn();
      console.log("Type", type, "data", data)
      if (type === 'success') {
        const googleCredential = auth.GoogleAuthProvider.credential(data.idToken);
        console.log("googleCredential", googleCredential)
        const userCred = await auth().signInWithCredential(googleCredential);
        console.log("userCred", userCred)
        const currentUser = userCred.user;
        try {
          const userLoginData = await dispatch(userGoogleRegisterThunk({
            user: {
              displayName: currentUser.displayName ?? '',
              email: currentUser.email ?? '',
              emailVerified: currentUser.emailVerified ?? false,
              isAnonymous: currentUser.isAnonymous ?? false,
              metadata: (currentUser.metadata as any)?.toJSON ? JSON.stringify((currentUser.metadata as any).toJSON()) : JSON.stringify(currentUser.metadata),
              creationTime: Date.now(),
              lastSignInTime: Date.now(),
              phoneNumber: (currentUser.phoneNumber as any) ?? '',
              photoURL: currentUser.photoURL ?? '',
              providerId: currentUser.providerId,
              uid: currentUser.uid,
            },
          } as any)).unwrap();
          dispatch(setUserAuthId(userLoginData.userId))
          dispatch(setAddCashExp(userLoginData?.featureExperiments?.experiments?.ADDCASH || {}))
          dispatch(setVoiceModeExp(userLoginData?.featureExperiments?.experiments?.VOICEMODE || {}))
          await analytics().setUserId(userLoginData.userId);
          CleverTap.onUserLogin({ Email: currentUser?.email, Identity: userLoginData?.userId, userId: userLoginData?.userId, "MSG-whatsapp": true, deviceId: deviceId?.current });
          const firstTimeLoginEvent = userLoginData?.isNewUser ? LOGIN_FIRST_TIME.YES : LOGIN_FIRST_TIME.NO;
          buyStarsLogService(
            LOGIN_SUCCESSFUL_EVENT,
            {
              [EVENT_KEY.FIRST_TIME_LOGIN_KEY]: firstTimeLoginEvent,
            },
            false,
            {
              [EVENT_KEY.DEVICE_KEY]: deviceId.current,
              [EVENT_KEY.APP_TYPE_KEY]: "Baatein",
            },
          );
          if (userLoginData?.isNewUser) {
            await analytics().logSignUp({
              method: 'google'
            });
            await analytics().logEvent(
              SIGN_UP_EVENT, {
                method: 'google',
                userId: userLoginData?.userId,
                email: currentUser.email
              }
            );
            metaRegisterEvent()
          }


          dispatch(setUserProfile({ userProfileName: currentUser.photoURL, userAvatar: currentUser.displayName }))
          dispatch(setUserEmail(currentUser.email || ''));
        } catch (e) {
          console.log('error in signInWithGoogle', e)
        }
        return userCred;
      } else if (type === 'cancelled') {
        return;
      }
    } catch (error) {
    } finally {
      updateIsLoading(false);
    }
  };


  //common events for all login flow
  const commonEvents = {
    [EVENT_KEY.PAGE_NAME_KEY]: LOGIN_SCREEN_PAGE_NAME,
    [EVENT_KEY.WIDGET_NAME_KEY]: LOGIN_SCREEN_WIDGET_NAME,
  };

  /**
   * this function triggers when user enter phone number
   * @param value
   */
  const handleChangePhoneNumber = (value: string) => {
    setInvalidNumber(false);
    const isNumberValidate = validateNumber(value);
    if (isNumberValidate) {
      setPhoneNumber(value);
      if (value.length === 10) {
        signInWithPhoneNumber(value);
      }
    }
  };
  /**
   * this functions used for validate the phone number
   * @returns isValidated
   */
  const validatePhoneNumber = (number: string) => {
    const regexPhoneNumber = /^[6-9]\d{9}$/;
    if (number.match(regexPhoneNumber)) {
      setInvalidNumber(false);
      return true;
    } else {
      // User types an invalid phone number
      loginErrorEvent(
        LOGIN_SCREEN_PAGE_NAME,
        LOGIN_SCREEN_ERROR_TYPE.INVALID_NUMBER,
        phoneNumber,
      );
      setInvalidNumber(true);
      return false;
    }
  };

  /**
   * this function used for navigate the user to home page when user successfully logged in
   * @param isLoggedIn
   */
  const navigateToHomeScreen = async (isLoggedIn: boolean | undefined) => {
    if (checkIsSuspiciousUser(dispatch, suspiciousUser)) {
      return;
    } else if (isLoggedIn) {
      updateIsLoading(false);
      const appType =
        Config.APP_TYPE === APP_TYPE.TRADE ? 'Trading' : 'Fantasy';
      const facebookEventName = `Login Successful(${appType})`;
      const customProperties = {
        LoginType: 'Sign_Up',
        Platform: 'App',
      };
      if (trueCallerNumber) {
        dispatch(setUserPhoneNumber(trueCallerNumber));
        dispatch(setUserPhoneKey(trueCallerNumber));
      }
      navigation.reset({
        index: 1,
        routes: [{ name: ROUTE_NAMES.DRAWER_NAVIGATOR }],
      });
    }
  };

  /**
   * This function will trigger when user click on get otp button
   */
  function eventsOnGetOtpPress() {
    //When user click on GET OTP button
    buyStarsLogService(CLICK_EVENT, {
      [EVENT_KEY.CONTENT_NAME_KEY]: LOGIN_SCREEN_CONTENT_NAME.GET_OTP,
      ...commonEvents,
    });
  }

  /**
   * This function will trigger when user click enter number field
   */
  function onFocusEvent() {
    //When user Click on the Enter number field
    buyStarsLogService(CLICK_EVENT, {
      [EVENT_KEY.CONTENT_NAME_KEY]:
        LOGIN_SCREEN_CONTENT_NAME.ENTER_PHONE_NUMBER,
      ...commonEvents,
    });
  }

  /**
   * this function is used for signin the user using phone number
   */
  const signInWithPhoneNumber = async (value: string) => {
    const isNumberValidated = validatePhoneNumber(value);
    eventsOnGetOtpPress();
    try {
      if (isNumberValidated) {
        updateIsLoading(true);
        Keyboard.dismiss();
        const phone = `${COUNTRY_CODE.INDIA} ${value}`;
        const phoneNumberWithoutSpace = phone.replace(' ', '');
        const getOtpResponse = await Api.getOtp(phone.replace('+91 ', '91'));
        if (getOtpResponse?.data?.otpresponse === 'SUCCESS') {
          navigation.navigate(ROUTE_NAMES.OTP_SCREEN, {
            phoneNumber: phoneNumberWithoutSpace,
          });
        } else {
          Alert.alert('Something Went Wrong!! Please Try Again');
          setPhoneNumber('');
          updateIsLoading(false);
        }
      }
    } catch (error) {
      Alert.alert('Something Went Wrong!!Please Try Again');
      setPhoneNumber('');
      updateIsLoading(false);
    } finally {
      updateIsLoading(false);
    }
  };

  const onTruecallerLogin = () => {
    TruecallerAuthModule.authenticate()
      .then((res: any) => {
        if (res?.error === trueCallerErrorType.notSupported) {
          loginErrorEvent(LOGIN_SCREEN_PAGE_NAME, res?.error, '');
          setTCsupported(false);
        } else if (
          res?.error &&
          res?.error !== trueCallerErrorType.userDenied &&
          res?.error !== trueCallerErrorType.nullType
        ) {
          loginErrorEvent(LOGIN_SCREEN_PAGE_NAME, res?.error, '');
        } else {
          setTCsupported(true);
          if (!res?.error) {
            onLogingWithTrueCaller(res);
          }
        }
      })
      .catch((error: any) => {
        loginErrorEvent(LOGIN_SCREEN_PAGE_NAME, error, '');
      });
  };

  const onLogingWithTrueCaller = (trueObj: any) => {
    const trueCallerPhoneNumber = trueObj?.phoneNumber.replace(' ', '');
    updateIsLoading(true);
    updateIsPhoneNumberLogin(false);
    updateTrueCallerNumber(trueCallerPhoneNumber);
    const obj = {
      data: {
        phone: trueObj?.phoneNumber,
      },
      onSuccess: async (res: UserRegisterData) => {
        //data tracker
        buyStarsDataTrackingService(os, trueCallerPhoneNumber, deviceId.current, 'Mobile');
        APIService.resetAuthorization();
        await AsyncStorage.setItem(AUTH_TOKEN, res.sessionToken);
        await AsyncStorage.setItem(USER_PHONE_KEY, trueCallerPhoneNumber);
        APIService.updateAuthToken(res.sessionToken);
        const isLoggedIn = await confirmToken("");
        if (isLoggedIn) {
          dispatch(userSignup({
            deviceId: deviceId.current,
            os,
            active
          }));
        }
      },
      onFail: () => {
        updateIsLoading(false);
      },
    };
    dispatch(userRegister(obj));
  };

  useEffect(() => {
    // User lands on the Login Screen on App
    buyStarsLogService(PAGE_VISITED_EVENT, {
      [EVENT_KEY.PAGE_NAME_KEY]: LOGIN_SCREEN_PAGE_NAME,
      [EVENT_KEY.PAGE_TYPE_KEY]: LOGIN_SCREEN_PAGE_TYPE,
    });
    // if (Platform.OS === 'android') {
    //   onTruecallerLogin();
    // }
    DeviceInfo.getUniqueId().then((value: string) => {
      deviceId.current = value;
    });
  }, []);

  //useEffect for fire the login error event for user blocked and device limit exceeded
  useEffect(() => {
    if (showBlockedModal || showUserExceedModal) {
      const loginErrorType = showBlockedModal
        ? LOGIN_SCREEN_ERROR_TYPE.USER_BLOCKED
        : LOGIN_SCREEN_ERROR_TYPE.DEVICE_LIMIT_EXCEEDED;
      loginErrorEvent(LOGIN_SCREEN_PAGE_NAME, loginErrorType, phoneNumber);
    }
  }, [showBlockedModal, showUserExceedModal]);

  useEffect(() => {
    if (isFirstTimeLoading || isPhoneNumberLogin) {
      return setFirstTimeLoading(false);
    }
    if (isUserSignedUp) {
      const loginTypeEvent = isNewUser
        ? LOGIN_SCREEN_TYPE.SIGN_UP
        : LOGIN_SCREEN_TYPE.LOGIN_IN;
      const firstTimeLoginEvent = isNewUser
        ? LOGIN_FIRST_TIME.YES
        : LOGIN_FIRST_TIME.NO;
      // Login successful using TrueCaller
      buyStarsLogService(
        LOGIN_SUCCESSFUL_EVENT,
        {
          [EVENT_KEY.LOGIN_TYPE_KEY]: loginTypeEvent,
          [EVENT_KEY.FIRST_TIME_LOGIN_KEY]: firstTimeLoginEvent,
          [EVENT_KEY.LOGIN_MEDIUM_KEY]: LOGIN_MEDIUM_TYPE.TRUECALLER,
        },
        false,
        {
          [EVENT_KEY.DEVICE_KEY]: deviceId.current,
          [EVENT_KEY.APP_TYPE_KEY]: getAppTypeEventName(),
        },
      );
      if (isNewUser) {
        analytics().logSignUp({
          method: 'truecaller'
        }).then((resp: void) => { });
      }
      CleverTap.onUserLogin({ Phone: phoneNumber, Identity: authUid, userId: authUid, "MSG-whatsapp": true, app_type: isPlaystoreApp ? APP_TYPE.FANTASY_PLAYSTORE : Config.APP_TYPE, appType: isPlaystoreApp ? APP_TYPE.FANTASY_PLAYSTORE : Config.APP_TYPE, deviceId: deviceId.current });
      navigateToHomeScreen(isUserSignedUp);
    } else if (isLoginError) {
      updateIsLoading(false);
      Alert.alert('Error', 'Something Went Wrong!');
    }
  }, [isUserSignedUp, isLoginError]);

  const onTermCondition = () => {
    Linking.openURL('https://www.baatein.ai/terms')
  }

  return (
    <SafeAreaView style={styles.container}>
      <ImageBackground source={ImageConstants.BG_IMAGE} style={styles.container}>
        <View style={styles.bannerContainer}>
          <FastImage resizeMode='contain' source={ImageConstants.VERTICAL_LOGO_IMAGE} style={styles.logoImage} />
        </View>

        {/* Card Content */}
        <View style={styles.card}>
          {/* <Text style={styles.heading}>{t('login.mobile-number')}</Text>
          <View
            style={[
              styles.textInputContainerStyle,
            ]}>
            <Text style={styles.countryCodeTextStyle}>{COUNTRY_CODE.INDIA}</Text>
            <TextInput
              accessible={true}
              accessibilityLabel="phoneNumber"
              keyboardType="numeric"
              maxLength={PHONE_NUMBER_LENGTH}
              onChangeText={handleChangePhoneNumber}
              onFocus={() => onFocusEvent()}
              style={styles.textInputStyle}
              value={`${phoneNumber}`}
              multiline={false}
              autoFocus={
                isPlaystoreApp || Platform.OS !== 'android' ? true : false
              }
            />
            <TouchableOpacity onPress={() => signInWithPhoneNumber(phoneNumber)} disabled={phoneNumber.length == 10 ? false : true} style={[styles.otpButton, phoneNumber.length !== 10 ? { opacity: 0.4 } : null]}>
              <Image source={ImageConstants.RIGHT_ARROW_ICON} style={styles.imageStyle} />
            </TouchableOpacity>
          </View>
          <View style={styles.sepratorContainer}>
            <View style={styles.line} />
            <Text style={styles.text}>OR</Text>
            <View style={styles.line} />
          </View> */}
          <ButtonWithImage leftImageStyle={styles.leftImageStyle} leftImageSource={ImageConstants.GOOGLE_ICON} imageStyle={styles.imageStyle} imageSource={ImageConstants.BLUE_RIGHT_ARROW_ICON} touchEnabled={true} buttonTitle={t('login.login-with-google')} containerStyle={styles.primaryBtn} buttonTitleStyle={styles.btnText} onButtonPress={signInWithGoogle} />
          {/* <ButtonWithImage leftImageStyle={styles.leftImageStyle} leftImageSource={ImageConstants.TRUECALLER_ICON} imageStyle={styles.imageStyle} imageSource={ImageConstants.BLUE_RIGHT_ARROW_ICON} touchEnabled={true} buttonTitle={t('login.login-with-truecaller')} containerStyle={styles.primaryBtn} buttonTitleStyle={styles.btnText} onButtonPress={() => signInWithPhoneNumber(phoneNumber)} /> */}
          <Text style={styles.footerText}>
            {t('login.by_proceeding_i_accept') + "\n"}
            <Text style={styles.link}>{t('login.community_guidelines')}</Text> &{" "}
            <Text onPress={onTermCondition} style={styles.link}>{t('login.term_of_use')}</Text>
          </Text>
        </View>
        <ActivityIndicator isLoaderActive={isLoading} shouldShowOverlay={true} />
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
    fontSize: 14,
    marginBottom: 8,
    color: palette.purpleColor,
    fontFamily: fonts.semibold(),
    textAlign: 'center'
  },
  subText: {
    fontSize: 14,
    color: palette.lightGreenTextColor,
    fontFamily: fonts.medium(),
    marginTop: 8,
    marginBottom: 24,
  },
  primaryBtn: {
    backgroundColor: palette.whiteColor,
    borderWidth: 1,
    borderColor: palette.darkAquaColor,
    paddingVertical: 16,
    borderRadius: 30,
    alignItems: "center",
    marginBottom: 20,
    flexDirection: "row",
    gap: 10,
    justifyContent: "center"
  },
  btnText: {
    color: palette.darkAquaColor,
    fontSize: 16,
    fontFamily: fonts.semibold()
  },
  footerText: {
    fontSize: 12,
    color: palette.lightGrayTextColor,
    fontFamily: fonts.regular(),
    textAlign: "center",
  },
  link: {
    fontSize: 12,
    color: palette.blackColor,
    fontFamily: fonts.semibold()
  },
  imageStyle: {
    width: 14,
    height: 14,
    resizeMode: "contain"
  },
  leftImageStyle: {
    width: 20,
    height: 20,
    resizeMode: "contain"
  },
  textInputContainerStyle: {
    backgroundColor: palette.loginGrayColor,
    borderRadius: 50,
    paddingHorizontal: 10,
    paddingVertical: 10,
    flexDirection: "row",
    borderWidth: 1,
    borderColor: palette.purpleColor,
    justifyContent: "center",
    alignItems: "center"
  },
  countryCodeTextStyle: {
    color: palette.purpleColor,
    fontSize: 17,
    fontFamily: fonts.semibold()
  },
  textInputStyle: {
    color: palette.blackColor,
    fontFamily: Typography.interMedium,
    fontSize: 17,
    fontWeight: FONT_WEIGHT.EXTRA_BOLD,
    marginLeft: 16,
    padding: 0,
    height: 40,
    flex: 1,
  },
  line: {
    flex: 1,
    height: 1,
    backgroundColor: Colors.border,
  },
  text: {
    marginHorizontal: 10,
    fontSize: 14,
    color: palette.blackColor,
    fontFamily: fonts.semibold()
  },
  sepratorContainer: {
    width: "60%",
    flexDirection: "row",
    alignItems: "center",
    marginVertical: 20,
    alignSelf: "center"
  },
  otpButton: {
    backgroundColor: palette.purpleColor,
    borderRadius: 50,
    width: 40,
    height: 40,
    alignItems: "center",
    justifyContent: "center"
  },
  logoImage: {
    width: 150,
    height: 150
  }
});
