import { createAsyncThunk, createSlice, PayloadAction } from '@reduxjs/toolkit';
import { OfferList } from '../../types/hcTypes';
import { Api } from '../../services/api/Api';
import { prepareNTCJoinPayload } from '../../utils/normal-tc-utilities';
import {
  INormalTCJoinRequestPayload,
  INormalTCJoinResponseData,
  NORMAL_TC_JOIN_ERROR_CODES,
} from '../../normal-tc/types/normalTCMatchMakingTypes';
import { JoinRequest, JoinResponse } from '../../ludo/redux/actions/ludo-contests/action/cl-all-contests-action-types';
import { useAppDispatch } from '..';
import { getNormalTCPlayersForContest } from './normalTCContestPlayersSlice';
import { TCV4GameSubscriber } from '../../normal-tc/service/normal-tc-realtime-game-data-subscriber';

export interface NormalTCMatchMakingState {
  matchMakingLoader: boolean;
  newGameReference: number;
  errorMessage?: string;
  contestId?: number;
  rounds?: number;
  contestDetail?: any
}

export interface JoinContestNormalTCArgs {
  contestId: number;
  rounds: number;
  offerList?: OfferList;
}

const initialState: NormalTCMatchMakingState = {
  matchMakingLoader: false,
  newGameReference: 0,
  errorMessage: undefined,
  contestId: undefined,
  rounds: 0,
  contestDetail : {}
};

export const joinContestNormalTC = createAsyncThunk<
  JoinResponse,
  JoinRequest,
  { rejectValue: string }
>(
  'normalTCMatchMaking/joinContestNormalTC',
  async ({ contestId, agentId, userId, conversation_id, gameType, conversationId }, thunkAPI) => {
    const { dispatch, rejectWithValue } = thunkAPI;
    try {
      const payload: JoinRequest = {
        contestId: contestId,
        tcVersion: 'V4',
        agentId: agentId,
        userId: userId,
        conversation_id: conversation_id,
        gameType: gameType
      }
      const response = await Api.joinSCContest(payload)
      dispatch(getNormalTCPlayersForContest(response.data.contestId));
      if (response?.status === 200 && response?.data) {
        TCV4GameSubscriber.subscribeStatClashChatSummary(response?.data?.contestInstanceId || '', conversationId || '');
        return response;
      }

      const knownErrors = Object.values(NORMAL_TC_JOIN_ERROR_CODES) as string[];
      const errorMessage =
        response?.errorMsg && knownErrors.includes(response.errorMsg)
          ? response.errorMsg
          : NORMAL_TC_JOIN_ERROR_CODES.DEFAULT;

      return rejectWithValue(errorMessage);
    } catch {
      return rejectWithValue(NORMAL_TC_JOIN_ERROR_CODES.DEFAULT);
    }
  }
);

const normalTCMatchMakingSlice = createSlice({
  name: 'normalTCMatchMaking',
  initialState,
  reducers: {
    startNormalTCMatchMaking: (state) => {
      state.matchMakingLoader = true;
      state.errorMessage = undefined;
    },
    endNormalTCMatchMaking: (state) => {
      state.matchMakingLoader = false;
    },
    setNormalTCNewGameReference: (state, action: PayloadAction<number>) => {
      state.newGameReference = action.payload;
    },
    setNormalTCContestMeta: (
      state,
      action: PayloadAction<{ contestId: number; rounds: number }>
    ) => {
      state.contestId = action.payload.contestId;
      state.rounds = action.payload.rounds;
    },
    setNormalTCMatchMakingError: (state, action: PayloadAction<string | undefined>) => {
      state.errorMessage = action.payload;
      state.matchMakingLoader = false;
    },
    resetNormalTCMatchMaking: (state) => {
      state.newGameReference = 0;
      state.errorMessage = undefined;
      state.matchMakingLoader = false;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(joinContestNormalTC.pending, (state) => {
        state.matchMakingLoader = true;
        state.errorMessage = undefined;
      })
      .addCase(joinContestNormalTC.fulfilled, (state, action) => {
        state.matchMakingLoader = false;
        state.contestDetail = {
          captainTimer: 60000,
          size: 2,
          contestId: action.payload.data.contestId,
          isTimed: false,
          timerModSecond: -1
        }
        state.newGameReference = action.payload.data.referenceId;
        state.contestId = action.payload.data.contestId;
        state.rounds = 11;
      })
      .addCase(joinContestNormalTC.rejected, (state, action) => {
        state.matchMakingLoader = false;
        state.errorMessage = action.payload ?? NORMAL_TC_JOIN_ERROR_CODES.DEFAULT;
      });
  },
});

export const {
  startNormalTCMatchMaking,
  endNormalTCMatchMaking,
  setNormalTCNewGameReference,
  setNormalTCContestMeta,
  setNormalTCMatchMakingError,
  resetNormalTCMatchMaking,
} = normalTCMatchMakingSlice.actions;

export const selectNormalTCMatchMakingState = (state: {
  normalTCMatchMakingData: NormalTCMatchMakingState;
}) => state.normalTCMatchMakingData;

export default normalTCMatchMakingSlice.reducer;

