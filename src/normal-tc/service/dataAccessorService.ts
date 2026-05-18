import { FirebaseDatabaseTypes } from '@react-native-firebase/database';
import store from '../../store';
import { buyStarsLogService } from '../../services/analyticsService';
import { TC_V4_EVENT_KEY } from '../../services/analyticsService/trump-event-constants';
import { UpdateIsCaptAllowed, UpdateIsViceCaptAllowed, UpdateLimit, UpdateStatSelection } from '../normal-tc-redux/actions/normal-tc-static-data/normal-tc-static-data-action';
import Constants from './constants';
import { getData, setData, unsubscribeData, updateData } from './normalTCRealtimeService';
const { routes } = Constants;

const {
  prefix,
  games,
  captainSelection,
  isCaptain,
  isViceCaptain,
  score,
  rounds,
  moves,
  orchestrator,
  move,
  state,
  limit,
  winnings,
  nextRoundType,
  gameUpdates,
  users,
  userSelections,
  currentState,
  currentRound,
  roundUpdates,
  winner1Decided,
  rules,
  totalNoOfQuestions,
  ludoConfig,
  selectionConfig,
  captainAllowed,
  viceCaptainAllowed
} = routes;

export type RoundUserScore = {
  isCaptain: boolean;
  isViceCaptain: boolean;
  playerId: string;
  score: number;
  statSelected: string;
}

export type RoundUserScoreMove = {
  isWinner: boolean;
  score: number;
  statSelected: string;
}

export type RoundUserScoreMoveMap = {
  [key: string]: RoundUserScoreMove | string
}

export type RoundScore = {
  [key: string]: RoundUserScoreMoveMap | RoundUserScore
};

export type Winnings = {
  [key: string]: number;
}

export type User = {
  [key: string]: {
    displayName: string;
    timeStamp: string;
  }
}

export type UserScoreData = {
  userId: string;
  displayName: string;
  score: number;
  isWinner: boolean;
  avatarUrl?: string;
}

class DataAccessorService {
  setUserCaptain = async (tableId: String, userID: string, playerId: string): Promise<any> => {
    await setData(prefix + games + '/' + tableId + captainSelection + '/' + userID + isCaptain, playerId);
  };

  setUserViceCaptain = async (tableId: String, userID: string, playerId: string): Promise<any> => {
    await setData(prefix + games + '/' + tableId + captainSelection + '/' + userID + isViceCaptain, playerId);
  };

  setUserStateSelection = async (tableId: String, userID: string, roundId: any, statID: number): Promise<any> => {
    store.dispatch(UpdateStatSelection(true))
    await setData(prefix + games + '/' + tableId + rounds + '/' + roundId + moves + '/' + userID + move, statID.toString());
  };

  setUserReaction = async (tableId: String, userID: string, reaction: string) => {
    const nodeAddress = prefix + games + '/' + tableId + '/' + userID;
    updateData(nodeAddress, { 'reaction': reaction });
  };

  getNextRoundCardType = async (tableId: String, roundId: any): Promise<any> => {
    const nodeAddress = prefix + games + '/' + tableId + rounds + '/' + roundId + moves + orchestrator + nextRoundType;
    const result = await getData(prefix + games + '/' + tableId + rounds + '/' + roundId + moves + orchestrator + nextRoundType);
    buyStarsLogService(TC_V4_EVENT_KEY.GET_DATA_SUCCESS, {
      address: nodeAddress,
      data: result
    }, true);
    return result;
  };

  getUserCurrentPlayerID = async (tableId: String, roundId: any): Promise<any> => {
    const nodeAddress = prefix + games + '/' + tableId + rounds + '/' + roundId + moves + orchestrator;
    const result = await getData(nodeAddress);
    buyStarsLogService(TC_V4_EVENT_KEY.GET_DATA_SUCCESS, {
      address: nodeAddress,
      data: result
    }, true);
    return result;
  };

  getUserIdBasedCurrentPlayerID = async (tableId: String, roundId: any, userId?: string): Promise<any> => {
    const nodeAddress = prefix + games + '/' + tableId + rounds + '/' + roundId + moves + orchestrator + '/' + userId;
    const result = await getData(nodeAddress);
    buyStarsLogService(TC_V4_EVENT_KEY.GET_DATA_SUCCESS, {
      address: nodeAddress,
      data: result
    }, true);
    return result;
  };

  getUserIdBasedMissedChances = async (tableId: String, userId?: string): Promise<any> => {
    const nodeAddress = prefix + games + '/' + tableId + gameUpdates + '/' + userId;
    const result = await getData(nodeAddress);
    buyStarsLogService(TC_V4_EVENT_KEY.GET_DATA_SUCCESS, {
      address: nodeAddress,
      data: result
    }, true);
    return result;
  };

  getUserTimeLimit = async (tableId: String, roundId: any, userId: string): Promise<any> => {
    const nodeAddress = prefix + games + '/' + tableId + rounds + '/' + roundId + moves + '/' + userId + state + limit;
    const result = await getData(nodeAddress);
    buyStarsLogService(TC_V4_EVENT_KEY.GET_DATA_SUCCESS, {
      address: nodeAddress,
      data: result
    }, true);
    return result;
  };

  getUserScore = async (tableId: String): Promise<any> => {
    const nodeAddress = prefix + games + '/' + tableId + score;
    const result = await getData(nodeAddress);
    buyStarsLogService(TC_V4_EVENT_KEY.GET_DATA_SUCCESS, {
      address: nodeAddress,
      data: result
    }, true);
    return result;
  };

