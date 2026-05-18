export const PAGE_VISITED_EVENT = 'Page Visited';
export const SIGN_UP_EVENT = "SIGN_UP";
export const CLICK_EVENT = 'Click';
export const LUDO_TAB_CLICK_EVENT = 'Ludo Tabs Click';
export const GAMES_ARENA = 'GAMES_ARENA';
export const ERROR_DISPLAYED_EVENT = 'Error Displayed';
export const LOGIN_SUCCESSFUL_EVENT = 'Login Successful';
export const APP_STATE_CHANGED = 'App State Changed';
export const APP_RESTARTED = 'App Restarted';
export const UPDATE_MODAL_SHOWN = 'Update Modal Shown';
export const UPDATE_NOW_BUTTON_CLICKED = 'Update Now Button Clicked';
export const APP_UPDATED = 'App Updated';
export const UPDATED_APP_DOWNLOADED = 'Updated App Downloaded';
export const APP_UPDATE_ERROR = 'Error in App Update';
export const API_ERROR = 'Error in API';
export const FETCH_APP_CONFIG_FAILED = "Fetch app config failed";
export const LOW_BALANCE_ADD_CASH_DRAWER_OPENED = 'Low Balance Add Cash Drawer Opened';
export const LOW_BALANCE_ADD_CASH_DRAWER_CLOSED = 'Low Balance Add Cash Drawer Closed';

export const LS_EVENT_KEY = {
  CHANNEL_NAME: 'Channel Name',
  CONTEST_TYPE: 'Contest Type',
  USER_ID: 'User ID',
  USER_ACCOUNT: 'User Account',
  USER_DISPLAY_NAME: 'User Display Name',
  COMMENT: 'Comment',
  REASON: 'Reason',
  IS_RECORDED: 'Recorded',
  SHOWN_BY_DEFAULT: 'Shown By Default',
  IN_PIP: 'In Pip',
  STATE: 'State'
};

export const HC_MULTI_EVENT_KEY = {
  GAME_ID: "Game Id",
  CURRENT_ROUND: "Current Round",
  PREVIOUS_GAME_ID: "Previous Game Id",
  IS_HC_LIVE_GAME: 'isHcLiveGame',
  IS_NEXT_GAME_CASE: 'Is Next Game Case',
  IN_GAME_CARD: 'In game Card',
  CONTEST_START_TIME: 'Contest Start Time'
}

// Login Screen Specific Constants
export const LOGIN_FIRST_TIME = {
  YES: 'Yes',
  NO: 'No',
};
export const LOGIN_SCREEN_PAGE_NAME = 'Login Screen';
export const LOGIN_SCREEN_PAGE_TYPE = 'Login Screen';
export const LOGIN_SCREEN_WIDGET_NAME = 'Login Modal';
export const LOGIN_SCREEN_CONTENT_NAME = {
  ENTER_PHONE_NUMBER: 'Enter Phone Number',
  GET_OTP: 'Get OTP',
  EDIT_PHONE_NUMBER: 'Edit Phone Number',
  RESEND_OTP: 'Resend OTP',
  TRUECALLER_CLICKED: 'Continue with Truecaller',
};
export const LOGIN_SCREEN_ERROR_TYPE = {
  INVALID_NUMBER: 'Invalid Number',
  INVALID_OTP: 'Invalid OTP',
  DEVICE_LIMIT_EXCEEDED: 'Device Limit Exceed',
  USER_BLOCKED: 'User Blocked',
  FIREBASE_TOKEN_MISMATCH: 'Firebase Token Mismatch',
};
export const LOGIN_SCREEN_TYPE = {
  LOGIN_IN: 'Login In',
  SIGN_UP: 'Sign Up',
};
export const LOGIN_MEDIUM_TYPE = {
  TRUECALLER: 'Truecaller',
  PHONE_NUMBER: 'Phone Number',
};

