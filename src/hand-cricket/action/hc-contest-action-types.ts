// import { OfferList, UserStreak } from "../../redux/actions/contest/contest-action-types";
import { INormalTCContest, OfferList, UserStreak } from "../../types/hcTypes";
// import { INormalTCContest } from "../../redux/actions/normal-tc/normal-tc-all-contests/normal-tc-all-contests-action-types";
import { HC_GAME_STATE } from "./hc-game-action-types";


export const SET_HC_ALL_CONTESTS = 'SET_HC_ALL_CONTESTS';
export const SET_HC_ALL_CONTESTS_LOADING = 'SET_HC_ALL_CONTESTS_LOADING';
export const SET_HC_ALL_CONTESTS_REFRESHING = 'SET_HC_ALL_CONTESTS_REFRESHING';
export const RESET_HC_ALL_CONTESTS = 'RESET_HC_ALL_CONTESTS';

export const SET_GAME_MATCH_MAKING_ID = 'SET_GAME_MATCH_MAKING_ID';
export const HC_SET_GAME_ID = 'HC_SET_GAME_ID';
export const HC_CONTEST_JOIN_FAILED = 'HC_CONTEST_JOIN_FAILED';
export const HC_SET_GAME_STATE = 'HC_SET_GAME_STATE';
export const HC_SET_GAME_TIME = 'HC_SET_GAME_TIME';
export const HC_SET_BATTING_FIRST = 'HC_SET_BATTING_FIRST';
export const HC_SET_CURRENT_BATTING = 'HC_SET_CURRENT_BATTING';
export const HC_SET_CURRENT_INNINGS = 'HC_SET_CURRENT_INNINGS';
export const HC_SET_CURRENT_ROUND = 'HC_SET_CURRENT_ROUND';
export const HC_SET_CURRENT_ROUND_STATUS = 'HC_SET_CURRENT_ROUND_STATUS';
export const HC_SET_CURRENT_ROUND_LIMIT = 'HC_SET_CURRENT_ROUND_LIMIT';
export const HC_SET_CURRENT_ROUND_MOVES = 'HC_SET_CURRENT_ROUND_MOVES';
export const HC_SET_USERS = 'HC_SET_USERS';
export const HC_SET_OPPONENT_ID = "HC_SET_OPPONENT_ID";
export const HC_SET_USER_SCORE = 'HC_SET_USER_SCORE';
export const HC_SET_USER_BALL_BY_BALL_DATA = 'HC_SET_USER_BALL_BY_BALL_DATA';
export const HC_SET_USER_POWERPLAY_DATA = 'HC_SET_USER_POWERPLAY_DATA';
export const HC_RESET_GAME = 'HC_RESET_GAME';
export const HC_SET_ROUND_RESULT = 'HC_SET_ROUND_RESULT';
export const HC_SET_TIME_TO_ANSWER = 'HC_SET_TIME_TO_ANSWER';
export const HC_USER_REACTION = 'HC_USER_REACTION';
export const RESET_HC_USER_REACTION = "RESET_HC_USER_REACTION";
export const HC_SET_RULES = 'HC_SET_RULES';
export const HC_SET_LIMIT = 'HC_SET_LIMIT';
export const HC_SET_SELECTED_NUMBER_COUNT = 'UPDATE_SELECTED_NUMBER_COUNT';
export const HC_RESET_SELECTED_NUMBER_COUNT = 'RESET_SELECTED_NUMBER_COUNT';
export const HC_SET_MAX_A_NUMBER_CAN_SELECT = "HC_SET_MAX_A_NUMBER_CAN_SELECT";
export const HC_SET_AGENT_DATA = "HC_SET_AGENT_DATA";
export interface IRESET_HC_USER_REACTION {
  type: typeof RESET_HC_USER_REACTION;
  payload: { userId: string };
}
export interface HCContestFormat {
  contestFormatId: number;
  name: string;
  image: string;
  priority: number;
  description: string;
}

