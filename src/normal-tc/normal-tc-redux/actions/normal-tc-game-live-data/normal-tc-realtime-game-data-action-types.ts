import { Winnings } from "../../../service/dataAccessorService";
import { ROUND_STATE } from "../type-definitions/normal-tc-game-state";

export const NORMAL_TC_RESET_TABLE_LIVE_DATA = 'NORMAL_TC_RESET_TABLE_LIVE_DATA';
export const NORMAL_TC_GAME_STATE = "NORMAL_TC_GAME_STATE";
export const NORMAL_TC_RESET_GAME_LIVE_DATA = "NORMAL_TC_RESET_GAME_LIVE_DATA";
export const NORMAL_TC_USER_INFO = "NORMAL_TC_USER_INFO";
export const NORMAL_TC_USER_PLAYER_CARDS = "NORMAL_TC_USER_PLAYER_CARDS"
export const NORMAL_TC_UPDATE_ROUND = "NORMAL_TC_UPDATE_ROUND"
export const NORMAL_TC_NEXT_ROUND_CARD_TYPE = "NORMAL_TC_NEXT_ROUND_CARD_TYPE"
export const NORMAL_TC_WINNER1 = "NORMAL_TC_WINNER1"
export const NORMAL_TC_WINNER2 = "NORMAL_TC_WINNER2"
export const NORMAL_TC_SCORE = "NORMAL_TC_SCORE"
export const NORMAL_TC_CURRENT_PLAYER_ID = "NORMAL_TC_CURRENT_PLAYER_ID";
export const NORMAL_TC_ROUND_MOVE_SCORE_UPDATE = "NORMAL_TC_ROUND_MOVE_SCORE_UPDATE";
export const NORMAL_TC_UPDATE_LOCAL_ROUND_STATE = "NORMAL_TC_UPDATE_LOCAL_ROUND_STATE";
export const NORMAL_TC_USER_LIMIT = "NORMAL_TC_USER_LIMIT";
export const NORMAL_TC_WINNINGS = "NORMAL_TC_WINNINGS";
export const RESET_GAME_STATE = "RESET_GAME_STATE";
export const NORMAL_TC_MISSED_CHANCES = "NORMAL_TC_MISSED_CHANCES"
export const NORMAL_TC_USER_REACTION = "NORMAL_TC_USER_REACTION"
export const RESET_NORMAL_TC_USER_REACTION = "RESET_NORMAL_TC_USER_REACTION"
export const NORMAL_TC_LIMIT = "NORMAL_TC_LIMIT"
export interface INORMAL_TC_NEXT_ROUND_CARD_TYPE {
    type: typeof NORMAL_TC_NEXT_ROUND_CARD_TYPE,
    payload: any
}
export interface INORMAL_TC_USER_LIMIT {
    type: typeof NORMAL_TC_USER_LIMIT,
    payload: any
}
export interface INORMAL_TC_CURRENT_PLAYER_ID {
    type: typeof NORMAL_TC_CURRENT_PLAYER_ID,
    payload: any
}
export interface INORMAL_TC_SCORE {
    type: typeof NORMAL_TC_SCORE,
    payload: any
}
export interface INORMAL_TC_WINNER1 {
    type: typeof NORMAL_TC_WINNER1,
    payload: string
}

export interface INORMAL_TC_WINNER2 {
    type: typeof NORMAL_TC_WINNER2,
    payload: string
}
export interface INORMAL_TC_UPDATE_ROUND {
    type: typeof NORMAL_TC_UPDATE_ROUND,
    payload: string
}
export interface INORMAL_TC_GAME_STATE {
    type: typeof NORMAL_TC_GAME_STATE,
    payload: any
}

export interface INORMAL_TC_USER_INFO {
    type: typeof NORMAL_TC_USER_INFO,
    payload: any
}

export interface INORMAL_TC_USER_PLAYER_CARDS {
    type: typeof NORMAL_TC_USER_PLAYER_CARDS,
    payload: any
}

export interface INORMAL_TC_RESET_TABLE_LIVE_DATA {
    type: typeof NORMAL_TC_RESET_TABLE_LIVE_DATA,
}

export interface INORMAL_TC_RESET_GAME_LIVE_DATA {
    type: typeof NORMAL_TC_RESET_GAME_LIVE_DATA,
}
export interface IRESET_NORMAL_TC_USER_REACTION {
    type: typeof RESET_NORMAL_TC_USER_REACTION;
    payload: { userId: string };
}

export type UserRoundMoveScore = {
    statSelected: string;
    leftMoveScore: number;
    leftUserMoveWinner: boolean;
    rightUserMoveScore: number;
    rightUserMoveWinner: boolean;
    totalRoundScore: number;
}

export interface INormalTCRoundMoveScoreUpdate {
    type: typeof NORMAL_TC_ROUND_MOVE_SCORE_UPDATE,
    payload: {
        roundId: string;
        leftUserRoundMoveScoreObj: UserRoundMoveScore;
        rightUserRoundMoveScoreObj: UserRoundMoveScore;
    }
}

export interface INormalTCRoundUpdateLocalState {
    type: typeof NORMAL_TC_UPDATE_LOCAL_ROUND_STATE;
    payload: ROUND_STATE;
}

export interface INormalTCWinnings {
    type: typeof NORMAL_TC_WINNINGS;
    payload: Winnings;
}

export interface IResetGameState {
    type: typeof RESET_GAME_STATE;
}

export interface INormalTCMissedChances {
    type: typeof NORMAL_TC_MISSED_CHANCES;
    payload: Winnings;
}

export interface INORMAL_TC_USER_REACTION {
    type: typeof NORMAL_TC_USER_REACTION;
    payload: { reaction: string, userId: string };
}

export interface INORMAL_TC_LIMIT {
    type: typeof NORMAL_TC_LIMIT;
    payload: number;
}

export type NormalTCGameDetailsDispatchType =
    | INORMAL_TC_GAME_STATE
    | INORMAL_TC_RESET_TABLE_LIVE_DATA
    | INORMAL_TC_RESET_GAME_LIVE_DATA
    | INORMAL_TC_USER_INFO
    | INORMAL_TC_USER_PLAYER_CARDS
    | INORMAL_TC_UPDATE_ROUND
    | INORMAL_TC_NEXT_ROUND_CARD_TYPE
    | INORMAL_TC_WINNER1
    | INORMAL_TC_WINNER2
    | INORMAL_TC_SCORE
    | INORMAL_TC_CURRENT_PLAYER_ID
    | INormalTCRoundMoveScoreUpdate
    | INormalTCRoundUpdateLocalState
    | INORMAL_TC_USER_LIMIT
    | INormalTCWinnings
    | IResetGameState
    | INormalTCMissedChances
    | INORMAL_TC_USER_REACTION
    | IRESET_NORMAL_TC_USER_REACTION
    | INORMAL_TC_LIMIT;