// Tab Navigation Specific Constants
export const NAVIGATION_SCREEN_WIDGET_NAME = {
  BOTTOM_NAVIGATION_BAR: 'Bottom Navigation Bar',
  TOP_NAVIGATION_BAR: 'Top Navigation Bar',
  UPPER_NAVIGATION_BAR: 'Upper Navigation Bar',
};

export const NAVIGATION_SCREEN_CONTENT_NAME = {
  PLAYER_TAB: 'Player Tab',
  ORDER_TAB: 'Order Tab',
  WALLET_TAB: 'Wallet Tab',
  PROFILE_TAB: 'Profile Tab',
  PORTFOLIO_TAB: 'Portfolio Tab',
  PLAY_FANTASY_TAB: 'Play Fantasy',
  MORE_TAB: 'More Tab',
  ADD_CASH_TAB: 'Add Cash Tab',
  ADD_CASH_BUTTON: 'Add Cash Button',
  CONTESTS_TAB: 'Contests Tab',
  ALL_PLAYER_TAB: 'All Player Tab',
  SHORTLIST_PLAYER_TAB: 'Shortlisted Players Tab',
};

// Playstore Review Popup
export const PLAYSTORE_REVIEW_POPUP_OPEN = 'Playstore review popup open';
export const PLAYSTORE_REVIEW_POPUP_CLOSED = 'Playstore review popup closed';
export const PLAYSTORE_REVIEW_POPUP_YES_CLICKED =
  'Playstore review popup yes clicked';
export const PLAYSTORE_REVIEW_POPUP_NO_CLICKED =
  'Playstore review popup no clicked';
export const PLAYSTORE_REVIEW_POPUP_REMIND_LATER_CLICKED =
  'Playstore review popup remind later clicked';
export const PLAYSTORE_REVIEW_FEEDBACK_SUBMITTED =
  'Playstore review feedback submitted';

