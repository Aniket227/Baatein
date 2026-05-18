import store from '../store';
import {
  setNetwork as setNetworkAction,
  setAnalytics as setAnalyticsAction,
  clearNetwork as clearNetworkAction,
  clearAnalytics as clearAnalyticsAction,
  setInternalUser as setInternalUserAction,
  setDevOptionsActive as setDevOptionsActiveAction,
  setPlayTrumpV2 as setPlayTrumpV2Action,
  setArabicLanguage as setArabicLanguageAction,
  NetworkLogEntry,
  AnalyticsInfo,
} from '../store/slices/developerOptionsSlice';

export const addNetworkCall = (entry: NetworkLogEntry) => {
  store.dispatch(setNetworkAction(entry));
};

export const addAnalytics = (analyticsInfo: AnalyticsInfo) => {
  console.log("addAnalytics ", analyticsInfo);
  store.dispatch(setAnalyticsAction(analyticsInfo));
};

export const clearNetwork = () => {
  store.dispatch(clearNetworkAction());
};

export const clearAnalytics = () => {
  store.dispatch(clearAnalyticsAction());
};

export const setInternalUser = (isInternalUser: boolean) => {
  store.dispatch(setInternalUserAction(isInternalUser));
};

export const setDevOptionsActive = (isActive: boolean) => {
  store.dispatch(setDevOptionsActiveAction(isActive));
};

export const setPlayTrumpV2 = (playTrumpV2: boolean) => {
  store.dispatch(setPlayTrumpV2Action(playTrumpV2));
};

export const setArabicLanguage = (isArabicEnabled: boolean) => {
  store.dispatch(setArabicLanguageAction(isArabicEnabled));
};
