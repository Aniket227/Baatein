import { Dispatch } from "redux";
import { HCGameDispatchTypes, HCUsers, HC_RESET_GAME, HC_SET_BATTING_FIRST, HC_SET_CURRENT_BATTING, HC_SET_CURRENT_INNINGS, HC_SET_CURRENT_ROUND, HC_SET_CURRENT_ROUND_LIMIT, HC_SET_CURRENT_ROUND_MOVES, HC_SET_CURRENT_ROUND_STATUS, HC_SET_GAME_ID, HC_SET_GAME_STATE, HC_SET_GAME_TIME, HC_SET_LIMIT, HC_SET_OPPONENT_ID, HC_SET_ROUND_RESULT, HC_SET_RULES, HC_SET_TIME_TO_ANSWER, HC_SET_USERS, HC_SET_USER_POWERPLAY_DATA, HC_SET_USER_SCORE, HC_USER_REACTION, RESET_HC_USER_REACTION, HC_RESET_SELECTED_NUMBER_COUNT, HC_SET_SELECTED_NUMBER_COUNT, HC_SET_AGENT_DATA, HCSetAgentData } from "./hc-contest-action-types";
import { HCGameSubscriber } from "../subscriber/game-subscriber";
import { HC_GAME_STATE } from "./hc-game-action-types";

export const setHCGameId = (gameId: string) => async (dispatch: Dispatch<HCGameDispatchTypes>) => {
  dispatch({ type: HC_SET_GAME_ID, payload: gameId });
};

export const setHCGameState = (state: HC_GAME_STATE) => async(dispatch: Dispatch<HCGameDispatchTypes>) => {
  dispatch({type: HC_SET_GAME_STATE, payload: state});
}

export const setGameStartTime = (time: number) => async(dispatch: Dispatch<HCGameDispatchTypes>) => {
  dispatch({type: HC_SET_GAME_TIME, payload: time})
}

export const setUsers = (users: HCUsers) => async(dispatch: Dispatch<HCGameDispatchTypes>) => {
  dispatch({type: HC_SET_USERS, payload: users})
}

export const setOpponentUserId = (userId: string) => async(dispatch: Dispatch<HCGameDispatchTypes>) => {
  dispatch({type: HC_SET_OPPONENT_ID, payload: userId})
}

export const setCurrentBatting = (currentBatting: string) => async(dispatch: Dispatch<HCGameDispatchTypes>) => {
  dispatch({type: HC_SET_CURRENT_BATTING, payload: currentBatting});
}

export const setBattingFirst = (battingFirst: string) => async(dispatch: Dispatch<HCGameDispatchTypes>) => {
  dispatch({type: HC_SET_BATTING_FIRST, payload: battingFirst});
}

export const setCurrentInnings = (currentInnings: number) => async(dispatch: Dispatch<HCGameDispatchTypes>) => {
  dispatch({type: HC_SET_CURRENT_INNINGS, payload: currentInnings});
}

export const setCurrentRound = (currentRound: number) => async(dispatch: Dispatch<HCGameDispatchTypes>) => {
  dispatch({type: HC_SET_CURRENT_ROUND, payload: currentRound});
}

export const setPowerplayData = (powerplayData: any) => async(dispatch: Dispatch<HCGameDispatchTypes>) => {
  dispatch({type: HC_SET_USER_POWERPLAY_DATA, payload: powerplayData});
}

export const updateHCUserReaction = (userId: string, reaction: string) => {
  return async (dispatch: Dispatch<any>) => {
    dispatch({
      type: HC_USER_REACTION,
      payload: { reaction, userId }
    });
  }
}

export const resetHCUserReactions = (userId: string) => {
    return async (dispatch: Dispatch<any>) => {
        dispatch({
            type: RESET_HC_USER_REACTION,
            payload: { userId }
        });
    }
}

export const setRoundMoves = (roundMoves: any) => async(dispatch: Dispatch<HCGameDispatchTypes>) => {
  dispatch({type: HC_SET_CURRENT_ROUND_MOVES, payload: roundMoves});
}

export const setRoundResult = (roundResult: string) => async(dispatch: Dispatch<HCGameDispatchTypes>) => {
  dispatch({type: HC_SET_ROUND_RESULT, payload: roundResult});
}

export const setRoundLimit = (roundLimit: number) => async(dispatch: Dispatch<HCGameDispatchTypes>) => {
  dispatch({type: HC_SET_CURRENT_ROUND_LIMIT, payload: roundLimit});
}

export const setRoundStatus = (roundStatus: string) => async(dispatch: Dispatch<HCGameDispatchTypes>) => {
  dispatch({type: HC_SET_CURRENT_ROUND_STATUS, payload: roundStatus});
}

export const setScore = (score: any) => async(dispatch: Dispatch<HCGameDispatchTypes>) => {
  dispatch({type: HC_SET_USER_SCORE, payload: score});
}

export const resetGame = () => async(dispatch: Dispatch<HCGameDispatchTypes>) => {
  HCGameSubscriber.resetGameSubscribers();
  dispatch({ type: HC_RESET_GAME });
}

export const setTimeToAnswerEachQuestion = (time: number) => async(dispatch: Dispatch<HCGameDispatchTypes>) => {
  dispatch({ type: HC_SET_TIME_TO_ANSWER, payload: time });
}

export const setRules = (rules: any) => async(dispatch: Dispatch<HCGameDispatchTypes>) => {
  dispatch({ type: HC_SET_RULES, payload: rules });
}

export const setLimit = (limit: number) => async(dispatch: Dispatch<HCGameDispatchTypes>) => {
  dispatch({ type: HC_SET_LIMIT, payload: limit });
}

export const updateSelectedNumberCount = (selectedNumberCount: { [key: string]: number; }) => ({
  type: HC_SET_SELECTED_NUMBER_COUNT,
  payload: selectedNumberCount,
});

export const resetSelectedNumberCount = () => ({
  type: HC_RESET_SELECTED_NUMBER_COUNT,
});

export const setAgentData = (agentData:any) => async(dispatch: Dispatch<HCSetAgentData>) => {
  dispatch({ type: HC_SET_AGENT_DATA, payload: agentData })
}