export const EVENT_KEY = {
  AMOUNT_KEY: 'Amount',
  APP_TYPE_KEY: 'App Type',
  APP_VERSION: 'App Version',
  CARD_TYPE_KEY: 'Card Type',
  COMING_FROM_KEY: 'Coming From',
  CONTENT_NAME_KEY: 'Content Name',
  CONTEST_CARD_POSITION_KEY: 'Contest Card Position',
  PNW_CARD_V2: 'PNW_CARD_V2',
  CONTEST_COST_KEY: 'Contest Cost',
  CONTEST_NAME_KEY: 'Contest Name',
  CONTENT_POSITION_KEY: 'Content Position',
  CONTEST_CATEGORY_KEY: 'Contest Category',
  CONTEST_ENTRY_FEE_KEY: 'Contest Entry Fee',
  CONTEST_PRICE_POOL_KEY: 'Contest Prize Pool',
  CONTEST_NAME: 'Contest Name',
  CONTEST_SPOTS_KEY: 'Contest Spots',
  DEVICE_KEY: 'Device',
  DOCUMENT_TYPE_KEY: 'Document Type',
  ERROR_TYPE_KEY: 'Error Type',
  FIRST_TIME_LOGIN_KEY: 'First Time Login',
  IPL_TEAM_KEY: 'IPL Team',
  KEYWORD_SEARCHED_KEY: 'Keyword Searched',
  LINEUP_OUT_FLAG_KEY: 'Lineup Out Flag',
  LOGIN_MEDIUM_KEY: 'Login Medium',
  LOGIN_TYPE_KEY: 'Login Type',
  MATCH_ID_KEY: 'Match Id',
  CONTEST_ID_KEY: 'Contest Id',
  MATCH_CARD_POSITION_KEY: 'Match Card Position',
  MATCH_NAME_KEY: 'Match Name',
  MATCH_TEAM_KEY: 'Match Team',
  MAX_QUANTITY_KEY: 'Max Quantity',
  MIN_QUANTITY_KEY: 'Min Quantity',
  MODE_OF_PAYMENT_KEY: 'Mode of Payment',
  PAGE_NAME_KEY: 'Page Name',
  PAGE_TYPE_KEY: 'Page Type',
  PAYMENT_METHOD_KEY: 'Payment Method',
  PAYMENT_OPTION_KEY: 'Payment Option',
  PLAYER_COUNT_KEY: 'Player Count',
  PLAYER_COUNTRY_KEY: 'Player Country',
  PLAYER_ID_KEY: 'Player Id',
  PLAYER_NAME_KEY: 'Player Name',
  PLAYER_QUANTITY_KEY: 'Quantity',
  PLAYER_TYPE_KEY: 'Player Type',
  POSITION_KEY: 'Position',
  PRICE_PER_CARD_KEY: 'Price per card',
  QUANTITY_KEY: 'Quantity',
  SEARCH_RESULTS_COUNT_KEY: 'Search Results Count',
  SERIES_ID_KEY: 'Series ID',
  SERIES_NAME_KEY: 'Series Name',
  SOURCE_KEY: 'Source',
  TEAM_A_NAME_KEY: 'Team A Name',
  TEAM_B_NAME_KEY: 'Team B Name',
  FILTER_DESIGN_A_BUTTON: 'Design A Floating Filter Button',
  FILTER_DESIGN_B_BUTTON: 'Design B Search Bar Filter Button',
  FILTER_GROUP_USED: 'Filter Group Used',
  FILTER_OPTION_USED: 'Filters Used',
  PLAYER_RATING_KEY: 'PLayer Rating',
  TAG_KEY: 'Tag',
  TEAM_KEY: 'Team',
  TRACKING_ID: 'TrackingID',
  PLAYER_FILTER_NAME: 'Player filter name',
  PLAYER_FILTER_ID: 'Player filter id',
  TEAM_SIZE_KEY: 'Team Size',
  TEAM_COUNT_KEY: 'Team Count',
  TIME_OF_MATCH_START_KEY: 'Time of Match Start',
  TIME_OF_CONTEST_START_KEY: 'Time of Contest Start',
  TOTAL_PRICE_KEY: 'Total Price',
  TYPE_KEY: 'Type',
  TYPE_OF_SALE_KEY: 'Type of sale',
  WIDGET_NAME_KEY: 'Widget Name',
  BONUS_TRACKING_ID: 'Bonus Config Tracking ID',
  ADD_CASH_TRACKING_ID: 'Add Cash Config Tracking ID',
  USER_ADD_CASH_COHORT: 'User Add Cash Cohort',
  MATCH_EXPIRED_POP_UP_SHOWN: 'Match Expired Pop up shown',
  OTP_KEY: 'OTP',
  STATE: 'State',
  STATUS: 'Status',
  PAYMENT_INSTRUMENT: 'Payment Instrument',
  PAYMENT_INSTRUMENT_GROUP: 'Payment Instrument GROUP',
  PHONE_NUMBER_KEY: 'Phone Number',
  ERROR_CODE: 'Juspay Error Code',
  ERROR_MESSAGE: 'Juspay Error Message',
  TRANSACTION_ID: 'Transaction ID',
  USER_ID: 'User ID',
  FLOW: 'Flow',
  OFFER_ID: 'offer_id',
  TEAM_PLAYER_COUNT: 'Player Count from each Team',
  MIN_TEAM_PLAYER_COUNT: 'Min Player Count from each Team',
  USER_TEAM_ID: 'Team ID of User',
  MATCH_TEAM_ID: 'Match Team ID of User',
  TEAM_FILTER_VALUE: 'Filter Value for Match Teams',
  ELIGIBLE_TEAMS_COUNT: 'Count of Teams Eligible',
  INELIGIBLE_TEAMS_COUNT: 'Count of Teams Ineligible',
  CURRENT_TEAM_PRICE: 'Current Team Price',
  COUNT_EDIT_TEAMS: 'Count of Teams to be edited',
  SWITCHED_WITH_MATCH_TEAM: 'Switched With Match Team Id',
  SWITCHED_FROM_MATCH_TEAM: 'Switched From Match Team Id',
  SWITCHED_FROM_CONTEST_TEAM: 'Switched From Contest Team Id',
  BULK_JOIN_MATCH_TEAMS_COUNT: 'Count of Bulk Joined Teams',
  BULK_JOIN_SUCCESSFUL_MATCH_TEAMS_COUNT:
    'Count of Successful Bulk Joined Teams',
  BULK_JOIN_MATCH_TEAMS: 'Bulk Joined Match Teams',
  PLAYER_CARD_TYPE_ID: 'Player Card Type Id',
  PLAYER_DETAILS_PRESENT: 'Players Details Present',
  API_ERROR_STATUS: 'API Error Status',
  API_ERROR_MESSAGE: 'API Error Message',
  API_ERROR_ENDPOINT: 'API Error Endpoint',
  API_ERROR_METHOD: 'API Error Method',
  API_ERROR_STRING: 'API Error String',
  API_ERROR_ACTUAL_MESSAGE: 'API Error Actual Message',
  AVAILABLE_WALLET_BALANCE: 'available_wallet_balance',
  CRASH_DETAILS: 'Crash Details',
  LUDO_GAME_ID: 'Ludo Game ID',
  CONTEST_TITLE: 'Contest title',
  ALL_CONTEST_TITLE: 'All Contest title',
  TAB_INDEX: 'Tab Index',
  IS_PNW_INSIDE_FANTASY: 'isPNWInsideFantasy',
  FANTASY_MY_CONTESTS_LIST_SIZE: 'Count of Fantasy Joined Contests',
  PNW_MY_CONTEST_EDIT_SHOWN_CONTEST_ID:
    'ContestId for PNW My Contest Edit Displayed',
  PNW_MY_CONTEST_EDIT_SHOWN_CONTEST_NAME:
    'Contest name for PNW MyContest Edit Displayed',
  GAME_TYPE: 'Game type',
  IS_RECOMMENDED_PNW: 'isRecommendedPNW',
  BANNER_ID: "Banner Id",
  BANNER_NAME: "Banner Name",
  NETWORK_STRENGTH: "Network Strength",
  PLAN_TYPE: "Plan Type",
};

