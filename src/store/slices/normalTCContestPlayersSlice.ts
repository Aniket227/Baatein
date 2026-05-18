import { createAsyncThunk, createSlice, PayloadAction } from '@reduxjs/toolkit';
import { Api } from '../../services/api';
import { API_STATUS } from '../../services/api-constants';
import {
  INormalTCAllStatResponse,
  INormalTCContestPlayer,
  INormalTCGetPlayersAPIResponse,
  INormalTCPlayerStatsResponseObject,
  INormalTCPlayers,
} from '../../normal-tc/types/normalTCMatchMakingTypes';

export interface NormalTCContestPlayersState {
  contestPlayers: { [playerId: number]: INormalTCContestPlayer };
  selectedContestPlayers: { [playerId: number]: INormalTCContestPlayer };
  statKeys: { [statType: string]: INormalTCAllStatResponse[] };
  loading: boolean;
  error?: string;
}

const initialState: NormalTCContestPlayersState = {
  contestPlayers: {},
  selectedContestPlayers: {},
  statKeys: {},
  loading: false,
  error: undefined,
};

// Helper functions
const getStatsTransformedV1 = (stats: INormalTCPlayerStatsResponseObject[]) => {
  const statMap: { [statType: string]: { [statName: string]: number } } = {};
  stats.forEach((statType) => {
    const statTypeSpecificStats: { [statName: string]: number } = {};
    const statKeys = [];
    for (let [key, value] of Object.entries(statType.stats)) {
      statKeys.push(value.name);
      statTypeSpecificStats[value.name] = value.value;
    }
    statMap[statType.statTypeName?.toUpperCase()] = statTypeSpecificStats;
  });
  return statMap;
};

const statKeysSorterV1 = (a: INormalTCAllStatResponse, b: INormalTCAllStatResponse): number => {
  if (a.priority === b.priority) return 0;
  else if (a.priority > b.priority) return 1;
  else return -1;
};

const sortKeysV1 = (statKeys: INormalTCAllStatResponse[]) => {
  return statKeys.sort((a, b) => statKeysSorterV1(a, b));
};

const getStatKeysSortedV1 = (allStats: { [statType: string]: INormalTCAllStatResponse[] }) => {
  let statKeysMapForStatTypes: { [statType: string]: INormalTCAllStatResponse[] } = {};
  for (let [key, value] of Object.entries(allStats)) {
    statKeysMapForStatTypes[key?.toUpperCase()] = sortKeysV1(value);
  }
  return statKeysMapForStatTypes;
};

const getContestPlayersV1 = (players: INormalTCPlayers[]) => {
  const contestPlayers: { [playerId: number]: INormalTCContestPlayer } = {};
  players.forEach((player) => {
    const statMap = player.overallStats ? getStatsTransformedV1(player.overallStats) : {};
    contestPlayers[player.playerCardTypeId] = {
      playerInfo: {
        playerCardTypeId: player.playerCardTypeId,
        name: player.playerName,
        buyPrice: player.buyPrice,
        imageUrl: { uri: player.imageUrl },
        strengths: {
          BATTING: player.additionalData?.['Batting Strength'] ?? 0,
          BOWLING: player.additionalData?.['Bowling Strength'] ?? 0,
          GENERAL: player.additionalData?.['General Strength'] ?? 0,
        },
      },
      stats: statMap,
    };
  });
  return contestPlayers;
};

// Async thunk
export const getNormalTCPlayersForContest = createAsyncThunk<
  { [playerId: number]: INormalTCContestPlayer },
  number,
  { rejectValue: string }
>(
  'normalTCContestPlayers/getNormalTCPlayersForContest',
  async (contestId, { rejectWithValue }) => {
    try {
      const response: INormalTCGetPlayersAPIResponse = await Api.getNormalTCPlayersForContest(contestId);
      if (response.status === API_STATUS.SUCCESSFUL) {
        const data = response.data;
        return data.playerStatsMap;
      } else {
        return rejectWithValue('Failed to fetch players');
      }
    } catch (error) {
      return rejectWithValue('Failed to fetch players');
    }
  }
);

const normalTCContestPlayersSlice = createSlice({
  name: 'normalTCContestPlayers',
  initialState,
  reducers: {
    setNormalTCDeckPlayers: (state, action: PayloadAction<{ [playerId: number]: INormalTCContestPlayer }>) => {
      state.contestPlayers = action.payload;
    },
    setNormalTCSelectedContestPlayers: (
      state,
      action: PayloadAction<{ [playerId: number]: INormalTCContestPlayer }>
    ) => {
      state.selectedContestPlayers = action.payload;
    },
    setNormalTCStatKeys: (
      state,
      action: PayloadAction<{ statKeys: { [statType: string]: INormalTCAllStatResponse[] }; deckId: string; formatId: number }>
    ) => {
      const sortedStatKeys = getStatKeysSortedV1(action.payload.statKeys);
      state.statKeys = sortedStatKeys;
    },
    resetNormalTCContestPlayers: (state) => {
      state.contestPlayers = {};
      state.selectedContestPlayers = {};
      state.statKeys = {};
      state.loading = false;
      state.error = undefined;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(getNormalTCPlayersForContest.pending, (state) => {
        state.loading = true;
        state.error = undefined;
      })
      .addCase(getNormalTCPlayersForContest.fulfilled, (state, action) => {
        state.loading = false;
        state.contestPlayers = action.payload;
      })
      .addCase(getNormalTCPlayersForContest.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export const {
  setNormalTCDeckPlayers,
  setNormalTCSelectedContestPlayers,
  setNormalTCStatKeys,
  resetNormalTCContestPlayers,
} = normalTCContestPlayersSlice.actions;

export const selectNormalTCContestPlayersState = (state: {
  normalTCContestPlayers: NormalTCContestPlayersState;
}) => state.normalTCContestPlayers;

export default normalTCContestPlayersSlice.reducer;

