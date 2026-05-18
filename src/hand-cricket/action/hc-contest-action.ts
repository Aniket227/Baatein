import { Dispatch } from 'redux';
import { Api } from '../../services/api/Api';
import { prepareNTCJoinPayload } from '../../utils/normal-tc-utilities';
import {
  HC_CONTEST_JOIN_FAILED,
  HCAllContestsResponse,
  HCContest,
  HCDispatchTypes,
  HCGameDispatchTypes,
  HCJoinRequestPayload,
  HCJoinResponse,
  RESET_HC_ALL_CONTESTS,
  SET_GAME_MATCH_MAKING_ID,
  SET_HC_ALL_CONTESTS,
  SET_HC_ALL_CONTESTS_LOADING,
  SET_HC_ALL_CONTESTS_REFRESHING
} from './hc-contest-action-types';
import { JoinRequest, JoinResponse } from '../../ludo/redux/actions/ludo-contests/action/cl-all-contests-action-types';

export const fetchHCAllContests =
  (isRefresh: boolean = false) =>
    async (dispatch: Dispatch<HCDispatchTypes>) => {
      try {

        if (isRefresh) {
          dispatch({ type: SET_HC_ALL_CONTESTS_REFRESHING, payload: true });
        }
        else {
          dispatch({ type: SET_HC_ALL_CONTESTS_LOADING, payload: true });
        }
        const hcAllContestsResponse: HCAllContestsResponse = await Api.getHCAllContests();
        if (hcAllContestsResponse?.status === 200 && hcAllContestsResponse?.data) {
          dispatch({
            type: SET_HC_ALL_CONTESTS,
            payload: { formatId: hcAllContestsResponse.data.contestFormatId, allContestsResponse: hcAllContestsResponse },
          });
        }
      } catch (e) {
      }
    };

export const hcJoinContest = (contest: JoinRequest) => async (dispatch: Dispatch<HCGameDispatchTypes>) => {
  const payload: JoinRequest = {
    contestId: contest.contestId,
    tcVersion: 'HAND_CRICKET',
    agentId: contest.agentId,
    userId: contest.userId,
    conversation_id: contest.conversation_id,
    gameType: contest.gameType
  }
  try {
    const joinRequestResponse: JoinResponse = await Api.joinHCContest(payload);
    if (joinRequestResponse?.status === 200 && joinRequestResponse?.data) {
      dispatch({
        type: SET_GAME_MATCH_MAKING_ID,
        payload: {
          // contest: contest,
          contest: { isTournament:false , thresholdRefundAmount:0},
          matchMakingId: joinRequestResponse.data.referenceId,
        }
      })
      return joinRequestResponse
    }

  } catch (error) {

  }
  dispatch({
    type: HC_CONTEST_JOIN_FAILED,
    payload: { isTournament:false , thresholdRefundAmount:0}
    // payload: contest
  })
}

export const setNormalTCAllContestsLoading = (loading: boolean) => async (dispatch: Dispatch<HCDispatchTypes>) => {
  dispatch({ type: SET_HC_ALL_CONTESTS_LOADING, payload: loading });
};
export const resetNormalTCAllContests = () => async (dispatch: Dispatch<HCDispatchTypes>) => {
  dispatch({ type: RESET_HC_ALL_CONTESTS });
};