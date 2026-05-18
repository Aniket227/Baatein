import NetInfo from '@react-native-community/netinfo';
import { CLContest } from '../../ludo/redux/actions/ludo-contests/action/cl-all-contests-action-types';

export const CL_EVENT_KEY = {
  SCREEN: 'Screen',
  NODE_ADRESS: 'Node Adress',
  TYPE: 'Type',
  TIME: 'Time',
  VALUE: 'Dice Roll Value',
  TOKEN_ID: 'TOKEN_ID',
  TOKEN_COLOR: 'TOKEN_COLOR',
  TOKEN_PROGRESS: 'TOKEN_PROGRESS',
  TOKEN_INITIAL_POSITION: 'TOKEN_INITIAL_POSITION',
  TOKEN_FINAL_POSITION: 'TOKEN_FINAL_POSITION',
  GAME_ID: 'Game Id',
  USER_ID: 'User Id',
  USER_COLOUR: "User Colour",
  CONTEST_ID: 'Contest Id',
  CONTEST_FORMAT_ID: 'Contest Format Id',
  DECK_VERSION_ID: 'Deck Version Id',
  CONTEST_CATEGORY_ID: 'Contest Category Id',
  PRIZE_POOL: 'Prize Pool',
  MIN_ENTRY_FEES: 'Min Entry Fees',
  APPROX_ENTRY_FEES: 'Approx Entry Fees',
  ENTRY_FEES: 'Entry Fees',
  WAIT_TIMER: 'Wait timer',
  MISSED_CHANCE_NO: 'Missed Chance Number',
  TABLE_SIZE: 'Table Size',
  TABLE_PLAYER_COUNT: 'Table Player Count',
  CONNECTIVITY_STATUS: 'Connectivity Status',
  CONNECTIVITY: 'Connectivity',
  GAME_STAGE: 'Game Stage',
  ROUND_NUMBER: 'Round Number',
  ROUND_TIMER: 'Round Timer',
  WINNING_USER: 'Winning User',
  WINNING_PLAYER_SCORE: 'Winning Player Score',
  WINNING_PLAYER_WINNINGS: 'Winning Player Winnings',
  REJOIN_LIMIT: 'Rejoin Limit',
  CURRENT_TIME: 'Current Time',
  TIME_LEFT: 'Time Left',
  ERROR: 'Error',
  REASON: 'Reason',
  CONNECTIVITY_CHANGE: "CONNECTIVITY_CHANGE",
  STAT_SELECTED: 'STAT_SELECTED',
  GAME_STATE_UPDATED: "TCV4 Game State Updated",

  CAPTAIN_PAGE_LOADED: 'Captain Page Loaded',
  CALCULATED_PRIZE_POOL: 'Calculated Prize Pool'
};

