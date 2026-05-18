import { createAsyncThunk } from '@reduxjs/toolkit';
import { Api } from '../../../../../services/api/Api';
import { CL_ALL_CONTESTS, CL_JOIN_CONTEST, CLContest, CLJoinResponseData, LUDO_LIVE_JOIN_CONTEST, LudoLiveJoinPayload, LudoLiveJoinResponse, UpdateLiveGameRequestPayload, UpdateLiveGameRequestResponse, UPDATE_LIVE_GAME_REQUEST, LudoJoinResponse } from './cl-all-contests-action-types';

export const fetchCLAllContests = createAsyncThunk(CL_ALL_CONTESTS, async ({ formatId, version }: { formatId: number; version: string }, thunkAPI) => {
  // try {
  //   const response = await Api.getCLAllContests(formatId, version);
  //   return response;
  // } catch (error) {
  //   return thunkAPI.rejectWithValue(error);
  // }
})

interface CLJoinPayload {
  contest: CLContest
  formatId: number
  version: string
}

interface ChatLudoPayload {
  contestId: number;
  agentId: string;
  userId: string;
  conversation_id?: string;
  gameType?: string
}

export const clJoinContest = createAsyncThunk<
  CLJoinResponseData,
  CLJoinPayload,
  { rejectValue: any }
>(
  CL_JOIN_CONTEST,
  async (payload: CLJoinPayload, thunkAPI) => {
    const { formatId, version, contest } = payload;
    try {
      const joinResult = await Api.joinCLContest(contest);
      await thunkAPI.dispatch(fetchCLAllContests({ formatId, version }));
      return joinResult;
    }
    catch (error: any) {
      return thunkAPI.rejectWithValue(error?.response?.data || error.message);
    }
  }
);

export const joinLudoLiveContest = createAsyncThunk<
  LudoLiveJoinResponse,
  LudoLiveJoinPayload,
  { rejectValue: any }
>(
  LUDO_LIVE_JOIN_CONTEST,
  async (payload: LudoLiveJoinPayload, thunkAPI) => {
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
>(UPDATE_LIVE_GAME_REQUEST, async ({ requestId, payload }, { rejectWithValue }) => {
  try {
    const response = await Api.updateLiveGameRequest(requestId, payload);
    return response;
  } catch (error: any) {
    return rejectWithValue(error.response || error.message);
  }
});

export const chatWithLudoJoinContest = createAsyncThunk<
  LudoJoinResponse,
  ChatLudoPayload,
  { rejectValue: any }
>(
  CL_JOIN_CONTEST,
  async (payload: ChatLudoPayload, thunkAPI) => {
    const { contestId, agentId, userId, conversation_id, gameType } = payload;
    try {
      const joinResult = await Api.JoinLudoContest({contestId, agentId, userId, conversation_id, gameType});
      // await thunkAPI.dispatch(fetchCLAllContests({ formatId, version }));
      return joinResult.data;
    }
    catch (error: any) {
      return thunkAPI.rejectWithValue(error?.response?.data || error.message);
    }
  }
);