export const TC_CONTENT_NAME = {
  HOW_TO_PLAY_WATCHED: 'How to play watched',
  FORMAT_PAGE_NAME: 'Content Name',
  WINNINGS: 'WINNINGS',
  TABLE_SIZE: 'Table size',
  ENTRY_FEES: 'Entry fees',
  HOME: 'TC Home',
  GAME_WINNER: 'Game',
};

export const SC_CONTENT_NAME = {
  HOW_TO_PLAY_WATCHED: 'How to play watched',
  FORMAT_PAGE_NAME: 'Content Name',
  WINNINGS: 'WINNINGS',
  TABLE_SIZE: 'Table size',
  ENTRY_FEES: 'Entry fees',
  HOME: 'SC Home',
  GAME_WINNER: 'Game',
  FORMAT_ID: 'SC Format ID'
};

export const LUDO_CONTENT_NAME = {
  HOW_TO_PLAY_WATCHED: 'How to play watched',
  FORMAT_PAGE_NAME: 'Ludo Content Name',
  WINNINGS: 'WINNINGS',
  TABLE_SIZE: 'Table size',
  ENTRY_FEES: 'Entry fees',
  HOME: 'Ludo Home',
  GAME_WINNER: 'Game',
  FORMAT_ID: 'Ludo Tab Format ID',
  LUDO_VERSION: 'Ludo Version'
};

export const TC_WIDGET_NAMES = {
  TC_WIDGET_NAME: 'widget name',
  SORT: 'sort',
  DECK: 'DECK',
};