export const CL_EVENT = {
  Missed_chance: 'Missed Chance',
  CRIC_LUDO_HOME_VISITED: 'Cric Ludo Lobby Screen Visted',
  CRIC_LUDO_MY_CONTESTS_SCREEN_VISITED: 'Cric Ludo My Contests Screen Visted',
  SUBSCRIBER_ADDED: "SUBSCRIBER_ADDED",
  SUBSCRIBER_REMOVED: "SUBSCRIBER_REMVOED",
  DICE_ROLLED: "DICE_ROLLED",
  DICE_ROLL_VALUE: "DICE_ROLL_VALUE",
  TOKEN_PRESSED: "TOKEN_PRESSED",
  TOKEN_KILLED: "TOKEN_GOT_KILLED",
  TOKEN_REACHED_HOME: "TOKEN_REACHED_HOME",
  DATA_RECEIVED: "DATA_RECEIVED",
  GET_DATA: "GET_DATA",
  GET_DATA_SUCCESS: "GET_DATA_SUCCESS",
  GAME_STATE_UPDATED: "Cric Ludo Game State Updated",
  CONNECTIVITY_CHANGE: "CONNECTIVITY_CHANGE",
  HOME_VISITED: 'Cric Ludo Home Visted',
  JOIN_BUTTON_CLICK: 'Cric Ludo Join Button Clicked',
  CONTEST_CARD_CLICK: 'Cric Ludo Contest Card Clicked',
  TOURNEY_FIRST_TIME_CONFIRM_CLICK: 'Cric Ludo Tourney First Time Popup Join Confirmation Clicked',
  TOURNEY_CONFIRM_CLICK: 'Cric Ludo Tourney Join Confirmation Clicked',
  TOURNEY_CONTEST_CARD_CLICK: 'Cric Ludo Tourney Contest Card Clicked',
  TOURNEY_LEADERBOARD_CLICK: 'Tourney View Leaderboard Clicked',
  TOURNEY_MY_CONTEST_JOIN_CLICK: 'Cric Ludo Pay & Join Clicked Through My Contest',
  TOURNEY_MY_CONTEST_LOW_BALANCE_POPUP: 'Cric Ludo My Contest Join Low Balance Popup',
  POPUP_JOIN_BOTTON_CLICK: 'Cric Ludo Confirmation Popup Join Button Clicked',
  PAY_AND_JOIN_CLICKED: 'Cric Ludo Pay & Join Clicked',
  TABLE_ASSIGNED: 'Cric Ludo Table Assigned',
  PLAYER_MATCHED: 'Cric Ludo Player Matched',
  QUIT_SHOWN: 'Cric Ludo Quit Pop up shown',
  DONT_QUIT_CLICK: 'Cric Ludo Dont Quit Clicked',
  QUIT_CLICK: 'Cric Ludo Quit Clicked',
  GAME_STARTED: 'Cric Ludo Game Started',
  ROUND_STARTED: 'Cric Ludo Round Started',
  PLAYER_SUBMITTED: 'Cric Ludo Player Submitted',
  ROUND_WINNER_DECLARED: 'Cric Ludo Round Winner Declared',
  GAME_END: 'Cric Ludo Game End',
  REGOIN_CLICKED: 'Cric Ludo Rejoin clicked',
  UPSELL_JOIN_CLICKED: 'Cric Ludo Upsell Join clicked',
  TC_EDIT_TEAM: 'REJOIN Low Balance',
  TC_EXIT_TO_LOBBY_FROM_WINNER_SCREEN: 'Cric Ludo Exit to Lobby From Winner Screen',
  TC_EXIT_IN_BETWEEN_GAME: 'Cric Ludo Exit to Lobby in between the game',
  DISCONNECTED_POP_UP: 'Cric Ludo Disconnected Pop Up',
  RECONNECTING_POP_UP: 'Cric Ludo Reconnecting Pop Up',
  RECONNECTED_POP_UP: 'Reconnected Pop Up',
  ABANDONED_ERROR_POP_UP: 'Abandoned Error Pop Up',
  ABANDONED_TIME_POP_UP: 'Abandoned Time Pop Up',
  JOIN_FAILED_POP_UP: 'Join Failed Pop Up',
  GAME_UNDER_MAINTENANCE_POP_UP: 'Game Under Maintenance Pop Up',
  DECK_REFRESHED: 'Deck Refreshed',
  WINNINGS_DELAYED_POP_UP: 'Winnings Delayed Pop Up',
  PLAY_AGAIN_CLICKED: 'Play Again Clicked',
  PLAY_AGAIN_AUTO: 'Play Again Auto',
  DECK_REFRESHED_WINNER_SCREEN: 'Deck Refreshed Winner Screen',
  PLAY_FIRST_CASH_GAME: 'Play First Cash Game',
  SHOW_DECK_CLICKED: 'Show Deck Clicked',
  SHOW_DECK_AUTO: 'Show Deck Auto',
  TRUMP_LOW_BALANCE_WINNER_SCREEN: 'Trump Low Balance Winner Screen',
  TRUMP_SORT_CLICKED: 'Cric Ludo Trump Sort Clicked',
  ERROR_IN_TIPS: 'Error in Tips',
  LOW_BALANCE_POPUP: "Cric Ludo Low Balance Popup Shown",
  MATCH_MAKING_STARTED: "Cric Ludo Match Making Started",
  MATCH_MAKING_HIDDEN: 'MatchMaking Hidden',
  GAMEPLAY_SCREEN_LOADED: 'Ludo Gameplay Board Loaded',
  CL_EXIT_TO_LOBBY_FROM_GAMEPLAY_SCREEN: 'CL Exit to Lobby From GamePlay Screen',
}

