import { CRIC_LUDO_NAMES } from '../../navigation/constants';
import { buyStarsLogService } from '../../services/analyticsService';
import {
  CL_EVENT,
  CL_EVENT_KEY,
  CLASSIC_LUDO_EVENT,
  getCLContestEventParams,
  getCLDiceRollEventParams,
  getCLDiceRollValueEventParams,
  getCLTokenPressedEventParams,
  getCLTokenStateEventParams,
} from '../../services/analyticsService/cric-ludo-event-constants';
import { CLContest } from '../redux/actions/ludo-contests/action/cl-all-contests-action-types';

export const cricLudoLobbyScreenVisited = async () => {
  buyStarsLogService(CL_EVENT.CRIC_LUDO_HOME_VISITED, {
    [CL_EVENT_KEY.SCREEN]: CRIC_LUDO_NAMES.CL_GAME_PLAY_LOBBY,
  });
};

export const classicLudoLobbyScreenVisited = async () => {
  buyStarsLogService(CLASSIC_LUDO_EVENT.CRIC_LUDO_HOME_VISITED, {
    [CL_EVENT_KEY.SCREEN]: CRIC_LUDO_NAMES.CL_GAME_PLAY_LOBBY,
  });
};

export const cricLudoMyContestsScreenVisited = async () => {
  buyStarsLogService(CL_EVENT.CRIC_LUDO_MY_CONTESTS_SCREEN_VISITED, {
  });
};

export const cricLudoJoinButton = async (contest: CLContest) => {
  buyStarsLogService(CL_EVENT.JOIN_BUTTON_CLICK, {
    ...getCLContestEventParams(contest),
    [CL_EVENT_KEY.SCREEN]: CRIC_LUDO_NAMES.CL_GAME_PLAY_LOBBY,
  });
};

export const cricLudoReJoinButton = async (contest: CLContest) => {
  buyStarsLogService(CL_EVENT.JOIN_BUTTON_CLICK, {
    ...getCLContestEventParams(contest),
    [CL_EVENT_KEY.SCREEN]: CRIC_LUDO_NAMES.CL_GAME_WINNER_SCREEN,
  });
};

export const classicLudoJoinButton = async (contest: CLContest) => {
  buyStarsLogService(CLASSIC_LUDO_EVENT.JOIN_BUTTON_CLICK, {
    ...getCLContestEventParams(contest),
    [CL_EVENT_KEY.SCREEN]: CRIC_LUDO_NAMES.CL_GAME_PLAY_LOBBY,
  });
};

export const cricLudoConfirmationPopupJoinButton = async (contest: CLContest) => {
  buyStarsLogService(CL_EVENT.POPUP_JOIN_BOTTON_CLICK, {
    ...getCLContestEventParams(contest),
    [CL_EVENT_KEY.SCREEN]: CRIC_LUDO_NAMES.CL_GAME_PLAY_LOBBY,
  });
};

export const classicLudoConfirmationPopupJoinButton = async (contest: CLContest) => {
  buyStarsLogService(CLASSIC_LUDO_EVENT.POPUP_JOIN_BOTTON_CLICK, {
    ...getCLContestEventParams(contest),
    [CL_EVENT_KEY.SCREEN]: CRIC_LUDO_NAMES.CL_GAME_PLAY_LOBBY,
  });
};

export const cricLudoContestCardJoinButton = async (contest: CLContest) => {
  buyStarsLogService(CL_EVENT.CONTEST_CARD_CLICK, {
    ...getCLContestEventParams(contest),
    [CL_EVENT_KEY.SCREEN]: CRIC_LUDO_NAMES.CL_GAME_PLAY_LOBBY,
  });
};

export const classicLudoContestCardJoinButton = async (contest: CLContest) => {
  buyStarsLogService(CLASSIC_LUDO_EVENT.CONTEST_CARD_CLICK, {
    ...getCLContestEventParams(contest),
    [CL_EVENT_KEY.SCREEN]: CRIC_LUDO_NAMES.CL_GAME_PLAY_LOBBY,
  });
};

export const cricLudoTourneyContestCardJoinButton = async (contest: CLContest) => {
  buyStarsLogService(CL_EVENT.TOURNEY_CONTEST_CARD_CLICK, {
    ...getCLContestEventParams(contest),
    [CL_EVENT_KEY.SCREEN]: CRIC_LUDO_NAMES.CL_GAME_PLAY_LOBBY,
  });
};

export const classicLudoTourneyContestCardJoinButton = async (contest: CLContest) => {
  buyStarsLogService(CLASSIC_LUDO_EVENT.TOURNEY_CONTEST_CARD_CLICK, {
    ...getCLContestEventParams(contest),
    [CL_EVENT_KEY.SCREEN]: CRIC_LUDO_NAMES.CL_GAME_PLAY_LOBBY,
  });
};

