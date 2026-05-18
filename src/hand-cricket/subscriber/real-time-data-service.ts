import auth from '@react-native-firebase/auth';
import { FirebaseDatabaseTypes } from '@react-native-firebase/database';
import constants from "./../hc-constants";

const { routes } = constants;

const {
  hc,
  score,
  games,
  matchMaking,
  currentState,
  currentRound,
  currentInnings,
  battingFirst,
  currentPlayerTurn,
  users,
  limit,
  rounds,
  state,
  gameUpdates,
  move,
  moves,
  roundUpdates,
  winnings,
  powerplay,
  rules,
  handCricketConfig,
  timeToAnswerEachQuestion
} = routes;



import { TRUMP_FUNCTION_TYPES, logTrumpFunction, logTrumpValue } from '../../services/analyticsService/buy-stars-analytics-service';
import { getData, setData, subscribeData, unsubscribeData, updateData } from './realtimeService';
import { HCUsers } from '../action/hc-contest-action-types';
import { HC_GAME_STATE } from '../action/hc-game-action-types';
import store from '../../store';
import { FIREBASE_RTDB_CONSTANTS } from '../../ludo/ludo-constants';

class DataAccessorService {
  gameId: string | undefined;
  userId: string | undefined;
  currentInning: number | undefined;
  currentOver: number | undefined;

  setGameId = (gameId: string | undefined) => {
    this.gameId = gameId ? `${hc}${games}/${gameId}` : undefined;
    this.userId = store.getState().user.authUid ? `/${store.getState().user.authUid}` : undefined;
  };

  subscribeUserMatchMaking = (referenceId: number, callback: (x: any) => any) => {
    logTrumpFunction(TRUMP_FUNCTION_TYPES.SUBSCRIPTION, 'subscribeUserMatchMaking', hc + matchMaking + referenceId);
    return subscribeData(hc + matchMaking + referenceId, callback);
  };

  subscribeCurrentGameState = (callback: (x: any) => any) => {
    logTrumpFunction(TRUMP_FUNCTION_TYPES.SUBSCRIPTION, 'subscribeCurrentGameState', this.gameId + gameUpdates + currentState);
    return subscribeData(this.gameId + gameUpdates + currentState, callback);
  };

  subscribeCurrentInnings = (callback: (x: any) => any) => {
    logTrumpFunction(TRUMP_FUNCTION_TYPES.SUBSCRIPTION, 'subscribeCurrentInnings', this.gameId + gameUpdates + currentState);
    return subscribeData(this.gameId + gameUpdates + currentInnings, callback);
  };

  subscribeCurrentBatting = (callback: (x: any) => any) => {
    logTrumpFunction(TRUMP_FUNCTION_TYPES.SUBSCRIPTION, 'subscribeCurrentBatting', this.gameId + gameUpdates + currentPlayerTurn);
    return subscribeData(this.gameId + gameUpdates + currentPlayerTurn, callback);
  };


  subscribeCurrentRound = (callback: (x: any) => any) => {
    logTrumpFunction(TRUMP_FUNCTION_TYPES.SUBSCRIPTION, 'subscribeCurrentRound', this.gameId + gameUpdates + currentRound);
    return subscribeData(this.gameId + gameUpdates + currentRound, callback);
  };

  subscribeChatSummary = (contestInstanceId : string,callback: (x: any) => any) => {
    logTrumpFunction(TRUMP_FUNCTION_TYPES.SUBSCRIPTION, 'subscribeChatSummary', this.gameId);
    const nodeAddress = hc + games + '/' + contestInstanceId + FIREBASE_RTDB_CONSTANTS.summary + FIREBASE_RTDB_CONSTANTS.reply + FIREBASE_RTDB_CONSTANTS.replies;
    return subscribeData(nodeAddress, callback);
  };

  unSubscribeChatSummary = ( callback: (x: any) => any) => {
    logTrumpFunction(TRUMP_FUNCTION_TYPES.SUBSCRIPTION, 'unsubscribeChatSummary', this.gameId);
    const nodeAddress = this.gameId + FIREBASE_RTDB_CONSTANTS.summary + FIREBASE_RTDB_CONSTANTS.reply + FIREBASE_RTDB_CONSTANTS.replies;
    return unsubscribeData(nodeAddress, callback);
  };

