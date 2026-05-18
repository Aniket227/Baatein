import React, { useEffect, useState, useRef } from 'react';
import { View, Text, StyleSheet, Image } from 'react-native';
import { useSelector } from 'react-redux';
import { ImageConstants } from '../../../constants/image-constants';
import { subscribeData, unsubscribeData } from '../../cric_ludo/realtimeService';
import { RootState } from '../../../store';
import { palette } from '../../../theme/palette';
import BackgroundTimer from 'react-native-background-timer';
import { useNavigation } from '@react-navigation/core';

interface LudoGameOverBannerProps {
  won: boolean;
}

const CreatorGameOverBannerTimeout = 40000;

const LiveLudoGameOverBanner: React.FC<LudoGameOverBannerProps> = ({ won }) => {
  const navigation = useNavigation();
  const [winnerUserId, setWinnerUserId] = useState<string | null>(null);
  const gameIdRef = useRef<string | null>(null);
  const subscriptionRef = useRef<((a: any, b?: string | null | undefined) => void) | null>(null);
  const goBackTimer = useRef<number | null>(null);
  const currentLiveGameId = useSelector((state: RootState) => state.ludoLiveGame.currentLiveGameId);
  const liveGameInfo = useSelector((state: RootState) => state.ludoLiveGame.liveGameInfo);
  const currentUserId = useSelector((state: RootState) => state.user.authUid);

  const winnerRef = useRef<string | null>(null);
  const isCreatorFlow = useSelector((state: RootState) => state.ludoLiveGame.isCreator);

  const gameInfoPattern = /^(\d+)\/\1$/;

  useEffect(() => {
    console.log("isCreatorFlow", isCreatorFlow, "liveGameInfo", liveGameInfo, "gameInfoPattern", gameInfoPattern.test(liveGameInfo || ''))
    if (isCreatorFlow && liveGameInfo && gameInfoPattern.test(liveGameInfo || '')) {
      goBackTimer.current = BackgroundTimer.setTimeout(() => {
        navigation.pop()
      }, CreatorGameOverBannerTimeout)
    }
  }, [liveGameInfo, isCreatorFlow, navigation]);

  useEffect(() => {
    console.log('LiveLudoGameOverBanner rendred')
    return () => {
      console.log("unsubscribing");
      if (subscriptionRef.current && gameIdRef.current) {
        console.log("unsubscribing", gameIdRef.current);
        const winnerPath = `/ludo-v1/games/${gameIdRef.current}/winner/userId`;
        unsubscribeData(winnerPath, subscriptionRef.current);
        subscriptionRef.current = null;
      }
      // Reset winner details on unmount
      console.log("unsubscribing", gameIdRef.current);
      setWinnerUserId(null);
      gameIdRef.current = null;
      winnerRef.current = null;
    };
  }, []);

  useEffect(() => {
    // Capture gameId only once on mount
    if (currentLiveGameId && !winnerRef.current) {
      console.log("currentLiveGameId", currentLiveGameId, "winnerRef.current", winnerRef.current);
      gameIdRef.current = currentLiveGameId;
      // Subscribe to winner details
      const winnerPath = `/ludo-v1/games/${currentLiveGameId}/winner/userId`;
      subscriptionRef.current = subscribeData(winnerPath, (winnerUserId: string) => {
        if (winnerUserId) {
          setWinnerUserId(winnerUserId);
          console.log("winnerUserId", winnerUserId, "currentUserId", currentUserId, "winnerRef.current", winnerRef.current, "gameIdRef.current", gameIdRef.current);
          winnerRef.current = winnerUserId;
        }
      });
    }

  }, [currentLiveGameId]);

  const isCurrentUserWinner = winnerUserId === currentUserId;

  return (
    <View style={styles.container}>
      <Image source={ImageConstants.CL_LIVE_GAME_OVER} style={styles.bannerImage} />
      <Text style={styles.messageText}>
        {
          winnerUserId
            ? isCurrentUserWinner
              ? 'You won! Well Played!'
              : 'You lost!'
            : 'loading..'
        }
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: palette.ludoUserHomeBackground,
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 32,
    paddingHorizontal: 8,
  },
  gradientTextContainer: {
    borderRadius: 8,
    paddingHorizontal: 8,
    marginBottom: 8,
  },
  gameOverText: {
    fontSize: 36,
    fontWeight: 'bold',
    textAlign: 'center',
    color: palette.ludoWhite,
    letterSpacing: 2,
    // The gradient is applied by the parent LinearGradient
    backgroundColor: 'transparent',
  },
  messageText: {
    fontSize: 18,
    color: palette.ludoWhite,
    textAlign: 'center',
    marginTop: 8,
    fontWeight: '600',
  },
  winnerDetailsText: {
    fontSize: 14,
    color: palette.ludoWhite,
    textAlign: 'center',
    marginTop: 4,
    fontWeight: '400',
  },
  bannerImage: {
    height: 100,
    width: 150
  }
});

export default LiveLudoGameOverBanner; 