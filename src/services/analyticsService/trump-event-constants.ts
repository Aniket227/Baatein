import NetInfo from '@react-native-community/netinfo';
// import { INormalTCContest } from '../../redux/actions';
import store from '../../store';
import { INormalTCContest, OfferList } from '../../types/hcTypes';

export interface ITrumpContest {
  contestId: number;
  marketingText: string;
  entryFee: number;
  tcContestCategoryId: number;
  playerDeckVersionId: string;
  size: number;
  prizePoolPerUser: number;
  totalRounds: number;
  contestFormatId: number;
  multiplier: number;
  onlinePlayers: number;
  minPlayingFee: number;
  priorityOrder: number;
  tieBreakerRound: string;
  pointsPerQuestion: number;
  noOfFreeContestAvailable: number;
  isScoreMultiplierContest: boolean;
  bonusPercentage: number;
  shuffledPlayerDeckVersionId: string;
  nextExpiryTimestamp: Date;
  isCaptainContest: boolean;
  isViceCaptainContest: boolean;
  captainMultiplier: number;
  viceCaptainMultiplier: number;
  isRandomMultiplierContest: boolean;
  randomMultiplierTnc: string;
  winningRules: { winningRules: { [players: number]: { [rank: number]: number } } };
  visualAidConfig: {
    firstRankHighlight: boolean;
    playedStatBlur: boolean;
  };
  offerList: OfferList;
  ftueContest: boolean;
  totalTournamentSpots: number;
  tournamentSpotsAvailable: number;
  totalUserEntries: number;
  totalUserEntriesAvailable: number;
  totalGamesPerEntry: number;
  isTournament: boolean;
  gamesLeft: number;
  tournamentStartTime: number;
  tournamentEndTime: number;
  graceTime: number;
  tournamentEntryActive: boolean;
  tournamentPrizePool: number;
  firstPrize: number;
  tournamentRewardStructure: string;
  tournamentTnC: string;
  tournamentInstanceId: number;
  userJoined?: boolean
}


export const TRUMP_EVENT_KEY = {
  NODE_ADRESS: 'Node Adress',
  TYPE: 'Type',
  TIME: 'Time',
  VALUE: 'Callback Value',
  GAME_ID: 'Game Id',
  USER_ID: 'User Id',
  CONTEST_ID: 'Contest Id',
  CONTEST_FORMAT_ID: 'Contest Format Id',
  DECK_VERSION_ID: 'Deck Version Id',
  CONTEST_CATEGORY_ID: 'Contest Category Id',
  PRIZE_POOL: 'Prize Pool',
  MIN_ENTRY_FEES: 'Min Entry Fees',
  APPROX_ENTRY_FEES: 'Approx Entry Fees',
  ENTRY_FEES: 'Entry Fees',
  WAIT_TIMER: 'Wait timer',
  TABLE_SIZE: 'Table Size',
  TABLE_PLAYER_COUNT: 'Table Player Count',
  CONNECTIVITY_STATUS: 'Connectivity Status',
  CONNECTIVITY: 'Connectivity',
  GAME_STAGE: 'Game Stage',
  CALCULATED_PRIZE_POOL: 'Calculated Prize Pool',
  ROUND_NUMBER: 'Round Number',
  ROUND_QUESTION: 'Round Question',
  PLAYER_NAME: 'Player Name',
  PLAYER_ID: 'Player Id',
  RANK: 'Rank',
  STAT: 'Stat',
  STAT_NAME: 'Stat Name',
  ROUND_TIMER: 'Round Timer',
  WINNING_PLAYERS: 'Winning Players',
  WINNING_PLAYER_NAME: 'Winning Player Name',
  WINNING_PLAYER_RANK: 'Winning Player Rank',
  WINNING_PLAYER_STAT: 'Winning Player Stat',
  WINNING_USER: 'Winning User',
  WINNING_PLAYER_SCORE: 'Winning Player Score',
  WINNING_PLAYER_WINNINGS: 'Winning Player Winnings',
  DECK_CHANGE: 'DECK_CHANGE',
  FREE_CONTEST_OVER: 'Explore other contests',
  BEST_RANK: 'best_rank',
  DISCARD: 'discard',
  CAPTAIN: 'Captain',
  VICE_CAPTAIN: 'Vice Captain',
  CURRENT_SHUFFLE_ID: 'Current Shuffle Id',
  REJOIN_LIMIT: 'Rejoin Limit',
  CURRENT_TIME: 'Current Time',
  STAT_KEY: 'Stat Key',
  ERROR: 'Error',
  REASON: 'Reason'
};

