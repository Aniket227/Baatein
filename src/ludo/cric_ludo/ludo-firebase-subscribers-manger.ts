import { FIREBASE_RTDB_CONSTANTS, LudoVersion } from '../ludo-constants';
import { getData, subscribeData, unsubscribeData, updateData } from "./realtimeService";

import {
  addUser,
  resetLudoGameState,
  updateCellCounts,
  updateCurrentRound,
  updateCurrentTurn,
  updateDiceValue,
  updateGameState,
  updateHomeTokensLimit,
  updateIsClassicLudoType,
  updateLegacyGameState,
  updateMatchmakingScreenTimerValue,
  updateMissedChances,
  updatePlayerMoveTimeLimit,
  updateSpecialCells,
  updateTimeBankLimit,
  updateTipsData,
  updateTokenPosition,
  updateTokensReachedHome,
  updateTokenState,
  updateTurnEpochTimeLimit,
  updateUserConnectivityState,
  updateUserDisplayName,
  updateUserExtraRoll,
  updateUserIsWinner,
  updateUserMessage,
  updateUserMove,
  updateUserReaction,
  updateUserRuns,
  updateUserState,
  updateUserTimeBank,
  updateUserTransferredPoints,
  updateUserTurnsLeft,
  updateUserWinnings,
} from "../redux/actions/ludo-game/ludoGameStore";

import { StackActions } from '@react-navigation/core';
import { isEmpty, isFunction } from 'lodash';
import { navigationRef } from '../../navigation/RootNavigator';
import { CRIC_LUDO_NAMES } from '../../navigation/constants';
import { buyStarsLogService, CL_EVENT_KEY, logTrumpFunction, TRUMP_FUNCTION_TYPES } from '../../services/analyticsService';
import { CL_EVENT } from '../../services/analyticsService/cric-ludo-event-constants';
import store from '../../store';
import { enqueueReplies } from '../../store/slices';
import { chatWithLudoJoinContest, clJoinContest } from '../redux/actions/ludo-contests/action/cl-all-contests-action';
import { Game_State, Ludo_Token, LudoGameState, Token_Game_State, User_Game_State } from "../redux/actions/ludo-game/ludo-actions-types";
import { GameConfig, User_Connectivity_State, UserInterface } from "../redux/actions/ludo-game/ludo-types";
import { NumberStrings, PlayersPosition } from "./constants/constants";
import { CellsManager } from './cric-ludo-gameplay-scene/ludo-cells-manager';
import LudoSubscriber from './ludo-firebase-subscriber';
import TournamentLudoSubscriptionManager from './tournament-ludo-firebase-subscribers-manager';

class LudoSubscriptionManager {
  private static instance: LudoSubscriptionManager | null = null;
  public static myAuthId: string | undefined
  gameId: string | null = null;
  isClassicLudo: boolean = false
  matchMakingId: number | null = null
  clVersion: string = ''
  public subscriptions: { [id: string]: LudoSubscriber } = {}
  delayedActionsQueue: any[] = []

  constructor() {
    LudoSubscriptionManager.myAuthId = store.getState().user.authUid;
  }

  public static getInstance(): LudoSubscriptionManager {
    if (!LudoSubscriptionManager.instance) {
      LudoSubscriptionManager.instance = new LudoSubscriptionManager();
    }
    return LudoSubscriptionManager.instance;
  }


  handleJoin(contest: any, { formatId, version }: any, rejoin?: boolean, callback?: any) {
    buyStarsLogService(CL_EVENT.PLAY_AGAIN_AUTO, {
      reason: 'Calling the Ludo Join API',
      contestId: contest?.id,
      contestName: contest?.name,
      contestType: contest?.type,
    })
    this.reset()
    TournamentLudoSubscriptionManager.getInstance().reset()
    store.dispatch(resetLudoGameState({ rejoin }))
    this.clVersion = version
    this.isClassicLudo = version === "LUDO_V2"
    store.dispatch(clJoinContest({ contest, formatId, version }));
    if (!rejoin) {
      navigationRef.current?.navigate(CRIC_LUDO_NAMES.CL_GAME_PLAY_LOBBY);
    }
    else {
      navigationRef.current?.dispatch(StackActions.replace(CRIC_LUDO_NAMES.CL_GAME_PLAY_LOBBY));
    }
    if (isFunction(callback)) {
      callback()
    }
  }

