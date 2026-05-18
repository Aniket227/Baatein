import { createAsyncThunk } from '@reduxjs/toolkit';
import { Api } from '../../../../../services/api';
import {
  LUDO_LIVE_ALL_CONTESTS,
  LUDO_LIVE_JOIN_CONTEST,
  LudoLiveContest,
  LudoLiveJoinResponseData,
  LudoLiveJoinRequestPayload,
  LudoLiveJoinResponse,
  UpdateLiveGameRequestPayload,
  UpdateLiveGameRequestResponse,
  UPDATE_LUDO_LIVE_GAME_REQUEST,
  GET_CREATOR_DETAILS,
  CreatorDetailsData
} from './ludo-live-contests-action-types';

export const fetchLudoLiveAllContests = createAsyncThunk(
  LUDO_LIVE_ALL_CONTESTS, 
  async ({ formatId, version }: { formatId: number; version: string }, thunkAPI) => {
    try {
      const response = await Api.getLudoLiveAllContests(formatId, version);
      return response;
    } catch (error) {
      return thunkAPI.rejectWithValue(error);
    }
  }
);

interface LudoLiveJoinPayload {
  contest: LudoLiveContest;
  formatId: number;
  version: string;
}

export const ludoLiveJoinContest = createAsyncThunk<
  LudoLiveJoinResponseData,
  LudoLiveJoinPayload,
  { rejectValue: any }
>(
  LUDO_LIVE_JOIN_CONTEST,
  async (payload: LudoLiveJoinPayload, thunkAPI) => {
    const { formatId, version, contest } = payload;
    try {
      const joinResult = await Api.joinLudoLiveContest({
        contestId: contest.contestId,
        requestGameCount: 1,
        tcVersion: version
      });
      await thunkAPI.dispatch(fetchLudoLiveAllContests({ formatId, version }));
      return joinResult.data;
    }
    catch (error: any) {
      return thunkAPI.rejectWithValue(error?.response?.data || error.message);
    }
  }
);

export const joinLudoLiveContestDirect = createAsyncThunk<
  LudoLiveJoinResponse,
  LudoLiveJoinRequestPayload,
  { rejectValue: any }
>(
  LUDO_LIVE_JOIN_CONTEST,
  async (payload: LudoLiveJoinRequestPayload, thunkAPI) => {
    try {
      const joinResult = await Api.joinLudoLiveContest(payload);
      return joinResult;
    }
    catch (error: any) {
      return thunkAPI.rejectWithValue(error?.response?.data || error.message);
    }
  }
);

export const updateLudoLiveGameRequest = createAsyncThunk<
  UpdateLiveGameRequestResponse,
  { requestId: string; payload: UpdateLiveGameRequestPayload },
  { rejectValue: any }
>(
  UPDATE_LUDO_LIVE_GAME_REQUEST, 
  async ({ requestId, payload }, { rejectWithValue }) => {
    try {
      const response = await Api.updateLiveGameRequest(requestId, payload);
      return response;
    } catch (error: any) {
      return rejectWithValue(error.response || error.message);
    }
  }
);

export const getCreatorDetails = createAsyncThunk<
  CreatorDetailsData,
  void,
  { rejectValue: any }
>(
  GET_CREATOR_DETAILS,
  async (_, { rejectWithValue }) => {
    try {
      const response = await Api.getCreatorDetails();
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response || error.message);
    }
  }
); 