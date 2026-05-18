import { createSlice } from '@reduxjs/toolkit';
import { Emoji, LudoGameState } from './ludo-actions-types';
import actions, { getUserInteractionsAction } from './ludo-actions';
import { chatWithLudoJoinContest } from '../ludo-contests/action/cl-all-contests-action';
import { CLContest } from '../ludo-contests/action/cl-all-contests-action-types';
import { PlayersPosition } from '../../../cric_ludo/constants/constants';
import { isEmpty } from 'lodash';
import FastImage from '@d11/react-native-fast-image';

export const InitialLudoGameState: LudoGameState = {
  tipsData: null,
  gameState: null,
  legacyGameState: 'navigatedToGameplay',
  mainLineCellCount: 0,
  homeLineCellCount: 0,
  matchmakingScreenTimerValue: null,
  playerMoveTimeLimit: 0,
  timeBankLimit: 0,
  currentRound: 0,
  matchMakingId: null,
  gameId: null,
  currentTurn: null,
  tournamentCurrentTurn: null,
  diceRollStatus: null,
  diceValue: null,
  prizePool: null,
  contest: null,
  homeTokensLimit: 6,
  [PlayersPosition.bottom]: null,
  [PlayersPosition.top]: null,
  [PlayersPosition.bottomLeft]: null,
  [PlayersPosition.bottomRight]: null,
  [PlayersPosition.topLeft]: null,
  [PlayersPosition.topRight]: null,
  gameRulesImages: {},
  isClassicLudo: false,
  emojis: {
    reactions: [],
    showSelector: false
  },
  tournamentInstanceId: 0,
  tournamentHighestScore: {
    displayName: "",
    score: 0,
    userId: ""
  },
  newHighScoreSet: false,
  entryFee: 0,
  refundScoreThreshold: 0,
  messageDisplayDuration: 0,
  messageDelayBetween: 0,
  liveMessagePriority: -1
};

export const ludoSlice = createSlice({
  name: 'ludo',
  initialState: InitialLudoGameState,
  reducers: {
    ...actions
  },
  extraReducers: (builder) => {
    builder.addCase(chatWithLudoJoinContest.fulfilled, (state: LudoGameState, { payload }: { payload: { contest: CLContest; referenceId: number; } }) => {
      state.matchMakingId = payload.referenceId
      // state.contest = payload?.contest
      state.contest = { isTournament:false , thresholdRefundAmount:0}
      state.prizePool = payload?.contest?.isTournament ? payload?.contest?.tournamentPrizePool : payload?.contest?.prizePoolPerUser * payload?.contest?.size
      state.tournamentInstanceId = payload?.contest?.tournamentInstanceId
      state.entryFee = payload?.contest?.entryFee
      state.refundScoreThreshold = payload?.contest?.refundScoreThreshold || 0
    })
    builder.addCase(getUserInteractionsAction.fulfilled, (state: LudoGameState, { payload }: { payload: Emoji[] }) => {
      if (!isEmpty(payload)) {
        CacheUserInteractionImages(payload);
      }
      state.emojis.reactions = payload;
    })
  }
});

const CacheUserInteractionImages = async (emojiData: Emoji[]) => {
  if (emojiData?.length) {
    FastImage.preload(emojiData.map(emoji => ({
      uri: emoji.uri
    })))
  }
}

export const {
  updateGameId,
  updateGameState,
  addUser,
  updateTokenState,
  updateTokenIsSelected,
  updateTokenPosition,
  updateUserRuns,
  updateUserTransferredPoints,
  updateUserMessage,
  updateUserIsWinner,
  updateUserWinnings,
  updateUserConnectivityState,
  updateUserDisplayName,
  updateUserState,
  updateMissedChances,
  updateTurnEpochTimeLimit,
  updateMatchmakingScreenTimerValue,
  updateUserTurnsLeft,
  updateUserTimeBank,
  updateSpecialCells,
  updateTimeBankLimit,
  updateHomeTokensLimit,
  updateCellCounts,
  updateCurrentTurn,
  updateIsDiceRolledValue,
  updateTournamentCurrentTurn,
  updateDiceValue,
  updateLegacyGameState,
  resetLudoGameState,
  resetMatchmakingId,
  updatePlayerMoveTimeLimit,
  updateUserMove,
  updateTipsData,
  updateTokensReachedHome,
  updateUserExtraRoll,
  updateGameRuleImages,
  updateIsClassicLudoType,
  updateUserReaction,
  resetCLUserReactions,
  updateCurrentRound,
  updateTournamentHighestScore,
  updateThresholdScoreConfig,
  updateTournamentLiveMessagePriority,
} = ludoSlice.actions;