  async handleJoinChatLudo(gameType: string, comingGamesTab: boolean, props: any, contestId: any, userId: string, { agentId, version }: any, rejoin?: boolean, callback?: any) {
    this.reset()
    TournamentLudoSubscriptionManager.getInstance().reset()
    store.dispatch(resetLudoGameState({ rejoin }))
    this.clVersion = version
    this.isClassicLudo = version === "LUDO_V2"
    const conversation_id = props.conversationId
    const res = await store.dispatch(chatWithLudoJoinContest({ contestId, agentId, userId, conversation_id, gameType }));
    const contestInstanceId = res?.payload?.contestInstanceId
    if ((res?.payload)) {
      const latestSummaryPath = cric_ludo + games + res?.payload?.contestInstanceId + FIREBASE_RTDB_CONSTANTS.summary + FIREBASE_RTDB_CONSTANTS.reply + FIREBASE_RTDB_CONSTANTS.replies;

      new LudoSubscriber(
        'latestSummary',
        latestSummaryPath,
        async (value: any) => {
          if (value != null && value.length > 0) {
            try {
              const senderPath = cric_ludo + games + res?.payload?.contestInstanceId + FIREBASE_RTDB_CONSTANTS.summary + FIREBASE_RTDB_CONSTANTS.reply + FIREBASE_RTDB_CONSTANTS.sender;
              const sender = await getData(senderPath);
              store.dispatch(enqueueReplies({ conversationId: conversation_id, replies: value, sender: sender as "user" | "agent" | "system" }))
            } catch (error) {
              console.error("Failed to fetch sender, defaulting to agent:", error);
              // Fallback to "agent" if sender fetch fails
              store.dispatch(enqueueReplies({ conversationId: conversation_id, replies: value, sender: "agent" }))
            }
          }
        }
      ).on();
    }
    if (!rejoin) {
      navigationRef.current?.navigate(CRIC_LUDO_NAMES.CHAT_LUDO_GAME_PLAY_SCREEN, { conversationId: props.conversationId, agentData: props.agentData, agentId: props.agentId, contestInstanceId: contestInstanceId, comingGamesTab: comingGamesTab });
    }
    else {
      navigationRef.current?.dispatch(StackActions.replace(CRIC_LUDO_NAMES.CHAT_LUDO_GAME_PLAY_SCREEN, { conversationId: props.conversationId, agentData: props.agentData, agentId: props.agentId, contestInstanceId: contestInstanceId, comingGamesTab: comingGamesTab }));
    }
    if (isFunction(callback)) {
      callback()
    }
  }

  setupLegacyGameStateSub = (gameId: string) => {
    this.gameId = gameId
    const legacyGameStatePath = this.getGamePath() + FIREBASE_RTDB_CONSTANTS.legacyGameState
    new LudoSubscriber(FIREBASE_RTDB_CONSTANTS.legacyGameState, legacyGameStatePath, this.subscribeGameEvent(FIREBASE_RTDB_CONSTANTS.legacyGameState))
    this.subscriptions[FIREBASE_RTDB_CONSTANTS.legacyGameState]?.on()

    const path = this.getGamePath() + game_state
    new LudoSubscriber(FIREBASE_RTDB_CONSTANTS.game_state, path, this.subscribeGameEvent(FIREBASE_RTDB_CONSTANTS.game_state))
    this.subscriptions[FIREBASE_RTDB_CONSTANTS.game_state]?.on()
    this.setupCountdown()
  }

