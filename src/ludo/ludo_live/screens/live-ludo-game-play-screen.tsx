import React, { useEffect, useRef, useState, useMemo } from 'react';
import { ImageBackground, StyleSheet, View, BackHandler } from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigation, useRoute } from '@react-navigation/native';
import BackgroundTimer from 'react-native-background-timer';
import { ImageConstants } from '../../../constants/image-constants';
import { RootState } from '../../../store';
import CricLudoGameplayScreen from '../../cric_ludo/cric-ludo-gameplay-scene/cric-ludo-gameplay-screen';
import LiveLudoCallStatus from '../components/LiveLudoCallStatus';
import LiveLudoGameOverBanner from '../components/LudoGameOverBanner';
import { useVoiceChat } from '../../hooks/useVoiceChat';
import { useTranslation } from 'react-i18next';
import { resetLudoGameState } from '../../redux/actions/ludo-game/ludoGameStore';
import LudoSubscriptionManager from '../../cric_ludo/ludo-firebase-subscribers-manger';
import { resetLivegameState, resetLiveRequestState } from '../../redux/actions/ludo-game/ludoLiveGameStore';
import { Game_State } from '../../redux/actions/ludo-game/ludo-actions-types';
import { resetLudoLiveGameState } from '../../redux/actions/ludo-game/ludoLiveGameStore';
import { LudoLiveRejoinPopup } from '../components/LudoLiveRejoinPopup';
import { LudoLiveExitPopup } from '../components/ludo-live-exit-popup';
import { LudoLiveContest } from '../../redux/actions/ludo-live-contests/action/ludo-live-contests-action-types';
import { ContestProvider } from '../context/ContestContext';
const gameInfoPattern = /^(\d+)\/\1$/;
const gameOverTimeout = 7000;