export const cricLudoTourneyFirstTimePopup = async (contest: CLContest) => {
  buyStarsLogService(CL_EVENT.TOURNEY_FIRST_TIME_CONFIRM_CLICK, {
    ...getCLContestEventParams(contest),
    [CL_EVENT_KEY.SCREEN]: CRIC_LUDO_NAMES.CL_GAME_PLAY_LOBBY,
  });
};

export const classicLudoTourneyFirstTimePopup = async (contest: CLContest) => {
  buyStarsLogService(CLASSIC_LUDO_EVENT.TOURNEY_FIRST_TIME_CONFIRM_CLICK, {
    ...getCLContestEventParams(contest),
    [CL_EVENT_KEY.SCREEN]: CRIC_LUDO_NAMES.CL_GAME_PLAY_LOBBY,
  });
};

export const cricLudoTourneyConfirmPopup = async (contest: CLContest) => {
  buyStarsLogService(CL_EVENT.TOURNEY_CONFIRM_CLICK, {
    ...getCLContestEventParams(contest),
    [CL_EVENT_KEY.SCREEN]: CRIC_LUDO_NAMES.CL_GAME_PLAY_LOBBY,
  });
};

export const classicLudoTourneyConfirmPopup = async (contest: CLContest) => {
  buyStarsLogService(CLASSIC_LUDO_EVENT.TOURNEY_CONFIRM_CLICK, {
    ...getCLContestEventParams(contest),
    [CL_EVENT_KEY.SCREEN]: CRIC_LUDO_NAMES.CL_GAME_PLAY_LOBBY,
  });
};

export const cricLudoLowBalancePopup = async (contest: CLContest) => {
  buyStarsLogService(CL_EVENT.LOW_BALANCE_POPUP, {
    ...getCLContestEventParams(contest),
    [CL_EVENT_KEY.SCREEN]: CRIC_LUDO_NAMES.CL_GAME_PLAY_LOBBY,
  });
};

export const cricLudoLowBalancePopupWinnerScreen = async (contest: CLContest) => {
  buyStarsLogService(CL_EVENT.LOW_BALANCE_POPUP, {
    ...getCLContestEventParams(contest),
    [CL_EVENT_KEY.SCREEN]: CRIC_LUDO_NAMES.CL_GAME_WINNER_SCREEN,
  });
};

export const classicLudoLowBalancePopup = async (contest: CLContest) => {
  buyStarsLogService(CLASSIC_LUDO_EVENT.LOW_BALANCE_POPUP, {
    ...getCLContestEventParams(contest),
    [CL_EVENT_KEY.SCREEN]: CRIC_LUDO_NAMES.CL_GAME_PLAY_LOBBY,
  });
};

export const cricLudoMatchMaking = async (contest: CLContest, matchMakingId: number, failed: boolean = false, gameId = -1, screenKey: string = "") => {
  buyStarsLogService(CL_EVENT.MATCH_MAKING_STARTED, {
    ...getCLContestEventParams(contest, matchMakingId),
    [CL_EVENT_KEY.GAME_ID]: gameId,
    [CL_EVENT_KEY.SCREEN]: CRIC_LUDO_NAMES.CL_GAME_PLAY_SCREEN,
    failed,
    screenKey
  });
};

export const classicLudoMatchMaking = async (contest: CLContest, matchMakingId: number) => {
  buyStarsLogService(CLASSIC_LUDO_EVENT.MATCH_MAKING_STARTED, {
    ...getCLContestEventParams(contest, matchMakingId),
    [CL_EVENT_KEY.SCREEN]: CRIC_LUDO_NAMES.CL_GAME_PLAY_SCREEN
  });
};

export const cricLudoGameEnd = async (contest: CLContest) => {
  buyStarsLogService(CL_EVENT.GAME_END, {
    ...getCLContestEventParams(contest),
    [CL_EVENT_KEY.SCREEN]: CRIC_LUDO_NAMES.CL_GAME_PLAY_LOBBY,
  });
};

export const classicLudoGameEnd = async (contest: CLContest) => {
  buyStarsLogService(CLASSIC_LUDO_EVENT.GAME_END, {
    ...getCLContestEventParams(contest),
    [CL_EVENT_KEY.SCREEN]: CRIC_LUDO_NAMES.CL_GAME_PLAY_LOBBY,
  });
};

export const cricLudoSubscriberAdded = async (nodeAddress: string) => {
  buyStarsLogService(CL_EVENT.SUBSCRIBER_ADDED, {
    address: nodeAddress,
  }, true);
};

export const classicLudoSubscriberAdded = async (nodeAddress: string) => {
  buyStarsLogService(CLASSIC_LUDO_EVENT.SUBSCRIBER_ADDED, {
    address: nodeAddress,
  }, true);
};

