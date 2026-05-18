import { DICE_ROLL, Game_State, Ludo_Token, User_Game_State } from "./ludo-actions-types";

export interface GameConfig {
    bonusRunsOnHome: number;
    startCellsOnMainLine: number[];
    mainLineCellCount: number;
    homeLineCellCount: number;
    usersCount: number;
    tokensPerUserCount: number;
    tokensReadyAtGameStart: number;
    progressTargetCount: number;
    usersColourCodes: string[];
    maxUsersMoves: number;
    welcomeScreenTimeLimit: number;
    playerTimeBankTimeLimit: number;
    playerMoveTimeLimit: number;
    betweenDiceRollsTimeLimit: number;
    specialCellTypes: {
        cricSix: string[];
        cricFour: string[];
        cricTwo: string[]
        cricBowled: string[];
        cricStar: string[];
        cricOne: string[];
        cricThree: string[]
    };
    homeTokensLimit: number;
    isClassicLudo: boolean;
    isTournament: boolean,
    dummyTokens: any,
    messageDelayBetween?: number,
    messageDisplayDuration?: number
}


export interface UserInterface {
    connectivityState: User_Connectivity_State;
    id: string;
    state: User_Game_State;
    startCellNumber: number;
    turnsLeft: number;
    color: string;
    displayName: string;
    score: number;
    timeBank: number;
    move: number | DICE_ROLL;
    tokens: { [name: string]: Ludo_Token }
}
export type User = { [userId: string]: UserInterface }

// export interface Ludo_Token {
//     id: string;
//     cell: string;
//     state: Token_Game_State;
//     isSelected: boolean;
// }

export interface GameEvents {
    diceRollValue: number;
    turn: string;
}


export enum User_Connectivity_State {
    CONNECTED = 'CONNECTED',
    DISCONNECTED = 'DISCONNECTED'
}

// export enum User_Game_State {
//     WAITING = 'WAITING',
//     READY = 'READY',
//     PLAYING = 'PLAYING'
// }

// export enum Token_Game_State {
//     READY = 'READY',
//     PLAYING = 'PLAYING',
//     OUT = 'OUT',
//     HOME = 'HOME'
// }


// export enum Game_State {
//     INITIALISED = 'INITIALISED',
//     RUNNING = 'RUNNING',
//     PAUSED = 'PAUSED',
//     WINNINGS_DISTRIBUTED = 'WINNINGS_DISTRIBUTED',
//     FINISHED = 'FINISHED',
// }

interface rules {
    ludoConfig: GameConfig;
}

export interface Game {
    gameState: Game_State;
    gameConfig: GameConfig;
    rules: rules
    users: string[];
    gameEvents: GameEvents;
    gameWinners: {};
    gameUpdates: { users: { [userId: string]: any } };
}

export type LudoGame = Game & User