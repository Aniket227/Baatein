import { FIREBASE_RTDB_CONSTANTS, LudoVersion } from '../ludo-constants';
import { getData, updateData } from "./realtimeService";

import {
  addUser,
  resetLudoGameState,
  updateCellCounts,
  updateCurrentTurn,
  updateDiceValue,
  updateGameState,
  updateHomeTokensLimit,
  updateMatchmakingScreenTimerValue,
  updateMissedChances,
  updatePlayerMoveTimeLimit,
  updateSpecialCells,
  updateTimeBankLimit,
  updateTipsData,
  updateTokenPosition,
  updateTokensReachedHome,
  updateTokenState,
  updateUserConnectivityState,
  updateUserDisplayName,
  updateUserExtraRoll,
  updateUserIsWinner,
  updateUserMessage,
  updateUserMove,
  updateUserRuns,
  updateUserTransferredPoints,
  updateUserState,
  updateUserTimeBank,
  updateUserTurnsLeft,
  updateUserWinnings,
  updateIsClassicLudoType,
  updateTurnEpochTimeLimit,
  updateUserReaction,
  updateLegacyGameState,
  updateCurrentRound,
  updateTournamentHighestScore,
  updateThresholdScoreConfig,
  updateTournamentLiveMessagePriority,
  updateTournamentCurrentTurn,
  updateIsDiceRolledValue
} from "../redux/actions/ludo-game/ludoGameStore";

import { NumberStrings, PlayersPosition } from "./constants/constants";
import { Game_State, Ludo_Token, LudoGameState, Token_Game_State, TournamentHighestScore, User_Game_State } from "../redux/actions/ludo-game/ludo-actions-types";
import { GameConfig, LudoGame, User_Connectivity_State, UserInterface } from "../redux/actions/ludo-game/ludo-types";
import { clJoinContest } from '../redux/actions/ludo-contests/action/cl-all-contests-action';
import { navigationRef } from '../../navigation/RootNavigator';
import { CRIC_LUDO_NAMES } from '../../navigation/constants';
import { CellsManager } from './cric-ludo-gameplay-scene/ludo-cells-manager';
import { buyStarsLogService, CL_EVENT_KEY, logTrumpFunction, TRUMP_FUNCTION_TYPES } from '../../services/analyticsService';
import store from '../../store';
import { isEmpty, isFunction } from 'lodash';
import LudoSubscriber from './ludo-firebase-subscriber';
import { StackActions } from '@react-navigation/core';
// import Bugsnag from '@bugsnag/react-native';
import LudoSubscriptionManager from './ludo-firebase-subscribers-manger';
import { CL_EVENT } from '../../services/analyticsService/cric-ludo-event-constants';

class TournamentLudoSubscriptionManager {
  private static instance: TournamentLudoSubscriptionManager | null = null;
  public static myAuthId: string | undefined
  gameId: string | null = null;
  isClassicLudo: boolean = false
  matchMakingId: number | null = null
  clVersion: string = ''
  public subscriptions: { [id: string]: LudoSubscriber } = {}
  delayedActionsQueue: any[] = []
  subscriptionsOffCallBacks: any[] = []

  constructor() {
    TournamentLudoSubscriptionManager.myAuthId = store.getState().user.authUid;
  }

  public static getInstance(): TournamentLudoSubscriptionManager {
    if (!TournamentLudoSubscriptionManager.instance) {
      TournamentLudoSubscriptionManager.instance = new TournamentLudoSubscriptionManager();
    }
    return TournamentLudoSubscriptionManager.instance;
  }