  setupCountdown = async () => {
    const localCounterSub = subscribeData(this.getGamePath() + '/state/limit', (epochTime: number) => {
      if (epochTime) {
        unsubscribeData(this.getGamePath() + '/state/limit', localCounterSub)
        const timeGap = epochTime - Date.now()
        store.dispatch(updateMatchmakingScreenTimerValue(Math.ceil(timeGap / 1000) * 1000)) // roundUpToNearest10000
      }
    })
  }

  async setUpInitialConfigData(gameId: string) {
    buyStarsLogService(CL_EVENT.GAME_STATE_UPDATED, {
      [CL_EVENT_KEY.GAME_ID]: gameId,
      reason: 'Setting Config data in setUpInitialConfigData'
    })
    if (!gameId) {
      buyStarsLogService(CL_EVENT.JOIN_FAILED_POP_UP, {
        [CL_EVENT_KEY.GAME_ID]: gameId,
        custom: true,
        reason: 'gameId is null in setUpInitialConfigData'
      })
      return
    }

    let ludoConfigPath = this.getGamePath() + FIREBASE_RTDB_CONSTANTS.rules + FIREBASE_RTDB_CONSTANTS.ludoConfig
    const config: GameConfig = await getData(ludoConfigPath)
    try {
      if (!config) {
        buyStarsLogService(CL_EVENT.JOIN_FAILED_POP_UP, {
          [CL_EVENT_KEY.GAME_ID]: gameId,
          custom: true,
          reason: 'game config is null in setUpInitialConfigData'
        })
        return
      }

      buyStarsLogService(CL_EVENT.GAME_STARTED, {
        [CL_EVENT_KEY.GAME_ID]: gameId,
        reason: 'game config setup done in setUpInitialConfigData'
      })
      const numberOfTokens = config.tokensPerUserCount
      store.dispatch(updateTipsData({
        totalMoves: config.maxUsersMoves,
        totalWickets: numberOfTokens,
        homeRun: config.bonusRunsOnHome
      }))

      const specialCells = config.specialCellTypes
      if (specialCells) {
        Object.keys(specialCells).forEach((cellType) => {
          store.dispatch(updateSpecialCells({
            cellType,
            positions: specialCells[cellType]
          }));
        });
      }
      const homeTokensLimit = config.homeTokensLimit
      if (homeTokensLimit) {
        store.dispatch(updateHomeTokensLimit({ homeTokensLimit }));
      }
      const playerMoveTimeLimit = config.playerMoveTimeLimit
      store.dispatch(updatePlayerMoveTimeLimit(playerMoveTimeLimit))
      store.dispatch(updateTimeBankLimit(config.playerTimeBankTimeLimit))
      store.dispatch(updateCellCounts({ homeLineCellCount: config.homeLineCellCount, mainLineCellCount: config.mainLineCellCount }))
      store.dispatch(updateIsClassicLudoType({ isClassicLudo: config.isClassicLudo }))
    } catch (error) {
      console.error('Error in setUpInitialConfigData:', error)
      const { contest, matchMakingId } = store.getState().ludo
      buyStarsLogService(CL_EVENT.JOIN_FAILED_POP_UP, {
        [CL_EVENT_KEY.GAME_ID]: gameId,
        custom: true,
        reason: 'Error in setUpInitialConfigData' + error?.message,
      })
    }
  }