export const CLASSIC_LUDO_EVENT = {
  CRIC_LUDO_HOME_VISITED: 'Classic Ludo Lobby Screen Visted',
  CRIC_LUDO_MY_CONTESTS_SCREEN_VISITED: 'Classic Ludo My Contests Screen Visted',
  SUBSCRIBER_ADDED: "SUBSCRIBER_ADDED",
  SUBSCRIBER_REMOVED: "SUBSCRIBER_REMVOED",
  DICE_ROLLED: "DICE_ROLLED",
  DICE_ROLL_VALUE: "DICE_ROLL_VALUE",
  TOKEN_PRESSED: "TOKEN_PRESSED",
  TOKEN_KILLED: "TOKEN_GOT_KILLED",
  TOKEN_REACHED_HOME: "TOKEN_REACHED_HOME",
  DATA_RECEIVED: "DATA_RECEIVED",
  GET_DATA: "GET_DATA",
  GET_DATA_SUCCESS: "GET_DATA_SUCCESS",
  GAME_STATE_UPDATED: "Classic Ludo Game State Updated",
  CONNECTIVITY_CHANGE: "CONNECTIVITY_CHANGE",
  HOME_VISITED: 'Classic Ludo Home Visted',
  JOIN_BUTTON_CLICK: 'Classic Ludo Join Button Clicked',
  CONTEST_CARD_CLICK: 'Classic Ludo Contest Card Clicked',
  TOURNEY_FIRST_TIME_CONFIRM_CLICK: 'Classic Ludo Tourney First Time Popup Join Confirmation Clicked',
  TOURNEY_CONFIRM_CLICK: 'Classic Ludo Tourney Join Confirmation Clicked',
  TOURNEY_CONTEST_CARD_CLICK: 'Classic Ludo Tourney Contest Card Clicked',
  TOURNEY_LEADERBOARD_CLICK: 'Tourney View Leaderboard Clicked',
  TOURNEY_MY_CONTEST_JOIN_CLICK: 'Classic Ludo Pay & Join Clicked Through My Contest',
  TOURNEY_MY_CONTEST_LOW_BALANCE_POPUP: 'Classic Ludo My Contest Join Low Balance Popup',
  POPUP_JOIN_BOTTON_CLICK: 'Classic Ludo Confirmation Popup Join Button Clicked',
  PAY_AND_JOIN_CLICKED: 'Classic Ludo Pay & Join Clicked',
  TABLE_ASSIGNED: 'Classic Ludo Table Assigned',
  PLAYER_MATCHED: 'Classic Ludo Player Matched',
  QUIT_SHOWN: 'Classic Ludo Quit Pop up shown',
  DONT_QUIT_CLICK: 'Classic Ludo Dont Quit Clicked',
  QUIT_CLICK: 'Classic Ludo Quit Clicked',
  GAME_STARTED: 'Classic Ludo Game Started',
  ROUND_STARTED: 'Classic Ludo Round Started',
  PLAYER_SUBMITTED: 'Classic Ludo Player Submitted',
  ROUND_WINNER_DECLARED: 'Classic Ludo Round Winner Declared',
  GAME_END: 'Classic Ludo Game End',
  REGOIN_CLICKED: 'Classic Ludo Rejoin clicked',
  UPSELL_JOIN_CLICKED: 'Classic Ludo Upsell Join clicked',
  TC_EDIT_TEAM: 'REJOIN Low Balance',
  TC_EXIT_TO_LOBBY_FROM_WINNER_SCREEN: 'Classic Ludo Exit to Lobby From Winner Screen',
  TC_EXIT_IN_BETWEEN_GAME: 'Classic Ludo Exit to Lobby in between the game',
  DISCONNECTED_POP_UP: 'Classic Ludo Disconnected Pop Up',
  RECONNECTING_POP_UP: 'Classic Ludo Reconnecting Pop Up',
  RECONNECTED_POP_UP: 'Reconnected Pop Up',
  ABANDONED_ERROR_POP_UP: 'Abandoned Error Pop Up',
  ABANDONED_TIME_POP_UP: 'Abandoned Time Pop Up',
  JOIN_FAILED_POP_UP: 'Join Failed Pop Up',
  GAME_UNDER_MAINTENANCE_POP_UP: 'Game Under Maintenance Pop Up',
  DECK_REFRESHED: 'Deck Refreshed',
  WINNINGS_DELAYED_POP_UP: 'Winnings Delayed Pop Up',
  PLAY_AGAIN_CLICKED: 'Play Again Clicked',
  PLAY_AGAIN_AUTO: 'Play Again Auto',
  DECK_REFRESHED_WINNER_SCREEN: 'Deck Refreshed Winner Screen',
  PLAY_FIRST_CASH_GAME: 'Play First Cash Game',
  SHOW_DECK_CLICKED: 'Show Deck Clicked',
  SHOW_DECK_AUTO: 'Show Deck Auto',
  TRUMP_LOW_BALANCE_WINNER_SCREEN: 'Trump Low Balance Winner Screen',
  TRUMP_SORT_CLICKED: 'Classic Ludo Trump Sort Clicked',
  ERROR_IN_TIPS: 'Error in Tips',
  LOW_BALANCE_POPUP: "Classic Ludo Low Balance Popup Shown",
  MATCH_MAKING_STARTED: "Classic Ludo Match Making Started",
}