  subscribeCurrentRoundUpdates = (innings: number, roundId: number, callback: (x: any) => any) => {
    const nodeAddress = this.gameId + rounds + '/' + innings + "/" + roundId + roundUpdates;
    logTrumpFunction(
      TRUMP_FUNCTION_TYPES.SUBSCRIPTION,
      'subscribeCurrentRoundUpdates',
      nodeAddress
    );
    return subscribeData(nodeAddress, callback);
  };

  subscribeNumberSelectionCount = (inning: number, over: number, callback: any) => {
    this.currentInning = inning;
    this.currentOver = over;
    const nodeAddress = `${this.gameId}/${this.userId}/numberSelectionCount/i${inning}/o${over}`;
    logTrumpFunction(TRUMP_FUNCTION_TYPES.SUBSCRIPTION, 'subscribeNumberSelectionCount', nodeAddress);
    return subscribeData(nodeAddress, callback);
  };

  unsubscribeNumberSelectionCount = (
    inning: number,
    over: number,
    subscription: (a: FirebaseDatabaseTypes.DataSnapshot, b?: string | null | undefined) => void
  ) => {
    const currentIng = inning || this.currentInning;
    const currentOver = over || this.currentOver
    const nodeAddress = `${this.gameId}/${this.userId}/numberSelectionCount/i${currentIng}/o${currentOver}`;
    logTrumpFunction(TRUMP_FUNCTION_TYPES.SUBSCRIPTION_REMOVAL, 'unsubscribeNumberSelectionCount', nodeAddress);
    return unsubscribeData(nodeAddress, subscription);
  };

  unsubscribeUserMatchMaking = (
    referenceId: number,
    subscription: (a: FirebaseDatabaseTypes.DataSnapshot, b?: string | null | undefined) => void
  ) => {
    logTrumpFunction(TRUMP_FUNCTION_TYPES.SUBSCRIPTION_REMOVAL, 'unsubscribeUserMatchMaking', hc + matchMaking + referenceId);
    return unsubscribeData(hc + matchMaking + referenceId, subscription);
  };

  unsubscribeCurrentGameState = (
    subscription: (a: FirebaseDatabaseTypes.DataSnapshot, b?: string | null | undefined) => void
  ) => {
    logTrumpFunction(
      TRUMP_FUNCTION_TYPES.SUBSCRIPTION_REMOVAL,
      'unsubscribeCurrentGameState',
      this.gameId + gameUpdates + currentState
    );
    return unsubscribeData(this.gameId + gameUpdates + currentState, subscription);
  };

  unsubscribeUsers = (subscription: (a: FirebaseDatabaseTypes.DataSnapshot, b?: string | null | undefined) => void) => {
    logTrumpFunction(TRUMP_FUNCTION_TYPES.SUBSCRIPTION_REMOVAL, 'unsubscribeUsers', this.gameId + gameUpdates + users);
    return unsubscribeData(this.gameId + gameUpdates + users, subscription);
  };

  unsubscribeCurrentRound = (subscription: (a: FirebaseDatabaseTypes.DataSnapshot, b?: string | null | undefined) => void) => {
    logTrumpFunction(
      TRUMP_FUNCTION_TYPES.SUBSCRIPTION_REMOVAL,
      'unsubscribeCurrentRound',
      this.gameId + gameUpdates + currentRound
    );
    return unsubscribeData(this.gameId + gameUpdates + currentRound, subscription);
  };

  unsubscribeCurrentBatting = (subscription: (a: FirebaseDatabaseTypes.DataSnapshot, b?: string | null | undefined) => void) => {
    logTrumpFunction(
      TRUMP_FUNCTION_TYPES.SUBSCRIPTION_REMOVAL,
      'unsubscribeCurrentBatting',
      this.gameId + gameUpdates + currentPlayerTurn
    );
    return unsubscribeData(this.gameId + gameUpdates + currentPlayerTurn, subscription);
  }

