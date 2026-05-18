import { isEmpty } from 'lodash';
import {
    NORMAL_TC_CURRENT_PLAYER_ID,
    NORMAL_TC_GAME_STATE,
    NORMAL_TC_LIMIT,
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
} from '../../actions/normal-tc-game-live-data/normal-tc-realtime-game-data-action-types';

import { GameLiveData, GameStateEnum, ROUND_STATE, UserPosition } from '../../actions/type-definitions/normal-tc-game-state';

const initialState: GameLiveData = {
    gameState: "",
    currentRound: "",
    nextCardType: "BRONZE",
    currentRoundState: ROUND_STATE.EMPTY,
    winner1: "",
    winner2: "",
    users: {
        left: null,
        right: null
    },
    reactions: {},
    leftUserRoundMoveScore: undefined,
    rightUserRoundMoveScore: undefined,
    winnings: undefined,
    missedChances: {},
    limit: -1,
};

const getGameState = (currentState: string, value: string) => {
    if (isEmpty(currentState)) {
        return value
    }
    if (GameStateEnum[currentState] < GameStateEnum[value] || GameStateEnum[value] === 8) {
        return value
    } else {
        return currentState
    }
}

export const nTCLiveGameReducer = (state: GameLiveData = initialState, action: NormalTCGameDetailsDispatchType) => {
    switch (action.type) {
        case NORMAL_TC_GAME_STATE:
            return {
                ...state,
                gameState: getGameState('' + state.gameState, action.payload)
            }
        case NORMAL_TC_UPDATE_ROUND:
            return {
                ...state,
                winner1: "",
                winner2: "",
                currentRound: action.payload,
                currentRoundState: ROUND_STATE.NEW_ROUND,
                leftUserRoundMoveScore: undefined,
                rightUserRoundMoveScore: undefined
            };
        case NORMAL_TC_NEXT_ROUND_CARD_TYPE:
            return {
                ...state,
                nextCardType: action.payload
            };
        case NORMAL_TC_USER_INFO:
            return {
                ...state,
                users: {
                    ...state.users,
                    [action.payload.userPosition]: action.payload.user
                }
            };
        case NORMAL_TC_USER_PLAYER_CARDS:
            return {
                ...state,
                users: {
                    ...state.users,
                    [action.payload.userPosition]: {
                        ...(state.users && state.users[action.payload.userPosition] ? state.users[action.payload.userPosition] : {}),
                        players: action.payload.players
                    }
                }
            };
        case NORMAL_TC_SCORE:
            return {
                ...state,
                users: {
                    ...state.users,
                    [action.payload.userPosition]: {
                        ...(state.users && state.users[action.payload.userPosition] ? state.users[action.payload.userPosition] : {}),
                        score: action.payload.score
                    }
                },
            };
        case NORMAL_TC_USER_LIMIT:
            return {
                ...state,
                users: {
                    ...state.users,
                    [action.payload.userPosition]: {
                        ...(state.users && state.users[action.payload.userPosition] ? state.users[action.payload.userPosition] : {}),
                        limit: action.payload.limit
                    }
                },
            };
        case NORMAL_TC_CURRENT_PLAYER_ID:
            if (action.payload.userPosition === UserPosition.right) {
                return {
                    ...state,
                    users: {
                        ...state.users,
                        [action.payload.userPosition]: {
                            ...(state.users && state.users[action.payload.userPosition] ? state.users[action.payload.userPosition] : {}),
                            playerID: action.payload.playerInfo.playerId,
                            isCaptain: action.payload.playerInfo.isCaptain,
                            isOppositePlayerCaptain: action.payload.playerInfo.isOppositePlayerCaptain,
                            isOppositePlayerVC: action.payload.playerInfo.isOppositePlayerVC,
                            isViceCaptain: action.payload.playerInfo.isViceCaptain
                        },
                        [UserPosition.left.toString()]: {
                            ...(state.users && state.users[UserPosition.left.toString()] ? state.users[UserPosition.left.toString()] : {}),
                            playerID: -1,
                            isCaptain: false,
                            isOppositePlayerCaptain: false,
                            isOppositePlayerVC: false,
                            isViceCaptain: false
                        }
                    },
                    currentRoundState: ROUND_STATE.PLAYERS_REVEALED
                }
            }
            return {
                ...state,
                users: {
                    ...state.users,
                    [action.payload.userPosition]: {
                        ...(state.users && state.users[action.payload.userPosition] ? state.users[action.payload.userPosition] : {}),
                        playerID: action.payload.playerInfo.playerId,
                        isCaptain: action.payload.playerInfo.isCaptain,
                        isOppositePlayerCaptain: action.payload.playerInfo.isOppositePlayerCaptain,
                        isOppositePlayerVC: action.payload.playerInfo.isOppositePlayerVC,
                        isViceCaptain: action.payload.playerInfo.isViceCaptain
                    }
                },
                currentRoundState: state.currentRoundState
            };
        case NORMAL_TC_ROUND_MOVE_SCORE_UPDATE:
            return {
                ...state,
                leftUserRoundMoveScore: action.payload.leftUserRoundMoveScoreObj,
                rightUserRoundMoveScore: action.payload.rightUserRoundMoveScoreObj,
                currentRoundState: ROUND_STATE.WINNER_DECLARED_RIGHT
            }
        case NORMAL_TC_UPDATE_LOCAL_ROUND_STATE:
            return {
                ...state,
                currentRoundState: action.payload
            }
        case NORMAL_TC_WINNINGS:
            return {
                ...state,
                winnings: action.payload
            }
        case RESET_GAME_STATE:
            return {
                ...state,
                gameState: ""
            }
        case NORMAL_TC_RESET_TABLE_LIVE_DATA:
            return {
                ...initialState,
                winnings: state.winnings
            }
        case NORMAL_TC_MISSED_CHANCES:
            return {
                ...state,
                missedChances: action.payload
            }
        case NORMAL_TC_USER_REACTION:
            return {
                ...state,
                reactions: {
                    ...state.reactions,
                    [action.payload.userId]: action.payload.reaction
                }
            }
        case RESET_NORMAL_TC_USER_REACTION:
            const reactionObject = { ...state.reactions }
            delete reactionObject[action.payload.userId]
            return {
                ...state,
                reactions: {
                    ...reactionObject
                }
            }
        case NORMAL_TC_LIMIT:
            return {
                ...state,
                limit: action.payload
            }
        default:
            return state
    }
}