import { Dispatch } from 'redux';
import {
    NORMAL_TC_CURRENT_PLAYER_ID,
    NORMAL_TC_GAME_STATE,
    NORMAL_TC_MISSED_CHANCES,
    NORMAL_TC_NEXT_ROUND_CARD_TYPE,
    NORMAL_TC_RESET_TABLE_LIVE_DATA,
    NORMAL_TC_ROUND_MOVE_SCORE_UPDATE,
    NORMAL_TC_SCORE,
    NORMAL_TC_UPDATE_LOCAL_ROUND_STATE,
    NORMAL_TC_UPDATE_ROUND,
    NORMAL_TC_USER_INFO,
    NORMAL_TC_USER_LIMIT,
    NORMAL_TC_USER_PLAYER_CARDS,
    NORMAL_TC_USER_REACTION,
    NORMAL_TC_WINNINGS,
    NormalTCGameDetailsDispatchType,
    RESET_GAME_STATE,
    RESET_NORMAL_TC_USER_REACTION
} from './normal-tc-realtime-game-data-action-types';

import { RoundScore, RoundUserScore, RoundUserScoreMove, RoundUserScoreMoveMap, Winnings } from '../../../../normal-tc/service/dataAccessorService';
import Constants from '../../../service/constants';
import { ROUND_STATE, UserPosition } from '../type-definitions/normal-tc-game-state';
import { TC_V4_EVENT_KEY } from '../../../../services/analyticsService/trump-event-constants';
import { buyStarsLogService } from '../../../../services/analyticsService';
import store from '../../../../store';
const { routes } = Constants;

export const UpdateHandState = (gameState: string) => {
    return async (dispatch: Dispatch<NormalTCGameDetailsDispatchType>) => {
        dispatch({
            type: NORMAL_TC_GAME_STATE,
            payload: gameState
        })
    }
}

export const UpdateCurrentRound = (round: string) => {
    return async (dispatch: Dispatch<NormalTCGameDetailsDispatchType>) => {
        dispatch({
            type: NORMAL_TC_UPDATE_ROUND,
            payload: round
        })
    }
}

export const UpdateNextRoundCardType = (type: string) => {
    return async (dispatch: Dispatch<NormalTCGameDetailsDispatchType>) => {
        dispatch({
            type: NORMAL_TC_NEXT_ROUND_CARD_TYPE,
            payload: type
        })
    }
}

export const updateWinnings = (winnings: Winnings) => {
    return async (dispatch: Dispatch<any>) => {
        dispatch({
            type: NORMAL_TC_WINNINGS,
            payload: winnings
        });
    }
}

export const updateMissedChances = (winnings: Winnings) => {
    return async (dispatch: Dispatch<any>) => {
        dispatch({
            type: NORMAL_TC_MISSED_CHANCES,
            payload: winnings
        });
    }
}

export const updateUserReaction = (userId: string, reaction: string) => {
    return async (dispatch: Dispatch<any>) => {
        dispatch({
            type: NORMAL_TC_USER_REACTION,
            payload: { reaction, userId }
        });
    }
}

export const resetUserReactions = (userId: string) => {
    return async (dispatch: Dispatch<any>) => {
        dispatch({
            type: RESET_NORMAL_TC_USER_REACTION,
            payload: { userId }
        });
    }
}

