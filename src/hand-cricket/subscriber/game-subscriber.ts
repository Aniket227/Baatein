// import Bugsnag from "@bugsnag/react-native";
import { FirebaseDatabaseTypes } from "@react-native-firebase/database";
import { cloneDeep } from "lodash";
import isEmpty from "lodash/isEmpty";
import BackgroundTimer from 'react-native-background-timer';
import store from "../../store";
import { enqueueReplies } from "../../store/slices";
import { setCurrentBatting, setCurrentInnings, setCurrentRound, setHCGameState, setLimit, setOpponentUserId, setPowerplayData, setRoundLimit, setRoundMoves, setRoundResult, setRoundStatus, setRules, setScore, setTimeToAnswerEachQuestion, setUsers, updateHCUserReaction, updateSelectedNumberCount } from "../action/hc-game-action";
import { HC_GAME_STATE, HC_ROUND_STATE } from "../action/hc-game-action-types";
import constants from "./../hc-constants";
import { HCRealtimeDataAccessorService } from "./real-time-data-service";
import { subscribeData } from "./realtimeService";

const { routes } = constants;

const {
  hc,
  games,
} = routes;

enum CURRENT_GAME_SUBSCRIPTION_NAMES {
  GAME_STATUS = 'GAME_STATUS',
  CURRENT_INNINGS = 'CURRENT_INNINGS',
  CURRENT_ROUND = 'CURRENT_ROUND',
  USERS = 'USERS',
  ROUND_UPDATES = 'ROUND_UPDATES',
  CURRENT_BATTING = 'CURRENT_BATTING',
  WINNINGS = 'WINNINGS',
  REACTIONS = "REACTIONS",
  CHAT_SUMMARY = "CHAT_SUMMARY"
}

class GameSubscriber {
  gameSubscribers: Map<
    CURRENT_GAME_SUBSCRIPTION_NAMES,
    (a: FirebaseDatabaseTypes.DataSnapshot, b?: string | null | undefined) => void
  > = new Map();

  roundId: number = 0;
  innings: number = 0;
  users: string[] = [];
  opponentUserId: string | undefined = undefined;
  myAuthId: string | undefined = undefined;
  numberSelectionCountSub: any = undefined;
  numberSelectionCountPath: string | undefined = undefined;

  initializeGame = async () => {
    this.myAuthId = store.getState().user.authUid;
    if (this.gameSubscribers.get(CURRENT_GAME_SUBSCRIPTION_NAMES.GAME_STATUS)) {
      const previousSubscription = this.gameSubscribers.get(CURRENT_GAME_SUBSCRIPTION_NAMES.GAME_STATUS);
      HCRealtimeDataAccessorService.unsubscribeCurrentGameState(previousSubscription);
    }
    const gameStateSubscription = HCRealtimeDataAccessorService.subscribeCurrentGameState(this.gameStatusCallback);
    this.gameSubscribers.set(CURRENT_GAME_SUBSCRIPTION_NAMES.GAME_STATUS, gameStateSubscription);
    this.getLimit();
    this.getGameRules();
  };

  getGameRules = async () => {
    try {
      const rules = await HCRealtimeDataAccessorService.getGameRules();
      store.dispatch(setRules(rules))
      const timeToAnswerEachQuestion = await HCRealtimeDataAccessorService.getTimeToAnswerEachQuestion();
      store.dispatch(setTimeToAnswerEachQuestion(timeToAnswerEachQuestion / 1000));
    } catch (err) {
    }
  }

  getLimit = async () => {
    const limit = await HCRealtimeDataAccessorService.getLimit();
    store.dispatch(setLimit(limit));
  }

  getUsers = async () => {
    const usersData = await HCRealtimeDataAccessorService.getUsers();
    this.users = Object.keys(usersData);
    const index = this.users.findIndex((value) => value === this.myAuthId);
    let opponentUserId = this.users[0];
    if (index === 0) {
      opponentUserId = this.users[1];
    }
    this.opponentUserId = opponentUserId;
    store.dispatch(setUsers(usersData));
    store.dispatch(setOpponentUserId(opponentUserId));
  }

  getCurrentBatting = async () => {
    const currentBatting = await HCRealtimeDataAccessorService.getCurrentBatting();
    if (this.innings <= 1) {
      BackgroundTimer.setTimeout(() => {
        store.dispatch(setCurrentBatting(currentBatting));
      }, 1300)
    } else {
      store.dispatch(setCurrentBatting(currentBatting));
    }
  }

