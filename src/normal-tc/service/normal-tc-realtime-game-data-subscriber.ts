import { FirebaseDatabaseTypes } from '@react-native-firebase/database';
import isEmpty from 'lodash/isEmpty';
import { FIREBASE_RTDB_CONSTANTS } from '../../ludo/ludo-constants';
import { buyStarsLogService } from '../../services/analyticsService';
import { TC_V4_EVENT_KEY } from '../../services/analyticsService/trump-event-constants';
import store from '../../store';
import { enqueueReplies } from '../../store/slices';
import { UpdateCurrentRound, UpdateHandState, UpdateNextRoundCardType, UpdateUserInfo, updateCurrentRoundMoveScore, updateMissedChances, updateUserReaction, updateWinnings } from "../normal-tc-redux/actions/normal-tc-game-live-data/normal-tc-realtime-game-data-action";
import { GameState, UserPosition } from "../normal-tc-redux/actions/type-definitions/normal-tc-game-state";
import Constants from '../service/constants';
import { RealtimeDataAccessorService } from '../service/dataAccessorService';
import { getData, subscribeData, unsubscribeData } from './normalTCRealtimeService';

const {
  prefix,
  games,
  gameUpdates,
  currentState,
  users,
  userSelections,
  currentRound,
  rounds,
  roundUpdates,
  winner1Decided,
  score,
  orchestrator,
  limit
} = Constants.routes;


const dispatch = store.dispatch;

enum CURRENT_GAME_SUBSCRIPTION_NAMES {
  GAME_STATUS = 'GAME_STATUS',
  CURRENT_INNINGS = 'CURRENT_INNINGS',
  CURRENT_ROUND = 'CURRENT_ROUND',
  ROUND_ORCHESTRATOR = 'ROUND_ORCHESTRATOR',
  ROUND_UPDATES = 'ROUND_UPDATES',
}

class SCGameSubscriber {
  gameSubscribers: Map<
    CURRENT_GAME_SUBSCRIPTION_NAMES,
    (a: FirebaseDatabaseTypes.DataSnapshot, b?: string | null | undefined) => void
  > = new Map();

  gameId: string = "";
  roundId: number = 0;
  innings: number = 0;
  users: string[] = [];
  opponentUserId: string = "";
  myId: string = "";

  reactionUnsubTasks = []
  chatSummaryUnsubTasks = [];

  initializeGame = async (gameId: string) => {
    this.removeAllSubscriptions();
    if (this.gameSubscribers.get(CURRENT_GAME_SUBSCRIPTION_NAMES.GAME_STATUS)) {
      const previousSubscription = this.gameSubscribers.get(CURRENT_GAME_SUBSCRIPTION_NAMES.GAME_STATUS);
      RealtimeDataAccessorService.unsubscribeGameStatus(this.gameId, previousSubscription);
    }
    this.myId = store.getState().user.authUid || "";
    this.gameId = gameId;
    const currentGameStateSubRoute = prefix + games + '/' + this.gameId + gameUpdates + currentState;
    const handStateSub = subscribeData(currentGameStateSubRoute, this.gameStatusCallback);
    await RealtimeDataAccessorService.getLimit(this.gameId);
    this.gameSubscribers.set(CURRENT_GAME_SUBSCRIPTION_NAMES.GAME_STATUS, handStateSub);
    await RealtimeDataAccessorService.getIsCaptAllowed(this.gameId)
    await RealtimeDataAccessorService.getIsViceCaptAllowed(this.gameId)
  };

  handleWinningsDisbursement = async () => {
    const winnings = await RealtimeDataAccessorService.getWinnings(this.gameId);
    if (!isEmpty(winnings)) {
      dispatch(updateWinnings(winnings));
    }
  }

  getUsers = async () => {
    const value = await RealtimeDataAccessorService.getUsers(this.gameId || "");
    if (!isEmpty(value)) {
      let myID = store.getState().user.authUid;
      for (const userId in value) {
        const user = {
          userId,
          displayName: value[userId].displayName
        };
        if (myID === userId) {
          dispatch(UpdateUserInfo(UserPosition.right, users, user))
        } else {
          this.opponentUserId = userId;
          dispatch(UpdateUserInfo(UserPosition.left, users, user))
        }
      }
    }
  }

  handleCaptainSelectionState = async () => {
    const userSelectionsPlayers = await RealtimeDataAccessorService.getUserSelections(this.gameId, this.myId);
    dispatch(UpdateUserInfo(UserPosition.right, userSelections, userSelectionsPlayers))
  }

  currentRoundCallback = (roundId: number) => {
    if (roundId && Number(roundId) > 0) {
      dispatch(UpdateCurrentRound(roundId.toString()));
      // subscribe orchestrator roundUpdates for this round;
      this.subscribeRoundOrchestrator(roundId);
    }
  }

