import { Source } from '@d11/react-native-fast-image';

export const NORMAL_TC_MATCH_MAKING_IN_PROCESS = 'NORMAL_TC_MATCH_MAKING_IN_PROCESS';
export const NORMAL_TC_MATCH_MAKING_COMPLETED = 'NORMAL_TC_MATCH_MAKING_COMPLETED';
export const NORMAL_TC_MATCH_MAKING_FAIL = 'NORMAL_TC_MATCH_MAKING_FAIL';
export const NORMAL_TC_SET_NEW_GAME_REFERENCE = 'NORMAL_TC_SET_NEW_GAME_REFERENCE';
export const RESET_NORMAL_TC_MATCH_MAKING = 'RESET_NORMAL_TC_MATCH_MAKING';
export const NORMAL_TC_SET_ACTIVE_GAMES = 'NORMAL_TC_SET_ACTIVE_GAMES';
export const NORMAL_TC_CONTEST_ID = 'NORMAL_TC_CONTEST_ID';

export const NORMAL_TC_JOIN_ERROR_CODES = {
  DEFAULT: 'DEFAULT',
  NORMAL_TC_UNDER_MAINTENANCE: 'NORMAL_TC_UNDER_MAINTENANCE',
  NO_MORE_FREE_GAMES_FOR_YOU: 'NO_MORE_FREE_GAMES_FOR_YOU'
} as const;

export interface IncomingNormalTCActiveGamesValue {
  referenceId: string;
  contestId: number;
}

export interface INormalTCJoinRequestPayload {
  contestId: number;
  offerList?: any;
}

export interface INormalTCJoinResponseData {
  referenceId: number;
}

export interface INormalTCJoinResponse {
  data: INormalTCJoinResponseData;
  statusText: string;
  status: number;
  errorMsg: string;
  code: number;
  errorDesc: string;
}

export interface INormalTCPlayers {
  playerName: string;
  playerCardTypeId: number;
  buyPrice: number;
  imageUrl: string;
  overallStats: INormalTCPlayerStatsResponseObject[];
  additionalData: {
    'Batting Strength': number;
    'Bowling Strength': number;
    'General Strength': number;
  };
  stats?: any[];
}

export interface INormalTCGetPlayersData {
  playerStatsMap: INormalTCPlayers[];
}

export interface INormalTCGetPlayersAPIResponse {
  data: INormalTCGetPlayersData;
  statusText: string;
  status: number;
}

export interface INormalTCDeckPlayers {
  deckId: string;
  formatId: number;
  players: { [playerId: number]: INormalTCContestPlayer };
  statKeysMapForStatTypes: { [statType: string]: INormalTCAllStatResponse[] };
  multiplier: number;
}

export interface INormalTCPlayerStatResponse {
  name: string;
  value: number;
  rank: number;
}

export interface INormalTCPlayerStatsResponseObject {
  statTypeName: string;
  stats: { [statId: string]: INormalTCPlayerStatResponse };
}

export interface INormalTCContestPlayerInfo {
  playerCardTypeId: number;
  name: string;
  buyPrice: number;
  imageUrl: Source | undefined;
  strengths: { [statType: string]: number }
}

export interface INormalTCAllStatResponse {
  id: number;
  name: string;
  priority: number;
  gameStatTypeId: number;
}

export interface INormalTCContestPlayer {
  playerInfo: INormalTCContestPlayerInfo;
  stats: { [statType: string]: { [statName: string]: number } };
}


