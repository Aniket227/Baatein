import React, { useEffect, useMemo, useState } from 'react';
import { View, Text, StyleSheet, Image, TouchableOpacity, ScrollView, Platform, Linking, Switch } from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { Header } from '../../components/common/header';
import { palette } from '../../theme/palette';
import { ImageConstants } from '../../constants/image-constants';
import { useNavigation } from '@react-navigation/native';
import FastImage from '@d11/react-native-fast-image';
import DeviceInfo from 'react-native-device-info';
import { LabeledInput } from './components/LabeledInput';
import { handleLogout } from '../../utils/common';
import { useDispatch } from 'react-redux';
import { resetUserRegisterState, setUserEmail } from '../../store/slices';
import { RootState, useAppSelector } from '../../store';
import { useTranslation } from 'react-i18next';
import { ROUTE_NAMES } from '../../navigation/constants';
import { buyStarsLogService, CLICK_EVENT, EVENT_KEY, PAGE_VISITED_EVENT } from '../../services/analyticsService';
import { PROFILE_SCREEN_WIDGETS } from '../../services/analyticsService/event-constants';
import { fonts } from '../../utils/fonts';
import { setDevOptionsActive } from '../../store/slices/developerOptionsSlice';

export const ProfileScreen: React.FC = () => {
  const [isEditing, setIsEditing] = useState(false);
  const [name, setName] = useState('Shakaalu');
  const [username, setUsername] = useState('RunningSharkDoggie');
  const [version, setVersion] = useState<string>();
  const googleUserData = useAppSelector((state: RootState) => state.user.googleUserData);
  const isHindiEnabled = useAppSelector((state: RootState) => state.developerOptions.isHindiEnabled);
  const styles = useMemo(() => createStyles(), [isHindiEnabled]);
  const isActive = useAppSelector((state:RootState)=>state.developerOptions.isActive);
  const isInternalUser = useAppSelector((state: RootState) => state.developerOptions.isInternalUser);
  const navigation = useNavigation()
  const dispatch = useDispatch()
  const {t} = useTranslation();

  useEffect(() => {
    let version = DeviceInfo.getVersion()
    setVersion(version)
  }, [])

  useEffect(() => {
      buyStarsLogService(PAGE_VISITED_EVENT, {
        [EVENT_KEY.PAGE_NAME_KEY]: ROUTE_NAMES.PROFILE_SCREEN,
      });
  }, [])

  const onGoBack = () => {
    navigation.goBack()
  }

  const onSave = () => {
    setIsEditing(false);
    // TODO: wire with API/save action here
  };

  const onEditImage = () => {
    // TODO: open image picker and update avatar
  };

  const onSignOut = () => {
    try {
      buyStarsLogService(CLICK_EVENT, {
        [EVENT_KEY.PAGE_NAME_KEY]: ROUTE_NAMES.PROFILE_SCREEN,
        [EVENT_KEY.WIDGET_NAME_KEY]: PROFILE_SCREEN_WIDGETS.SIGN_OUT_BUTTON,
      });
    } catch (e) { }
    handleLogout()
    dispatch(resetUserRegisterState())
    dispatch(setUserEmail(null));

  }

  const onPrivacyPolicy = () => {
    navigation.navigate(ROUTE_NAMES.WEBVIEW_SCREEN,{url: "https://www.baatein.ai/privacy", headerText: "Privacy Policy"})
  }

  const onTermCondition = () => {
    navigation.navigate(ROUTE_NAMES.WEBVIEW_SCREEN,{url: "https://www.baatein.ai/terms", headerText: "Term & Condition"})
  }

  const onContactUs = () => {
    const email = "support@baatein.ai"
    const url = Platform.select({
    android: `mailto:${email}`,
    ios: `mailto:${email}`,
  });
  Linking.openURL(url!);
  }

  const onChangeLang = () => {
    navigation.navigate(ROUTE_NAMES.LANGUAGE)
  }

  const onTransactionClick = () => {
    navigation.navigate(ROUTE_NAMES.TRANSACTIONS)
  }

  const toggleSwitch = () => {
    dispatch(setDevOptionsActive(!isActive))
  }

  return (
    <View style={styles.screen}>
      <Header title={t('profiles.My_Profile')} backButtonStyle={styles.backButtonStyle} showBackButton={true} containerStyle={styles.headerContainer} titleTextStyle={styles.titleTextStyle} onGoBack={onGoBack} />
      <LinearGradient colors={[palette.whiteColor, palette.peachYellowColor]} style={styles.gradient}>
        <ScrollView contentContainerStyle={styles.container}>
          <View style={styles.avatarWrapper}>
            <FastImage source={googleUserData.userAvatar ? {uri: googleUserData.userAvatar} : ImageConstants.USER_AVATAR} style={styles.avatar} />
            {isEditing && <TouchableOpacity style={styles.editImageBtn} onPress={onEditImage}>
              <FastImage source={ImageConstants.BLUE_EDIT_ICON} resizeMode='contain' style={styles.editIconStyle} />
              <Text style={styles.editImageText}>{t('profiles.Edit_Image')}</Text>
            </TouchableOpacity>}
          </View>

          {!isEditing && (
            <>
              <LinearGradient colors={[palette.transparent, palette.whiteColor, palette.transparent]} style={styles.width100} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}>
                <View style={styles.nameContainer}>
                {googleUserData.userProfileName && <Text style={styles.name}>{googleUserData.userProfileName}</Text>}
                </View>
              </LinearGradient>
              {/* <View style={styles.tag}><Text style={styles.tagText}>{userName}</Text></View> */}
              <View style={styles.actionList}>
                {isInternalUser && <View style={styles.subContainerStyle}>
                  <Text>Activate Dev Tools: </Text>
                  <Switch onValueChange={toggleSwitch} value={isActive} />
                </View>}
                {/* <ActionButton label="Edit Profile" onPress={() => setIsEditing(true)} icon={ImageConstants.PROFILE_IMAGE} /> */}
                <ActionButton label={t('profiles.Transactions')} onPress={onTransactionClick} icon={ImageConstants.TXN_HISTORY_ICON} />
                <ActionButton label={t("profiles.Contact_Us")} onPress={onContactUs} icon={ImageConstants.CONTACT_US_IMAGE} />
                <ActionButton label={t('profiles.Term_And_Conditions')} onPress={onTermCondition} icon={ImageConstants.TERM_CONDITION} />
                <ActionButton label={t('profiles.Privacy_Policy')} onPress={onPrivacyPolicy} icon={ImageConstants.PRIVACY_POLICY} />
                <ActionButton label={t('profiles.Change_Language')} onPress={onChangeLang} icon={ImageConstants.LANGUAGE} />
                <ActionButton label={t('profiles.Sign_Out')} onPress={onSignOut} icon={ImageConstants.SIGN_OUT} />
              </View>
            </>
          )}

          {isEditing && (
            <View style={styles.editForm}>
              <LabeledInput label={t('profiles.Name')} value={name} onChangeText={setName} />
              <LabeledInput label={t('profiles.UserName')} value={username} onChangeText={setUsername} />
              <TouchableOpacity style={styles.saveBtn} onPress={onSave}>
                <Text style={styles.saveBtnText}>{t('profiles.Save_Changes')}</Text>
              </TouchableOpacity>
            </View>
          )}
        </ScrollView>
        {(version && !isEditing) && <Text style={styles.version}>{version}</Text>}
      </LinearGradient>
    </View>
  );
};

