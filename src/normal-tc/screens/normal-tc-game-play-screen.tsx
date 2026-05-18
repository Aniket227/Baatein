import { StackActions, useNavigation } from "@react-navigation/core";
import debounce from "lodash/debounce";
import { useCallback, useEffect, useMemo, useState } from 'react';
import { useTranslation } from "react-i18next";
import {
  BackHandler,
  ImageBackground,
  Platform,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import FastImage from "@d11/react-native-fast-image";
import { batch, useDispatch, useSelector } from "react-redux";
import NetworkStrengthIndicator from "../../components/common/network-strength-indicator";
import { UserInteractions } from "../../components/common/user-interactions";
import { isMenaApp } from "../../components/constants/Constants";
import { ImageConstants } from '../../constants/image-constants';
import { useNetworkInfo } from "../../hooks/useNetworkInfo";
import { Emoji } from "../../ludo/redux/actions/ludo-game/ludo-actions-types";
import KeepAwake from '../../native-modules/keep-awake';
import { NORMAL_TC_ROUTE_NAMES, ROUTE_NAMES, TRUMP_ROUTE_NAMES } from "../../navigation/constants";
// import {
//   fetchNormalTCAllContests,
//   fetchWalletBalance,
// } from "../../store/slices";
// import { setPlayGameSound } from "../../redux/actions/common-config/common-config-action";
import { joinContestNormalTC, resetNormalTCMatchMaking } from "../../redux/actions/normal-tc/normal-tc-match-making/normal-tc-match-making-action";
import { RootState, useAppDispatch } from "../../store";
import { palette } from "../../theme/palette";
// import GameplayIssuePopUp, {
//   ISSUE_TYPE,
// } from "../../trump/components/table/game-play-issue-popup";
// import { TABLE_LOWER_SCREEN } from "../../trump/screens/game-play-screen";
import { isAndroid } from "../../utils/common";
import { NormalTCCaptainSelectionComponent } from "../components/normal-tc-captain-selection-component";
import { NormalTCRoundStartComponent } from "../components/normal-tc-round-start-component";
import { NormalTCWaitingComponent } from "../components/normal-tc-waiting-component";
import GameManager from "../gameManager";
import {
  resetGameState,
  ResetTableLevelLiveData
} from "../normal-tc-redux/actions";
import { ResetTableLevelStaticData } from "../normal-tc-redux/actions/normal-tc-static-data/normal-tc-static-data-action";
import {
  GameState,
  UserPosition,
} from "../normal-tc-redux/actions/type-definitions/normal-tc-game-state";
import { RealtimeDataAccessorService } from "../service/dataAccessorService";
import { TCV4GameSubscriber } from "../service/normal-tc-realtime-game-data-subscriber";
import { styles } from './styles/normal-tc-game-play-screen-styles';
import { setPlayGameSound } from "../../store/slices";
import { GAME_TYPES, TABLE_LOWER_SCREEN } from "../../types/gameTypes";
import GamesExitPopup from "../../components/common/games-exit-popup";
import { buyStarsLogService } from "../../services/analyticsService";
import { TC_V4_EVENT_KEY } from "../../services/analyticsService/trump-event-constants";
import GamesResultsScreen from "../../components/common/games-winner-screen";

export type NormalTCGamePlayScreenProps = {
  newGameReference: number;
};
export enum POPUP_TYPE {
  LOW_BALANCE = 'LOW_BALANCE',
  EXIT = 'EXIT',
}
interface PROPS {
  conversationId: string;
  comingFrom?: string
}
export default function TrumpGamePlayScreenV4({ conversationId, comingFrom }: PROPS) {
  const dispatch = useAppDispatch();
  const navigation = useNavigation();
  const matchMakingLoader = useSelector(
    (state: RootState) => state.normalTCMatchMakingData.matchMakingLoader,
  );
  const agentData = useSelector((state: RootState) => state.hcGameReducer.agentData)
  const newGameReference = useSelector(
    (state: RootState) => state.normalTCMatchMakingData.newGameReference,
  );

  const winnings = useSelector(
    (state: RootState) => state.nTCLiveGameReducer.winnings,
  );

  // const normalTCSelectedFormatId = useSelector(
  //   (state: RootState) => state.normaTCAllContests.normalTCSelectedFormatId,
  // );
  const { t } = useTranslation();
  const gameState = useSelector(
    (state: RootState) => state.nTCLiveGameReducer.gameState,
  );
  const users =
    useSelector((state: RootState) => state.nTCLiveGameReducer.users) || {};
  const currentRound = useSelector(
    (state: RootState) => state.nTCLiveGameReducer.currentRound,
  );
  const tableId = useSelector(
    (state: RootState) => state.nTCStaticDataReducer.tableId,
  );

  const playGameSound: boolean = useSelector(
    (state: RootState) => state.commonConfig.playGameSound,
  );

  const isCaptAllowed: boolean = useSelector(
    (state: RootState) => state.nTCStaticDataReducer.isCaptAllowed,
  );

  const userId = users[UserPosition.right]?.userId || "";

  const { isConnected, isInternetReachable } = useNetworkInfo();
  const [tableLowerScreen, setTableLowerScreen] = useState(-1);
  const [showExitPopup, setShowExitPopup] = useState<boolean>(false);
  const [usersScoreData, setUsersScoreData] = useState<any>()

  useEffect(() => {
    const backHandler = BackHandler.addEventListener(
      'hardwareBackPress',
      () => {
        setShowExitPopup(true);
        return true;
      },
    );
    return () => {
      dispatch(resetNormalTCMatchMaking());
      TCV4GameSubscriber.removeAllSubscriptions();
      dispatch(ResetTableLevelStaticData());
      dispatch(resetGameState());
      backHandler.remove();
      if (isAndroid()) {
        KeepAwake.deactivate();
      }
    };
  }, []);

  useEffect(() => {
    if (newGameReference) {
      GameManager.prepareGame(newGameReference).then(tableId => {
        if (tableId) {
          TCV4GameSubscriber.initializeGame(tableId as string);
        }
      });
    }
    if (isAndroid()) {
      KeepAwake.activate();
    }
    return () => {
      if (isAndroid()) {
        KeepAwake.deactivate();
      }
    };
  }, [newGameReference, matchMakingLoader]);

  const resetNTC = () => {
    batch(() => {
      dispatch(resetNormalTCMatchMaking());
      dispatch(ResetTableLevelLiveData());
      dispatch(ResetTableLevelStaticData());
      dispatch(resetGameState());
      TCV4GameSubscriber.removeAllSubscriptions();
    })
  };

  const onExit = () => {
    buyStarsLogService(TC_V4_EVENT_KEY.TC_EXIT_TO_LOBBY_FROM_WINNER_SCREEN)
    resetNTC()
    if (comingFrom == "GameTab") {
      navigation?.replace(ROUTE_NAMES.CHAT_SCREEN, {
        conversation_id: conversationId,
        agent_id: agentData._id,
        agentData: agentData
      })
    } else {
      navigation.dispatch(StackActions.pop(1));
    }
  }

  const startAnotherGame = async () => {
    buyStarsLogService(TC_V4_EVENT_KEY.REGOIN_CLICKED)
    resetNTC()
    const joinData = await dispatch(joinContestNormalTC({
      contestId: null,
      agentId: agentData._id,
      userId: userId || '',
      conversation_id: conversationId,
      gameType: "TRUMP_CARD",
      tcVersion: "HAND_CRICKET",
      conversationId: conversationId
    }))
    navigation.dispatch(StackActions.replace(ROUTE_NAMES.CHAT_GAMEPLAY_SCREEN, { conversationId: conversationId, agentData: agentData, agentId: agentData._id, contestInstanceId: joinData?.payload?.data?.contestInstanceId, gameType: GAME_TYPES.STAT_CLASH, comingFrom: comingFrom }));
  }

  useEffect(() => {
    const navigateToWinnerScreen = async () => {
      const scoreData = await RealtimeDataAccessorService.getUsersScoreData(tableId);
      setUsersScoreData(scoreData)
    }
    let timer: NodeJS.Timeout;
    if (
      (gameState === GameState.winningDisbursed || gameState === GameState.finished)) {
      // dispatch(fetchNormalTCAllContests(normalTCSelectedFormatId, false));
      // dispatch(fetchWalletBalance(false));
      timer = setTimeout(() => {
        navigateToWinnerScreen()
      }, 2000);
    } else if (gameState === GameState.abandoned) {
      setTableLowerScreen(TABLE_LOWER_SCREEN.ABANDONED);
    }
    return () => {
      if (timer) clearTimeout(timer);
    };
  }, [gameState, Object.keys(winnings || {}).length]);

  const debounceConnectionStateUpdate = useMemo(() => debounce(() => {
    if (!isConnected || !isInternetReachable) {
      setTableLowerScreen(TABLE_LOWER_SCREEN.DISCONNECTED);
    } else {
      setTableLowerScreen(-1);
    }
  }, 2000), [isConnected, isInternetReachable]);

  useEffect(() => {
    debounceConnectionStateUpdate();
  }, [isConnected, isInternetReachable]);

  const onEmojiSelect = useCallback((emojiId: string, emoji: Emoji) => {
    RealtimeDataAccessorService.setUserReaction(tableId, userId, emojiId);
  }, [tableId, userId]);

  const handleSoundPlay = useCallback(() => {
    dispatch(setPlayGameSound(!playGameSound));
  }, [dispatch, playGameSound]);

  const OsVer = Platform.constants.Release;

  const quitGame = () => {
    buyStarsLogService(TC_V4_EVENT_KEY.TC_EXIT_IN_BETWEEN_GAME, {
    });
    batch(() => {
      dispatch(resetNormalTCMatchMaking());
      TCV4GameSubscriber.removeAllSubscriptions();
      dispatch(ResetTableLevelStaticData());
      dispatch(ResetTableLevelLiveData());
      dispatch(resetGameState());
    })
    try {
      navigation.dispatch(
        StackActions.pop(1)
      )
    } catch (error) {
      // Bugsnag.notify(error)
      navigation.goBack();
    }
  };

  return (
    <>
      {isMenaApp ? (
        <TouchableOpacity
          style={styles.exitTextContainerStyle}
          onPress={() => setShowExitPopup(true)}>
          <Text style={styles.exitTextStyle}>{t('exit_camel')}</Text>
        </TouchableOpacity>
      ) : null}
      <ImageBackground
        source={ImageConstants.NORMAL_TC_GAME_PLAY_SCREEN}
        resizeMode="cover"
        style={styles.tableContainerStyle}>
        {gameState == GameState.finished ?
          <GamesResultsScreen players={usersScoreData} gameType={GAME_TYPES.TRUMP_CARD} gradientColor={palette.statClashWinnerScreenGradient} onReturn={onExit} onPlayAgain={startAnotherGame} agentData={agentData} titleTextStyle={{ color: palette.whiteColor }} containerStyle={{ justifyContent: 'start' }} />
          : <>
            <NormalTCWaitingComponent />
            {isCaptAllowed ? <NormalTCCaptainSelectionComponent /> : null}
            <NormalTCRoundStartComponent />
            <GamesExitPopup showExitPopup={showExitPopup} updateShowExit={setShowExitPopup} onExit={quitGame} />
            <UserInteractions
              onSubmit={onEmojiSelect}
              otherProps={{
                tableId,
                gameType: 'SC',
                currentRound,
                userId,
              }}
            />
            {/* <NetworkStrengthIndicator positionStyle={styles.positionStyle} gameId={tableId} warnUser /> */}
            {gameState === GameState.running ? (
              <TouchableOpacity
                style={[
                  styles.bottomSecondContainer,
                  OsVer === '15'
                    ? styles.bottomSecondContainerExtraHeight
                    : styles.emptyContainer,
                ]}
                onPress={handleSoundPlay}>
                {playGameSound ? (
                  <FastImage
                    source={ImageConstants.SC_SOUND_ON}
                    resizeMode={FastImage.resizeMode.contain}
                    style={styles.soundStyle}
                  />
                ) : (
                  <FastImage
                    source={ImageConstants.SC_SOUND_OFF}
                    resizeMode={FastImage.resizeMode.contain}
                    style={styles.soundStyle}
                  />
                )}
              </TouchableOpacity>
            ) : null}
          </>}
      </ImageBackground>
    </>
  );
}