const LiveLudoGamePlayScreen: React.FC = () => {
  const { t } = useTranslation()

  const dispatch = useDispatch();
  const navigation = useNavigation();
  const navigationParams = useRoute().params;
  const currentLiveGameId = useSelector((state: RootState) => state.ludoLiveGame.currentLiveGameId);
  const liveGameInfo = useSelector((state: RootState) => state.ludoLiveGame.liveGameInfo);
  const isLastGame = useSelector((state: RootState) => state.ludoLiveGame.isLastGame);
  const incomingRequest = useSelector((state: RootState) => state.ludoLiveGame.liveLudoIncomingRequest);
  const voiceChat = useSelector((state: RootState) => state.ludoLiveGame.voiceChat);
  const ludoGameState = useSelector((state: RootState) => state.ludo.gameState);
  const ludoGameData = useSelector((state: RootState) => state.ludo);
  const currentUserId = useSelector((state: RootState) => state.user.authUid);
  const requestId = useSelector((state: RootState) => state.ludoLiveGame.requestId);
  const [hideCallStatus, setHideCallStatus] = useState(false);
  const [showGameOverBanner, setShowGameOverBanner] = useState(false);
  const [showRejoinPopup, setShowRejoinPopup] = useState(false);
  const [showExitPopup, setShowExitPopup] = useState(false);
  const [gameWon, setGameWon] = useState(false);
  const { handleLeaveChannel } = useVoiceChat();
  const gameIdRef = useRef<any>(null);



  const contest = navigationParams && 'contest' in navigationParams ? navigationParams.contest as LudoLiveContest : undefined;
  const creatorFlow = navigationParams && 'contest' in navigationParams ? navigationParams.isCreatorFlow as boolean : false;

  useEffect(() => {
    dispatch(resetLudoGameState())
    LudoSubscriptionManager.getInstance().reset()
    timerRef.current = null;
    return () => {
      setHideCallStatus(false)
      if (liveGameInfo && gameInfoPattern.test(liveGameInfo || '')) {
        dispatch(resetLivegameState());
        dispatch(resetLiveRequestState());
      }
      gameIdRef.current = null;
      // Leave Agora audio channel and stop using mic on unmount
      handleLeaveChannel();
      timerRef.current = null;
      // Reset all live game state including agoraVoiceChannelResponse
      dispatch(resetLudoLiveGameState());
    };
  }, [])

  const handleExitGame = () => {
    handleLeaveChannel();
    // Reset all states before navigating back
    setShowGameOverBanner(false);
    setShowRejoinPopup(false);
    setHideCallStatus(false);
    setGameWon(false);
    setShowExitPopup(false);

    // Clear any background timers
    BackgroundTimer.clearTimeout();

    // Reset Redux states
    dispatch(resetLudoLiveGameState());
    dispatch(resetLudoGameState());

    if (navigation.canGoBack()) {
      // Pop the screen from navigation stack to ensure complete reset
      navigation.pop();
    }
  };

  useEffect(() => {
    const backHandler = BackHandler.addEventListener('hardwareBackPress', () => {
      setShowExitPopup(true);
      return true;
    });
    return () => backHandler.remove();
  }, []);


  // Show game over banner when game is finished
  const timerRef = useRef<any>(null);
  useEffect(() => {
    if (ludoGameState === Game_State.FINISHED || ludoGameState === Game_State.WINNINGS_DISTRIBUTED) {
      // Only show banner if we have a current game ID (meaning a game just finished)
      if (currentLiveGameId) {
        setShowGameOverBanner(true);
        const captureIsLastGame = isLastGame
        dispatch(resetLudoGameState())
        if (!timerRef.current) {
          timerRef.current = BackgroundTimer.setTimeout(() => {
            if (!contest && captureIsLastGame) {
              console.log("LiveLudoGamePlayScreen navigation.pop()");
              navigation.pop()
            }
            if (timerRef.current) {
              BackgroundTimer.clearTimeout(timerRef.current);
              timerRef.current = null;
            }
            setShowGameOverBanner(false);
            if (captureIsLastGame) {
              console.log("LiveLudoGamePlayScreen setShowRejoinPopup(true). currentValue", showRejoinPopup);
              setShowRejoinPopup(true);
            }
          }, gameOverTimeout);
        }
      }
    }
  }, [ludoGameState, ludoGameData, currentLiveGameId, isLastGame]);

  // Hide game over banner when game state becomes READY
  useEffect(() => {
    if (ludoGameState === Game_State.READY) {
      setHideCallStatus(true);
    }
  }, [ludoGameState]);

  // Reset hideCallStatus when a new join request is initiated
  useEffect(() => {
    if (requestId) {
      setHideCallStatus(false);
      setShowRejoinPopup(false);
    }
  }, [requestId]);




  const cricLudoGameplayComponent = useMemo(() => {
    console.log("LiveLudoGamePlayScreen cricLudoGameplayComponent currentLiveGameId", currentLiveGameId);
    if (currentLiveGameId) {
      if (gameIdRef.current !== currentLiveGameId) {
        gameIdRef.current = currentLiveGameId;
      }
      console.log("LiveLudoGamePlayScreen cricLudoGameplayComponent CricLudoGameplayScreen returned", currentLiveGameId);
      return (
        <ContestProvider contest={contest}>
          <CricLudoGameplayScreen
            key={`CL_LIVE_GAME_PLAY_LOBBY_${currentLiveGameId}`}
            gameId={currentLiveGameId}
          />
        </ContestProvider>
      );
    }
    gameIdRef.current = null;
    return null;
  }, [currentLiveGameId, contest]);


  const callStatus = voiceChat.callStatus;


  const shouldShowCallStatus =
    !hideCallStatus && (
      cricLudoGameplayComponent === null ||
      ludoGameState === null ||
      ludoGameState === 'INITIALISED' ||
      (requestId && !currentLiveGameId) // Show call status when join request is pending (requestId exists but no game yet)
    );


  const userName = contest?.creatorDisplayName || 'Opponent';
  const userAvatar = contest?.creatorAvatar

  return (
    <ImageBackground
      source={ImageConstants.CLASSIC_LUDO_GAME_PLAY_BG}
      style={styles.container}
    >
      {cricLudoGameplayComponent}
      {
        shouldShowCallStatus
          ? <View style={styles.popupOverlay}>
            <LiveLudoCallStatus
              userName={userName}
              userAvatar={userAvatar}
            />
          </View>
          : null
      }
      {showGameOverBanner && (
        <View style={styles.gameOverOverlay}>
          <LiveLudoGameOverBanner won={gameWon} />
        </View>
      )}
      {contest && !creatorFlow && (
        <LudoLiveRejoinPopup
          contest={contest}
          isVisible={showRejoinPopup}
          onClose={() => setShowRejoinPopup(false)}
        />
      )}
      <LudoLiveExitPopup
        showExitPopup={showExitPopup}
        updateShowExit={setShowExitPopup}
        onExit={handleExitGame}
      />
    </ImageBackground>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    width: '100%',
    height: '100%',
  },
  popupOverlay: {
    position: 'absolute',
    top: 0, left: 0, right: 0, bottom: 0,
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1000,
  },
  gameOverOverlay: {
    position: 'absolute',
    top: 0, left: 0, right: 0, bottom: 0,
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1001,
  },
});

export default LiveLudoGamePlayScreen; 