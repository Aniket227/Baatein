import { EmojiState } from "../../../../normal-tc/normal-tc-redux/reducers/emojisReducer/emoji-reducer";
import { PlayersPosition } from "../../../cric_ludo/constants/constants";
import { CLContest } from "../ludo-contests/action/cl-all-contests-action-types";
import { User_Connectivity_State } from "./ludo-types";
//import { AudioVolumeInfo, RemoteAudioState, UserInfo } from 'react-native-agora';


export const CL_USER_EMOJIS = 'userEmojis/fetch';
export interface Emoji {
    id: 'rofl' | 'celebrate' | 'commend' | 'upset' | 'cry' | 'furious' | 'annoyed' | 'speechless' | 'hurry';
    uri: string;
    text: string;
    type: 'positive' | 'negative' | 'neutral';
}

export enum User_Game_State {
    WAITING = 'WAITING',
    READY = 'READY',
    PLAYING = 'PLAYING',
    TIME_OVER = 'TIME_OVER',
    WICKETS_OUT = 'WICKETS_OUT'
}

export enum Token_Game_State {
    READY = 'READY',
    PLAYING = 'PLAYING',
    OUT = 'OUT',
    HOME = 'HOME'
}

export enum Game_State {
    INITIALISED = 'INITIALISED',
    READY = 'READY',
    RUNNING = 'RUNNING',
    PAUSED = 'PAUSED',
    WINNINGS_DISTRIBUTED = 'WINNINGS_DISTRIBUTED',
    FINISHED = 'FINISHED',
    ABANDONED = 'ABANDONED'
}
export type DICE_ROLL = 'DICE_ROLL'

export interface Ludo_Token {
    id: string;
    cell: string;
    state: Token_Game_State;
    progress: number;
    isSelected: boolean;
    tokenScore?: number;
}
export interface LudoUserGameState {
    userId: string;
    message: string;
    tokens: Ludo_Token[];
    colour: string;
    isWinner: boolean;
    winnings: number | null;
    turnEpochTimeLimit: number | null;
    hasCurrentTurn: boolean;
    displayName: string;
    runs: number;
    turnsLeft: number;
    missedChance: number;
    timeBank: number;
    state: User_Game_State;
    connectivityState: User_Connectivity_State;
    startMainLinePoistion: number;
    move?: string;
    tokensReachedHome: number;
    extraRoll: boolean;
    transferredPoints: number;
    deltaRuns: number;
    reaction: string;
}

export interface SpecialCells {
    [key: string]: string[];
}

export interface VoiceChatState {
    agoraEngine: any | null;
    isJoined: boolean;
    isMuted: boolean;
    isAudioEnabled: boolean;
    channelName: string | null;
    token: string | null;
    uid: number | null;
    remoteUsers: { [id: number]: any}//UserInfo };
    userAudioStates: { [id: number]: any}// RemoteAudioState };
    activeSpeakers: { [id: string]: any}//AudioVolumeInfo };
    isInitialized: boolean;
    callStatus: 'initialised' | 'waiting' | 'oncall' | 'disconnected';
}
export interface TournamentHighestScore {
    displayName: string,
    score: number,
    userId: string
}

export interface LudoGameState {
    tipsData: {
        totalMoves: number;
        totalWickets: number;
        homeRun: number
    } | null;
    emojis: EmojiState;
    timeBankLimit: number;
    currentRound: number;
    playerMoveTimeLimit: number;
    mainLineCellCount: number;
    homeLineCellCount: number;
    gameState: Game_State | null;
    legacyGameState: string | null;
    matchmakingScreenTimerValue: number | null;
    currentTurn: string | null;
    tournamentCurrentTurn: string | null;
    diceValue: number | null;
    prizePool: number | null;
    specialCells?: SpecialCells;
    matchMakingId: number | null;
    gameId: string | null;
    contest: CLContest | null;
    homeTokensLimit: number | null;
    [PlayersPosition.bottom]: LudoUserGameState | null;
    [PlayersPosition.top]: LudoUserGameState | null;
    [PlayersPosition.bottomLeft]: LudoUserGameState | null;
    [PlayersPosition.bottomRight]: LudoUserGameState | null;
    [PlayersPosition.topLeft]: LudoUserGameState | null;
    [PlayersPosition.topRight]: LudoUserGameState | null;
    gameRulesImages: { [key: string]: string[] };
    isClassicLudo: boolean;
    tournamentInstanceId: number;
    tournamentHighestScore: TournamentHighestScore;
    newHighScoreSet: boolean;
    entryFee: number;
    refundScoreThreshold: number;
    messageDelayBetween?: number;
    messageDisplayDuration?: number;
    liveMessagePriority: number;
    diceRollStatus: null | string | number;
}
