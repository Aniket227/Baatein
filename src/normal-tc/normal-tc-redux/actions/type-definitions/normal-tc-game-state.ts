import { Winnings } from "../../../service/dataAccessorService";
import { UserRoundMoveScore } from "../normal-tc-game-live-data/normal-tc-realtime-game-data-action-types";

export enum GameState {
    start = "start",
    initialized = "initialized",
    tableFilled = "table_filled",
    captainSelection = "captain_selection",
    captainSelected = "captain_selected",
    running = "running",
    finished = "finished",
    winningDisbursed = "winningsDisbursed",
    abandoned = "abandoned"
}

export enum GameStateEnum {
    start = 0,
    initialized = 1,
    table_filled = 2,
    captain_selection = 3,
    captain_selected = 4,
    running = 5,
    finished = 6,
    winningDisbursed = 7,
    abandoned = 8
}

export enum PlayerType {
    gold = "GOLD",
    silver = "SILVER",
    bronze = "BRONZE"
}

export enum UserPosition {
    left = 'left',
    right = 'right',
}

export interface User {
    userId: string;
    displayName: string;
    score: number;
    players: {};
    limit: number;
}

export enum ROUND_STATE {
    EMPTY = "EMPTY",
    NEW_ROUND = "NEW_ROUND",
    PLAYERS_REVEALED = "PLAYERS_REVEALED",
    SUBMISSION_MADE = "SUBMISSION_MADE",
    WINNER_DECLARED = "WINNER_DECLARED",
    WINNER_DECLARED_LEFT = "WINNER_DECLARED_LEFT",
    WINNER_DECLARED_RIGHT = "WINNER_DECLARED_RIGHT"
}

export interface GameLiveData {
    gameState: string;
    currentRound: string;
    nextCardType: string,
    currentRoundState: ROUND_STATE;
    winner1: string;
    winner2: string;
    users: {
        [key in UserPosition]?: User | null
    };
    reactions: {
        [userId: string]: string
    };
    leftUserRoundMoveScore: UserRoundMoveScore | undefined;
    rightUserRoundMoveScore: UserRoundMoveScore | undefined;
    winnings: Winnings | undefined;
    missedChances: Winnings;
    limit: number;
}