const ActionButton = ({ label, onPress, icon }: { label: string; onPress: () => void; icon?: any }) => {
  const isHindiEnabled = useAppSelector((state: RootState) => state.developerOptions.isHindiEnabled);
  const styles = useMemo(() => createStyles(), [isHindiEnabled]);
  return(<TouchableOpacity style={styles.actionBtn} onPress={onPress} activeOpacity={0.9}>
    {!!icon && <Image source={icon} style={styles.actionIcon} />}
    <Text style={styles.actionLabel}>{label}</Text>
  </TouchableOpacity>)};

const createStyles = () => StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: palette.whiteColor
  },
  subContainerStyle:{
    flex: 1,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: 'center',
    backgroundColor: '#5B19DD21',
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: palette.whiteColor
  },
  gradient: {
    flex: 1
  },
  container: {
    padding: 16,
    alignItems: 'center'
  },
  avatarWrapper: {
    alignItems: 'center',
    marginTop: 24,
    marginBottom: 12
  },
  avatar: {
    width: 140,
    height: 140,
    borderRadius: 999,
    borderWidth: 6,
    borderColor: palette.whiteColor,
    shadowColor: palette.blackColor,
    elevation: 10,
    ...Platform.select({
      ios: {
        overflow: 'visible',
        shadowColor: palette.blackColor,
        shadowOffset: { width: 0, height: 3 },
        shadowOpacity: 0.2,
        shadowRadius: 4,
      },
    }),
  },
  editImageBtn: {
    marginTop: 12,
    flexDirection: "row",
    gap: 4,
    backgroundColor: palette.whiteColor,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
    borderColor: palette.peachBorderColor,
    paddingHorizontal: 14,
    borderRadius: 40,
    shadowColor: palette.blackColor,
    elevation: 5,
    ...Platform.select({
      ios: {
        overflow: 'visible',
        shadowColor: palette.peachBorderColor,
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.8,
        shadowRadius: 2,
      },
    }),
  },
  editImageText: {
    color: palette.mineShaftColor,
    fontSize: 14,
    fontFamily: fonts.medium(),
    paddingVertical: 5
  },
  nameContainer: {
    width: "100%",
    paddingVertical: 5,
    paddingHorizontal: 10,
    alignItems: "center",
    justifyContent: "center"
  },
  name: { fontSize: 22, fontWeight: '700', color: '#2D2A2A' },
  tag: {
    marginTop: 6,
    backgroundColor: palette.purpleColor,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8
  },
  tagText: {
    color: palette.whiteColor,
    fontWeight: '600',
    fontSize: 12
  },
  actionList: {
    marginTop: 20,
    alignSelf: 'stretch'
  },
  actionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#5B19DD21',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: palette.whiteColor
  },
  actionIcon: {
    width: 35,
    height: 35,
    resizeMode: "contain",
    marginRight: 12
  },
  actionLabel: {
    color: palette.mineShaftColor,
    fontSize: 14,
    fontFamily: fonts.medium(),
  },

  version: {
    marginBottom: 20,
    fontSize: 12,
    color: '#9B5219',
    textAlign: "center",
  },
  editForm: {
    alignSelf: 'stretch',
    marginTop: 8,
    height: "100%",
  },
  saveBtn: {
    width: "50%",
    alignSelf: "center",
    backgroundColor: palette.purpleColor,
    paddingVertical: 16,
    borderRadius: 28,
    alignItems: 'center',
    marginTop: 24,
  },
  saveBtnText: {
    color: palette.whiteColor,
    fontFamily: fonts.semibold(),
    fontSize: 16
  },
  headerContainer: {
    backgroundColor: palette.whiteColor,
    width: "100%",
    overflow: "visible",
    paddingVertical: 15,
    paddingHorizontal: 20,
    elevation: 5,
  },
  titleTextStyle: {
    fontSize: 16,
    fontFamily: fonts.semibold(),
    color: palette.blackColor,
    flex: 1,
  },
  backButtonStyle: {
    width: 18,
    height: 18,
    marginRight: 10
  },
  editIconStyle: {
    width: 15,
    height: 15
  },
  width100: {
    width:"100%"
  },
  translationContainer: {
    flex: 1,
    paddingVertical: 6
  }
});

export default ProfileScreen;












