export enum HC_GAME_STATE {
  start = "start",
  initialized = "initialized",
  tableFilled = "table_filled",
  toss = "toss",
  powerplay = "powerplay",
  running = "running",
  finished= "finished",
  winningDisbursed = "winningsDisbursed",
  abandoned = "abandoned",
  inningsChanged = "inningsChanged",
}

export enum HC_ROUND_STATE {
  new_round,
  user_submitting,
  user_submitted,
  opponent_submitted,
  waiting_for_results,
  results
}

export enum GameStateEnum {
  start = 0,
  initialized = 1,
  table_filled = 2,
  toss = 3,
  powerplay = 4,
  running = 5,
  finished = 6,
  winningDisbursed = 7,
  abandoned = 8
} 