  async setUpInitialUsersData(gameId: string) {
    if (isEmpty(store.getState().ludo?.specialCells) || store.getState().ludo?.mainLineCellCount === 0) {
      await this.setUpInitialConfigData(gameId)
    }
    buyStarsLogService(CL_EVENT.GAME_STATE_UPDATED, {
      [CL_EVENT_KEY.GAME_ID]: gameId,
      reason: 'Setting Users data in setUpInitialUsersData'
    })
    if (!gameId) {
      buyStarsLogService(CL_EVENT.JOIN_FAILED_POP_UP, {
        [CL_EVENT_KEY.GAME_ID]: gameId,
        custom: true,
        reason: 'gameId is null in setUpInitialUsersData'
      })
      return
    }

    let ludoConfigPath = this.getGamePath() + FIREBASE_RTDB_CONSTANTS.rules + FIREBASE_RTDB_CONSTANTS.ludoConfig
    const config: GameConfig = await getData(ludoConfigPath)
    try {
      const numberOfTokens = config.tokensPerUserCount
      const playerMoveTimeLimit = config.playerMoveTimeLimit

      let gameUsersPath = this.getGamePath() + FIREBASE_RTDB_CONSTANTS.gameUpdates + FIREBASE_RTDB_CONSTANTS.users
      const users: { [userId: string]: any } = await getData(gameUsersPath)

      const usersObject = users || {}
      const usersinGame: string[] = Object.keys(usersObject)
      const tokens: Ludo_Token[] = []
      for (let i = 0; i < numberOfTokens; i++) {
        tokens.push({
          id: NumberStrings[i],
          cell: "",
          state: Token_Game_State.READY,
          isSelected: false,
          progress: 0
        })
      }

      if (usersinGame?.length) {
        buyStarsLogService(CL_EVENT.GAME_STARTED, {
          [CL_EVENT_KEY.GAME_ID]: gameId,
          reason: 'Starting users data setup',
          userTopState: store.getState().ludo[PlayersPosition.top]?.state,
          userBottomState: store.getState().ludo[PlayersPosition.bottom]?.state,
        })
        if (store.getState().ludo[PlayersPosition.bottom]?.state === User_Game_State.WAITING && store.getState().ludo[PlayersPosition.top]?.state === User_Game_State.WAITING) {
          for (let userId of usersinGame) {

            let userDataPath = this.getGamePath() + '/' + userId
            const userData: UserInterface = await getData(userDataPath)

            const isThisMe = userId === store.getState()?.user?.authUid
            const position = isThisMe ? PlayersPosition.bottom : PlayersPosition.top

            let userTokensPath = this.getGamePath() + '/' + userId + FIREBASE_RTDB_CONSTANTS.tokens
            const userTokensData: { [name: string]: Ludo_Token } = await getData(userTokensPath)

            const userTokens: Ludo_Token[] = tokens.map((token, i: number) => {
              let index = NumberStrings[i]
              const tokenData = userTokensData[index]

              let mainLinePosition: number = userData?.startCellNumber + (tokenData.progress || 0);
              let cellName = 'Main_' + mainLinePosition;
              if (userData?.startCellNumber !== 2) {
                mainLinePosition = mainLinePosition % 32 || 32;
                cellName = 'Main_' + mainLinePosition;
                if ((token.progress || 0) > 30) {
                  const homeLinePosition = (token.progress || 0) % 30;
                  cellName = 'Home_2_' + homeLinePosition;
                }
              } else {
                if ((token.progress || 0) > 30) {
                  const homeLinePosition = (token.progress || 0) % 30;
                  cellName = 'Home_1_' + homeLinePosition;
                }
              }

              return {
                ...token,
                state: tokenData?.state,
                cell: cellName
              }
            })
            store.dispatch(addUser({
              position: position,
              userGameData: {
                colour: userData?.color,
                userId,
                tokens: userTokens,
                deltaRuns: 0,
                runs: 0,
                isWinner: false,
                winnings: null,
                connectivityState: userData?.connectivityState,
                state: userData?.state,
                turnsLeft: userData?.turnsLeft,
                timeBank: userData?.timeBank,
                playerMoveTimeLimit: playerMoveTimeLimit,
                startMainLinePoistion: userData?.startCellNumber,
                displayName: userData?.displayName,
                tokensReachedHome: 0,
                transferredPoints: 0
              }
            }))

            if (isThisMe) {
              await updateData(
                LudoSubscriptionManager.getInstance().getGamePath() + gameUpdates + FIREBASE_RTDB_CONSTANTS.users + '/' + userId, {
                ludoVersion: LudoVersion
              })
              buyStarsLogService(CL_EVENT.GAME_STARTED, {
                [CL_EVENT_KEY.GAME_ID]: gameId,
                reason: 'Lower user data setup done in tourney setUpInitialUsersData',
                colour: userData?.color,
                userId: userId,
                state: userData?.state,
                timeBank: userData?.timeBank,
                tokens: JSON.stringify(userTokens),
                numberOfTokens: numberOfTokens,
              })
            } else {
              buyStarsLogService(CL_EVENT.GAME_STARTED, {
                [CL_EVENT_KEY.GAME_ID]: gameId,
                reason: 'Upper user data setup in setUpInitialConfigData',
                colour: userData?.color,
                userId: userId,
                state: userData?.state,
                timeBank: userData?.timeBank,
                tokens: JSON.stringify(userTokens),
                numberOfTokens: numberOfTokens,
              })
            }
          }
        } else {
          buyStarsLogService(CL_EVENT.JOIN_FAILED_POP_UP, {
            [CL_EVENT_KEY.GAME_ID]: gameId,
            custom: true,
            reason: 'users data in Game is not empty in setUpInitialUsersData'
          })
        }
      }
      else {
        buyStarsLogService(CL_EVENT.JOIN_FAILED_POP_UP, {
          [CL_EVENT_KEY.GAME_ID]: gameId,
          custom: true,
          reason: 'usersinGame is empty in setUpInitialUsersData'
        })
      }
    } catch (error) {
      console.error('Error in setUpInitialUsersData:', error)
      const { contest, matchMakingId } = store.getState().ludo
      buyStarsLogService(CL_EVENT.JOIN_FAILED_POP_UP, {
        [CL_EVENT_KEY.GAME_ID]: gameId,
        custom: true,
        reason: 'Error in setUpInitialUsersData' + error?.message,
      })
    }
  }