  roundOrchestratorSubCallback = async (timestamp: string) => {
    if (isEmpty(timestamp)) {
      return;
    }
    const result = await RealtimeDataAccessorService.getUserIdBasedCurrentPlayerID(this.gameId, this.roundId, this.myId);
    const limitMillis = await RealtimeDataAccessorService.getUserTimeLimit(this.gameId, this.roundId, this.myId);
    dispatch(UpdateUserInfo(UserPosition.right, orchestrator, result));
    dispatch(UpdateUserInfo(UserPosition.right, limit, limitMillis));
    this.subscribeRoundWinnderUpdates();
  }

  roundWinnerUpdatesCallback = async (value: string) => {
    if (isEmpty(value)) {
      return;
    }
    const opponentPlayer = await RealtimeDataAccessorService.getUserIdBasedCurrentPlayerID(this.gameId, this.roundId, this.opponentUserId);
    dispatch(UpdateUserInfo(UserPosition.left, orchestrator, opponentPlayer))
    const roundScoreObj = await RealtimeDataAccessorService.getRoundScore(this.gameId, this.roundId?.toString());
    buyStarsLogService(TC_V4_EVENT_KEY.GET_DATA_SUCCESS, {
      tableId: this.gameId,
      reason: "Getting winner1decided data ",
      value: value,
      roundScoreObj: JSON.stringify(roundScoreObj)
    });
    const result = await RealtimeDataAccessorService.getUserScore(this.gameId)
    for (const userId in result) {
      if (this.myId === userId) {
        dispatch(UpdateUserInfo(UserPosition.right, score, result[userId]?.score))
      } else {
        this.opponentUserId = userId;
        dispatch(UpdateUserInfo(UserPosition.left, score, result[userId]?.score))
      }
    }
    dispatch(updateCurrentRoundMoveScore(this.roundId?.toString(), roundScoreObj, this.myId, this.opponentUserId));

    const cardType = await RealtimeDataAccessorService.getNextRoundCardType(this.gameId, this.roundId)
    dispatch(UpdateNextRoundCardType(cardType))
    if (this.myId && this.opponentUserId) {
      const myUserMissedChance = await RealtimeDataAccessorService.getUserIdBasedMissedChances(this.gameId, this.myId);
      const opponentUserMissedChances = await RealtimeDataAccessorService.getUserIdBasedMissedChances(this.gameId, this.opponentUserId);
      dispatch(updateMissedChances({
        [this.myId]: myUserMissedChance,
        [this.opponentUserId]: opponentUserMissedChances
      }));
    }
  }

  subscribeRoundWinnderUpdates = () => {
    if (this.gameSubscribers.get(CURRENT_GAME_SUBSCRIPTION_NAMES.ROUND_UPDATES)) {
      const previousSubscription = this.gameSubscribers.get(CURRENT_GAME_SUBSCRIPTION_NAMES.ROUND_UPDATES);
      RealtimeDataAccessorService.unsubscribeRoundWinner(this.gameId, this.roundId?.toString(), previousSubscription);
    }
    const winner1SubRoute = prefix + games + '/' + this.gameId + rounds + '/' + this.roundId + roundUpdates + winner1Decided
    const winner1Sub = subscribeData(winner1SubRoute, this.roundWinnerUpdatesCallback);
    this.gameSubscribers.set(CURRENT_GAME_SUBSCRIPTION_NAMES.ROUND_UPDATES, winner1Sub);
  }

  subscribeRoundOrchestrator = (roundId: number) => {
    if (this.gameSubscribers.get(CURRENT_GAME_SUBSCRIPTION_NAMES.ROUND_ORCHESTRATOR)) {
      const previousSubscription = this.gameSubscribers.get(CURRENT_GAME_SUBSCRIPTION_NAMES.ROUND_ORCHESTRATOR);
      RealtimeDataAccessorService.unsubscribeRoundOrchestrator(this.gameId, this.roundId?.toString(), previousSubscription);
    }
    this.roundId = roundId;
    const orchestratorSubRoute = prefix + games + '/' + this.gameId + rounds + '/' + roundId + roundUpdates + orchestrator
    const orchestratorSub = subscribeData(orchestratorSubRoute, this.roundOrchestratorSubCallback);
    this.gameSubscribers.set(CURRENT_GAME_SUBSCRIPTION_NAMES.ROUND_ORCHESTRATOR, orchestratorSub);
  }

  subscribeCurrentRound = () => {
    if (this.gameSubscribers.get(CURRENT_GAME_SUBSCRIPTION_NAMES.CURRENT_ROUND)) {
      const previousSubscription = this.gameSubscribers.get(CURRENT_GAME_SUBSCRIPTION_NAMES.CURRENT_ROUND);
      RealtimeDataAccessorService.unsubscribeCurrentRound(this.gameId, previousSubscription);
    }
    const gameCurrentRoundSubRoute = prefix + games + '/' + this.gameId + gameUpdates + currentRound
    const gameCurrentRoundSub = subscribeData(gameCurrentRoundSubRoute, this.currentRoundCallback);
    this.gameSubscribers.set(CURRENT_GAME_SUBSCRIPTION_NAMES.CURRENT_ROUND, gameCurrentRoundSub);
  }