export const getCLContestEventParams = (contest: CLContest | undefined, matchMakingId: number) => {
  return contest
    ? {
      [CL_EVENT_KEY.CONTEST_ID]: contest.contestId,
      [CL_EVENT_KEY.CONTEST_CATEGORY_ID]: contest.tcContestCategoryId,
      [CL_EVENT_KEY.CONTEST_FORMAT_ID]: contest.contestFormatId,
      [CL_EVENT_KEY.ENTRY_FEES]: contest.entryFee,
      [CL_EVENT_KEY.TABLE_SIZE]: contest.size,
      matchMakingId
    }
    : {};
};

export const getCLDiceRollEventParams = (gameId: number, userId: string, color: string) => {
  return userId && color
    ? {
      [CL_EVENT_KEY.GAME_ID]: gameId,
      [CL_EVENT_KEY.USER_ID]: userId,
      [CL_EVENT_KEY.USER_COLOUR]: color,
    }
    : {};
};

export const getCLDiceRollValueEventParams = (gameId: number, value: number | string, userId: string, color: string, currentRound: any, timeLeft: number | null) => {
  return userId && color
    ? {
      [CL_EVENT_KEY.GAME_ID]: gameId,
      [CL_EVENT_KEY.VALUE]: value,
      [CL_EVENT_KEY.USER_ID]: userId,
      [CL_EVENT_KEY.USER_COLOUR]: color,
      [CL_EVENT_KEY.ROUND_NUMBER]: currentRound,
      ...(timeLeft !== null
        ? { [CL_EVENT_KEY.TIME_LEFT]: timeLeft }
        : {}
      )

    }
    : {};
};

export const getCLTokenPressedEventParams = (
  gameId: number,
  userId: string,
  tokenId: number,
  colour: string,
  tokenProgress: number,
  initialTokenPosition: string,
  finalTokenPosition: string,
  currentRound: number
) => {
  return gameId && tokenId
    ? {
      [CL_EVENT_KEY.GAME_ID]: gameId,
      [CL_EVENT_KEY.USER_ID]: userId,
      [CL_EVENT_KEY.TOKEN_ID]: tokenId,
      [CL_EVENT_KEY.TOKEN_COLOR]: colour,
      [CL_EVENT_KEY.TOKEN_PROGRESS]: tokenProgress,
      [CL_EVENT_KEY.TOKEN_INITIAL_POSITION]: initialTokenPosition,
      [CL_EVENT_KEY.TOKEN_FINAL_POSITION]: finalTokenPosition,
      currentRound
    }
    : {};
};

export const getCLTokenStateEventParams = (
  gameId: number,
  userId: string,
  token: number,
  round: number
) => {
  return gameId && userId
    ? {
      [CL_EVENT_KEY.GAME_ID]: gameId,
      [CL_EVENT_KEY.USER_ID]: userId,
      [CL_EVENT_KEY.TOKEN_ID]: token,
      [CL_EVENT_KEY.ROUND_NUMBER]: round,

    }
    : {};
};

export const getConnectivityParams = () => {
  return NetInfo.fetch().then((networkState) => {
    return {
      [CL_EVENT_KEY.CONNECTIVITY_STATUS]: networkState.isConnected,
      [CL_EVENT_KEY.CONNECTIVITY]: networkState.type,
    };
  });
};
