import { useNavigation, useRoute } from '@react-navigation/core';
import React from 'react';
import { useTranslation } from 'react-i18next';
import Config from 'react-native-config';
import { APP_TYPE } from '../components/constants/Constants';
// import { PopUp } from '../components/pop-up';
import { ENV_VARIABLES } from '../config/aws-exports';
import { ImageConstants } from '../constants/image-constants';
import { Header } from '../components/common/header';
import { GradientWrapper } from '../components/common/gradient-wrapper';

//Interface for parameters of screen
interface IRouteParam {
  screenType: string;
}

//Renders Terms and Privacy Screen
export const TermsAndPrivacyScreen = () => {
  const { t } = useTranslation();
  const route = useRoute();
  const navigation = useNavigation();

  const { screenType } = route.params as IRouteParam;

  const termsAndPolicyData =
    Config.APP_TYPE === APP_TYPE.TRADE
      ? `${ENV_VARIABLES.RESOURCE_URL}staticpages/termandcondtionTrade.html`
      : `${ENV_VARIABLES.RESOURCE_URL}staticpages/termandcondtion.html`;
  const privacyPolicyData = `${ENV_VARIABLES.RESOURCE_URL}staticpages/privacy.html`;

  const informationText: string = screenType === 'login.terms_of_service' ? termsAndPolicyData : privacyPolicyData;

  return (
    <GradientWrapper>
      <>
        <Header
          title={t(screenType).toUpperCase()}
          showBackButton
          icon={ImageConstants.qustionIcon}
          onGoBack={() => navigation.goBack()}
        />
        {/* <PopUp
          isModalVisible={true}
          modalCancel={() => {}}
          optionSelected={{
            content: informationText,
          }}
        /> */}
      </>
    </GradientWrapper>
  );
};
