import { Dispatch } from 'redux';
import { NormalTCStaticDataDispatchType, 
        NORMAL_TC_CONTEST_EXIT_GAME, 
        RESET_NORMAL_TC_STATIC_DATA, 
        NORMAL_TC_SET_GAME_READY, 
        NORMAL_TC_SET_TABLE_ID,
        CAPT_VC_SELECTED,
        NORMAL_TC_STAT_SELECTED,
        NORMAL_TC_CAPT_ALLOWED,
        NORMAL_TC_VICE_CAPT_ALLOWED
    } from './normal-tc-static-data-action-types';
import { NORMAL_TC_LIMIT } from '../normal-tc-game-live-data/normal-tc-realtime-game-data-action-types';

export const UpdateTableId = (tableId: string) => {
    return (dispatch: Dispatch<NormalTCStaticDataDispatchType>) => {
        dispatch({
            type: NORMAL_TC_SET_TABLE_ID,
            payload: tableId
        })
    }
}

export const UpdateLimit= (limit: number) => {
    return (dispatch: Dispatch<NormalTCStaticDataDispatchType>) => {
        dispatch({
            type: NORMAL_TC_LIMIT,
            payload: limit
        })
    }
}

export const UpdateIsCaptAllowed = (isAllowed: boolean) => {
    return (dispatch: Dispatch<NormalTCStaticDataDispatchType>) => {
        dispatch({
            type: NORMAL_TC_CAPT_ALLOWED,
            payload: isAllowed
        })
    }
}

export const UpdateIsViceCaptAllowed = (isAllowed: boolean) => {
    return (dispatch: Dispatch<NormalTCStaticDataDispatchType>) => {
        dispatch({
            type: NORMAL_TC_VICE_CAPT_ALLOWED,
            payload: isAllowed
        })
    }
}

export const UpdateStatSelection = (selected: boolean) => {
    return (dispatch: Dispatch<NormalTCStaticDataDispatchType>) => {
        dispatch({
            type: NORMAL_TC_STAT_SELECTED,
            payload: selected
        })
    }
}

export const UpdateCaptVCSelected = (isSelected: boolean) => {
    return (dispatch: Dispatch<NormalTCStaticDataDispatchType>) => {
        dispatch({
            type: CAPT_VC_SELECTED,
            payload: isSelected
        })
    }
}

export const UpdateGameReady = (ready: boolean) => {
    return (dispatch: Dispatch<NormalTCStaticDataDispatchType>) => {
        dispatch({
            type: NORMAL_TC_SET_GAME_READY,
            payload: ready
        })
    }
}
export const UpdateExitGame = (exitGame: boolean) => {
    return async (dispatch: Dispatch<NormalTCStaticDataDispatchType>) => {
        dispatch({
            type: NORMAL_TC_CONTEST_EXIT_GAME,
            payload: exitGame
        })
    }
}
export const ResetTableLevelStaticData = () => {
    return (dispatch: Dispatch<NormalTCStaticDataDispatchType>) => {
        dispatch({
            type: RESET_NORMAL_TC_STATIC_DATA
        })
    }
}