  getRoundLimit = async () => {
    const roundLimit = await HCRealtimeDataAccessorService.getRoundLimit(this.roundId, this.innings);
    store.dispatch(setRoundLimit(roundLimit));
  }

  subscribeCurrentBatting = async () => {
    this.unsubscribeCurrentBatting();
    if (!this.gameSubscribers.get(CURRENT_GAME_SUBSCRIPTION_NAMES.CURRENT_BATTING)) {
      const currentInningsSubscription = HCRealtimeDataAccessorService.subscribeCurrentBatting(this.currentBattingCallback);
      this.gameSubscribers.set(CURRENT_GAME_SUBSCRIPTION_NAMES.CURRENT_BATTING, currentInningsSubscription);
    }
  }

  subscribeCurrentInnings = async () => {
    this.unsubscribeCurrentInnings();
    if (!this.gameSubscribers.get(CURRENT_GAME_SUBSCRIPTION_NAMES.CURRENT_INNINGS)) {
      const currentInningsSubscription = HCRealtimeDataAccessorService.subscribeCurrentInnings(this.currentInningsCallback);
      this.gameSubscribers.set(CURRENT_GAME_SUBSCRIPTION_NAMES.CURRENT_INNINGS, currentInningsSubscription);
    }
  }

  subscribeCurrentRound = async () => {
    this.unsubscribeCurrentRound();
    if (!this.gameSubscribers.get(CURRENT_GAME_SUBSCRIPTION_NAMES.CURRENT_ROUND)) {
      const currentRoundSubscription = HCRealtimeDataAccessorService.subscribeCurrentRound(this.currentRoundCallback);
      this.gameSubscribers.set(CURRENT_GAME_SUBSCRIPTION_NAMES.CURRENT_ROUND, currentRoundSubscription);
    }
  }

  subscribeChatSummary = async (contestInstanceId: string, conversation_id: string) => {
    this.unsubscribeChatSummary();
    if (!this.gameSubscribers.get(CURRENT_GAME_SUBSCRIPTION_NAMES.CHAT_SUMMARY)) {
      const chatSummarySubscription = HCRealtimeDataAccessorService.subscribeChatSummary(contestInstanceId, (summary: any) => this.chatSummaryCallback(summary, conversation_id));
      this.gameSubscribers.set(CURRENT_GAME_SUBSCRIPTION_NAMES.CHAT_SUMMARY, chatSummarySubscription);
    }
  }

  subscribeRoundUpdates = async (round: number) => {
    if (this.gameSubscribers.get(CURRENT_GAME_SUBSCRIPTION_NAMES.ROUND_UPDATES)) {
      const previousSubscription = this.gameSubscribers.get(CURRENT_GAME_SUBSCRIPTION_NAMES.ROUND_UPDATES);
      HCRealtimeDataAccessorService.unsubscribeCurrentRoundUpdates(this.innings, this.roundId, previousSubscription);
    }
    this.roundId = round;
    const currentRoundUpdatesSubscription = HCRealtimeDataAccessorService.subscribeCurrentRoundUpdates(this.innings, round, this.roundUpdatesCallback);
    this.gameSubscribers.set(CURRENT_GAME_SUBSCRIPTION_NAMES.ROUND_UPDATES, currentRoundUpdatesSubscription);
  }

  subscribeNumberSelectionCountForCurrentUser = (inning: number, over: number) => {
    this.unsubscribeNumberSelectionCountForCurrentUser(); // cleanup previous one

    this.numberSelectionCountPath = `${HCRealtimeDataAccessorService.gameId}/${HCRealtimeDataAccessorService.userId}/numberSelectionCount/i${inning}/o${over}`;
    this.numberSelectionCountSub = HCRealtimeDataAccessorService.subscribeNumberSelectionCount(inning, over, (countObj: any) => {
      store.dispatch(updateSelectedNumberCount(countObj));
    });
  };

