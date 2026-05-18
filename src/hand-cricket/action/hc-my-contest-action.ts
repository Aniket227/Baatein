import { Dispatch } from "redux";
import { Api } from "../../services/api/Api";
import { 
    IHCMyContestsData,
    IHCMyContestsResponse,
    RESET_HC_MY_CONTESTS,
    SET_HC_MY_CONTESTS,
    SET_HC_MY_CONTESTS_LOADING,
    SET_HC_MY_CONTESTS_REFRESHING,
    HCMyContestsDispatchTypes
} from "./hc-my-contest-action-types";

export const fetchHCMyContests = (pageNumber: number = 0, isRefresh = false) => 
  async (dispatch: Dispatch<HCMyContestsDispatchTypes>) => {
    const response: IHCMyContestsResponse = await Api.getHCMyContests(pageNumber);
    if (response?.status === 200 && response?.data) {
      dispatch(setHCMyContests(response.data.data, response.data.totalSize, pageNumber, isRefresh));
    }
  };

export const setHCMyContestsLoading = (loading: boolean) => {
  return { type: SET_HC_MY_CONTESTS_LOADING, payload: loading };
};

export const resetHCMyContests = () => {
  return { type: RESET_HC_MY_CONTESTS };
};

export const setHCMyContests = (data: IHCMyContestsData, totalSize: number, pageNumber: number, isRefresh: boolean) => {
  return { type: SET_HC_MY_CONTESTS, payload: {data: data, totalSize: totalSize, pageNumber: pageNumber, isRefresh: isRefresh}};
};

export const setHCAllContestsRefreshing = (refreshing: boolean) => {
  return { type: SET_HC_MY_CONTESTS_REFRESHING, payload: refreshing };
};