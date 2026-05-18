import { OfferList, UserStreak } from "../../../contest/contest-action-types";

export const SET_NORMAL_TC_ALL_CONTESTS = 'SET_NORMAL_TC_ALL_CONTESTS';
export const SET_NORMAL_TC_ALL_CONTESTS_LOADING = 'SET_NORMAL_TC_ALL_CONTESTS_LOADING';
export const SET_NORMAL_TC_ALL_CONTESTS_REFRESHING = 'SET_NORMAL_TC_ALL_CONTESTS_REFRESHING';
export const RESET_NORMAL_TC_ALL_CONTESTS = 'RESET_NORMAL_TC_ALL_CONTESTS';
export const SET_NORMAL_TC_SELECTED_FORMAT_ID = 'SET_NORMAL_TC_SELECTED_FORMAT_ID';

export interface INormalTCContestFormat {
  contestFormatId: number;
  name: string;
  image: string;
  priority: number;
  description: string;
}

export interface INormalTCContestCategory {
  tcContestCategoryId: number;
  name: string;
  priority: number;
  ruleWinning: string;
  description: string;
  image: string;
  offerList?: OfferList;
  discountPercentage?: number;
  minimumDiscountQuantity?: number;
  discountQuantity?: number;
  matchHeaderBanner?: string;
  userStreak?: UserStreak;
}

export interface INormalTCContest {
  contestId: number;
  marketingText: string;
  entryFee: number;
  tcContestCategoryId: number;
  playerDeckVersionId: string;
  size: number;
  prizePoolPerUser: number;
  totalRounds: number;
  contestFormatId: number;
  multiplier: number;
  onlinePlayers: number;
  minPlayingFee: number;
  priorityOrder: number;
  tieBreakerRound: string;
  pointsPerQuestion: number;
  noOfFreeContestAvailable: number;
  isScoreMultiplierContest: boolean;
  bonusPercentage: number;
  subscriptionBonusPercentage: number;
  waitTime: number;
  captainTimer: number;
  discountQuantity?: number;
  offerList?: any;
  contestBanner?: string;
  userStreak?: UserStreak;
  totalTournamentSpots: number;
  tournamentSpotsAvailable: number;
  totalUserEntries: number;
  totalUserEntriesAvailable: number;
  totalGamesPerEntry: number;
  isTournament: boolean;
  gamesLeft: number;
  tournamentStartTime: number;
  tournamentEndTime: number;
  graceTime: number;
  tournamentEntryActive: boolean;
  tournamentPrizePool: number;
  firstPrize: number;
  tournamentRewardStructure: string;
  tournamentTnC: string;
  tournamentInstanceId: string | number;
  userJoined: boolean;
  marketingBonusPercentage: number;
  isTimed: boolean;
  timerModSecond: number;
  winnerPercentage: number;
  visualAidConfig?: {
    timedContestRedThreshold?: number;
    contestTypeIcon?: string;
  };
  thresholdRefundAmount?: number;
  refundScoreThreshold?: number;
}
export interface INormalTCAllContestsResponseData {
  contestFormatId: number;
  contestFormatData: INormalTCContestFormat[];
  contestCategoryData: INormalTCContestCategory[];
  contestData: { [contestCategoryId: string]: INormalTCContest[] };
  scContestFormatIdForSelectedTab: number | null;
  scContestFormatIdDataInState: number | null;
}

export interface INormalTCAllContestsResponse {
  data: INormalTCAllContestsResponseData;
  statusText: string;
  status: number;
}

export interface ISetNormalTCAllContests {
  type: typeof SET_NORMAL_TC_ALL_CONTESTS;
  payload: { formatId: number; normalTCAllContestsResponse: INormalTCAllContestsResponse };
}

export interface ISetNormalTCAllContestsLoading {
  type: typeof SET_NORMAL_TC_ALL_CONTESTS_LOADING;
  payload: boolean;
}
export interface ISetNormalTCAllContestsRefreshing {
  type: typeof SET_NORMAL_TC_ALL_CONTESTS_REFRESHING;
  payload: boolean;
}


export interface ISetNormalTCSelectedFormatId {
  type: typeof SET_NORMAL_TC_SELECTED_FORMAT_ID;
  payload: number;
}

export interface IResetNormalTCAllContests {
  type: typeof RESET_NORMAL_TC_ALL_CONTESTS;
}

export type NormalTCAllContestsDispatchTypes =
  | ISetNormalTCAllContests
  | ISetNormalTCSelectedFormatId
  | ISetNormalTCAllContestsLoading
  | IResetNormalTCAllContests
  | ISetNormalTCAllContestsRefreshing;