  rollDice() {
    updateData(this.getGamePath() + '/' + store.getState()?.user?.authUid, {
      [move.valueOf()]: 'DICE_ROLL'
    })
  }

  moveToken(tokenNumber: number) {
    const { currentTurn, diceValue }: LudoGameState = store.getState().ludo
    if (!!diceValue && currentTurn === store.getState()?.user?.authUid) {
      updateData(this.getGamePath() + '/' + store.getState()?.user?.authUid, {
        [move.valueOf()]: tokenNumber
      })
    }
  }

  setUserReaction = async (reaction: string) => {
    const nodeAddress = this.getGamePath() + '/' + store.getState()?.user?.authUid;
    logTrumpFunction(
      TRUMP_FUNCTION_TYPES.SETTER,
      'setUserReactions',
      nodeAddress + ': ' + reaction
    );
    updateData(nodeAddress, { 'reaction': reaction });
  };

  subscribeGameEvent(nodePath: string) {
    switch (nodePath) {
      case game_state:
        return (value: Game_State) => {
          buyStarsLogService(CL_EVENT.DATA_RECEIVED, {
            [CL_EVENT_KEY.GAME_ID]: this.gameId,
            reason: 'Game State Updated',
            game_state: value,
          })
          store.dispatch(updateGameState(value))
        }
      case game_events + turn:
        return (value: string) => {
          buyStarsLogService(CL_EVENT.DATA_RECEIVED, {
            [CL_EVENT_KEY.GAME_ID]: this.gameId,
            reason: 'Game turn Updated',
            turn: value,
          })
          store.dispatch(updateCurrentTurn(value))
        }
      case game_events + dice_roll:
        return (value: number) => {
          buyStarsLogService(CL_EVENT.DATA_RECEIVED, {
            [CL_EVENT_KEY.GAME_ID]: this.gameId,
            reason: 'Game Dice Roll Updated',
            dice_roll: value,
          })
          store.dispatch(updateDiceValue(value))
        }
      case legacyGameState:
        return (value: string) => {
          buyStarsLogService(CL_EVENT.DATA_RECEIVED, {
            [CL_EVENT_KEY.GAME_ID]: this.gameId,
            reason: 'Legacy Game State Updated',
            legacy_game_state: value,
          })
          store.dispatch(updateLegacyGameState(value))
        }
      case currentRound:
        return (value: number) => {
          buyStarsLogService(CL_EVENT.DATA_RECEIVED, {
            [CL_EVENT_KEY.GAME_ID]: this.gameId,
            reason: 'Current Round Updated',
            current_round: value,
          })
          store.dispatch(updateCurrentRound(value))
        }
    }
  }

