// utils/fonts.ts

import store from "../store";

type FontWeight = 'thin' | 'light' | 'regular' | 'medium' | 'semibold' | 'bold' | 'extrabold' | 'black';
type Language = 'en' | 'hi';

// Font family mappings
const FONT_FAMILIES: Record<Language, Record<FontWeight, string>> = {
  en: {
    thin: 'Poppins-Thin',
    light: 'Poppins-Light',
    regular: 'Poppins-Regular',
    medium: 'Poppins-Medium',
    semibold: 'Poppins-SemiBold',
    bold: 'Poppins-Bold',
    extrabold: 'Poppins-ExtraBold',
    black: 'Poppins-Black',
  },
  hi: {
    thin: 'NotoSansDevanagari-Thin',
    light: 'NotoSansDevanagari-Light',
    regular: 'NotoSansDevanagari-Regular',
    medium: 'NotoSansDevanagari-Medium',
    semibold: 'NotoSansDevanagari-SemiBold',
    bold: 'NotoSansDevanagari-Bold',
    extrabold: 'NotoSansDevanagari-ExtraBold',
    black: 'NotoSansDevanagari-Black',
  },
};

// Default language (can be connected to your i18n setup)
let currentLanguage: Language = 'en';

export const setAppLanguage = (lang: Language) => {
  currentLanguage = lang;
};

export const getAppLanguage = (): Language => currentLanguage;

// Main utility function
export const getFont = (weight: FontWeight = 'regular'): string => {
  const language = store?.getState()?.developerOptions?.isHindiEnabled ? "hi" : "en";
  return FONT_FAMILIES[language][weight];
};

// Convenience functions for common weights
export const fonts = {
  thin: () => getFont('thin'),
  light: () => getFont('light'),
  regular: () => getFont('regular'),
  medium: () => getFont('medium'),
  semibold: () => getFont('semibold'),
  bold: () => getFont('bold'),
  extrabold: () => getFont('extrabold'),
  black: () => getFont('black'),
};
