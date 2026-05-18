export const SET_HC_MY_CONTESTS = 'SET_HC_MY_CONTESTS';
export const SET_HC_MY_CONTESTS_LOADING = 'SET_HC_MY_CONTESTS_LOADING';
export const SET_HC_MY_CONTESTS_REFRESHING = 'SET_NORMAL_TC_MY_CONTESTS_REFRESHING';
export const RESET_HC_MY_CONTESTS = 'RESET_HC_MY_CONTESTS';

export enum HCMyContestStatus {
  JOIN_FAILED_AND_REFUNDED = "JOIN_FAILED_AND_REFUNDED",
  JOIN_FAILED = "JOIN_FAILED",
  ABANDONMENT_COMPLETE = "ABANDONMENT_COMPLETE",
  ABANDON = "ABANDON",
  DISBURSEMENT_COMPLETE = "DISBURSEMENT_COMPLETE",
  DISBURSEMENT_FAILED = "DISBURSEMENT_FAILED"
}

export interface Entry {
  totalScore: number;
  rank: number;
  winnings: number;
}

export interface IHCMyContest {
  contestId: number;
  contestInstanceId: string;
  gameStartTime: string;
  contestFormatName: string;
  tcContestCategoryName: string;
  maxSeats: number;
  userRank: number;
  userRankOutOf: number;
  winnings: number;
  status: HCMyContestStatus;
  points: number;
  entryFee?: number;
  tournamentDetails: {
    entries?: Entry[],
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
    tournamentInstanceId: number
  }
}

export interface IHCMyContestsData {
   [date: string]: IHCMyContest[];
}
export interface IHCMyContestsResponse {
  data: {
    data: IHCMyContestsData;
    totalSize: number;
  };
  statusText: string;
  status: number;
}

export interface ISetHCMyContestsLoading {
  type: string;
  payload: boolean;
}
export interface ISetHCMyContestsRefreshing {
  type: string;
  payload: boolean;
}

export interface IResetHCMyContests {
  type: string;
}

export type HCMyContestsDispatchTypes =
  | ISetHCMyContestsLoading
  | ISetHCMyContestsRefreshing
  | IResetHCMyContests

