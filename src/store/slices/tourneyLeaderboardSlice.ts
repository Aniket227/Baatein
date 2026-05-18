import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { Api } from '../../services/api';

// Types
export interface RankItem {
  rank: number;
  score: number | null;
  winnings: string;
  displayName: string;
  showHighlight: boolean;
  wickets?: number;
}

export interface UserRank {
  userDto: RankItem;
  userEntries?: RankItem[];
  rankList: RankItem[];
  totalSize: number;
  lastUpdated: number;
  totalWinnings?: number;
  totalInstantRefund?: number;
}

export interface TournamentEntryDetails {
  dateCreated: string;
  id: number;
  isEntryRefunded: boolean;
  name: string;
  rank: number;
  refundScoreThreshold: number;
  thresholdRefundAmount: number;
  totalScore: number;
  winnings: number;
}

export interface TournamentEntry {
  entriesLeft: number;
  entriesLeftToday: number;
  points: number;
  teamRank: number;
  tournamentEntryDetails: TournamentEntryDetails;
  wickets: number;
  winnings: number;
}

export interface ILudoTourneyLeaderboardResponse {
  data: TournamentEntry;
  statusText: string;
  status: number;
}

export interface ITourneyLeaderboardResponse {
  data: UserRank;
  statusText: string;
  status: number;
}

// State interface
export interface TourneyLeaderboardState {
  data: UserRank;
  isLoading: boolean;
  isError: boolean;
  offset: number;
  pageSize: number;
}

// Initial state
const initialState: TourneyLeaderboardState = {
  data: {
    userDto: {
      rank: 0,
      score: null,
      winnings: '',
      displayName: '',
      showHighlight: false,
    },
    rankList: [],
    totalSize: 0,
    lastUpdated: 0,
  },
  isLoading: false,
  isError: false,
  offset: 0,
  pageSize: 10,
};

// Helper function to set leaderboard data
const setLeaderboard = (
  state: TourneyLeaderboardState,
  payload: UserRank,
  offset: number,
  previousRankList: RankItem[]
) => {
  const { userDto, rankList, totalSize, lastUpdated } = payload;
  const alreadyPresentData: RankItem[] = offset === 0 ? [] : previousRankList;
  const newRankList: RankItem[] = rankList || [];
  return {
    ...state,
    data: {
      userDto: userDto,
      rankList: [...alreadyPresentData, ...newRankList],
      totalSize: totalSize,
      lastUpdated: lastUpdated,
    },
    isLoading: false,
    isError: false,
    offset: rankList.length > 0 ? offset + rankList.length : offset === totalSize ? 0 : offset,
  };
};

// Async thunks
export const getTourneyLeaderboard = createAsyncThunk(
  'tourneyLeaderboard/getTourneyLeaderboard',
  async (params: { offset: number; size: number; instanceId: number }, { rejectWithValue }) => {
    try {
      const tourneyLeaderboardResponse: ITourneyLeaderboardResponse = await Api.getTourneyLeaderboard(
        params.offset,
        params.size,
        params.instanceId
      );
      if (tourneyLeaderboardResponse?.status === 200 && tourneyLeaderboardResponse?.data) {
        return {
          data: tourneyLeaderboardResponse.data,
          offset: params.offset,
        };
      } else {
        return rejectWithValue(false);
      }
    } catch (e) {
      return rejectWithValue(false);
    }
  }
);

// Non-redux async function for getting tournament leaderboard data
export const GetTournamentLeaderboardData = async (
  offset: number,
  size: number,
  instanceId: number,
  onSuccess: (response: UserRank) => void
) => {
  const tourneyLeaderboardResponse: ITourneyLeaderboardResponse = await Api.getTourneyLeaderboard(
    offset,
    size,
    instanceId
  );
  if (tourneyLeaderboardResponse?.data) {
    onSuccess(tourneyLeaderboardResponse.data);
  }
};

// Non-redux async function for getting ludo tournament leaderboard data
export const GetTournamentLeaderboardLudoData = async (
  instanceId: string,
  onSuccess: (response: TournamentEntry) => void
) => {
  const tourneyLeaderboardResponse: ILudoTourneyLeaderboardResponse = await Api.getLudoTourneyLeaderboard(
    instanceId
  );
  if (tourneyLeaderboardResponse?.data) {
    onSuccess(tourneyLeaderboardResponse.data);
  }
};

// Slice
const tourneyLeaderboardSlice = createSlice({
  name: 'tourneyLeaderboard',
  initialState,
  reducers: {
    resetTourneyLeaderboard: (state) => {
      return initialState;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(getTourneyLeaderboard.pending, (state) => {
        state.isLoading = true;
        state.isError = false;
      })
      .addCase(getTourneyLeaderboard.fulfilled, (state, action) => {
        const { data, offset } = action.payload;
        return setLeaderboard(state, data, offset, state.data.rankList);
      })
      .addCase(getTourneyLeaderboard.rejected, (state) => {
        state.isLoading = false;
        state.isError = true;
      });
  },
});

// Export actions
export const { resetTourneyLeaderboard } = tourneyLeaderboardSlice.actions;

// Export reducer
export default tourneyLeaderboardSlice.reducer;

// Selectors (using RootState from store/index.ts)
export const selectTourneyLeaderboard = (state: { tourneyLeaderboard: TourneyLeaderboardState }) =>
  state.tourneyLeaderboard.data;
export const selectTourneyLeaderboardLoading = (state: { tourneyLeaderboard: TourneyLeaderboardState }) =>
  state.tourneyLeaderboard.isLoading;
export const selectTourneyLeaderboardError = (state: { tourneyLeaderboard: TourneyLeaderboardState }) =>
  state.tourneyLeaderboard.isError;
export const selectTourneyLeaderboardOffset = (state: { tourneyLeaderboard: TourneyLeaderboardState }) =>
  state.tourneyLeaderboard.offset;