export const TRUMP_GAME_ID_LOGGING = 'Trump Game Id Logging';

export const TRUMP_EVENT_KEY_VALUE = {
  SUBSCRIPTION_REMOVAL: 'Subscription Removal',
  SUBSCRIPTION: 'Subscription',
  GETTER: 'GETTER',
  GET_SUCCESSFUL: 'Get Successful',
  SETTER: 'Setter',
  CALLBACK: 'Callback',
  PLAYER_MATCHING: 'Player Matching',
  GAMEPLAY: 'Gameplay',
};

export const TRUMP_EVENT = {
  HOME_VISITED: 'TC Home Visted',
  JOIN_BUTTON_CLICK: 'TC Join Button Clicked',
  TOURNEY_FIRST_TIME_CONFIRM_CLICK: 'TC Tourney First Join Confirmation Clicked',
  TOURNEY_CONTEST_CARD_CLICK: 'TC Tourney Contest Card Clicked',
  PAY_AND_JOIN_CLICKED: 'TC Pay & Join Clicked',
  TABLE_ASSIGNED: 'TC Table Assigned',
  PLAYER_MATCHED: 'TC Player Matched',
  QUIT_SHOWN: 'TC Quit Pop up shown',
  DONT_QUIT_CLICK: 'TC Dont Quit Clicked',
  QUIT_CLICK: 'TC Quit Clicked',
  GAME_STARTED: 'TC Game Started',
  ROUND_STARTED: 'TC Round Started',
  PLAYER_SUBMITTED: 'TC Player Submitted',
  ROUND_WINNER_DECLARED: 'TC Round Winner Declared',
  GAME_END: 'TC Game End',
  REGOIN_CLICKED: 'TC Rejoin clicked',
  TC_EDIT_TEAM: 'REJOIN Low Balance',
  TC_EXIT_TO_LOBBY_FROM_WINNER_SCREEN: 'TC Exit to Lobby From Winner Screen',
  DISCONNECTED_POP_UP: 'Disconnected Pop Up',
  RECONNECTING_POP_UP: 'Reconnecting Pop Up',
  RECONNECTED_POP_UP: 'Reconnected Pop Up',
  ABANDONED_ERROR_POP_UP: 'Abandoned Error Pop Up',
  ABANDONED_TIME_POP_UP: 'Abandoned Time Pop Up',
  JOIN_FAILED_POP_UP: 'Join Failed Pop Up',
  GAME_UNDER_MAINTENANCE_POP_UP: 'Game Under Maintenance Pop Up',
  DECK_REFRESHED: 'Deck Refreshed',
  WINNINGS_DELAYED_POP_UP: 'Winnings Delayed Pop Up',
  CAPTAIN_PAGE_LOADED: 'Captain Page Loaded',
  CAPTAIN_SELECTED: 'Captain Selected',
  CAPTAIN_AUTO_SELECTED: 'Captain Auto Selected',
  PLAY_AGAIN_CLICKED: 'Play Again Clicked',
  PLAY_AGAIN_AUTO: 'Play Again Auto',
  DECK_REFRESHED_WINNER_SCREEN: 'Deck Refreshed Winner Screen',
  JOIN_SAME_WINNER_SCREEN: 'TC Join With Same Captains Winner Screen',
  CHANE_CAPTAINS: 'TC Change Captains',
  JOIN_SAME_WINNER_SCREEN_UPSELL: 'TC Join With Same Captains Winner Screen With Upsell',
  CHANE_CAPTAINS_UPSELL: 'TC Change Captains',
  UPSELL_JOIN_CLICKED: 'TC Upsell Join clicked With Upsell',
  PLAY_FIRST_CASH_GAME: 'Play First Cash Game',
  SHOW_DECK_CLICKED: 'Show Deck Clicked',
  SHOW_DECK_AUTO: 'Show Deck Auto',
  TRUMP_LOW_BALANCE_WINNER_SCREEN: 'Trump Low Balance Winner Screen',
  TRUMP_SORT_CLICKED: 'Trump Sort Clicked',
  ERROR_IN_TIPS: 'Error in Tips',
};

