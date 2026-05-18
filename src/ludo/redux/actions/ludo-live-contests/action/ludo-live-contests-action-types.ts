import { INormalTCContest } from "../../../../../redux/actions";
import { OfferList, UserStreak } from "../../../../../redux/actions/contest/contest-action-types";

export const LUDO_LIVE_ALL_CONTESTS = 'LUDO_LIVE_ALL_CONTESTS';
export const LUDO_LIVE_JOIN_CONTEST = 'LUDO_LIVE_JOIN_CONTEST';

export const SET_LUDO_LIVE_GAME_MATCH_MAKING_ID = 'SET_LUDO_LIVE_GAME_MATCH_MAKING_ID';
export const LUDO_LIVE_SET_GAME_ID = 'LUDO_LIVE_SET_GAME_ID';

export enum CreatorRank {
  NEW = 'new',
  RISING = 'rising',
  SUPER = 'super'
}

export interface LudoLiveContestFormat {
  contestFormatId: number;
  name: string;
  image: string;
  priority: number;
  description: string;
}

export interface LudoLiveContestCategory {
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

export interface LudoLiveContest extends INormalTCContest {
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
  tournamentInstanceId: string;
  userJoined: boolean;
  isTimed: boolean;
  timerModSecond: number;
  // New fields for creator information
  creatorDisplayName?: string;
  creatorAvatar?: string;
  creatorIsLive?: boolean;
  creatorRank?: CreatorRank;
  creatorLanguages?: string[];
  // Voice memo link field
  voiceMemoLink?: string;
  // Discount options field
  discountOptions?: Array<{
    offerId: number;
    offerAmount: number;
    offerThreshold: number;
    isPercentageOffer: boolean;
    showCutPrice: boolean;
    displayText?: string;
  }>;
}

export interface LudoLiveAllContestsResponseData {
  contestFormatData: LudoLiveContestFormat[];
  contestCategoryData: LudoLiveContestCategory[];
  contestData: { [contestCategoryId: number]: LudoLiveContest[] };
  contestFormatId: number;
  ludoLiveVersion: string;
}

export interface LudoLiveAllContestsResponse {
  data: LudoLiveAllContestsResponseData;
  statusText: string;
  status: number;
}

export interface LudoLiveJoinRequestPayload {
  contestId: number;
  requestGameCount: number;
  tcVersion: string;
}

export interface LudoLiveJoinResponseData {
  referenceId: number;
  contest: LudoLiveContest;
}

export interface LudoLiveJoinResponse {
  data: LudoLiveJoinResponseData;
  statusText: string;
  status: number;
  errorMsg: string;
  code: number;
  errorDesc: string;
}

export interface LudoLiveContestsState {
  ludoLiveAllContestFormats: { [id: number]: LudoLiveContestFormat };
  contestcategories: Map<number, LudoLiveContestCategory>;
  contests: Map<string, LudoLiveContest[]>;
  isLoading: boolean;
  contestFormatId: number;
  contestFormatIdForSelectedTab: number | null;
  contestFormatIdDataInState: number | null;
  ludoLiveVersion: string;
  ludoLiveFormatId: number;
}

export enum LiveGameRequestStatus {
  ACCEPT = 'ACCEPTED',
  REJECT = 'REJECTED'
}

export interface UpdateLiveGameRequestPayload {
  status: LiveGameRequestStatus;
}

export interface UpdateLiveGameRequestResponse {
  data: {
    requestId: string;
    status: LiveGameRequestStatus;
  };
  statusText: string;
  status: number;
  errorMsg?: string;
  code?: number;
  errorDesc?: string;
}

export const UPDATE_LUDO_LIVE_GAME_REQUEST = 'UPDATE_LUDO_LIVE_GAME_REQUEST';

export const GET_CREATOR_DETAILS = 'GET_CREATOR_DETAILS';
export const GET_CREATOR_DETAILS_SUCCESS = 'GET_CREATOR_DETAILS_SUCCESS';
export const GET_CREATOR_DETAILS_FAILURE = 'GET_CREATOR_DETAILS_FAILURE';

export interface CreatorDetailsData {
  creatorLudoLiveContestId: number;
  creatorDisplayName: string;
  creatorAvatar: string;
  creatorIsLive: boolean;
  creatorLanguages: string[];
  creatorRank?: CreatorRank;
}

export interface CreatorDetailsState {
  creatorDetails: CreatorDetailsData | null;
  isLoading: boolean;
  error: string | null;
} 