export interface HCContestCategory {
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

export interface HCContest extends INormalTCContest {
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
  marketingBonusPercentage: number;
  subscriptionBonusPercentage: number;
  waitTime: number;
  captainTimer: number;
  discountQuantity?: number;
  offerList?: any;
  contestBanner?: string;
  userStreak?: UserStreak;
  liveGame?: boolean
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
  userJoined: boolean
  isTimed: boolean;
  timerModSecond: number;
  visualAidConfig?: {
    timedContestRedThreshold?: number;
    contestTypeIcon?: string;
  };
}
export interface HCAllContestsResponseData {
  contestFormatId: number;
  contestFormatData: HCContestFormat[];
  contestCategoryData: HCContestCategory[];
  contestData: { [contestCategoryId: number]: HCContest[] };
}

export interface HCAllContestsResponse {
  data: HCAllContestsResponseData;
  statusText: string;
  status: number;
}

export interface HCJoinRequestPayload {
  contestId: number;
  tcVersion: string;
  offerList: any;
}

export interface HCJoinResponseData {
  referenceId: number;
}
export interface HCContestJoinFailed {
  type: typeof HC_CONTEST_JOIN_FAILED
  payload: HCContest;
}

export interface HCJoinResponse {
  data: HCJoinResponseData;
  statusText: string;
  status: number;
  errorMsg: string;
  code: number;
  errorDesc: string;
}

export interface HCAllContests {
  type: typeof SET_HC_ALL_CONTESTS;
  payload: { formatId: number; allContestsResponse: HCAllContestsResponse };
}

export interface HCAllContestsLoading {
  type: typeof SET_HC_ALL_CONTESTS_LOADING;
  payload: boolean;
}
export interface HCAllContestsRefreshing {
  type: typeof SET_HC_ALL_CONTESTS_REFRESHING;
  payload: boolean;
}

export interface HCResetAllContests {
  type: typeof RESET_HC_ALL_CONTESTS;
}



export type HCDispatchTypes = HCAllContests
  | HCResetAllContests
  | HCAllContestsRefreshing
  | HCAllContestsLoading

export interface HCSetMatchMakingId {
  type: typeof SET_GAME_MATCH_MAKING_ID;
  payload: {
    contest: HCContest;
    matchMakingId: number;
  }
}

export interface HCSetGameId {
  type: typeof HC_SET_GAME_ID;
  payload: string;
}

export interface HCSetGameState {
  type: typeof HC_SET_GAME_STATE;
  payload: HC_GAME_STATE
}

export interface HCSetGameTime {
  type: typeof HC_SET_GAME_TIME;
  payload: number;
}

export interface HCSetBattingFirst {
  type: typeof HC_SET_BATTING_FIRST;
  payload: string;
}

export interface HCSetCurrentBatting {
  type: typeof HC_SET_CURRENT_BATTING;
  payload: string;
}

export interface HCSetCurrentRound {
  type: typeof HC_SET_CURRENT_ROUND;
  payload: number;
}

export interface HCSetCurrentRoundLimit {
  type: typeof HC_SET_CURRENT_ROUND_LIMIT;
  payload: number;
}

export interface HCSetCurrentRoundStatus {
  type: typeof HC_SET_CURRENT_ROUND_STATUS;
  payload: string;
}

export interface HCSetCurrentRoundMoves {
  type: typeof HC_SET_CURRENT_ROUND_MOVES;
  payload: {
    [userId: string]: number
  };
}

export interface HCUser {
  displayName: string;
  winnings: number;
}

export interface HCUsers {
  [userId: string]: HCUser
}

export interface HCSetUsers {
  type: typeof HC_SET_USERS;
  payload: HCUsers;
}

export interface HCSetPowerPlayData {
  type: typeof HC_SET_USER_POWERPLAY_DATA;
  payload: {
    [userId: string]: {
      [over: number]: number
    }
  }
}

export interface HCSetBallByBallData {
  type: typeof HC_SET_USER_BALL_BY_BALL_DATA;
  payload: {
    [userId: string]: string[];
  }
}

export interface HCSetUserScore {
  type: typeof HC_SET_USER_SCORE;
  payload: {
    [userId: string]: {
      score: number;
      isWinner: boolean;
      ballByBall: string[];
      bowlingBallByBall: string[];
    }
  }
}

export interface HCSetCurrentInnings {
  type: typeof HC_SET_CURRENT_INNINGS;
  payload: number;
}

export interface HCSetTimeToAnswer {
  type: typeof HC_SET_TIME_TO_ANSWER;
  payload: number;
}

export interface HCSetUserReaction {
  type: typeof HC_USER_REACTION;
  payload: { reaction: string, userId: string };
}

export interface HCSetOpponentUserId {
  type: typeof HC_SET_OPPONENT_ID;
  payload: string;
}

export interface HCResetGame {
  type: typeof HC_RESET_GAME;
}

export interface HCSetRoundResult {
  type: typeof HC_SET_ROUND_RESULT;
  payload: string
}

export interface HCSetRules {
  type: typeof HC_SET_RULES;
  payload: any;
}

export interface HCSetLimit {
  type: typeof HC_SET_LIMIT;
  payload: number;
}

export interface HCSetSelectedNumber {
  type: typeof HC_SET_SELECTED_NUMBER_COUNT;
  payload: { [key: string]: number };
}

export interface HCResetSelectedNumber {
  type: typeof HC_RESET_SELECTED_NUMBER_COUNT;
}

export interface HCSetAgentData {
  type: typeof HC_SET_AGENT_DATA;
  payload: any
}

export type HCGameDispatchTypes = HCSetMatchMakingId
  | HCSetGameId
  | HCSetGameState
  | HCSetGameTime
  | HCSetBattingFirst
  | HCSetCurrentBatting
  | HCSetCurrentRound
  | HCSetCurrentRoundLimit
  | HCSetCurrentRoundMoves
  | HCSetCurrentRoundStatus
  | HCSetUsers
  | HCSetPowerPlayData
  | HCSetBallByBallData
  | HCSetUserScore
  | HCSetCurrentInnings
  | HCSetOpponentUserId
  | HCSetRoundResult
  | HCSetTimeToAnswer
  | HCSetRules
  | HCResetGame
  | HCContestJoinFailed
  | HCSetUserReaction
  | IRESET_HC_USER_REACTION
  | HCSetLimit
  | HCSetSelectedNumber
  | HCResetSelectedNumber
  | HCSetAgentData;