export const TRUMP_EVENT_V1 = {
  HOME_VISITED: 'TCV1 Home Visted',
  JOIN_BUTTON_CLICK: 'TCV1 Join Button Clicked',
  PAY_AND_JOIN_CLICKED: 'TCV1 Pay & Join Clicked',
  TABLE_ASSIGNED: 'TCV1 Table Assigned',
  PLAYER_MATCHED: 'TCV1 Player Matched',
  QUIT_SHOWN: 'TCV1 Quit Pop up shown',
  DONT_QUIT_CLICK: 'TCV1 Dont Quit Clicked',
  QUIT_CLICK: 'TCV1 Quit Clicked',
  GAME_STARTED: 'TCV1 Game Started',
  ROUND_STARTED: 'TCV1 Round Started',
  PLAYER_SUBMITTED: 'TCV1 Player Submitted',
  ROUND_WINNER_DECLARED: 'TCV1 Round Winner Declared',
  GAME_END: 'TCV1 Game End',
  CHANE_CAPTAINS: 'TCV1 Change Captains',
  REGOIN_CLICKED: 'TCV1 Rejoin clicked',
  TC_EDIT_TEAM: 'REJOIN Low Balance',
  TC_EXIT_TO_LOBBY_FROM_WINNER_SCREEN: 'TCV1 Exit to Lobby From Winner Screen',
  DISCONNECTED_POP_UP: 'Disconnected Pop Up',
  RECONNECTING_POP_UP: 'Reconnecting Pop Up',
  RECONNECTED_POP_UP: 'Reconnected Pop Up',
  ABANDONED_ERROR_POP_UP: 'Abandoned Error Pop Up',
  ABANDONED_TIME_POP_UP: 'Abandoned Time Pop Up',
  JOIN_FAILED_POP_UP: 'Join Failed Pop Up',
  GAME_UNDER_MAINTENANCE_POP_UP: 'Game Under Maintenance Pop Up',
  DECK_REFRESHED: 'Deck Refreshed',
  WINNINGS_DELAYED_POP_UP: 'Winnings Delayed Pop Up',
  CAPTAIN_PAGE_LOADED: 'Captain Page Loaded',
  CAPTAIN_SELECTED: 'Captain Selected',
  CAPTAIN_AUTO_SELECTED: 'Captain Auto Selected',
  PLAY_AGAIN_CLICKED: 'Play Again Clicked',
  PLAY_AGAIN_AUTO: 'Play Again Auto',
  DECK_REFRESHED_WINNER_SCREEN: 'Deck Refreshed Winner Screen',
  JOIN_SAME_WINNER_SCREEN: 'Join With Same Captains Winner Screen',
  PLAY_FIRST_CASH_GAME: 'Play First Cash Game',
  SHOW_DECK_CLICKED: 'Show Deck Clicked',
  SHOW_DECK_AUTO: 'Show Deck Auto',
  TRUMP_LOW_BALANCE_WINNER_SCREEN: 'Trump Low Balance Winner Screen',
  TRUMP_SORT_CLICKED: 'TCV1 Trump Sort Clicked',
  ERROR_IN_TIPS: 'Error in Tips',
};