export const COMMON_EVENT_KEY = {
  DISCONNECTED_POP_UP: 'Disconnected Pop Up',
  RECONNECTING_POP_UP: 'Reconnecting Pop Up',
  RECONNECTED_POP_UP: 'Reconnected Pop Up',
  ABANDONED_ERROR_POP_UP: 'Abandoned Error Pop Up',
  ABANDONED_TIME_POP_UP: 'Abandoned Time Pop Up',
  JOIN_FAILED_POP_UP: 'Join Failed Pop Up',
  GAME_UNDER_MAINTENANCE_POP_UP: 'Game Under Maintenance Pop Up',
  DECK_REFRESHED: 'Deck Refreshed',
  WINNINGS_DELAYED_POP_UP: 'Winnings Delayed Pop Up',
  QUIT_CLICK: 'Quit Clicked',
}

export const HOME_SCREEN_WIDGETS = {
  HOME_AGENT_CARD: 'Home Agent Card',
  HOME_EXPERT_AI_CARD: "Home Expert Ai Card",
  HOME_OVERLAY_START_CHAT_BUTTON: 'Home Overlay Start Chat Button',
  HOME_PLAYSTORE_REVIEW_POPUP: 'Home Playstore Review Popup',
  HOME_TABS: 'Home Tabs',
  GAMES_CARD: 'Games Card',
  START_GAME_BUTTON: 'Start Game Button',
}

export const CHAT_SCREEN_WIDGETS = {
  PLAY_GAME_BUTTON: 'Play Game Button',
  START_GAME_BUTTON: "Start Game Button",
  START_RECORDING_BUTTON: 'Start Recording Button',
  SEND_RECORDING_BUTTON: 'Send Recording Button',
  SELECT_IMAGE_BUTTON: 'Select Image Button',
  RETRY_ON_SEND_MESSAGE: "Retry on send message",
  VOICE_MODE_ENABLED: "Voice mode enabled",
  VOICE_MODE_DISABLED: "Voice mode disabled",
  VOICE_MODE_AUTO_ENABLED: "Voice mode auto enabled",
  VOICE_MODE_AUTO_DISABLED: "Voice mode auto disabled",
  VOICE_MODE_DRAWER_OPEN: "Voice Mode Drawer Opened",
  CLOSE_VOICE_MODE_DRAWER: "Close Voice Mode Drawer",
  LOW_BALANCE_POPUP: "Low Balance Popup",
}

export const ADD_CASH_WIDGETS = {
  PAY_BTN: 'Pay Button',
  BACK_BTN: 'Back Button',
  ADD_CASH_SUCCESS_SCREEN: 'Add Cash Success Screen',
  ADD_CASH_PENDING_SCREEN: 'Add Cash Pending Screen',
  ADD_CASH_FAILED_SCREEN: 'Add Cash Failed Screen',
}

export const ACTIVE_CHAT_WIDGETS = {
  ACTIVE_CHAT_ITEM: 'Active Chat Item',
}

export const PROFILE_SCREEN_WIDGETS = {
  SIGN_OUT_BUTTON: 'Sign Out Button',
}

// Network Strength
export const NETWORK_STRENGTH = 'Network Strength';

// Ludo
export const CL_EVENT_KEY = {
  LUDO_CLICK_EVENT: 'Ludo Click EVENT',
  TOKEN_CLICK_KEY: 'Token Tap',
  TOKEN_NAME_KEY: 'Token Name',
  LUDO_TURN_KEY: 'Ludo valid turn',
  LUDO_MOVE_KEY: 'Ludo User Current Move',
  GAME_ID: "Game Id",
  TIME_LEFT: 'Time Left',
  PRESS_ACCEPTED: 'Press Registered',
  SC_GAME_ID: 'SC Game Id',
  HC_GAME_ID: 'HC Game Id',
};
