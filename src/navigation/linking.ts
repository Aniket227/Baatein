import { LinkingOptions, NavigatorScreenParams } from '@react-navigation/native';
import { ROUTE_NAMES } from './constants';

type AuthStackParamList = {
  LoginScreen: object | undefined;
  OtpScreen: object | undefined;
};

type TabParamList = {
  Home: { tab?: string } | undefined;
  ActiveChats: object | undefined;
};

type RootStackParamList = {
  [ROUTE_NAMES.LOGIN_NAVIGATOR]: NavigatorScreenParams<AuthStackParamList>;
  [ROUTE_NAMES.TAB_NAVIGATOR]: NavigatorScreenParams<TabParamList>;
  [ROUTE_NAMES.PROFILE_SCREEN]: object | undefined;
  [ROUTE_NAMES.CHAT_SCREEN]: { conversation_id: string; agent_id: string };
};

const HOME_TAB_DEFAULT = 'live-chat';

export const linking = {
  prefixes: ['https://baatein.ai', 'https://www.baatein.ai'],
  config: {
    initialRouteName: ROUTE_NAMES.TAB_NAVIGATOR,
    screens: {
      [ROUTE_NAMES.LOGIN_NAVIGATOR]: 'auth',
      [ROUTE_NAMES.PROFILE_SCREEN]: 'profile',
      [ROUTE_NAMES.ADD_FUNDS_SCREEN]: 'addCash',
      [ROUTE_NAMES.TAB_NAVIGATOR]: {
        screens: {
          Home: {
            path: 'home/:tab?/:agentId?/:gameType?',
            parse: {
              tab: (value?: string) => value ?? HOME_TAB_DEFAULT,
              agentId: (value?: string) => value ?? null,
              gameType: (value?: string) => value ?? null,
            },
            stringify: {
              tab: (value?: string) => value ?? HOME_TAB_DEFAULT,
              agentId: (value?: string) => value ?? null,
              gameType: (value?: string) => value ?? null,
            },
          },
          ActiveChats: 'active-chats',
        },
      },
      [ROUTE_NAMES.CHAT_SCREEN]: {
        path: 'conversation/:conversation_id/:agent_id',
        parse: {
          conversation_id: (id: string) => id,
          agent_id: (id: string) => id,
        },
      }
    },
  },
} as LinkingOptions<RootStackParamList>;