  getLimit = async (tableId: String): Promise<any> => {
    const nodeAddress = prefix + games + '/' + tableId + state + limit;
    const result = await getData(nodeAddress);
    buyStarsLogService(TC_V4_EVENT_KEY.GET_DATA_SUCCESS, {
      address: nodeAddress,
      data: result
    }, true);
    store.dispatch(UpdateLimit(result))
  };

  getIsCaptAllowed = async (tableId: String): Promise<any> => {
    const nodeAddress = prefix + games + '/' + tableId + rules + ludoConfig + selectionConfig + captainAllowed;
    const result = await getData(nodeAddress);
    buyStarsLogService(TC_V4_EVENT_KEY.GET_DATA_SUCCESS, {
      address: nodeAddress,
      data: result
    }, true);
    store.dispatch(UpdateIsCaptAllowed(result))
  };

  getIsViceCaptAllowed = async (tableId: String): Promise<any> => {
    const nodeAddress = prefix + games + '/' + tableId + rules + ludoConfig + selectionConfig + viceCaptainAllowed;
    const result = await getData(nodeAddress);
    buyStarsLogService(TC_V4_EVENT_KEY.GET_DATA_SUCCESS, {
      address: nodeAddress,
      data: result
    }, true);
    store.dispatch(UpdateIsViceCaptAllowed(result))
  };

  getRoundScore = async (tableId: string, roundId: string): Promise<RoundScore> => {
    const nodeAddress = prefix + games + '/' + tableId + rounds + '/' + roundId + score;
    const result = await getData(nodeAddress);
    buyStarsLogService(TC_V4_EVENT_KEY.GET_DATA_SUCCESS, {
      address: nodeAddress,
      data: result
    }, true);
    return result;
  }

  getWinnings = async (tableId: string): Promise<Winnings> => {
    const nodeAddress = prefix + games + '/' + tableId + winnings;
    const result = await getData(nodeAddress);
    buyStarsLogService(TC_V4_EVENT_KEY.GET_DATA_SUCCESS, {
      address: nodeAddress,
      data: result
    }, true);
    return result;
  }

  getUsers = async (tableId: string): Promise<User[]> => {
    const nodeAddress = prefix + games + '/' + tableId + gameUpdates + users;
    const result = await getData(nodeAddress);
    buyStarsLogService(TC_V4_EVENT_KEY.GET_DATA_SUCCESS, {
      address: nodeAddress,
      data: result
    }, true);
    return result;
  }

  getUserSelections = async (tableId: string, userId: string): Promise<string[]> => {
    const nodeAddress = prefix + games + '/' + tableId + userSelections + '/' + userId;
    const result = await getData(nodeAddress);
    buyStarsLogService(TC_V4_EVENT_KEY.GET_DATA_SUCCESS, {
      address: nodeAddress,
      data: result
    }, true);
    return result;
  }

  getUsersScoreData = async (tableId: string): Promise<Array<UserScoreData>> => {
    try {
      const scoreNodeAddress = prefix + games + '/' + tableId + score;
      const usersNodeAddress = prefix + games + '/' + tableId + gameUpdates + users;
      
      const [scoreData, usersData] = await Promise.all([
        getData(scoreNodeAddress),
        getData(usersNodeAddress)
      ]);
      if (!scoreData) {
        return [];
      }
      const result: Array<UserScoreData> = [];
      // Iterate over score data which has userId as keys
      for (const userId in scoreData) {
        const scoreInfo = scoreData[userId];
        const userInfo = usersData?.[userId];

        const displayName = scoreInfo?.displayName || userInfo?.displayName || '';
        const score = scoreInfo?.score ?? 0;
        const winner = scoreInfo?.winner ?? false;
        const isWinner = typeof winner === 'string' ? winner === 'true' : Boolean(winner);
        const avatarUrl = scoreInfo?.avatarUrl || userInfo?.avatarUrl;

        result.push({
          userId,
          displayName,
          score,
          isWinner,
          ...(avatarUrl && { avatarUrl })
        });
      }
      return result;
    } catch (error) {
      console.error('Error in getUsersScoreData:', error);
      return [];
    }
  }

  unsubscribeGameStatus = (tableId: string, subscription: ((a: FirebaseDatabaseTypes.DataSnapshot, b?: string | null | undefined) => void) | undefined) => {
    const nodeAddress = prefix + games + '/' + tableId + gameUpdates + currentState;
    if (subscription) {
      unsubscribeData(nodeAddress, subscription);
    }
  }

  unsubscribeCurrentRound = (tableId: string, subscription: ((a: FirebaseDatabaseTypes.DataSnapshot, b?: string | null | undefined) => void) | undefined) => {
    const nodeAddress = prefix + games + '/' + tableId + gameUpdates + currentRound;
    if (subscription) {
      unsubscribeData(nodeAddress, subscription);
    }
  }

  unsubscribeRoundOrchestrator = (tableId: string, roundId: string, subscription: ((a: FirebaseDatabaseTypes.DataSnapshot, b?: string | null | undefined) => void) | undefined) => {
    const nodeAddress = prefix + games + '/' + tableId + rounds + '/' + roundId + roundUpdates + orchestrator;
    if (subscription) {
      unsubscribeData(nodeAddress, subscription);
    }
  }

  unsubscribeRoundWinner = (tableId: string, roundId: string, subscription: ((a: FirebaseDatabaseTypes.DataSnapshot, b?: string | null | undefined) => void) | undefined) => {
    const nodeAddress = prefix + games + '/' + tableId + rounds + '/' + roundId + roundUpdates + winner1Decided;
    if (subscription) {
      unsubscribeData(nodeAddress, subscription);
    }
  }
}

export const RealtimeDataAccessorService = new DataAccessorService();