export const TC_V4_EVENT_KEY = {
  SUBSCRIBER_ADDED: "SUBSCRIBER_ADDED",
  SUBSCRIBER_REMOVED: "SUBSCRIBER_REMVOED",
  DATA_RECEIVED: "DATA_RECEIVED",
  GET_DATA: "GET_DATA",
  GET_DATA_SUCCESS: "GET_DATA_SUCCESS",
  GAME_STATE_UPDATED: "TCV4 Game State Updated",
  CONNECTIVITY_CHANGE: "CONNECTIVITY_CHANGE",
  TC_V4_HOME_VISITED: "TC_V4_HOME_VISITED",
  HOME_VISITED: 'TCV4 Home Visted',
  JOIN_BUTTON_CLICK: 'TCV4 Join Button Clicked',
  CONTEST_CARD_CLICK: 'TCV4 Contest Card Clicked',
  TOURNEY_FIRST_TIME_CONFIRM_CLICK: 'TCV4 Tourney First Time Popup Join Confirmation Clicked',
  TOURNEY_CONFIRM_CLICK: 'TCV4 Tourney Popup Join Confirmation Clicked',
  TOURNEY_CONTEST_CARD_CLICK: 'TCV4 Tourney Contest Card Clicked',
  TOURNEY_LEADERBOARD_CLICK: 'Tourney View Leaderboard Clicked',
  TOURNEY_MY_CONTEST_JOIN_CLICK: 'TCV4 Pay & Join Clicked Through My Contest',
  TOURNEY_MY_CONTEST_LOW_BALANCE_POPUP: 'TCV4 My Contest Join Low Balance Popup',
  POPUP_JOIN_BOTTON_CLICK: 'TCV4 Confirmation Popup Join Button Clicked',
  PAY_AND_JOIN_CLICKED: 'TCV4 Pay & Join Clicked',
  TABLE_ASSIGNED: 'TCV4 Table Assigned',
  PLAYER_MATCHED: 'TCV4 Player Matched',
  QUIT_SHOWN: 'TCV4 Quit Pop up shown',
  DONT_QUIT_CLICK: 'TCV4 Dont Quit Clicked',
  QUIT_CLICK: 'TCV4 Quit Clicked',
  GAME_STARTED: 'TCV4 Game Started',
  ROUND_STARTED: 'TCV4 Round Started',
  PLAYER_SUBMITTED: 'TCV4 Player Submitted',
  ROUND_WINNER_DECLARED: 'TCV4 Round Winner Declared',
  GAME_END: 'TCV4 Game End',
  CHANE_CAPTAINS: 'TCV4 Change Captains',
  REGOIN_CLICKED: 'TCV4 Rejoin clicked',
  UPSELL_JOIN_CLICKED: 'TCV4 Upsell Join clicked',
  TC_EDIT_TEAM: 'REJOIN Low Balance',
  TC_EXIT_TO_LOBBY_FROM_WINNER_SCREEN: 'TCV4 Exit to Lobby From Winner Screen',
  TC_EXIT_IN_BETWEEN_GAME: 'TCV4 Exit to Lobby in between the game',
  DISCONNECTED_POP_UP: 'Disconnected Pop Up',
  RECONNECTING_POP_UP: 'Reconnecting Pop Up',
  RECONNECTED_POP_UP: 'Reconnected Pop Up',
  ABANDONED_ERROR_POP_UP: 'Abandoned Error Pop Up',
  ABANDONED_TIME_POP_UP: 'Abandoned Time Pop Up',
  JOIN_FAILED_POP_UP: 'Join Failed Pop Up',
  GAME_UNDER_MAINTENANCE_POP_UP: 'Game Under Maintenance Pop Up',
  DECK_REFRESHED: 'Deck Refreshed',
  WINNINGS_DELAYED_POP_UP: 'Winnings Delayed Pop Up',
  CAPTAIN_PAGE_LOADED: 'Captain Page Loaded',
  CAPTAIN_SELECTED: 'TCV4 C&VC Continue Clicked',
  CAP_SELECTED: 'Captain Selected',
  VCAP_SELECTED: 'Vice Captain Selected',
  PLAY_AGAIN_CLICKED: 'Play Again Clicked',
  PLAY_AGAIN_AUTO: 'Play Again Auto',
  DECK_REFRESHED_WINNER_SCREEN: 'Deck Refreshed Winner Screen',
  JOIN_SAME_WINNER_SCREEN: 'Join With Same Captains Winner Screen',
  PLAY_FIRST_CASH_GAME: 'Play First Cash Game',
  SHOW_DECK_CLICKED: 'Show Deck Clicked',
  SHOW_DECK_AUTO: 'Show Deck Auto',
  TRUMP_LOW_BALANCE_WINNER_SCREEN: 'Trump Low Balance Winner Screen',
  TRUMP_SORT_CLICKED: 'TCV4 Trump Sort Clicked',
  ERROR_IN_TIPS: 'Error in Tips',
  STAT_SELECTED: 'STAT_SELECTED',
  TC_V4_LOW_BALANCE_POPUP: "TC4 Low Balance Popup Shown"
}
export const getTrumpContestEventParams = (contest: ITrumpContest | undefined) => {
  return contest
    ? {
        [TRUMP_EVENT_KEY.CONTEST_ID]: contest.contestId,
        [TRUMP_EVENT_KEY.CONTEST_FORMAT_ID]: contest.contestFormatId,
        [TRUMP_EVENT_KEY.CONTEST_CATEGORY_ID]: contest.tcContestCategoryId,
        [TRUMP_EVENT_KEY.DECK_VERSION_ID]: contest.playerDeckVersionId,
        [TRUMP_EVENT_KEY.PRIZE_POOL]: contest.prizePoolPerUser * contest.size,
        [TRUMP_EVENT_KEY.APPROX_ENTRY_FEES]: contest.marketingText,
        [TRUMP_EVENT_KEY.MIN_ENTRY_FEES]: contest.minPlayingFee,
        [TRUMP_EVENT_KEY.ENTRY_FEES]: contest.entryFee,
        [TRUMP_EVENT_KEY.TABLE_SIZE]: contest.size,
      }
    : {};
};

