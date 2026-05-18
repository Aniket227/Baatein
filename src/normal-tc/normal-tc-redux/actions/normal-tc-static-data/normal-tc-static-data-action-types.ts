export const NORMAL_TC_SET_TABLE_ID = 'NORMAL_TC_SET_TABLE_ID';
export const NORMAL_TC_SET_GAME_READY = 'NORMAL_TC_SET_GAME_READY';
export const RESET_NORMAL_TC_STATIC_DATA = 'RESET_NORMAL_TC_STATIC_DATA';
export const NORMAL_TC_CONTEST_EXIT_GAME = 'NORMAL_TC_CONTEST_EXIT_GAME';
export const CAPT_VC_SELECTED = "CAPT_VC_SELECTED";
export const NORMAL_TC_STAT_SELECTED = "NORMAL_TC_STAT_SELECTED";
export const NORMAL_TC_CAPT_ALLOWED = "NORMAL_TC_CAPT_ALLOWED";
export const NORMAL_TC_VICE_CAPT_ALLOWED = "NORMAL_TC_VICE_CAPT_ALLOWED";
export const NORMAL_TC_LIMIT = "NORMAL_TC_LIMIT";

export interface INORMAL_TC_STAT_SELECTED {
    type: typeof NORMAL_TC_STAT_SELECTED;
    payload: boolean;
}

export interface INORMAL_TC_CAPT_ALLOWED {
    type: typeof NORMAL_TC_CAPT_ALLOWED;
    payload: boolean;
}

export interface INORMAL_TC_VICE_CAPT_ALLOWED {
    type: typeof NORMAL_TC_VICE_CAPT_ALLOWED;
    payload: boolean;
}

export interface INORMAL_TC_LIMIT {
    type: typeof NORMAL_TC_LIMIT;
    payload: number;
}

export interface ICAPT_VC_SELECTED {
    type: typeof CAPT_VC_SELECTED;
    payload: boolean;
}
export interface INORMAL_TC_SET_TABLE_ID {
    type: typeof NORMAL_TC_SET_TABLE_ID;
    payload: string;
}
export interface IRESET_NORMAL_TC_STATIC_DATA {
    type: typeof RESET_NORMAL_TC_STATIC_DATA;
}
export interface INORMAL_TC_SET_GAME_READY {
    type: typeof NORMAL_TC_SET_GAME_READY;
    payload: boolean;
}
export interface INORMAL_TC_CONTEST_EXIT_GAME {
    type: typeof NORMAL_TC_CONTEST_EXIT_GAME;
    payload: boolean;
}
export type NormalTCStaticDataDispatchType =
    INORMAL_TC_SET_GAME_READY
    | INORMAL_TC_SET_TABLE_ID
    | IRESET_NORMAL_TC_STATIC_DATA
    | INORMAL_TC_CONTEST_EXIT_GAME
    | ICAPT_VC_SELECTED
    | INORMAL_TC_STAT_SELECTED
    | INORMAL_TC_CAPT_ALLOWED
    | INORMAL_TC_VICE_CAPT_ALLOWED
    | INORMAL_TC_LIMIT