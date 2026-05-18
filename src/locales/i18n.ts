import i18next from 'i18next';
import { initReactI18next } from 'react-i18next';
import firestore from '@react-native-firebase/firestore';
import AsyncStorage from '@react-native-async-storage/async-storage';

import ar from './ar.json';
import en from './en.json';
import hi from './hi.json';
import { APP_TYPE } from '../components/constants/Constants';
import Config from 'react-native-config';
import store from '../store';
import { I18nManager } from 'react-native';

export enum Languages {
  english = 'en',
  saudi_arabic = 'ar',
  hindi = 'hi'
}


export const LaguageVersion = '_language_version_'


i18next.use(initReactI18next).init({
  compatibilityJSON: 'v4',
  lng: 'en',
  resources: {
    [Languages.english]: en,
    [Languages.saudi_arabic]: ar,
    [Languages.hindi]: hi,
  },
  react: {
    useSuspense: false,
  },
  returnObjects: true
});

export default i18next;





export const addDynamicTranslations = async (namespace = 'translation') => {
  try {
    const currentLanguage = i18next.language;
    // Check if the language bundle exists. If not, create it.
    if (!i18next.hasResourceBundle(currentLanguage, namespace)) {
      i18next.addResourceBundle(currentLanguage, namespace, {});
    }
    const latestTranslations = (await firestore().collection('translations').doc(currentLanguage).get()).data();
    // Merge new translations with existing ones
    const existingTranslations = i18next.getResourceBundle(currentLanguage, namespace);
    const mergedTranslations = { ...existingTranslations, ...latestTranslations };

    i18next.removeResourceBundle(currentLanguage, namespace);
    i18next.addResourceBundle(currentLanguage, namespace, mergedTranslations);

    // persist the translations to AsyncStorage for app restarts
    await AsyncStorage.setItem(`locales_${currentLanguage}_${namespace}`, JSON.stringify(latestTranslations));
    await AsyncStorage.setItem(`locales_${currentLanguage}_${LaguageVersion}`, mergedTranslations[LaguageVersion] + '');
    i18next.reloadResources(currentLanguage, namespace);
  } catch (error) {
    console.error("Error adding dynamic translations:", error);
  }
};

export const addAndRefreshTranslations = async (synclocLocal: boolean, namespace = 'translation') => {
  try {
    const arabicEnabled = store.getState().developerOptions.isArabicEnabled
    const isMenaApp = Config.APP_TYPE === APP_TYPE.MENA
    if (!isMenaApp || !arabicEnabled) {
      return
    }
    const currentLanguage = i18next.language;
    const latestTranslations = (await firestore().collection('translations').doc(currentLanguage).get()).data();
    const latestVersion = latestTranslations?._language_version_
    const locallySavedTranslationVersion = await AsyncStorage.getItem(`locales_${currentLanguage}_${LaguageVersion}`);
    if (latestVersion && (!locallySavedTranslationVersion || parseInt(locallySavedTranslationVersion) !== latestVersion)) {

      await addDynamicTranslations(namespace)
    }
    else if (synclocLocal) {
      await addLocalTranslations()
    }
  } catch (error) {
    console.error("Error loading persisted translations:", error);
  }
};

export const addLocalTranslations = async (namespace = 'translation') => {
  const currentLanguage = i18next.language;
  const locallySavedTranslation = await AsyncStorage.getItem(`locales_${currentLanguage}_${namespace}`);
  if (locallySavedTranslation) {
    if (!i18next.hasResourceBundle(currentLanguage, namespace)) {
      i18next.addResourceBundle(currentLanguage, namespace, {});
    }
    const existingTranslations = i18next.getResourceBundle(currentLanguage, namespace);
    const mergedTranslations = { ...existingTranslations, ...JSON.parse(locallySavedTranslation) };

    i18next.removeResourceBundle(currentLanguage, namespace);
    i18next.addResourceBundle(currentLanguage, namespace, mergedTranslations);

    i18next.reloadResources(currentLanguage, namespace);
  }
}

export const changeAppLanguage = async (lang: 'en' | 'hi') => {
  try {
    await i18next.changeLanguage(lang);

    // Save selected language
    await AsyncStorage.setItem('app_language', lang);

    // Load latest translations (Firestore + local)
    await addAndRefreshTranslations(true);

  } catch (e) {
    console.error('Language change error', e);
  }
};