import { CreatorRank } from './redux/actions/ludo-live-contests/action/ludo-live-contests-action-types';
import { ImageConstants } from '../constants/image-constants';
import { palette } from '../theme/palette';

export const FIREBASE_RTDB_CONSTANTS = {
    cric_ludo: "/ludo-v1",
    games: "/games/",
    matchmaking: "/matchmaking/",
    diceRolls: "/diceRolls",
    extraRoll: "/extraRoll",
    message: "/message",
    ludo_type: "/ludoType",
    game_state: "/gameState",
    legacyGameState: "/gameUpdates/currentState",
    game_config: "/gameConfig",
    ludoConfig: "/ludoConfig",
    missedChanceLimit: "/missedChanceLimit",
    missedChance: "/missedChance",
    prizePoolPerUser: "/prizePoolPerUser",
    main_line_cell_count: "/mainLineCellCount",
    home_line_cell_count: "/homeLineCellCount",
    users_count: "/usersCount",
    tokensPerUserCount: "/tokensPerUserCount",
    turnEpochTimeLimit: "/turnEpochTimeLimit",
    tokensReadyAtGameStart: "/tokensReadyAtGameStart",
    isSelected: "/isSelected",
    progress_target_count: "/progressTargetCount",
    users_colour_codes: "/usersColourCodes",
    max_users_moves: "/maxUsersMoves",
    welcome_screen_time_limit: "/welcomeScreenTimeLimit",
    playerMoveTimeLimit: "/playerMoveTimeLimit",
    tokensReachedHome: "/tokensReachedHome",
    between_dice_rolls_time_limit: "/betweenDiceRollsTimeLimit",
    special_cell_types: "/specialCellTypes",
    cric_six: "/cricSix",
    cric_four: "/cricFour",
    cricTwo: "/cricTwo",
    cricThree: "/cricThree",
    cricOne: "/cricOne",
    cricStar: "/cricStar",
    cric_bowled: "/cricBowled",
    userA: "/userA",
    connectivity_state: "/connectivityState",
    id: "/id",
    state: "/state",
    start_cell_number: "/startCellNumber",
    score: "/score",
    transferredPoints: "/transferredPoints",
    time_bank: "/timeBank",
    player_time_bank_time_limit: "/playerTimeBankTimeLimit",
    move: "/move",
    tokens: "/tokens",
    token1: "/token1",
    progress: "/progress",
    main_line_position: "/mainLinePosition",
    home_line_position: "/homeLinePosition",
    token_id: "/{tokenId}",
    user_id: "/{userId}",
    game_id: "/{gameId}",
    users: "/users",
    game_events: "/gameEvents",
    dice_roll: "/diceRollValue",
    turn: "/turn",
    turns_left: "/turnsLeft",
    live_game: "Live Game:",
    game_winners: "/gameWinners",
    rules: "/rules",
    isWinner: "/isWinner",
    gameUpdates: '/gameUpdates',
    winnings: "/winnings",
    turnsLeft: "/turnsLeft",
    displayName: "/displayName",
    gameConfig: "/config",
    homeTokensLimit: "/homeTokensLimit",
    ludoVersion: "/ludoVersion",
    isClassicLudo: "/isClassicLudo",
    reaction: "/reaction",
    currentRound: "/currentRound",
    currentState: "/currentState",
    tournamentGameplay: "/tournamentGameplay",
    userTurn: "/userTurn",
    tournamentHighScore: "/tournamentHighScore",
    tournament_instance_id: "{tournamentInstanceId}",
    liveMessagePriority: "/liveMessagePriority",
    tournamentCurrentTurn: "/tournamentCurrentTurn",
    diceRollStatus: "/diceRollStatus",
    summary: "/summary",
    reply: "/reply",
    replies: "/replies",
    sender: "/sender"
}

export const LudoVersion = 101;

export const CREATOR_RANK_DISPLAY = {
    new: 'New Star',
    rising: 'Rising Star',
    super: 'Super Star'
} as const;


export const CREATOR_RANK_GRADIENT_COLORS = {
    new: palette.ludoCreatorNew,
    rising: palette.ludoCreatorRising,
    super: palette.ludoCreatorSuper
} as const;

export const CREATOR_RANK_SLAB_IMAGES = {
    new: ImageConstants.LL_NEW_SLAB,
    rising: ImageConstants.LL_RISING_SLAB,
    super: ImageConstants.LL_SUPER_SLAB
} as const;

/**
 * Get the display text for a creator rank
 * @param rank - The creator rank enum value
 * @returns The display text for the rank
 */
export const getCreatorRankDisplay = (rank: CreatorRank): string => {
    return CREATOR_RANK_DISPLAY[rank] || CREATOR_RANK_DISPLAY.new;
};

/**
 * Get the gradient color for a creator rank
 * @param rank - The creator rank enum value
 * @returns The gradient color for the rank
 */
export const getCreatorRankGradientColor = (rank: CreatorRank): string => {
    return CREATOR_RANK_GRADIENT_COLORS[rank] || CREATOR_RANK_GRADIENT_COLORS.new;
};

/**
 * Get the slab image for a creator rank
 * @param rank - The creator rank enum value
 * @returns The slab image for the rank
 */
export const getCreatorRankSlabImage = (rank: CreatorRank): any => {
    return CREATOR_RANK_SLAB_IMAGES[rank] || CREATOR_RANK_SLAB_IMAGES.new;
};