  unsubscribeNumberSelectionCountForCurrentUser = () => {
    if (this.numberSelectionCountSub && this.numberSelectionCountPath) {
      const [_, inning, over] = this.numberSelectionCountPath.match(/numberSelectionCount\/i(\d+)\/o(\d+)/) || [];
      if (inning && over) {
        HCRealtimeDataAccessorService.unsubscribeNumberSelectionCount(
          parseInt(inning),
          parseInt(over),
          this.numberSelectionCountSub
        );
      }

      this.numberSelectionCountSub = undefined;
      this.numberSelectionCountPath = undefined;
    }
  };

  unsubscribeCurrentRound = () => {
    const currentRoundSub = this.gameSubscribers.get(CURRENT_GAME_SUBSCRIPTION_NAMES.CURRENT_ROUND);
    if (currentRoundSub) {
      HCRealtimeDataAccessorService.unsubscribeCurrentRound(currentRoundSub);
      this.gameSubscribers.delete(CURRENT_GAME_SUBSCRIPTION_NAMES.CURRENT_ROUND);
    }
  }

  unsubscribeChatSummary = () => {
    const chatSummarySub = this.gameSubscribers.get(CURRENT_GAME_SUBSCRIPTION_NAMES.CHAT_SUMMARY);
    if (chatSummarySub) {
      HCRealtimeDataAccessorService.unSubscribeChatSummary(chatSummarySub);
      this.gameSubscribers.delete(CURRENT_GAME_SUBSCRIPTION_NAMES.CHAT_SUMMARY);
    }
  }

  unsubscribeCurrentInnings = () => {
    const currentInningsSub = this.gameSubscribers.get(CURRENT_GAME_SUBSCRIPTION_NAMES.CURRENT_INNINGS);
    if (currentInningsSub) {
      HCRealtimeDataAccessorService.unsubscribeCurrentInnings(currentInningsSub);
      this.gameSubscribers.delete(CURRENT_GAME_SUBSCRIPTION_NAMES.CURRENT_INNINGS);
    }
  }

  unsubscribeRoundUpdates = async () => {
    const currentSubscription = this.gameSubscribers.get(CURRENT_GAME_SUBSCRIPTION_NAMES.ROUND_UPDATES);
    if (currentSubscription) {
      HCRealtimeDataAccessorService.unsubscribeCurrentRoundUpdates(this.innings, this.roundId, currentSubscription);
      this.gameSubscribers.delete(CURRENT_GAME_SUBSCRIPTION_NAMES.ROUND_UPDATES);
    }
  }

  subscribeUserReactions = (userId: string, gameId: string | undefined) => {
    const gameCurrentRoundSubRoute = hc + games + '/' + gameId + '/' + userId + '/reaction'
    const userReactionsSub = subscribeData(gameCurrentRoundSubRoute, (reaction: string | null) => {
      if (reaction) {
        store.dispatch(updateHCUserReaction(userId, reaction));
      }
    });
    this.gameSubscribers.set(CURRENT_GAME_SUBSCRIPTION_NAMES.REACTIONS, userReactionsSub);
  }

  unsubscribeCurrentBatting = async () => {
    const currentBattingSubscription = this.gameSubscribers.get(CURRENT_GAME_SUBSCRIPTION_NAMES.CURRENT_BATTING)
    if (currentBattingSubscription) {
      HCRealtimeDataAccessorService.unsubscribeCurrentBatting(currentBattingSubscription);
      this.gameSubscribers.delete(CURRENT_GAME_SUBSCRIPTION_NAMES.CURRENT_BATTING);
    }
    const currentReactionSubscription = this.gameSubscribers.get(CURRENT_GAME_SUBSCRIPTION_NAMES.REACTIONS)
    if (currentReactionSubscription) {
      HCRealtimeDataAccessorService.unsubscribeReactions(currentReactionSubscription);
      this.gameSubscribers.delete(CURRENT_GAME_SUBSCRIPTION_NAMES.REACTIONS);
    }
  }

  subscribeHCWinnings = async () => {
    const currentWinningSubscription = this.gameSubscribers.get(CURRENT_GAME_SUBSCRIPTION_NAMES.WINNINGS)
    if (currentWinningSubscription) {
      HCRealtimeDataAccessorService.unsubscribeWinnings(currentWinningSubscription);
    }
    const currentRoundWinningsSub = HCRealtimeDataAccessorService.subscribeWinnings(this.winningsUpdateCallback);
    this.gameSubscribers.set(CURRENT_GAME_SUBSCRIPTION_NAMES.WINNINGS, currentRoundWinningsSub);
  }

