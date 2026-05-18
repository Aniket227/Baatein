type CellCounts = {
  [key in 2 | 3 | 4]: {
    bigCells: number;
    smallCells: number;
  };
};

export const CellCountsPerPlayers: CellCounts = {
  2: {
    bigCells: 3,
    smallCells: 18
  },
  3: {
    bigCells: 0,
    smallCells: 18
  },
  4: {
    bigCells: 18,
    smallCells: 18
  }
}

export enum CellType {
  upperTallCell = 'upperTallCell',
  lowerTallCell = 'lowerTallCell',
  leftShortCell = 'leftShortCell',
  rightShortCell = 'rightShortCell',
}


export const NumberStrings: string[] = ["one", "two", "three", "four", "five", "six", "seven", "eight", "nine"]


export enum PlayersPosition {
  top = 'top',
  bottom = 'bottom',
  bottomLeft = 'bottomLeft',
  bottomRight = 'bottomRight',
  topLeft = 'topLeft',
  topRight = 'topRight'
}

export enum MessageTokenColours {
  TOKEN_RED = 'TOKEN_RED',
  TOKEN_BLUE = 'TOKEN_BLUE',
  TOKEN_GREEN = 'TOKEN_GREEN',
  TOKEN_YELLOW = 'TOKEN_YELLOW',
}


import { palette } from '../../../theme/palette';

export const BG_COLOR = {
  "RED": palette.ludoDarkRed,
  "BLUE": palette.ludoBlue,
  "GREEN": palette.ludoUserHomeGreen,
  "YELLOW": palette.ludoYellow
}

export const HOME_ARROW = {
  "RED": "CL_RED_ARROW",
  "BLUE": "CL_BLUE_ARROW",
  "GREEN": "CL_GREEN_ARROW",
  "YELLOW": "CL_YELLOW_ARROW"
}

export const BG_COLOR_LIGHT = {
  "RED": palette.ludoLightRed,
  "BLUE": palette.ludoLightBlue,
  "GREEN": palette.ludoLightGreen,
  "YELLOW": palette.ludoLightYellow
}

export const USER_ID_COLOR = {
  "RED": palette.ludoDarkRedBg,
  "BLUE": palette.ludoDarkBlue,
  "GREEN": palette.ludoDarkGreen,
  "YELLOW": palette.ludoDarkYellow
}

export const HOME_CELL_COLOR = {
  "RED": palette.ludoLightRed,
  "BLUE": palette.ludoLightBlue,
  "GREEN": palette.ludoLightGreen,
  "YELLOW": palette.ludoLightYellow
}

export enum CL_GAME_STATE {
  start = "start",
  initialized = "initialized",
  tableFilled = "table_filled",
  toss = "toss",
  powerplay = "powerplay",
  running = "running",
  finished= "finished",
  winningDisbursed = "winningDisbursed",
  abandoned = "abandoned",
  inningsChanged = "inningsChanged",
}