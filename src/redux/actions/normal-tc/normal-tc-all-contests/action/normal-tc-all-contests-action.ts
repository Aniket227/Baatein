import { Dispatch } from 'redux';
import { Api } from '../../../../services/api';
import {
  INormalTCAllContestsResponse,
  RESET_NORMAL_TC_ALL_CONTESTS,
  SET_NORMAL_TC_ALL_CONTESTS,
  SET_NORMAL_TC_ALL_CONTESTS_LOADING,
  SET_NORMAL_TC_ALL_CONTESTS_REFRESHING,
  SET_NORMAL_TC_SELECTED_FORMAT_ID,
  NormalTCAllContestsDispatchTypes
} from './normal-tc-all-contests-action-types';
import isEmpty from 'lodash/isEmpty';

export const fetchNormalTCAllContests =
  (formatId: number, isRefresh: boolean = false) =>
  async (dispatch: Dispatch<NormalTCAllContestsDispatchTypes>) => {
    try {
      dispatch({ type: SET_NORMAL_TC_ALL_CONTESTS_LOADING, payload: true });
      if (isRefresh) dispatch({ type: SET_NORMAL_TC_ALL_CONTESTS_REFRESHING, payload: true });
      const normalTCAllContestsResponse: INormalTCAllContestsResponse = await Api.getNormalTCAllContests(formatId);
      if (normalTCAllContestsResponse?.status === 200 && normalTCAllContestsResponse?.data) {
        dispatch({
          type: SET_NORMAL_TC_ALL_CONTESTS_LOADING,
          payload: false,
        });
        if (isRefresh)
          dispatch({
            type: SET_NORMAL_TC_ALL_CONTESTS_REFRESHING,
            payload: false,
          });
        dispatch({
          type: SET_NORMAL_TC_ALL_CONTESTS,
          payload: { formatId: normalTCAllContestsResponse.data.contestFormatId, normalTCAllContestsResponse },
        });
        if (!isEmpty(normalTCAllContestsResponse.data.contestData)){
          dispatch({ type: SET_NORMAL_TC_SELECTED_FORMAT_ID, payload: normalTCAllContestsResponse.data.contestFormatId });
        }
      } else {
        dispatch({
          type: SET_NORMAL_TC_ALL_CONTESTS_LOADING,
          payload: false,
        });
        if (isRefresh)
          dispatch({
            type: SET_NORMAL_TC_ALL_CONTESTS_REFRESHING,
            payload: false,
          });
      }
    } catch (e) {
      dispatch({
        type: SET_NORMAL_TC_ALL_CONTESTS_LOADING,
        payload: false,
      });
      if (isRefresh)
        dispatch({
          type: SET_NORMAL_TC_ALL_CONTESTS_REFRESHING,
          payload: false,
        });
    }
  };

export const setNormalTCAllContestsLoading = (loading: boolean) => async (dispatch: Dispatch<NormalTCAllContestsDispatchTypes>) => {
  dispatch({ type: SET_NORMAL_TC_ALL_CONTESTS_LOADING, payload: loading });
};
export const resetNormalTCAllContests = () => async (dispatch: Dispatch<NormalTCAllContestsDispatchTypes>) => {
  dispatch({ type: RESET_NORMAL_TC_ALL_CONTESTS });
};

export const setNormalTCSelectedFormat = (formatId: number) => async (dispatch: Dispatch<NormalTCAllContestsDispatchTypes>) => {
  dispatch({ type: SET_NORMAL_TC_SELECTED_FORMAT_ID, payload: formatId });
};

