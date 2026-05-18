import { DrawerContentScrollView, DrawerItemList } from '@react-navigation/drawer';
import get from 'lodash/get';
import React, { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useSelector } from 'react-redux';
import { getAppVersion, isAndroid } from '../../utils/common';

import { HIT_SLOP, SCREEN_HEIGHT } from '../../components/constants/Constants';
// import { UserTransactionSummary } from '../../components/user-profile';
import { ImageConstants } from '../../constants/image-constants';
import { ROUTE_NAMES } from '../../navigation/constants';
import { RootState } from '../../store';
import { palette } from '../../theme/palette';
import { FONT_WEIGHT, Typography } from '../../theme/typography';
import { SYMBOLS } from '../constants/Constants';
import { AppColors } from '../../theme/colors';
import { IUserSignupState } from '../../types/auth';

export const UserDetails: any = (props: any) => {
  const { navigation = {} } = props;
  const { t } = useTranslation();
  const { SQUARE_IMAGE } = ImageConstants;
  const { hitSlopTen } = HIT_SLOP;
  const {
    containerStyle,
    footerContainerStyle,
    footerTextSpacingStyle,
    footerTextStyle,
    imageContainerStyle,
    imageStyle,
    partitionStyle,
    transactionSummaryContainerStyle,
    userNameStyle,
    userNumberStyle,
    appVersionStyle,
    marginTopTen
  } = styles;

  // const { walletBalances } = useSelector((state: RootState) => state.wallet);
  // const available = get(walletBalances, ['available'], 0);
  // const withdrawal = get(walletBalances, ['withdrawal'], 0);
  const userData = useSelector((state: RootState) => state.user);
  const {
    userPhoneNumber,
    userProfileName
  } = userData as IUserSignupState;

  // const renderTransactionSummary = () => {
  //   const transactionSummary = [
  //     { key: 'total_balance', value: `${SYMBOLS.RUPEES}${available.toFixed(2)}` },
  //     { key: 'user-profile.withdrawable', value: `${SYMBOLS.RUPEES}${withdrawal.toFixed(2)}` },
  //   ];
  //   return transactionSummary.map((data, index) => {
  //     const { key, value } = data;
  //     return (
  //       <View key={index}>
  //         <UserTransactionSummary isLoading={false} index={index} title={t(key)} value={value} />
  //       </View>
  //     );
  //   });
  // };
  const goTermOfService = () => {
    navigation.navigate(ROUTE_NAMES.TERMS_PRIVACY_SCREEN, { screenType: 'login.terms_of_service' });
  };

  const goPrivacyPolicy = () => {
    navigation.navigate(ROUTE_NAMES.TERMS_PRIVACY_SCREEN, { screenType: 'login.privacy_policy' });
  };

  const [appVersion, setAppVersion] = useState<string | undefined>();

  useEffect(() => {
    getAppVersion()
      .then(appVersionString => {
        setAppVersion(appVersionString);
      })
      .catch(error => { });
  }, []);

  const onPress = () => {
    // navigation.navigate(ROUTE_NAMES.ACCOUNT_BALANCE_SCREEN);
  }

  return (
    <View style={{ flex: 1 }}>
      <DrawerContentScrollView {...props}>
        <View style={containerStyle}>
          <View style={imageContainerStyle}>
            <Image source={SQUARE_IMAGE} style={imageStyle} />
            {userPhoneNumber ?
              <View>
                <Text style={[userNumberStyle, {
                  color: palette.blackColor, fontWeight: FONT_WEIGHT.NORMAL,
                }]}>{userPhoneNumber}</Text>
                <Text style={userNameStyle}>{userProfileName}</Text>
              </View>
              :
              <View>
                <Text style={userNumberStyle}>{userProfileName}</Text>
              </View>
            }

          </View>
        </View>
          {/* <TouchableOpacity onPress={onPress}>
            <View style={transactionSummaryContainerStyle}>{renderTransactionSummary()}</View>
          </TouchableOpacity> */}
        <View>
          <DrawerItemList {...props} />
        </View>
      </DrawerContentScrollView>

      <View>
        {appVersion ? <Text style={styles.appVersionStyle}>{appVersion}</Text> : null}
        <View style={footerContainerStyle}>
          <TouchableOpacity hitSlop={hitSlopTen} onPress={goTermOfService}>
            <Text style={footerTextStyle}>{t('terms')}</Text>
          </TouchableOpacity>
          <View style={partitionStyle}>
            <TouchableOpacity hitSlop={hitSlopTen} onPress={goPrivacyPolicy}>
              <Text style={[footerTextStyle, footerTextSpacingStyle]}>{t('privacy_policy')}</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  containerStyle: {
    flexDirection: 'row',
    marginTop: 10,
  },

  mainContainerStyle: {
    height: SCREEN_HEIGHT,
    width: '100%'
  },

  transactionSummaryContainerStyle: {
    flexDirection: 'row',
    marginTop: 20,
    justifyContent: 'center',
    borderBottomColor: AppColors.palette.mercuryColor,
    borderBottomWidth: 1,
    paddingBottom: 12,
  },

  userNameStyle: {
    color: AppColors.tertiaryLight,
    fontFamily: Typography.interMedium,
    fontSize: 12,
    fontWeight: FONT_WEIGHT.MEDIUM,
    lineHeight: 15,
    marginTop: 8,
  },
  userNumberStyle: {
    color: AppColors.palette.whiteColor,
    textAlign: 'left',
    fontSize: 20,
    fontWeight: FONT_WEIGHT.SEMI_BOLD,
  },
  userEmailAndPhoneStyle: {
    color: AppColors.palette.tetradicColor,
    fontFamily: Typography.interMedium,
    fontSize: 12,
    fontWeight: FONT_WEIGHT.MEDIUM,
    lineHeight: 15,
    marginTop: 8,
  },

  tabTextStyle: {
    color: AppColors.palette.darkCharcoalColor,
    fontFamily: Typography.interRegular,
    fontSize: 12,
    fontWeight: FONT_WEIGHT.NORMAL,
    lineHeight: 18,
  },

  partitionStyle: {
    borderColor: AppColors.palette.brightGrayColor,
    borderLeftWidth: 2,
    marginLeft: 8,
  },

  imageContainerStyle: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  imageStyle: {
    borderRadius: 50,
    height: 48,
    width: 48,
    marginLeft: 16,
    marginRight: 14,
  },

  footerContainerStyle: {
    flexDirection: 'row',
    justifyContent: 'center',
    paddingVertical: isAndroid() ? 16 : 30,
  },

  footerTextSpacingStyle: {
    marginLeft: 8,
  },
  footerTextStyle: {
    color: AppColors.palette.tetradicColor,
    fontFamily: Typography.interRegular,
    fontSize: 10,
    fontWeight: FONT_WEIGHT.NORMAL,
    lineHeight: 18,
  },
  appVersionStyle: {
    width: '100%',
    textAlign: 'center',
    fontSize: 10,
    fontWeight: FONT_WEIGHT.NORMAL,
    lineHeight: 18,
  },
  marginTopTen: {
    marginTop: 10,
  }
});