  handleJoin(contest: any, { formatId, version }: any, rejoin?: boolean, callback?: any) {
    buyStarsLogService(CL_EVENT.PLAY_AGAIN_AUTO, {
      reason: 'Calling the Tourney Join API',
      contestId: contest?.id,
      contestName: contest?.name,
      contestType: contest?.type,
    })
    this.reset()
    LudoSubscriptionManager.getInstance().reset();
    store.dispatch(resetLudoGameState({rejoin}))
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
    const epochTime: number = await getData(this.getGamePath() + '/state/limit')
    if (epochTime) {
      const timeGap = epochTime - Date.now()
      store.dispatch(updateMatchmakingScreenTimerValue(Math.ceil(timeGap / 1000) * 1000)) // roundUpToNearest10000
    }
    const isClassicLudoValue: boolean = await getData(this.getGamePath() + rules + ludoConfig + isClassicLudo)
    store.dispatch(updateIsClassicLudoType({
      isClassicLudo: isClassicLudoValue,
    }));
  }

  async setUpInitialConfigData(gameId: string) {
    buyStarsLogService(CL_EVENT.GAME_STATE_UPDATED, {
      [CL_EVENT_KEY.GAME_ID]: gameId,
      reason: 'Setting Config data tourney in setUpInitialConfigData'
    })
    if (!gameId) {
      buyStarsLogService(CL_EVENT.JOIN_FAILED_POP_UP, {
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
          custom: true,
          reason: 'config is null in setUpInitialConfigData'
        })
        return
      }
      const numberOfTokens = config.tokensPerUserCount

      store.dispatch(updateTipsData({
        totalMoves: config.maxUsersMoves,
        totalWickets: numberOfTokens,
        homeRun: config.bonusRunsOnHome
      }))

      store.dispatch(updateThresholdScoreConfig({
        messageDelayBetween: config?.messageDelayBetween || 0,
        messageDisplayDuration: config?.messageDisplayDuration || 0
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

      buyStarsLogService(CL_EVENT.GAME_STARTED, {
        [CL_EVENT_KEY.GAME_ID]: gameId,
        reason: 'game config setup done in tourney setUpInitialConfigData'
      })
    } catch (error) {
      console.error('Error in setUpInitialConfigData:', error)
      const { contest, matchMakingId } = store.getState().ludo
      buyStarsLogService(CL_EVENT.JOIN_FAILED_POP_UP, {
        custom: true,
        reason: 'Error in setUpInitialConfigData' + error?.message,
      })
    }
  }

  async setUpInitialUsersData(gameId: string) {
    if(isEmpty(store.getState().ludo?.specialCells) || store.getState().ludo?.mainLineCellCount === 0){
      await this.setUpInitialConfigData(gameId)
    }

    buyStarsLogService(CL_EVENT.GAME_STATE_UPDATED, {
      [CL_EVENT_KEY.GAME_ID]: gameId,
      reason: 'Setting Users data tourney in setUpInitialUsersData'
    })
    if (!gameId) {
      buyStarsLogService(CL_EVENT.JOIN_FAILED_POP_UP, {
        custom: true,
        reason: 'gameId is null in setUpInitialUsersData'
      })
      return
    }

    let ludoConfigPath = this.getGamePath() + FIREBASE_RTDB_CONSTANTS.rules + FIREBASE_RTDB_CONSTANTS.ludoConfig
    const config: GameConfig = await getData(ludoConfigPath)

    try {
      if (!config) {
        buyStarsLogService(CL_EVENT.JOIN_FAILED_POP_UP, {
          custom: true,
          reason: 'config is null in setUpInitialUsersData'
        })
        return
      }

      const numberOfTokens = config.tokensPerUserCount
      const playerMoveTimeLimit = config.playerMoveTimeLimit

      let gameUsersPath = this.getGamePath() + FIREBASE_RTDB_CONSTANTS.gameUpdates + FIREBASE_RTDB_CONSTANTS.users
      const users: { [userId: string]: any } = await getData(gameUsersPath)

      const usersObject = users || {}
      const usersinGame: string[] = Object.keys(usersObject)
      let tokens: Ludo_Token[] = []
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
          userState: store.getState().ludo[PlayersPosition.bottom]?.state,
          usersInGame: JSON.stringify(usersinGame),
        })
        if(store.getState().ludo[PlayersPosition.bottom]?.state === User_Game_State.WAITING){
          for (let userId of usersinGame) {
            let userDataPath = this.getGamePath() + '/' + userId
            const userData: UserInterface = await getData(userDataPath)

            let userTokensPath = this.getGamePath() + FIREBASE_RTDB_CONSTANTS.tournamentGameplay + '/' + userId + FIREBASE_RTDB_CONSTANTS.tokens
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
           

            const isThisMe = userId === store.getState()?.user?.authUid;
            if (!isThisMe) continue; // Only process the current user
            const position = isThisMe ? PlayersPosition.bottom : PlayersPosition.top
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
                tokensReachedHome: 0,
                transferredPoints: 0
              }
            }))
            if (isThisMe) {
              await updateData(
                TournamentLudoSubscriptionManager.getInstance().getGamePath() + gameUpdates + FIREBASE_RTDB_CONSTANTS.users + '/' + userId, {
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
            }
          }
          const dummyPlayerConfig = config?.dummyTokens || {}

          const dummyTokens: Ludo_Token[] = dummyPlayerConfig.tokens.map((token, i: number) => {

            let mainLinePosition: number = 18 + (token.progress || 0);
            let cellName = 'Main_' + mainLinePosition;
            mainLinePosition = mainLinePosition % 32 || 32;
            cellName = 'Main_' + mainLinePosition;
            if ((token.progress || 0) > 30) {
              const homeLinePosition = (token.progress || 0) % 30;
              cellName = 'Home_2_' + homeLinePosition;
            }
              

             return {
              id: NumberStrings[i],
              cell: cellName,
              state: token?.state,
              isSelected: false,
              progress: token?.progress,
              tokenScore: token?.tokenScore
            }
          });
         
          store.dispatch(addUser({
            position: PlayersPosition.top,
            userGameData: {
              colour: dummyPlayerConfig?.color || 'RED',
              userId: "dummyTokens",
              tokens: dummyTokens,
              deltaRuns: 0,
              runs: 0,
              isWinner: false,
              winnings: null,
              connectivityState: User_Connectivity_State.CONNECTED,
              state: User_Game_State.PLAYING,
              turnsLeft: config.maxUsersMoves,
              timeBank: config.playerTimeBankTimeLimit,
              playerMoveTimeLimit: playerMoveTimeLimit,
              startMainLinePoistion: 18, // Default for second player, based on getStartCellNumbers
              tokensReachedHome: 0,
              transferredPoints: 0
            }
          }));
          buyStarsLogService(CL_EVENT.GAME_STARTED, {
            [CL_EVENT_KEY.GAME_ID]: gameId,
            reason: 'Dummy user data setup done in tourney setUpInitialUsersData',
            colour: dummyPlayerConfig.color,
            userId: "dummyTokens",
            state: User_Game_State.PLAYING,
            timeBank: config.playerTimeBankTimeLimit,
            tokens: JSON.stringify(dummyTokens),
          })
        }
        else{
          buyStarsLogService(CL_EVENT.JOIN_FAILED_POP_UP, {
            [CL_EVENT_KEY.GAME_ID]: gameId,
            custom: true,
            reason: 'users data in Game is not empty in setUpInitialUsersData'
          })
        }
      }
      else {
        buyStarsLogService(CL_EVENT.JOIN_FAILED_POP_UP, {
          custom: true,
          reason: 'usersinGame is empty in setUpInitialUsersData'
        })
      }
    } catch (error) {
      console.error('Error in setUpInitialUsersData:', error)
      const { contest, matchMakingId } = store.getState().ludo
      buyStarsLogService(CL_EVENT.JOIN_FAILED_POP_UP, {
        custom: true,
        reason: 'Error in setUpInitialUsersData' + error?.message,
      })
    }
  }

  writeDiceRolledValue(diceRollStatus: string | number) {
      updateData(this.getGamePath() , {
        [FIREBASE_RTDB_CONSTANTS.diceRollStatus.valueOf()]: diceRollStatus
      })
  }

  async moveToken(tokenNumber: number) {
    // this.writeDiceRolledValue(tokenNumber)
    let {tournamentCurrentTurn} = store.getState().ludo
    try{
      updateData(this.getGamePath() + FIREBASE_RTDB_CONSTANTS.tournamentGameplay + '/' + store.getState()?.user?.authUid + FIREBASE_RTDB_CONSTANTS.userTurn + '/' + tournamentCurrentTurn , {
        [FIREBASE_RTDB_CONSTANTS.move.valueOf()]: tokenNumber
      })
      store.dispatch(updateCurrentTurn("NA"))
    }catch(error){
      // Bugsnag.notify(error)
    }
  }

  subscribeGameEvent(nodePath: string) {
    switch (nodePath) {
      case game_state:
        return (value: Game_State) => {
          buyStarsLogService(CL_EVENT.DATA_RECEIVED, {
            [CL_EVENT_KEY.GAME_ID]: this.gameId,
            reason: 'Game State Updated',
            game_state: value,
          })
          if(value === Game_State.FINISHED){
            store.dispatch(updateCurrentTurn("NA"))
          }
          store.dispatch(updateGameState(value))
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

  subscribeDiceAndTokenValue(nodePath: string) {
    return (value: string | number) => {
      buyStarsLogService(CL_EVENT.DATA_RECEIVED, {
        [CL_EVENT_KEY.GAME_ID]: this.gameId,
        reason: 'Dice Roll Status Updated',
        diceRollStatus: value,
      })
      store.dispatch(updateIsDiceRolledValue(value))
    }
  }

  subscribeUserValue(nodePath: string, position: PlayersPosition) {
    switch (nodePath) {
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
            isTournament: true,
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
            position: position,
            score: value,
            isTournament: true,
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
            reason: 'Transferred Points Updated',
            position: position,
            transferredPoints: value,
            isTournament: true,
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
            reason: 'User State Updated',
            position: position,
            state: value,
            isTournament: true,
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
            position: position,
            turnsLeft: value,
            isTournament: true,
          })
          store.dispatch(updateUserTurnsLeft({
            position: position,
            turnsLeft: value
          }))
        }
      case move:
        return (value: string) => {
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
      case reaction:
        return (value: string) => {
          store.dispatch(updateUserReaction({
            position: position,
            reaction: value
          }))
        }

    }
  }

  subscribeTournamentCurrentTurn() {
    return (value: string) => {
      if (value) {
        if (value) {
          buyStarsLogService(CL_EVENT.DATA_RECEIVED, {
            [CL_EVENT_KEY.GAME_ID]: this.gameId,
            reason: 'Tournament Current Turn Updated',
            tournament_current_turn: value,
          })
          store.dispatch(updateTournamentCurrentTurn(value))
        }
      }
    };
  }

  subscribeUserTurn(userId: string | undefined, position: PlayersPosition) {
    return (value: { diceRollValue: number; extraRoll: boolean; turnEpochTimeLimit: number; timeBank: number }) => {
      if (value) {
        buyStarsLogService(CL_EVENT.DATA_RECEIVED, {
          [CL_EVENT_KEY.GAME_ID]: this.gameId,
          reason: 'Next turn data Updated',
          diceValue: value.diceRollValue,
          timeBank: value.timeBank,
          extraRoll: value.extraRoll,
          turnEpochTimeLimit: value.turnEpochTimeLimit,
          userId: userId,
        })
        if (value.diceRollValue !== undefined) {
          store.dispatch(updateDiceValue(value.diceRollValue))
          store.dispatch(updateCurrentTurn(userId))
        }
        if(value.timeBank !== undefined){
          store.dispatch(updateUserTimeBank({
            position: position,
            timeBank: value.timeBank
          }))
        }
        if (value.extraRoll !== undefined) {
          store.dispatch(updateUserExtraRoll({
            position: position,
            extraRoll: value.extraRoll
          }))
        }
        if (value.turnEpochTimeLimit !== undefined) {
          store.dispatch(updateTurnEpochTimeLimit({
            position: position,
            epochTimeLimit: value.turnEpochTimeLimit
          }))
        }
      }
    };
  }

  subscribeHighestScore() {
    return (value: TournamentHighestScore) => {
      if (value) {
        if (!isEmpty(value)) {
          store.dispatch(updateTournamentHighestScore(value))
        }
      }
    };
  }

  subscribeLiveMessagePriority() {
    return (value: number) => {
      store.dispatch(updateTournamentLiveMessagePriority(value))
    };
  }

  subscribeTokenValue(userId: string, nodePath: string, position: PlayersPosition, startMainLinePosition: number, index: number) {
    const pathPrefix = TournamentLudoSubscriptionManager.getInstance().getGamePath()
    switch (nodePath) {
      case progress:
        return (progress: number) => {
          buyStarsLogService(CL_EVENT.DATA_RECEIVED, {
            [CL_EVENT_KEY.GAME_ID]: this.gameId,
            reason: 'Token Progress Updated',
            position: position,
            progress: progress,
            index: index,
            isTournament: true,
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
            isTournament: true,
          })
          // BackgroundTimer.setInterval(() => {
          if (CellsManager.getInstance().animating){
            this.delayedActionsQueue.push(() => {
              store.dispatch(updateTokenState({
                position: position,
                index: index,
                tokenState: value
              }))
            })
          }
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
    const userSubscipriptionNode = [FIREBASE_RTDB_CONSTANTS.message]
    const tournamentGameplaySubscipriptionNode = [FIREBASE_RTDB_CONSTANTS.tournamentGameplay]
    const gameSubscipriptionNodes = [FIREBASE_RTDB_CONSTANTS.currentRound]
    const highScoreSubscipriptionNodes = [FIREBASE_RTDB_CONSTANTS.tournamentHighScore]
    const liveMessagePrioritySubscipriptionNodes = [FIREBASE_RTDB_CONSTANTS.liveMessagePriority]

    const pathPrefix = this.getGamePath()

    for (let leafNode of userSubscipriptionNode) {
      const path = pathPrefix + '/' + store.getState()?.user?.authUid + leafNode
      new LudoSubscriber(leafNode, path, this.subscribeUserValue(leafNode, PlayersPosition.bottom))
    }

    for (let leafNode of gameSubscipriptionNodes) {
      const path = pathPrefix + leafNode
      new LudoSubscriber(leafNode, path, this.subscribeGameEvent(leafNode))?.on()
    }

    for (let leafNode of tournamentGameplaySubscipriptionNode) {
      const path = pathPrefix + leafNode + '/' + store.getState()?.user?.authUid + FIREBASE_RTDB_CONSTANTS.tournamentCurrentTurn
      new LudoSubscriber(leafNode, path, this.subscribeTournamentCurrentTurn())?.on()
    }

    for (let leafNode of highScoreSubscipriptionNodes) {
      const path = cric_ludo + leafNode + '/' + store.getState()?.ludo?.tournamentInstanceId
      new LudoSubscriber(leafNode, path, this.subscribeHighestScore())?.on()
    }

    for (let leafNode of liveMessagePrioritySubscipriptionNodes) {
      const path = pathPrefix + leafNode
      new LudoSubscriber(leafNode, path, this.subscribeLiveMessagePriority())?.on()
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
      reason: 'Cric Ludo Tournament Subscription Reset'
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

    this.subscriptions = {}
    if (this.subscriptionsOffCallBacks.length) {
      this.subscriptionsOffCallBacks.forEach((callback) => {
        if (isFunction(callback)) callback()
      })
      this.subscriptionsOffCallBacks = []
    }
  }


  public getGamePath(): string {
    if (!this.gameId) {
      return ""
    }
    return cric_ludo + games + this.gameId;
  }
}

export default TournamentLudoSubscriptionManager;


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
  score,
  move,
  progress,
  legacyGameState,
  isClassicLudo,
  rules,
  ludoConfig,
  isWinner,
  gameUpdates,
  displayName,
  turnsLeft,
  transferredPoints,
  tokensReachedHome,
  winnings,
  missedChance,
  reaction,
  currentRound,
} = FIREBASE_RTDB_CONSTANTS