export const cricLudoSubscriberRemoved = async (nodeAddress: string, erroObj?: any) => {
  const additionalParams: any = {}
  if (!!erroObj) {
    additionalParams.failed = true
    if (erroObj.error) {
      additionalParams.failureReason = erroObj.error
    }
  }
  buyStarsLogService(CL_EVENT.SUBSCRIBER_REMOVED, {
    address: nodeAddress,
    ...additionalParams
  }, true);
};

export const classicLudoSubscriberRemoved = async (nodeAddress: string, erroObj?: any) => {
  const additionalParams: any = {}
  if (!!erroObj) {
    additionalParams.failed = true
    if (erroObj.error) {
      additionalParams.failureReason = erroObj.error
    }
  }
  buyStarsLogService(CLASSIC_LUDO_EVENT.SUBSCRIBER_REMOVED, {
    address: nodeAddress,
    ...additionalParams
  }, true);
};

export const cricLudoDiceRolled = async (gameId: number, currentTurn: string, colour: string) => {
  buyStarsLogService(CL_EVENT.DICE_ROLLED, {
    ...getCLDiceRollEventParams(gameId, currentTurn, colour),
  }, true);
};

export const classicLudoDiceRolled = async (gameId: number, currentTurn: string, colour: string) => {
  buyStarsLogService(CLASSIC_LUDO_EVENT.DICE_ROLLED, {
    ...getCLDiceRollEventParams(gameId, currentTurn, colour),
  }, true);
};

export const cricLudoDiceRolledValue = async (gameId: number, value: number | string, currentTurn: string, colour: string, currentRound: any, timeLeft: number) => {
  buyStarsLogService(CL_EVENT.DICE_ROLL_VALUE, {
    ...getCLDiceRollValueEventParams(gameId, value, currentTurn, colour, currentRound, timeLeft),
  }, true);
};

export const classicLudoDiceRolledValue = async (gameId: number, value: number | string, currentTurn: string, colour: string, currentRound: any, timeLeft: number | null = null) => {
  buyStarsLogService(CLASSIC_LUDO_EVENT.DICE_ROLL_VALUE, {
    ...getCLDiceRollValueEventParams(gameId, value, currentTurn, colour, currentRound, timeLeft),
  }, true);
};

export const cricLudoDisconnectedPopupVisible = async (gameId: number) => {
  buyStarsLogService(CL_EVENT.DISCONNECTED_POP_UP, {
    gameId
  }, true);
};

export const classicLudoDisconnectedPopupVisible = async (gameId: number) => {
  buyStarsLogService(CLASSIC_LUDO_EVENT.DISCONNECTED_POP_UP, {
    gameId
  }, true);
};

export const cricLudoTokenPressed = async (
  gameId: number,
  userId: string,
  tokenId: number,
  colour: string,
  tokenProgress: number,
  initialTokenPosition: string,
  finalTokenPosition: string,
  currentRound: number
) => {
  buyStarsLogService(CL_EVENT.TOKEN_PRESSED, {
    ...getCLTokenPressedEventParams(gameId, userId, tokenId, colour, tokenProgress, initialTokenPosition, finalTokenPosition, currentRound),
  }, true);
};

export const classicLudoTokenPressed = async (
  gameId: number,
  userId: string,
  tokenId: number,
  colour: string,
  tokenProgress: number,
  initialTokenPosition: string,
  finalTokenPosition: string,
  currentRound: number
) => {
  buyStarsLogService(CLASSIC_LUDO_EVENT.TOKEN_PRESSED, {
    ...getCLTokenPressedEventParams(gameId, userId, tokenId, colour, tokenProgress, initialTokenPosition, finalTokenPosition, currentRound),
  }, true);
};

export const cricLudoTokenKilled = async (
  gameId: number,
  userId: string,
  tokenId: number,
  round: number
) => {
  buyStarsLogService(CL_EVENT.TOKEN_KILLED, {
    ...getCLTokenStateEventParams(gameId, userId, tokenId, round),
  }, true);
};

export const classicLudoTokenKilled = async (
  gameId: number,
  userId: string,
  tokenId: number,
  round: number
) => {
  buyStarsLogService(CLASSIC_LUDO_EVENT.TOKEN_KILLED, {
    ...getCLTokenStateEventParams(gameId, userId, tokenId, round),
  }, true);
};

export const cricLudoTokenReachedHome = async (
  gameId: number,
  userId: string,
  tokenId: number,
  round: number
) => {
  buyStarsLogService(CL_EVENT.TOKEN_REACHED_HOME, {
    ...getCLTokenStateEventParams(gameId, userId, tokenId, round),
  }, true);
};

export const classicLudoTokenReachedHome = async (
  gameId: number,
  userId: string,
  tokenId: number,
  round: number
) => {
  buyStarsLogService(CLASSIC_LUDO_EVENT.TOKEN_REACHED_HOME, {
    ...getCLTokenStateEventParams(gameId, userId, tokenId, round),
  }, true);
};