  unsubscribeReactions = (subscription: (a: FirebaseDatabaseTypes.DataSnapshot, b?: string | null | undefined) => void) => {
    logTrumpFunction(
      TRUMP_FUNCTION_TYPES.SUBSCRIPTION_REMOVAL,
      'unsubscribeReactions',
      this.gameId + '/' + this.userId + '/reaction'
    );
    return unsubscribeData(this.gameId + '/' + this.userId + '/reaction', subscription);
  }

  unsubscribeCurrentInnings = (subscription: (a: FirebaseDatabaseTypes.DataSnapshot, b?: string | null | undefined) => void) => {
    logTrumpFunction(
      TRUMP_FUNCTION_TYPES.SUBSCRIPTION_REMOVAL,
      'unsubscribeCurrentInnings',
      this.gameId + gameUpdates + currentInnings
    );
    return unsubscribeData(this.gameId + gameUpdates + currentInnings, subscription);
  }

  unsubscribeCurrentRoundUpdates = (
    inningsId: number,
    roundId: number,
    subscription: ((a: FirebaseDatabaseTypes.DataSnapshot, b?: string | null | undefined) => void) | undefined
  ) => {
    const nodeAddress = this.gameId + rounds + '/' + inningsId + '/' + roundId + roundUpdates;
    logTrumpFunction(
      TRUMP_FUNCTION_TYPES.SUBSCRIPTION_REMOVAL,
      'unsubscribeCurrentRoundUpdates',
      nodeAddress
    );
    if (subscription) {
      unsubscribeData(nodeAddress, subscription);
    }
  };

  subscribeWinnings = (callback: (x: any) => any) => {
    logTrumpFunction(TRUMP_FUNCTION_TYPES.SUBSCRIPTION, 'subscribeWinnings', this.gameId + winnings);
    return subscribeData(this.gameId + winnings, callback);
  };

  unsubscribeWinnings = (subscription: ((a: FirebaseDatabaseTypes.DataSnapshot, b?: string | null | undefined) => void) | undefined) => {
    logTrumpFunction(
      TRUMP_FUNCTION_TYPES.SUBSCRIPTION_REMOVAL,
      'unsubscribeWinnings',
      this.gameId + winnings
    );
    return unsubscribeData(this.gameId + winnings, subscription);
  }

  getGameState = async (gameId: string): Promise<HC_GAME_STATE> => {
    let nodeAddress = hc + games + '/' + gameId + gameUpdates + currentState;
    logTrumpFunction(TRUMP_FUNCTION_TYPES.GETTER, 'getGameState', nodeAddress);
    let gameState = await getData(nodeAddress);
    logTrumpValue(TRUMP_FUNCTION_TYPES.GET_SUCCESSFUL, 'getGameState', gameState, nodeAddress);
    return gameState;
  };

  getGameStartTime = async (): Promise<number> => {
    let nodeAddress = this.gameId + state + limit;
    logTrumpFunction(TRUMP_FUNCTION_TYPES.GETTER, 'getGameStartTime', nodeAddress);
    let gameStartTime = await getData(nodeAddress);
    logTrumpValue(TRUMP_FUNCTION_TYPES.GET_SUCCESSFUL, 'getGameStartTime', gameStartTime, nodeAddress);
    return gameStartTime;
  };


  getGameRules = async (): Promise<number> => {
    let nodeAddress = this.gameId + rules + handCricketConfig;
    logTrumpFunction(TRUMP_FUNCTION_TYPES.GETTER, 'getGameRules', nodeAddress);
    let gameStartTime = await getData(nodeAddress);
    logTrumpValue(TRUMP_FUNCTION_TYPES.GET_SUCCESSFUL, 'getGameRules', gameStartTime, nodeAddress);
    return gameStartTime;
  };

