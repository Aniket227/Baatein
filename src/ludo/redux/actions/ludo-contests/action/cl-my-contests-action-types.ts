export const SET_CL_MY_CONTESTS = 'SET_CL_MY_CONTESTS';
export const SET_CL_MY_CONTESTS_LOADING = 'SET_CL_MY_CONTESTS_LOADING';
export const SET_CL_MY_CONTESTS_REFRESHING = 'SET_NORMAL_TC_MY_CONTESTS_REFRESHING';
export const RESET_CL_MY_CONTESTS = 'RESET_CL_MY_CONTESTS';
export const CL_MY_CONTESTS = 'CL_MY_CONTESTS';

export enum CLMyContestStatus {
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

export interface ICLMyContest {
  contestId: number;
  contestInstanceId: string;
  gameStartTime: string;
  contestFormatName: string;
  tcContestCategoryName: string;
  maxSeats: number;
  userRank: number;
  userRankOutOf: number;
  winnings: number;
  status: CLMyContestStatus;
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

export interface ICLMyContestsData {
   [date: string]: ICLMyContest[];
}

export interface ICLMyContestsResponseData{
 
  data: ICLMyContestsData;
  totalSize: number
  pageNumber:number;
  isRefresh:boolean;
}
export interface ICLMyContestsResponse {
  data: {
    data: ICLMyContestsData;
    totalSize: number;
  };
  statusText: string;
  status: number;
}