  subscribeUserValue(nodePath: string, position: PlayersPosition) {
    switch (nodePath) {
      case extraRoll:
        return (value: boolean) => {
          //formatting
          store.dispatch(updateUserExtraRoll({
            position: position,
            extraRoll: value
          }))
        }
      case winnings:
        return (value: number) => {
          store.dispatch(updateUserWinnings({
            position: position,
            winnings: value
          }))
        }
      case tokensReachedHome:
        return (value: number) => {
          buyStarsLogService(CL_EVENT.DATA_RECEIVED, {
            [CL_EVENT_KEY.GAME_ID]: this.gameId,
            reason: 'Tokens Reached Home Updated',
            tokensReachedHome: value,
            position: position,
            isTournament: false,
          })
          if (CellsManager.getInstance().animating) {
            this.delayedActionsQueue.push(() => {
              store.dispatch(updateTokensReachedHome({
                position: position,
                tokensReachedHome: value
              }))
            })
          }
          else store.dispatch(updateTokensReachedHome({
            position: position,
            tokensReachedHome: value
          }))
        }
      case message:
        return (value: string) => {
          //formatting
          store.dispatch(updateUserMessage({
            position: position,
            message: value
          }))
        }
      case score:
        return (value: number) => {
          buyStarsLogService(CL_EVENT.DATA_RECEIVED, {
            [CL_EVENT_KEY.GAME_ID]: this.gameId,
            reason: 'Score Updated',
            score: value,
            isTournament: false,
            position: position,
          })
          if (CellsManager.getInstance().animating) {
            this.delayedActionsQueue.push(() => {
              store.dispatch(updateUserRuns({
                position: position,
                runs: value
              }))
            })
          }
          else {
            store.dispatch(updateUserRuns({
              position: position,
              runs: value
            }))
          }

        }
      case transferredPoints:
        return (value: number) => {
          buyStarsLogService(CL_EVENT.DATA_RECEIVED, {
            [CL_EVENT_KEY.GAME_ID]: this.gameId,
            reason: 'Transferred Points Home Updated',
            transferredPoints: value,
            position: position,
            isTournament: false,
          })
          if (CellsManager.getInstance().animating) {
            this.delayedActionsQueue.push(() => {
              store.dispatch(updateUserTransferredPoints({
                position: position,
                transferredPoints: value
              }))
            })
          }
          else {
            store.dispatch(updateUserTransferredPoints({
              position: position,
              transferredPoints: value
            }))
          }

        }
      case connectivity_state:
        return (value: User_Connectivity_State) => {
          store.dispatch(updateUserConnectivityState({
            position: position,
            connectivityState: value
          }))
        }
      case isWinner:
        return (value: boolean) => {
          store.dispatch(updateUserIsWinner({
            position: position,
            isWinner: value
          }))
        }
      case displayName:
        return (value: string) => {
          store.dispatch(updateUserDisplayName({
            position: position,
            displayName: value
          }))
        }
      case state:
        return (value: User_Game_State) => {
          buyStarsLogService(CL_EVENT.DATA_RECEIVED, {
            [CL_EVENT_KEY.GAME_ID]: this.gameId,
            reason: 'User state Updated',
            state: value,
            position: position,
            isTournament: false,
          })
          store.dispatch(updateUserState({
            position: position,
            userState: value
          }))
        }
      case turnsLeft:
        return (value: number) => {
          buyStarsLogService(CL_EVENT.DATA_RECEIVED, {
            [CL_EVENT_KEY.GAME_ID]: this.gameId,
            reason: 'Turns Left Updated',
            turnsLeft: value,
            position: position,
            isTournament: false,
          })
          store.dispatch(updateUserTurnsLeft({
            position: position,
            turnsLeft: value
          }))
        }
      case time_bank:
        return (value: number) => {
          buyStarsLogService(CL_EVENT.DATA_RECEIVED, {
            [CL_EVENT_KEY.GAME_ID]: this.gameId,
            reason: 'Time Bank Updated',
            time_bank: value,
            position: position,
            isTournament: false,
          })
          store.dispatch(updateUserTimeBank({
            position: position,
            timeBank: value
          }))
        }
      case move:
        return (value: string) => {
          buyStarsLogService(CL_EVENT.DATA_RECEIVED, {
            [CL_EVENT_KEY.GAME_ID]: this.gameId,
            reason: 'Move Updated',
            move: value,
            position: position,
            isTournament: false,
          })
          store.dispatch(updateUserMove({
            position: position,
            move: value
          }))
        }
      case missedChance:
        return (value: number) => {
          store.dispatch(updateMissedChances({
            position: position,
            missedChances: value
          }))
        }
      case turnEpochTimeLimit:
        return (value: number) => {
          store.dispatch(updateTurnEpochTimeLimit({
            position: position,
            epochTimeLimit: value
          }))
        }
      case reaction:
        return (value: string) => {
          store.dispatch(updateUserReaction({
            position: position,
            reaction: value
          }))
        }

    }
  }

