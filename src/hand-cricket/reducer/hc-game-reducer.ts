import { HCContest, HCGameDispatchTypes, HCUsers, HC_CONTEST_JOIN_FAILED, HC_RESET_GAME, HC_SET_BATTING_FIRST, HC_SET_CURRENT_BATTING, HC_SET_CURRENT_INNINGS, HC_SET_CURRENT_ROUND, HC_SET_CURRENT_ROUND_LIMIT, HC_SET_CURRENT_ROUND_MOVES, HC_SET_CURRENT_ROUND_STATUS, HC_SET_GAME_ID, HC_SET_GAME_STATE, HC_SET_GAME_TIME, HC_SET_LIMIT, HC_SET_OPPONENT_ID, HC_SET_ROUND_RESULT, HC_SET_RULES, HC_SET_TIME_TO_ANSWER, HC_SET_USERS, HC_SET_USER_BALL_BY_BALL_DATA, HC_SET_USER_POWERPLAY_DATA, HC_SET_USER_SCORE, HC_USER_REACTION, RESET_HC_USER_REACTION, HC_RESET_SELECTED_NUMBER_COUNT, SET_GAME_MATCH_MAKING_ID, HC_SET_SELECTED_NUMBER_COUNT, HC_SET_AGENT_DATA } from "../action/hc-contest-action-types";
import { HC_GAME_STATE } from "../action/hc-game-action-types";

interface HCGameState {
  contest?: HCContest;
  matchMakingId: number;
  gameId?: string;
  gameState: HC_GAME_STATE;
  prizePool: number;
  gameTime: number;
  battingFirst?: string;
  currentBatsman?: string;
  currentInnings: number;
  currentRound: number;
  roundTimeLimit: number;
  users?: HCUsers;
  powerplayData?: {
    [userId: string]: {
      [over: number]: number
    }
  },
  score?: {
    [userId: string]: {
      runs: number;
      isWinner: boolean;
      ballByBall: string[];
      wickets: number;
      missedChances: number;
    }
  },
  ballByBallData?: {
    [userId: string]: string[]
  },
  bowlingBallByBallData?: {
    [userId: string]: string[]
  },
  roundMoves?: {
    [userId: string]: number;
  },
  roundStatus?: string;
  opponentUserId?: string;
  roundResult: string;
  timeToAnswer?: number;
  rules?: {
    balls: number;
    isPowerplayContest: boolean;
    wickets: number;
  };
  reactions: {
    [userId: string]: string
  };
  limit: number;
  selectedNumberCount: {[key: string]: number;};
  agentData: any
};

const initialSelectedNumberCount = {"n1":0, "n2":0, "n3":0, "n4":0, "n5":0, "n6":0}

const initialState: HCGameState = {
  matchMakingId: -1,
  gameState: HC_GAME_STATE.start,
  prizePool: -1,
  gameTime: -1,
  currentInnings: 1,
  currentRound: 0,
  roundTimeLimit: -1,
  roundResult: "-1",
  users: {},
  timeToAnswer: 10,
  rules: undefined,
  reactions: {},
  limit: -1,
  selectedNumberCount: initialSelectedNumberCount,
  agentData: {}
}

export const hcGameReducer = (state: HCGameState = initialState, action: HCGameDispatchTypes) => {
  switch (action.type) {
    case SET_GAME_MATCH_MAKING_ID:
      return {
        ...state,
        matchMakingId: action.payload.matchMakingId,
        contest: action.payload.contest,
        prizePool: action.payload.contest.prizePoolPerUser * action.payload.contest.size
      }
    case HC_CONTEST_JOIN_FAILED:
      return {
        ...state,
        contest: action.payload,
        gameState: HC_GAME_STATE.abandoned,
        prizePool: action.payload.prizePoolPerUser * action.payload.size
      }
    case HC_SET_GAME_ID:
      return {
        ...state,
        matchMakingId: -1,
        gameId: action.payload,
        gameState: HC_GAME_STATE.initialized
      }
    case HC_SET_GAME_STATE:
      return {
        ...state,
        gameState: action.payload
      }
    case HC_SET_GAME_TIME:
      return {
        ...state,
        gameTime: action.payload
      }
    case HC_SET_USERS:
      return {
        ...state,
        users: action.payload
      }
    case HC_SET_CURRENT_ROUND:
      return {
        ...state,
        currentRound: Number(action.payload),
        roundTimeLimit: -1,
        roundMoves: undefined
      }
    case HC_SET_CURRENT_BATTING:
      return {
        ...state,
        currentBatsman: action.payload
      }
    case HC_SET_BATTING_FIRST:
      return {
        ...state,
        battingFirst: action.payload
      }
    case HC_SET_USER_POWERPLAY_DATA:
      return {
        ...state,
        powerplayData: action.payload
      }
    case HC_SET_CURRENT_INNINGS:
      return {
        ...state,
        currentInnings: action.payload
      }
    case HC_SET_CURRENT_ROUND_LIMIT:
      return {
        ...state,
        roundTimeLimit: action.payload
      }
    case HC_SET_USER_BALL_BY_BALL_DATA:
      return {
        ...state,
        ballByBallData: action.payload
      }
    case HC_SET_USER_SCORE:
      const userIds = Object.keys(action.payload);
      let newBallByBallData: {
        [userId: string]: string[]
      } = {};
      let newBowlingBallByBallData: {
        [userId: string]: string[]
      } = {};
      userIds.forEach((userId) => {
        newBallByBallData[userId] = action.payload[userId]?.ballByBall;
        newBowlingBallByBallData[userId] = action.payload[userId]?.bowlingBallByBall;
      });
      return {
        ...state,
        score: action.payload,
        ballByBallData: newBallByBallData,
        bowlingBallByBallData: newBowlingBallByBallData
      }
    case HC_SET_CURRENT_ROUND_MOVES:
      return {
        ...state,
        roundMoves: action.payload
      }
    case HC_SET_CURRENT_ROUND_STATUS:
      return {
        ...state,
        roundStatus: action.payload
      }
    case HC_SET_OPPONENT_ID:
      return {
        ...state,
        opponentUserId: action.payload
      }
    case HC_SET_ROUND_RESULT:
      return {
        ...state,
        roundResult: action.payload
      }
    case HC_SET_TIME_TO_ANSWER:
      return {
        ...state,
        timeToAnswer: action.payload
      }
    case HC_USER_REACTION:
      return {
        ...state,
        reactions: {
          ...state.reactions,
          [action.payload.userId]: action.payload.reaction
        }
      }
    case RESET_HC_USER_REACTION:
      const reactionObject = { ...state.reactions }
      delete reactionObject[action.payload.userId]
      return {
        ...state,
        reactions: {
          ...reactionObject
        }
      }
    case HC_SET_RULES:
      return {
        ...state,
        rules: action.payload
      }
    case HC_RESET_GAME:
      return {
        ...initialState
      };
    case HC_SET_LIMIT:
      return {
        ...state,
        limit: action.payload
      }
    case HC_SET_SELECTED_NUMBER_COUNT:
      return {
        ...state,
        selectedNumberCount: action.payload
      }
    case HC_RESET_SELECTED_NUMBER_COUNT:
      return {
        ...state,
        selectedNumberCount: initialSelectedNumberCount
      }
    case HC_SET_AGENT_DATA:
      return {
        ...state,
        agentData: action.payload
      };
    default:
      return state;
  }
}