import { INormalTCContest } from "../../../../../redux/actions";
import { OfferList, UserStreak } from "../../../../../redux/actions/contest/contest-action-types";



export const CL_ALL_CONTESTS = 'CL_ALL_CONTESTS';
export const CL_JOIN_CONTEST = 'CL_JOIN_CONTEST';



export const SET_GAME_MATCH_MAKING_ID = 'SET_GAME_MATCH_MAKING_ID';
export const CL_SET_GAME_ID = 'CL_SET_GAME_ID';

// Ludo with Chat Join Contest Types

export interface LudoJoinRequestPayload {
  contestId: number;
  agentId: string;
  userId: string;
  appType: string;
  tcVersion?: string;
  conversationId?: string;
  gameType?: string
}

export interface JoinRequestPayload {
  contestId: number;
  agentId: string;
  userId: string;
  appType: string;
  tcVersion?: string;
  conversationId?: string;
  gameType: string;
}


export interface JoinRequest {
  contestId: number | null;
  agentId: string;
  userId: string;
  conversation_id?: string | null;
  gameType: string;
  tcVersion: string;
  conversationId?: string;
}

export interface JoinResponse {
  data: {status: string;
  contest: any,
  message: string;
  contestId: number;
  joinedUserId: string;
  newInstance: boolean;
  referenceId: number;
  joinTimestamp: string;
  contestInstanceId: string},
  status: number
}

export interface LudoJoinRequest {
  contestId: number;
  agentId: string;
  userId: string;
  conversation_id?: string;
  gameType?: string
}

export interface LudoJoinResponse {
  data: {status: string;
  message: string;
  contestId: number;
  joinedUserId: string;
  newInstance: boolean;
  referenceId: number;
  joinTimestamp: string;
  contestInstanceId: string}
}


export interface CLContestFormat {
  contestFormatId: number;
  name: string;
  image: string;
  priority: number;
  description: string;
}

export interface CLContestCategory {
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

export interface CLContest extends INormalTCContest {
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
  tournamentInstanceId: number;
  userJoined: boolean
  isTimed: boolean;
  timerModSecond: number;
  // New fields for creator information
  creatorDisplayName?: string;
  creatorAvatar?: string;
  creatorIsLive?: boolean;
  creatorLanguages?: string[];
  refundScoreThreshold?: number;
  visualAidConfig?: {
    timedContestRedThreshold?: number;
    contestTypeIcon?: string;
  };
  thresholdRefundAmount?: number;
}
export interface CLAllContestsResponseData {
  contestFormatData: CLContestFormat[];
  contestCategoryData: CLContestCategory[];
  contestData: { [contestCategoryId: number]: CLContest[] };
  contestFormatId: number;
  clVersion: string;
}

export interface CLAllContestsResponse {
  data: CLAllContestsResponseData;
  statusText: string;
  status: number;
}

export interface CLJoinRequestPayload {
  contestId: number;
  agentId: string;
  shuffledPlayerDeckVersionId?: string;
}

export interface CLJoinResponseData {
  referenceId: number;
  contest: CLContest
}
// export interface CLContestJoinFailed {
//   type: typeof CL_CONTEST_JOIN_FAILED
//   payload: CLContest;
// }

export interface CLJoinResponse {
  data: CLJoinResponseData;
  statusText: string;
  status: number;
  errorMsg: string;
  code: number;
  errorDesc: string;
}

export interface CLContestsState {
  clAllContestFormats: { [id: number]: CLContestFormat };
  contestcategories: Map<number, CLContestCategory>;
  contests: Map<string, CLContest[]>;
  isLoading: boolean;
  contestFormatId: number;
  contestFormatIdForSelectedTab: number | null;
  contestFormatIdDataInState: number | null;
  clVersion: string;
  classicLudoFormatId: number;
  ludoLiveFormatId: number;
};


export const LUDO_LIVE_JOIN_CONTEST = 'LUDO_LIVE_JOIN_CONTEST';

export interface LudoLiveJoinPayload {
  contestId: number;
  requestGameCount: number;
  tcVersion: string;
}

export interface LudoLiveJoinResponse {
  contestId: number;
  requestId: string;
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

export const UPDATE_LIVE_GAME_REQUEST = 'UPDATE_LIVE_GAME_REQUEST';