  getLimit = async (): Promise<number> => {
    let nodeAddress = this.gameId + state + limit;
    logTrumpFunction(TRUMP_FUNCTION_TYPES.GETTER, 'getLimit', nodeAddress);
    let gameStartTime = await getData(nodeAddress);
    logTrumpValue(TRUMP_FUNCTION_TYPES.GET_SUCCESSFUL, 'getLimit', gameStartTime, nodeAddress);
    return gameStartTime;
  };

  getTimeToAnswerEachQuestion = async (): Promise<number> => {
    let nodeAddress = this.gameId + rules + timeToAnswerEachQuestion;
    logTrumpFunction(TRUMP_FUNCTION_TYPES.GETTER, 'getTimeToAnswerEachQuestion', nodeAddress);
    let gameStartTime = await getData(nodeAddress);
    logTrumpValue(TRUMP_FUNCTION_TYPES.GET_SUCCESSFUL, 'getTimeToAnswerEachQuestion', gameStartTime, nodeAddress);
    return gameStartTime;
  };

  getUsers = async (): Promise<HCUsers> => {
    const nodeAddress = this.gameId + gameUpdates + users;
    logTrumpFunction(TRUMP_FUNCTION_TYPES.GETTER, 'getUsers', nodeAddress);
    const usersData = await getData(nodeAddress);
    logTrumpValue(TRUMP_FUNCTION_TYPES.GET_SUCCESSFUL, 'getUsers', usersData, nodeAddress);
    return usersData;
  }

  getCurrentBatting = async (): Promise<string> => {
    const nodeAddress = this.gameId + gameUpdates + currentPlayerTurn;
    logTrumpFunction(TRUMP_FUNCTION_TYPES.GETTER, 'getCurrentBatting', nodeAddress);
    const currentBattingData = await getData(nodeAddress);
    logTrumpValue(TRUMP_FUNCTION_TYPES.GET_SUCCESSFUL, 'getCurrentBatting', currentBattingData, nodeAddress);
    return currentBattingData;
  }

  getRoundLimit = async (roundId: number, inningsId: number): Promise<number> => {
    const nodeAddress = this.gameId + rounds  + '/' + inningsId + '/' + roundId + roundUpdates + limit;
    logTrumpFunction(TRUMP_FUNCTION_TYPES.GETTER, 'getRoundLimit', nodeAddress);
    const roundLimit = await getData(nodeAddress);
    logTrumpValue(TRUMP_FUNCTION_TYPES.GET_SUCCESSFUL, 'getRoundLimit', roundLimit, nodeAddress);
    return roundLimit;
  }

  getBattingFirst = async (): Promise<string> => {
    const nodeAddress = this.gameId + gameUpdates + battingFirst;
    logTrumpFunction(TRUMP_FUNCTION_TYPES.GETTER, 'getBattingFirst', nodeAddress);
    const currentBattingData = await getData(nodeAddress);
    logTrumpValue(TRUMP_FUNCTION_TYPES.GET_SUCCESSFUL, 'getBattingFirst', currentBattingData, nodeAddress);
    return currentBattingData;
  }

  getPowerplayData = async (): Promise<any> => {
    const nodeAddress = this.gameId + powerplay;
    logTrumpFunction(TRUMP_FUNCTION_TYPES.GETTER, 'getPowerplayData', nodeAddress);
    const powerplayData = await getData(nodeAddress);
    logTrumpValue(TRUMP_FUNCTION_TYPES.GET_SUCCESSFUL, 'getPowerplayData', powerplayData, nodeAddress);
    return powerplayData;
  }

  getUsersRoundMoves = async (innings: number, roundId: number): Promise<any> => {
    const nodeAddress = this.gameId + rounds + '/' + innings + '/' + roundId + score;
    logTrumpFunction(TRUMP_FUNCTION_TYPES.GETTER, 'getUsersRoundMoves', nodeAddress);
    const roundMovesData = await getData(nodeAddress);
    logTrumpValue(TRUMP_FUNCTION_TYPES.GET_SUCCESSFUL, 'getUsersRoundMoves', roundMovesData, nodeAddress);
    return roundMovesData;
  }