  unsubscribeHCWinnings = async () => {
    const currentWinningSubscription = this.gameSubscribers.get(CURRENT_GAME_SUBSCRIPTION_NAMES.WINNINGS);
    if (currentWinningSubscription) {
      HCRealtimeDataAccessorService.unsubscribeWinnings(this.innings, this.roundId, currentWinningSubscription);
      this.gameSubscribers.delete(CURRENT_GAME_SUBSCRIPTION_NAMES.WINNINGS);
    }
  }

  getPowerplayData = async () => {
    try {
      const powerplayData = await HCRealtimeDataAccessorService.getPowerplayData();
      store.dispatch(setPowerplayData(powerplayData));
    } catch (error) {
      // Bugsnag.notify(error);
    }
  }

  getRoundMoves = async () => {
    const roundScore = await HCRealtimeDataAccessorService.getUsersRoundMoves(this.innings, this.roundId);
    let roundMoves: any = {};
    for (var i = 0; i < this.users.length; i++) {
      const userId = this.users[i];
      roundMoves[userId] = roundScore[userId];
    }
    store.dispatch(setRoundMoves(roundMoves));
    store.dispatch(setRoundResult(roundScore?.score));
  }

  getScore = async () => {
    let score: any = {}
    for (var i = 0; i < this.users.length; i++) {
      const userId = this.users[i];
      const userObj = await HCRealtimeDataAccessorService.getUserScoreObj(userId);
      score[userId] = userObj;
    }
    store.dispatch(setScore(score));
  }

  gameStatusCallback = (status: string) => {
    store.dispatch(setHCGameState(status));
    switch (status) {
      case HC_GAME_STATE.initialized:
        return;
      case HC_GAME_STATE.tableFilled:
        // Users Matched
        this.getUsers();
        this.subscribeCurrentInnings();
        this.subscribeCurrentRound();
        return;
      case HC_GAME_STATE.toss:
        if (isEmpty(this.users)) {
          this.getUsers();
          this.subscribeCurrentInnings();
          this.subscribeCurrentRound();
        }
        // Show who will bat first
        this.getCurrentBatting();
        return;
      case HC_GAME_STATE.powerplay:
        return;
      case HC_GAME_STATE.running:
        this.getPowerplayData();
        // start the game
        // select powerplay ball
        return;
      case HC_GAME_STATE.abandoned:
        // abandoned game popup
        // unsubscibe all subscriptions
        return;
      case HC_GAME_STATE.finished:
        this.subscribeHCWinnings()
        // show the game over screen
        // unsubscibe all subscriptions
        return;
      case HC_GAME_STATE.winningDisbursed:
        // show game winner screen
        return;
      case HC_GAME_STATE.inningsChanged:
        return;
    }
  }

  currentBattingCallback = (battingId: string) => {
    if (isEmpty(battingId)) {
      return;
    }
    setTimeout(() => {
      store.dispatch(setCurrentBatting(battingId));
    }, 1000);
  }

  currentInningsCallback = (inningsNumber: number) => {
    this.unsubscribeRoundUpdates();
    this.innings = inningsNumber;
    this.getCurrentBatting();
    store.dispatch(setCurrentInnings(inningsNumber));
    this.subscribeNumberSelectionCountForCurrentUser(inningsNumber, 1);
  }

  currentRoundCallback = (roundNumber: number) => {
    if (roundNumber === 0) {
      return;
    }
    //subscribe round updates
    store.dispatch(setCurrentRound(roundNumber));
    this.subscribeRoundUpdates(roundNumber);
    store.dispatch(setRoundStatus(HC_ROUND_STATE.new_round.toString()))
    this.getRoundLimit();
    const over = Math.ceil(roundNumber / 6);
    this.subscribeNumberSelectionCountForCurrentUser(this.innings, over);
  }

  chatSummaryCallback = async (summary: any, conversation_id: string) => {
    if (summary != null && summary.length > 0) {
      try {
        const sender = await HCRealtimeDataAccessorService.getSender();
        store.dispatch(enqueueReplies({ conversationId: conversation_id, replies: summary, sender: sender as "user" | "agent" | "system" }))
      } catch (error) {
        console.error("Failed to fetch sender, defaulting to agent:", error);
        // Fallback to "agent" if sender fetch fails
        store.dispatch(enqueueReplies({ conversationId: conversation_id, replies: summary, sender: "agent" }))
      }
    }
  }