  subscribeTokenValue(userId: string, nodePath: string, position: PlayersPosition, startMainLinePosition: number, index: number) {
    const pathPrefix = LudoSubscriptionManager.getInstance().getGamePath()
    switch (nodePath) {
      case progress:
        return (progress: number) => {
          buyStarsLogService(CL_EVENT.DATA_RECEIVED, {
            [CL_EVENT_KEY.GAME_ID]: this.gameId,
            reason: 'Token Progress Updated',
            position: position,
            progress: progress,
            index: index,
            isTournament: false,
          })
          let mainLinePosition: number = startMainLinePosition + progress
          let cellName = 'Main_' + mainLinePosition
          if (startMainLinePosition !== 2) {
            mainLinePosition = mainLinePosition % 32 || 32
            cellName = 'Main_' + mainLinePosition
            if (progress > 30) {
              const homeLinePosition = progress % 30
              cellName = 'Home_2_' + homeLinePosition
            }
          }
          else {
            if (progress > 30) {
              const homeLinePosition = progress % 30
              cellName = 'Home_1_' + homeLinePosition
            }
          }
          if (CellsManager.getInstance().animating)
            this.delayedActionsQueue.push(() => {
              store.dispatch(updateTokenPosition({
                position: position,
                progress: progress,
                index: index,
                cellName: cellName
              }))
            })
          else {
            store.dispatch(updateTokenPosition({
              position: position,
              progress: progress,
              index: index,
              cellName: cellName
            }))
          }
        }
      case state:
        return (value: Token_Game_State) => {
          buyStarsLogService(CL_EVENT.DATA_RECEIVED, {
            [CL_EVENT_KEY.GAME_ID]: this.gameId,
            reason: 'Token State Updated',
            position: position,
            state: value,
            index: index,
            isTournament: false,
          })
          // BackgroundTimer.setInterval(() => {
          if (CellsManager.getInstance().animating)
            this.delayedActionsQueue.push(() => {
              store.dispatch(updateTokenState({
                position: position,
                index: index,
                tokenState: value
              }))
            })
          else {
            store.dispatch(updateTokenState({
              position: position,
              index: index,
              tokenState: value
            }))
          }
          // }, 400);
        }

    }
  }

  finishDelayedActionsQueue = () => {
    this.delayedActionsQueue.forEach(action => action())
    this.delayedActionsQueue = []
  }