  getUserScoreObj = async (userId: string): Promise<any> => {
    const nodeAddress = this.gameId + '/' + userId;
    logTrumpFunction(TRUMP_FUNCTION_TYPES.GETTER, 'getUserScoreObj', nodeAddress);
    const userScoreObj = await getData(nodeAddress);
    logTrumpValue(TRUMP_FUNCTION_TYPES.GET_SUCCESSFUL, 'getUserScoreObj', userScoreObj, nodeAddress);
    return userScoreObj;
  }

  getUserRoundSubmission = async (innings: number, roundId: number): Promise<string> => {
    let nodeAddress = this.gameId + rounds + '/' + innings + '/' + roundId + moves + this.userId + move;
    logTrumpFunction(TRUMP_FUNCTION_TYPES.GETTER, 'getUserRoundInfo', nodeAddress);
    let userRoundSubmission = await getData(nodeAddress);
    logTrumpValue(TRUMP_FUNCTION_TYPES.GET_SUCCESSFUL, 'getUserRoundSubmission', userRoundSubmission, nodeAddress);
    return userRoundSubmission;
  };

  getBallByBallData = async (innings: number, roundId: number): Promise<string> => {
    let nodeAddress = this.gameId + rounds + '/' + innings + '/' + roundId + moves + this.userId + move;
    logTrumpFunction(TRUMP_FUNCTION_TYPES.GETTER, 'getUserRoundInfo', nodeAddress);
    let userRoundSubmission = await getData(nodeAddress);
    logTrumpValue(TRUMP_FUNCTION_TYPES.GET_SUCCESSFUL, 'getUserRoundSubmission', userRoundSubmission, nodeAddress);
    return userRoundSubmission;
  };

  getGameWinnings = async (): Promise<{ [userId: string]: number }> => {
    let nodeAddress = this.gameId + winnings;
    logTrumpFunction(TRUMP_FUNCTION_TYPES.GETTER, 'getGameWinnings', nodeAddress);
    let gameWinnings = await getData(nodeAddress);
    logTrumpValue(TRUMP_FUNCTION_TYPES.GET_SUCCESSFUL, 'getGameWinnings', gameWinnings, nodeAddress);
    return gameWinnings;
  };

  getSender = async (): Promise<string> => {
    const nodeAddress = hc + games + '/' + this.gameId + FIREBASE_RTDB_CONSTANTS.summary + FIREBASE_RTDB_CONSTANTS.reply + FIREBASE_RTDB_CONSTANTS.sender;
    const sender = await getData(nodeAddress);
    return sender;
  }

  setUserRoundAnswer = async (innings: number, roundId: number, moveNumber: number) => {
    const nodeAddress = this.gameId + rounds + '/' + innings + '/' + roundId + moves + this.userId + move;
    logTrumpFunction(
      TRUMP_FUNCTION_TYPES.SETTER,
      'setUserRoundAnswer',
      nodeAddress
    );
    return setData(nodeAddress, moveNumber);
  };

  setPowerplayBalls = async (powerplayBalls: Map<number, number>) => {
    let powerplayBallsObject: any = {}
    Array.from(powerplayBalls.keys()).forEach((key) => {
      powerplayBallsObject[key] = powerplayBalls.get(key);
    })
    setData(this.gameId + powerplay + '/' + this.userId, powerplayBallsObject);
  }


  setUserReaction = async (reaction: string) => {
    const nodeAddress = this.gameId + '/' + this.userId;
    logTrumpFunction(
      TRUMP_FUNCTION_TYPES.SETTER,
      'setUserReactions',
      nodeAddress + ': ' + reaction
    );
    updateData(nodeAddress, { 'reaction': reaction });
  };

  getUsersData = async (): Promise<any> => {
    try {
      const scoreNodeAddress = `${this.gameId}${score}`;
      const usersNodeAddress = `${this.gameId}${gameUpdates}${users}`;

      const [scoreData, usersData] = await Promise.all([
        getData(scoreNodeAddress),
        getData(usersNodeAddress)
      ]);
      if (!scoreData) {
        return [];
      }
      const result: Array<any> = [];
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
  };

}

export const HCRealtimeDataAccessorService = new DataAccessorService();