  subscribeUserReactions = (userId: string) => {
    const gameCurrentRoundSubRoute = prefix + games + '/' + this.gameId + '/' + userId + '/reaction'
    const userReactionsSub = subscribeData(gameCurrentRoundSubRoute, (reaction: string | null) => {
      if (reaction) {
        dispatch(updateUserReaction(userId, reaction));
      }
    });
    this.reactionUnsubTasks.push(() => unsubscribeData(gameCurrentRoundSubRoute, userReactionsSub))
  }

  subscribeStatClashChatSummary = (contestInstanceId: string, conversation_id: string) => {
    this.unsubscribeChatSummary();
    const node = prefix + games + '/' + contestInstanceId + FIREBASE_RTDB_CONSTANTS.summary + FIREBASE_RTDB_CONSTANTS.reply + FIREBASE_RTDB_CONSTANTS.replies
    const chatSummarySub = subscribeData(node, async (summary: any) => {
      if (summary) {
        try {
          const senderPath = prefix + games + '/' + contestInstanceId + FIREBASE_RTDB_CONSTANTS.summary + FIREBASE_RTDB_CONSTANTS.reply + FIREBASE_RTDB_CONSTANTS.sender;
          const sender = await getData(senderPath);
          dispatch(enqueueReplies({ conversationId: conversation_id, replies: summary, sender: sender as "user" | "agent" | "system" }));
        } catch (error) {
          console.error("Failed to fetch sender, defaulting to agent:", error);
          // Fallback to "agent" if sender fetch fails
          dispatch(enqueueReplies({ conversationId: conversation_id, replies: summary, sender: "agent" }));
        }
      }
    });
    this.chatSummaryUnsubTasks.push(() => unsubscribeData(node, chatSummarySub));
  }

  unsubscribeChatSummary = () => {
    for (const task of this.chatSummaryUnsubTasks) {
      try {
        task();
      } catch (e) { }
    }
    this.chatSummaryUnsubTasks = [];
  }

  handleCaptainSelectedState = async () => {
    this.subscribeCurrentRound();
  }

  gameStatusCallback = (status: string) => {
    buyStarsLogService(TC_V4_EVENT_KEY.GAME_STATE_UPDATED, {
      state: status,
      tableId: this.gameId
    });
    dispatch(UpdateHandState(status));
    switch (status) {
      case GameState.initialized:
        break;
      case GameState.abandoned:
        break;
      case GameState.finished:
        break;
      case GameState.captainSelected:
        this.getUsers();
        this.handleCaptainSelectedState();
        break;
      case GameState.captainSelection:
        this.getUsers();
        this.handleCaptainSelectionState();
        break;
      case GameState.running:
        this.handleCaptainSelectedState();
        break;
      case GameState.tableFilled:
        this.getUsers();
        break;
      case GameState.winningDisbursed:
        this.handleWinningsDisbursement();
        break;
    }
  }

  removeAllSubscriptions = () => {
    const currentRoundSub = this.gameSubscribers.get(CURRENT_GAME_SUBSCRIPTION_NAMES.CURRENT_ROUND);
    if (currentRoundSub) {
      RealtimeDataAccessorService.unsubscribeCurrentRound(this.gameId, currentRoundSub);
    }

    const gameStatusSub = this.gameSubscribers.get(CURRENT_GAME_SUBSCRIPTION_NAMES.GAME_STATUS);
    if (gameStatusSub) {
      RealtimeDataAccessorService.unsubscribeGameStatus(this.gameId, gameStatusSub);
    }

    const roundOrchestratorSub = this.gameSubscribers.get(CURRENT_GAME_SUBSCRIPTION_NAMES.ROUND_ORCHESTRATOR);
    if (roundOrchestratorSub) {
      RealtimeDataAccessorService.unsubscribeRoundOrchestrator(this.gameId, this.roundId?.toString(), roundOrchestratorSub);
    }

    const roundUpdatesSub = this.gameSubscribers.get(CURRENT_GAME_SUBSCRIPTION_NAMES.ROUND_UPDATES);
    if (roundUpdatesSub) {
      RealtimeDataAccessorService.unsubscribeRoundWinner(this.gameId, this.roundId?.toString(), roundUpdatesSub);
    }

    for (const reactionsUnsubTask of this.reactionUnsubTasks) {
      if (reactionsUnsubTask) reactionsUnsubTask()
    }
    this.reactionUnsubTasks = []

    this.gameSubscribers.clear();
    this.roundId = 0;
    this.innings = 0;
    this.users = [];
    this.gameId = "";
    this.opponentUserId = "";
  }
}

export const TCV4GameSubscriber = new SCGameSubscriber();