  setUpUniqueSubscriptions = () => {
    const gameSubscipriptionNodes = [
      FIREBASE_RTDB_CONSTANTS.game_events + FIREBASE_RTDB_CONSTANTS.turn,
      FIREBASE_RTDB_CONSTANTS.game_events + FIREBASE_RTDB_CONSTANTS.dice_roll,
      FIREBASE_RTDB_CONSTANTS.currentRound
    ]
    const userSubscipriptionNode = [FIREBASE_RTDB_CONSTANTS.message]
    const extraRollSubscipriptionNode = [FIREBASE_RTDB_CONSTANTS.extraRoll]

    const pathPrefix = this.getGamePath()

    for (let leafNode of gameSubscipriptionNodes) {
      const path = pathPrefix + leafNode
      new LudoSubscriber(leafNode, path, this.subscribeGameEvent(leafNode))
      if (leafNode === (FIREBASE_RTDB_CONSTANTS.game_events + FIREBASE_RTDB_CONSTANTS.turn) || leafNode === FIREBASE_RTDB_CONSTANTS.currentRound) {
        this.subscriptions[leafNode]?.on()
      }
    }

    for (let leafNode of userSubscipriptionNode) {
      const path = pathPrefix + '/' + store.getState()?.user?.authUid + leafNode
      new LudoSubscriber(leafNode, path, this.subscribeUserValue(leafNode, PlayersPosition.bottom))
    }

    for (let leafNode of extraRollSubscipriptionNode) {
      const path = pathPrefix + FIREBASE_RTDB_CONSTANTS.diceRolls + '/' + store.getState()?.user?.authUid + leafNode
      new LudoSubscriber(leafNode, path, this.subscribeUserValue(leafNode, PlayersPosition.bottom))
    }

    return () => {
      this.reset()
    }
  }

  public setGameId(gameId: string) {
    this.gameId = gameId;
  }

  public reset() {
    buyStarsLogService(CL_EVENT.DECK_REFRESHED, {
      [CL_EVENT_KEY.GAME_ID]: this.gameId,
      reason: 'Cric Ludo Subscription Reset'
    })
    const currentSubs = this.subscriptions
    this.subscriptions = {}
    this.gameId = null;
    this.isClassicLudo = false
    this.matchMakingId = null
    this.clVersion = ''
    for (let sub of Object.keys(currentSubs)) {
      if (isFunction(currentSubs[sub]?.off)) {
        currentSubs[sub]?.off()
        delete currentSubs[sub]
      }
    }
  }

  public async getUsersData(): Promise<any> {
    const raw = await getData(this.getGamePath())
    const usersArr = raw?.users || []
    const finalObj: Record<string, any> = {}
    usersArr.forEach((uid: string) => {
      finalObj[uid] = raw[uid]
    })
    return finalObj
  }

  public getGamePath(): string {
    if (!this.gameId) {
      return ""
    }
    return cric_ludo + games + this.gameId;
  }
}

export default LudoSubscriptionManager;


export enum LUDO_SUB_FUNCTION_TYPES {
  SUBSCRIPTION = 'SUBSCRIPTION',
  GETTER = 'GETTER',
  SETTER = 'SETTER',
  SUBSCRIPTION_REMOVAL = 'SUBSCRIPTION_REMOVAL',
  GET_SUCCESSFUL = 'GET_SUCCESSFUL',
  SUBSCRIPTION_CALLBACK = 'SUBSCRIPTION_CALLBACK',
}

const {
  games,
  message,
  cric_ludo,
  game_state,
  connectivity_state,
  state,
  turnEpochTimeLimit,
  score,
  time_bank,
  move,
  progress,
  game_events,
  legacyGameState,
  dice_roll,
  turn,
  isWinner,
  gameUpdates,
  displayName,
  turnsLeft,
  transferredPoints,
  tokensReachedHome,
  extraRoll,
  winnings,
  missedChance,
  reaction,
  currentRound,
} = FIREBASE_RTDB_CONSTANTS