export const getTCV4ContestEventParams = (contest: INormalTCContest | undefined) => {
  return contest
    ? {
        [TRUMP_EVENT_KEY.CONTEST_ID]: contest.contestId,
        [TRUMP_EVENT_KEY.CONTEST_FORMAT_ID]: contest.contestFormatId,
        [TRUMP_EVENT_KEY.CONTEST_CATEGORY_ID]: contest.tcContestCategoryId,
        [TRUMP_EVENT_KEY.DECK_VERSION_ID]: contest.playerDeckVersionId,
        [TRUMP_EVENT_KEY.PRIZE_POOL]: contest.prizePoolPerUser * contest.size,
        [TRUMP_EVENT_KEY.APPROX_ENTRY_FEES]: contest.marketingText,
        [TRUMP_EVENT_KEY.MIN_ENTRY_FEES]: contest.minPlayingFee,
        [TRUMP_EVENT_KEY.ENTRY_FEES]: contest.entryFee,
        [TRUMP_EVENT_KEY.TABLE_SIZE]: contest.size,
        gameId: store.getState().nTCStaticDataReducer.tableId || ''
      }
    : {};
};

export const getConnectivityParams = () => {
  return NetInfo.fetch().then((networkState) => {
    return {
      [TRUMP_EVENT_KEY.CONNECTIVITY_STATUS]: networkState.isConnected,
      [TRUMP_EVENT_KEY.CONNECTIVITY]: networkState.type,
    };
  });
};