export const updateCurrentRoundMoveScore = (roundId: string, roundScoreObj: RoundScore, myUserId: string, opponentUserId: string) => {
    return async (dispatch: Dispatch<NormalTCGameDetailsDispatchType>) => {
        const leftUserMove: string = (roundScoreObj[opponentUserId] as RoundUserScore).statSelected;
        const rightUserMove: string = (roundScoreObj[myUserId] as RoundUserScore).statSelected;
        const myUserRoundScore: number = Number((roundScoreObj[myUserId] as RoundUserScore).score);
        const opponentRoundScore: number = Number((roundScoreObj[opponentUserId] as RoundUserScore).score);
        buyStarsLogService(TC_V4_EVENT_KEY.GET_DATA_SUCCESS, {
            gameId: store?.getState()?.nTCStaticDataReducer?.tableId,
            reason: "Getting round score data",
            leftUserMove: leftUserMove,
            rightUserMove: rightUserMove,
        })   
        if (leftUserMove === "NA" && rightUserMove === "NA") {
            dispatch({
                type: NORMAL_TC_ROUND_MOVE_SCORE_UPDATE,
                payload: {
                    roundId: roundId,
                    leftUserRoundMoveScoreObj: {
                        statSelected: "NA",
                        leftMoveScore: 0,
                        leftUserMoveWinner: false,
                        rightUserMoveScore: 1,
                        rightUserMoveWinner: true,
                        totalRoundScore: 1
                    },
                    rightUserRoundMoveScoreObj: {
                        statSelected: "NA",
                        leftMoveScore: 1,
                        leftUserMoveWinner: true,
                        rightUserMoveScore: 0,
                        rightUserMoveWinner: false,
                        totalRoundScore: 1
                    }
                }
            });
            return;
        }

        const leftUserMoveScore: number = ((roundScoreObj[leftUserMove] as RoundUserScoreMoveMap)[myUserId] as RoundUserScoreMove).score;
        const leftUserMoveWinner: boolean = ((roundScoreObj[leftUserMove] as RoundUserScoreMoveMap)[myUserId] as RoundUserScoreMove).isWinner;
        const rightUserMoveScore: number = ((roundScoreObj[rightUserMove] as RoundUserScoreMoveMap)[myUserId] as RoundUserScoreMove).score;
        const rightUserMoveWinner: boolean = ((roundScoreObj[rightUserMove] as RoundUserScoreMoveMap)[myUserId] as RoundUserScoreMove).isWinner;

        const rightUserRoundMoveScoreObj = {
            statSelected: rightUserMove,
            leftMoveScore: leftUserMoveScore,
            leftUserMoveWinner: leftUserMoveWinner,
            rightUserMoveScore: rightUserMoveScore,
            rightUserMoveWinner: rightUserMoveWinner,
            totalRoundScore: myUserRoundScore
        };

        const leftUserMoveScoreOpponent: number = ((roundScoreObj[leftUserMove] as RoundUserScoreMoveMap)[opponentUserId] as RoundUserScoreMove).score;
        const leftUserMoveWinnerOpponent: boolean = ((roundScoreObj[leftUserMove] as RoundUserScoreMoveMap)[opponentUserId] as RoundUserScoreMove).isWinner;

        const rightUserMoveScoreOpponent: number = ((roundScoreObj[rightUserMove] as RoundUserScoreMoveMap)[opponentUserId] as RoundUserScoreMove).score;
        const rightUserMoveWinnerOpponent: boolean = ((roundScoreObj[rightUserMove] as RoundUserScoreMoveMap)[opponentUserId] as RoundUserScoreMove).isWinner;

        const leftUserRoundMoveScoreObj = {
            statSelected: leftUserMove,
            leftMoveScore: leftUserMoveScoreOpponent,
            leftUserMoveWinner: leftUserMoveWinnerOpponent,
            rightUserMoveScore: rightUserMoveScoreOpponent,
            rightUserMoveWinner: rightUserMoveWinnerOpponent,
            totalRoundScore: opponentRoundScore
        };
        dispatch({
            type: NORMAL_TC_ROUND_MOVE_SCORE_UPDATE,
            payload: {
                roundId: roundId,
                leftUserRoundMoveScoreObj: leftUserRoundMoveScoreObj,
                rightUserRoundMoveScoreObj: rightUserRoundMoveScoreObj
            }
        })
    }
}

export const updateRoundState = (roundState: ROUND_STATE) => {
    return async (dispatch: Dispatch<NormalTCGameDetailsDispatchType>) => {
        buyStarsLogService(TC_V4_EVENT_KEY.ROUND_STARTED, {
          settingRoundState: roundState,
          currentRound: store?.getState().nTCLiveGameReducer.currentRound,
          gameId: store?.getState()?.nTCStaticDataReducer?.tableId || ''
        })
        dispatch({
            type: NORMAL_TC_UPDATE_LOCAL_ROUND_STATE,
            payload: roundState
        })
    }
}

export const UpdateUserInfo = (userPosition: UserPosition, subscription: string, value: any) => {
    return async (dispatch: Dispatch<NormalTCGameDetailsDispatchType>) => {
        switch (subscription) {
            case routes.users:
                dispatch({
                    type: NORMAL_TC_USER_INFO,
                    payload: {
                        userPosition,
                        user: value,
                    }
                })
                break;
            case routes.userSelections:
                dispatch({
                    type: NORMAL_TC_USER_PLAYER_CARDS,
                    payload: {
                        userPosition,
                        players: value,
                    }
                })
                break;
            case routes.orchestrator:
                dispatch({
                    type: NORMAL_TC_CURRENT_PLAYER_ID,
                    payload: {
                        userPosition,
                        playerInfo: value,
                    }
                })
                break;
            case routes.score:
                dispatch({
                    type: NORMAL_TC_SCORE,
                    payload: {
                        userPosition,
                        score: value,
                    }
                })
                break;
            case routes.limit:
                dispatch({
                    type: NORMAL_TC_USER_LIMIT,
                    payload: {
                        userPosition,
                        limit: value,
                    }
                })
                break;
        }
    }
}

export const ResetTableLevelLiveData = () => {
    return async (dispatch: Dispatch<NormalTCGameDetailsDispatchType>) => {
        dispatch({
            type: NORMAL_TC_RESET_TABLE_LIVE_DATA
        })
    }
}

export const resetGameState = () => {
    return (dispatch: Dispatch<NormalTCGameDetailsDispatchType>) => {
        dispatch({
            type: RESET_GAME_STATE
        })
    }
}