  winningsUpdateCallback = (winnings: any) => {
    const users = cloneDeep(store.getState().hcGameReducer.users)
    if (!isEmpty(users) && !isEmpty(winnings)) {
      for (let userId of this.users) {
        users[userId].winnings = winnings[userId]
      }
      store.dispatch(setUsers(users))
    }
  }

  roundUpdatesCallback = (roundUpdates: any) => {
    // check winnerDecided
    // if winnerDecided fetch roundMoves
    if (!isEmpty(roundUpdates)) {
      const roundLimit = roundUpdates.limit;
      store.dispatch(setRoundLimit(roundLimit));
      const length = Object.keys(roundUpdates).length;
      let roundStatus = HC_ROUND_STATE.new_round.toString()
      switch (length) {
        case 1:
          store.dispatch(setRoundMoves({}));
          break;
        case 2:
          roundStatus = roundUpdates[this.opponentUserId ? this.opponentUserId : ""] ? HC_ROUND_STATE.opponent_submitted.toString() : HC_ROUND_STATE.user_submitted.toString();
          break;
        case 3:
          roundStatus = HC_ROUND_STATE.waiting_for_results.toString()
          break;
        case 4:
          roundStatus = HC_ROUND_STATE.results.toString()
          this.getRoundMoves();
          this.getScore();
          break;
      }
      store.dispatch(setRoundStatus(roundStatus));
    }
  }

  resetGameSubscribers = () => {
    this.roundId = 0;
    this.innings = 0;
    this.users = [];
    this.opponentUserId = undefined;
    const currentInningsSub = this.gameSubscribers.get(CURRENT_GAME_SUBSCRIPTION_NAMES.CURRENT_INNINGS);
    if (currentInningsSub) {
      HCRealtimeDataAccessorService.unsubscribeCurrentInnings(currentInningsSub);
    }

    const chatSummarySub = this.gameSubscribers.get(CURRENT_GAME_SUBSCRIPTION_NAMES.CHAT_SUMMARY);
    if (chatSummarySub) {
      HCRealtimeDataAccessorService.unSubscribeChatSummary(chatSummarySub);
      this.gameSubscribers.delete(CURRENT_GAME_SUBSCRIPTION_NAMES.CHAT_SUMMARY);
    }

    const currentBattingSub = this.gameSubscribers.get(CURRENT_GAME_SUBSCRIPTION_NAMES.CURRENT_BATTING);
    if (currentBattingSub) {
      HCRealtimeDataAccessorService.unsubscribeCurrentBatting(currentBattingSub);
    }

    const currentRoundSub = this.gameSubscribers.get(CURRENT_GAME_SUBSCRIPTION_NAMES.CURRENT_ROUND);
    if (currentRoundSub) {
      HCRealtimeDataAccessorService.unsubscribeCurrentRound(currentRoundSub);
    }

    const gameStatusSub = this.gameSubscribers.get(CURRENT_GAME_SUBSCRIPTION_NAMES.GAME_STATUS);
    if (gameStatusSub) {
      HCRealtimeDataAccessorService.unsubscribeCurrentGameState(gameStatusSub);
    }

    const roundUpdatesSub = this.gameSubscribers.get(CURRENT_GAME_SUBSCRIPTION_NAMES.ROUND_UPDATES);
    if (roundUpdatesSub) {
      HCRealtimeDataAccessorService.unsubscribeCurrentRoundUpdates(this.innings, this.roundId, roundUpdatesSub);
    }

    const usersSub = this.gameSubscribers.get(CURRENT_GAME_SUBSCRIPTION_NAMES.USERS);
    if (usersSub) {
      HCRealtimeDataAccessorService.unsubscribeUsers(usersSub);
    }

    if (this.numberSelectionCountSub && this.numberSelectionCountPath) {
      const [_, inning, over] = this.numberSelectionCountPath.match(/numberSelectionCount\/i(\d+)\/o(\d+)/) || [];
      HCRealtimeDataAccessorService.unsubscribeNumberSelectionCount(parseInt(inning), parseInt(over), this.numberSelectionCountSub);
      this.numberSelectionCountSub = undefined;
      this.numberSelectionCountPath = undefined;
    }
    this.gameSubscribers.clear();
  }
}

export const HCGameSubscriber = new GameSubscriber();