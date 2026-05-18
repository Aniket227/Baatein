import { APP_TYPE } from "../components/constants/Constants";

export enum BannerStatus {
    ACTIVE = 'ACTIVE',
    INACTIVE = 'INACTIVE',
  }

  export enum BANNER_TYPE {
    LOBBY = 'LOBBY',
    PLAYER = 'PLAYER',
    PNW = 'PNW',
    TRUMP = 'TRUMP',
    YES_NO = 'YES_NO',
    CRIC_POKER = 'CRIC_POKER',
    TRUMP_V2 = 'TRUMPV2',
    CROSS_SELL_CONTEST = 'CROSS_SELL_CONTEST',
    LOBBY_NEW = 'LOBBY_NEW',
    YN_NEW = 'YN_NEW',
    TC_V4 = 'TRUMPV4',
    PNW_NEW = 'PNW_NEW',
    TRUMP_NEW = 'TRUMP_NEW',
    TRUMPV2_NEW = 'TRUMPV2_NEW',
    GAMEARENA = 'GAMEARENA',
    LIVE_STREAM = 'LIVE_STREAM',
    REFERRAL = 'REFERRAL',
    POPUP_HOMEPAGE = "POPUP_HOMEPAGE",
    HAND_CRICKET = "HC",
    CLV1 = "CLV1",
    SUBSCRIPTION_LOBBY = "SUBSCRIPTION_LOBBY",
    SUBSCRIPTION_WITHDRAWAL = "SUBSCRIPTION_WITHDRAWAL",
    SUBSCRIPTION_CS = "SUBSCRIPTION_CS",
    SUBS_HBM = "SUBS_HBM",
    SUBS_LOBBY_SUBSCRIBED = "SUBS_LOBBY_SUBSCRIBED",
    SUBS_WITHDRAWAL_SUBSCRIBED = "SUBS_WITHDRAWAL_SUBSCRIBED",
    SUBS_CS_SUBSCRIBED = "SUBS_CS_SUBSCRIBED",
    PS_YN = "PS_YN",
    PS_TC = "PS_TC",
    PS_SC = "PS_SC",
    PS_HC = "PS_HC",
    PS_LUDO = "PS_LUDO",
    PS_PNW = "PS_PNW",
    PS_VS = "PS_VS",
    ACCOUNT_BALANCE = "ACCOUNT_BALANCE"
  }

export type BannerInfo = {
    appType: APP_TYPE;
    dateCreated: Date;
    dateDeleted: Date;
    dateUpdated: Date;
    endTime: string;
    id: number;
    imageUrl: string;
    leaderboardUrl: string;
    leaderboardHeaderName: string;
    name: string;
    position: number;
    redirectionUrl: string;
    startTime: string;
    status: BannerStatus;
    type: BANNER_TYPE;
    typeId: number;
    isPlaystoreAppBanner: boolean;
    showOnIOS: boolean;
    minVersion?: number;
    maxVersion?: number;
  };