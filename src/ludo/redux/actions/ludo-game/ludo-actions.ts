import { PlayersPosition } from "../../../cric_ludo/constants/constants";
import {
    CL_USER_EMOJIS,
    Emoji,
    Game_State,
    LudoGameState,
    Token_Game_State,
    TournamentHighestScore,
    User_Game_State,
} from "./ludo-actions-types";
import { User_Connectivity_State } from "./ludo-types";
import { createAsyncThunk } from '@reduxjs/toolkit';
import SoundManager, { CricLudoSounds } from '../../../../ludo/cric_ludo/ludo-sound-manager';
import { fetchFirestoreData } from '../../../../utils/firestore-utility';
import { isEmpty } from "lodash";
import { buyStarsLogService, CL_EVENT_KEY } from "../../../../services/analyticsService";
import { CellsManager } from "../../../cric_ludo/cric-ludo-gameplay-scene/ludo-cells-manager";
import { CL_EVENT } from "../../../../services/analyticsService/cric-ludo-event-constants";

export default {
    updateTipsData: (state: LudoGameState, { payload }: {
        payload: {
            totalMoves: number;
            totalWickets: number;
            homeRun: number
        }
    }) => {
        state.tipsData = payload;
    },
    updateGameState: (state: LudoGameState, { payload }: { payload: Game_State }) => {
        state.gameState = payload;
    },
    updateLegacyGameState: (state: LudoGameState, { payload }: { payload: string }) => {
        state.legacyGameState = payload;
    },
    updateCurrentRound: (state: LudoGameState, { payload }: { payload: number }) => {
        state.currentRound = payload;
    },
    updateMatchmakingScreenTimerValue: (state: LudoGameState, { payload }: { payload: number }) => {
        state.matchmakingScreenTimerValue = payload;
    },
    updateGameId: (state: LudoGameState, { payload }: { payload: string }) => {
        state.gameId = payload;
    },
    updatePlayerMoveTimeLimit: (state: LudoGameState, { payload }: { payload: number }) => {
        state.playerMoveTimeLimit = payload;
    },
    updateTimeBankLimit: (state: LudoGameState, { payload }: { payload: number }) => {
        state.timeBankLimit = payload;
    },
    updateCurrentTurn: (state: LudoGameState, { payload }: { payload: string }) => {
        state.currentTurn = payload;
    },
    updateIsDiceRolledValue: (state: LudoGameState, { payload }: { payload: string | number }) => {
        state.diceRollStatus = payload;
    },
    updateTournamentCurrentTurn: (state: LudoGameState, { payload }: { payload: string }) => {
        state.tournamentCurrentTurn = payload;
    },
    updateDiceValue: (state: LudoGameState, { payload }: { payload: number }) => {
        state.diceValue = payload;
    },
    updateTournamentHighestScore: (state: LudoGameState, { payload }: { payload: TournamentHighestScore }) => {
        if (state.tournamentHighestScore.score > 0 && state.tournamentHighestScore.score > payload.score) {
            state.newHighScoreSet = true
        }
        state.tournamentHighestScore = payload;
    },
    updateTournamentLiveMessagePriority: (state: LudoGameState, { payload }: { payload: number }) => {
        state.liveMessagePriority = payload;
    },
    updateThresholdScoreConfig: (state: LudoGameState, { payload }: { payload: { messageDelayBetween: number, messageDisplayDuration: number } }) => {
        state.messageDelayBetween = payload.messageDelayBetween;
        state.messageDisplayDuration = payload.messageDisplayDuration
    },
    resetMatchmakingId: (state: LudoGameState) => {
        state.matchMakingId = null;
    },
    addUser: (state: LudoGameState, { payload }: { payload: { position: PlayersPosition, userGameData: any } }) => {
        const { position, userGameData } = payload;
        state[position] = userGameData
    },
    updateTokenState: (state: LudoGameState, { payload }: { payload: { position: PlayersPosition, tokenState: Token_Game_State, index: number } }) => {
        const { position, index, tokenState } = payload;
        if (state[position]) {
            state[position].tokens[index].state = tokenState
        }
    },
    updateTokenPosition: (state: LudoGameState, { payload }: { payload: { position: PlayersPosition, index: number, cellName: string, progress: number } }) => {
        const { position, index, cellName, progress } = payload;
        if (state[position] && state[position].tokens[index]) {
            state[position].tokens[index].cell = cellName
            state[position].tokens[index].progress = progress
        }
    },
    updateTokensReachedHome: (state: LudoGameState, { payload }: { payload: { position: PlayersPosition, tokensReachedHome: number } }) => {
        const { position, tokensReachedHome } = payload;
        if (state[position]) {
            state[position].tokensReachedHome = tokensReachedHome
        }
    },
    updateTokenIsSelected: (state: LudoGameState, { payload }: { payload: { position: PlayersPosition, isSelected: boolean, index: number } }) => {
        const { position, index, isSelected } = payload;
        if (state[position]) {
            state[position].tokens[index].isSelected = isSelected
        }
    },
    updateUserRuns: (state: LudoGameState, { payload }: { payload: { position: PlayersPosition, runs: number } }) => {
        const { position, runs } = payload;
        if (state[position]) {
            state[position].deltaRuns = runs - state[position].runs
            state[position].runs = runs
            if (state.isClassicLudo && runs < state[position].runs) {
                SoundManager.getInstance().playSound(CricLudoSounds.token_kill)
            }
        }
    },
    updateUserTransferredPoints: (state: LudoGameState, { payload }: { payload: { position: PlayersPosition, transferredPoints: number } }) => {
        const { position, transferredPoints } = payload;
        if (state[position]) {
            state[position].transferredPoints = transferredPoints
        }
    },
    updateUserMessage: (state: LudoGameState, { payload }: { payload: { position: PlayersPosition, message: string } }) => {
        const { position, message } = payload;
        if (state[position]) {
            state[position].message = message
        }
    },
    updateUserExtraRoll: (state: LudoGameState, { payload }: { payload: { position: PlayersPosition, extraRoll: boolean } }) => {
        const { position, extraRoll } = payload;
        if (state[position]) {
            state[position].extraRoll = extraRoll
        }
    },
    updateUserIsWinner: (state: LudoGameState, { payload }: { payload: { position: PlayersPosition, isWinner: boolean } }) => {
        const { position, isWinner } = payload;
        if (state[position]) {
            state[position].isWinner = isWinner
        }
    },
    updateUserWinnings: (state: LudoGameState, { payload }: { payload: { position: PlayersPosition, winnings: number } }) => {
        const { position, winnings } = payload;
        if (state[position]) {
            state[position].winnings = isNaN(winnings) ? null : winnings
            state[position].isWinner = !!winnings
        }
    },
    updateUserState: (state: LudoGameState, { payload }: { payload: { position: PlayersPosition, userState: User_Game_State } }) => {
        const { position, userState } = payload;
        if (state[position]) {
            state[position].state = userState
        }
    },
    updateUserConnectivityState: (state: LudoGameState, { payload }: { payload: { position: PlayersPosition, connectivityState: User_Connectivity_State } }) => {
        const { position, connectivityState } = payload;
        if (state[position]) {
            state[position].connectivityState = connectivityState
        }

    },
    updateUserTurnsLeft: (state: LudoGameState, { payload }: { payload: { position: PlayersPosition, turnsLeft: number } }) => {
        const { position, turnsLeft } = payload;
        if (state[position]) {
            state[position].turnsLeft = turnsLeft
        }
    },
    updateUserReaction: (state: LudoGameState, { payload }: { payload: { position: PlayersPosition, reaction: string } }) => {
        const { position, reaction } = payload;
        if (state[position]) {
            state[position].reaction = reaction
        }
    },
    updateUserDisplayName: (state: LudoGameState, { payload }: { payload: { position: PlayersPosition, displayName: string } }) => {
        const { position, displayName } = payload;
        if (state[position]) {
            state[position].displayName = displayName
        }
    },
    updateUserTimeBank: (state: LudoGameState, { payload }: { payload: { position: PlayersPosition, timeBank: number } }) => {
        const { position, timeBank } = payload;
        if (state[position]) {
            state[position].timeBank = timeBank
        }
    },
    updateSpecialCells: (state: LudoGameState, { payload }: { payload: { positions: string[], cellType: string } }) => {
        const { cellType, positions } = payload;
        if (!state.specialCells) {
            state.specialCells = {};
        }
        state.specialCells[cellType] = positions;
    },
    updateHomeTokensLimit: (state: LudoGameState, { payload }: { payload: { homeTokensLimit: number } }) => {
        const { homeTokensLimit } = payload;
        if (!state.homeTokensLimit) {
            state.homeTokensLimit = 6;
        }
        state.homeTokensLimit = homeTokensLimit;
    },
    updateIsClassicLudoType: (state: LudoGameState, { payload }: { payload: { isClassicLudo: boolean } }) => {
        const { isClassicLudo } = payload;
        if (!state.isClassicLudo) {
            state.isClassicLudo = false;
        }
        state.isClassicLudo = isClassicLudo;
    },
    updateCellCounts: (state: LudoGameState, { payload }: { payload: { mainLineCellCount: number, homeLineCellCount: number } }) => {
        const { mainLineCellCount, homeLineCellCount } = payload;
        state.mainLineCellCount = mainLineCellCount;
        state.homeLineCellCount = homeLineCellCount;
    },
    updateMissedChances: (state: LudoGameState, { payload }: { payload: { position: PlayersPosition, missedChances: number } }) => {
        const { position, missedChances } = payload;
        if (state[position]) {
            state[position].missedChance = missedChances
        }
    },
    updateTurnEpochTimeLimit: (state: LudoGameState, { payload }: { payload: { position: PlayersPosition, epochTimeLimit: number } }) => {
        const { position, epochTimeLimit } = payload;
        if (state[position]) {
            state[position].turnEpochTimeLimit = epochTimeLimit
        }
    },
    updateUserMove: (state: LudoGameState, { payload }: { payload: { position: PlayersPosition, move: string } }) => {
        const { position, move } = payload;
        if (state[position]) {
            state[position].move = move
        }
    },
    updateGameRuleImages: (state: LudoGameState, { payload }: { payload: { [key: string]: string[] } }) => {
        state.gameRulesImages = payload;
    },

    resetCLUserReactions: (state: LudoGameState, { payload }: { payload: { position: PlayersPosition, reaction: string } }) => {
        const { position, reaction } = payload;
        if (state[position]) {
            state[position].reaction = reaction
        }
    },
    resetLudoGameState: (state: LudoGameState, { payload }: { payload: { rejoin?: boolean } }) => {
        buyStarsLogService(CL_EVENT.DECK_REFRESHED, {
            [CL_EVENT_KEY.GAME_ID]: state.gameId,
            reason: 'Cric Ludo Store State Reset'
        })
        if (!payload?.rejoin) {
            CellsManager.resetInstance()
        }
        state.tipsData = null
        state.gameState = null
        state.mainLineCellCount = 0
        state.homeLineCellCount = 0
        state.matchmakingScreenTimerValue = null
        state.playerMoveTimeLimit = 0
        state.matchMakingId = null
        state.gameId = null
        state.currentTurn = null
        state.tournamentCurrentTurn = null
        state.diceValue = null
        state.prizePool = null
        state.contest = null
        state.homeTokensLimit = 6
        state[PlayersPosition.bottom] = {
            runs: 0,
            turnsLeft: 0,
            missedChance: 0,
            timeBank: 0,
            state: User_Game_State.WAITING,
            connectivityState: User_Connectivity_State.DISCONNECTED,
            startMainLinePoistion: 0,
            tokensReachedHome: 0,
            extraRoll: false,
            transferredPoints: 0,
            deltaRuns: 0,
            reaction: '',
            userId: '',
            message: '',
            tokens: [],
            colour: '',
            isWinner: false,
            winnings: null,
            turnEpochTimeLimit: null,
            hasCurrentTurn: false,
            displayName: '',
            move: '',
        }
        state[PlayersPosition.top] = {
            runs: 0,
            turnsLeft: 0,
            missedChance: 0,
            timeBank: 0,
            state: User_Game_State.WAITING,
            connectivityState: User_Connectivity_State.DISCONNECTED,
            startMainLinePoistion: 0,
            tokensReachedHome: 0,
            extraRoll: false,
            transferredPoints: 0,
            deltaRuns: 0,
            reaction: '',
            userId: '',
            message: '',
            tokens: [],
            colour: '',
            isWinner: false,
            winnings: null,
            turnEpochTimeLimit: null,
            hasCurrentTurn: false,
            displayName: '',
            move: '',
        }
        state[PlayersPosition.bottomLeft] = null
        state[PlayersPosition.bottomRight] = null
        state[PlayersPosition.topLeft] = null
        state[PlayersPosition.topRight] = null
        state.gameRulesImages = {}
        state.isClassicLudo = false
        state.specialCells = {}
        state.currentRound = 0
        state.legacyGameState = 'navigatedToGameplay'
        state.tournamentHighestScore = {
            displayName: '',
            score: 0,
            userId: ''
        }
        state.newHighScoreSet = false
        state.entryFee = 0
        state.refundScoreThreshold = 0
        state.messageDelayBetween = 0
        state.messageDisplayDuration = 0
        state.liveMessagePriority = 0
        state.diceRollStatus = null
        // state.tokenSelected = -1
    }
}
// Define your action type constant

export const getUserInteractionsAction = createAsyncThunk(CL_USER_EMOJIS, async (_, { rejectWithValue }) => {  // Add rejectWithValue
    try {
        return await getImagesForUserInteractions();
    } catch (error) {
        return rejectWithValue("Failed to fetch emojis"); // Handle errors and send a reject value.
    }
});

const getImagesForUserInteractions: () => Promise<Emoji[]> = async () => {
    const allEmojies = await fetchFirestoreData('configs', 'userGameReactions');
    let emojis: Emoji[] = []
    if (!isEmpty(allEmojies) && allEmojies?.emojis != undefined) {
        emojis = allEmojies?.emojis
    };
    return emojis
}