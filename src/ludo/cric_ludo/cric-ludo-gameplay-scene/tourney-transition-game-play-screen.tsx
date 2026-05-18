import React, { useEffect, useRef, useState } from 'react';
import { View, StyleSheet } from 'react-native';
import { useTranslation } from 'react-i18next';
import BackgroundTimer from 'react-native-background-timer';
import { ImageConstants } from '../../../constants/image-constants';
import { SCREEN_HEIGHT, SCREEN_WIDTH } from '../../../components/constants/Constants';
import LottieView from 'lottie-react-native';
import { palette } from '../../../theme/palette';

interface GameStartTransitionScreenProps {
}

const GameStartTransitionScreen: React.FC<GameStartTransitionScreenProps> = () => {
  const { t } = useTranslation();
  const timerRef = useRef<number | null>(null);
  const [hideVisibility, setHideVisibility] = useState(true)

  useEffect(() => {

    timerRef.current = BackgroundTimer.setTimeout(() => {
      setHideVisibility(false)
    }, 6500);

    return () => {
      if (timerRef.current) {
            BackgroundTimer.clearTimeout(timerRef.current);
          }
        };
  }, []);

  return (
    hideVisibility ? 
      <View style={styles.container}>
        <LottieView key={'ludoMM'} style={styles.loader} source={ImageConstants.TOURNEY_GAME_START_BG} loop={false} autoPlay />
      </View>
    : null
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    top: -SCREEN_HEIGHT*0.03,
    left: 0,
    bottom: 0,
    right: 0,
    height: SCREEN_HEIGHT,
    width: SCREEN_WIDTH,
            backgroundColor: palette.seaBlue,
    zIndex: 1000
  },
  loader: {
    width: '100%',
    height: "100%",
},
});

export default GameStartTransitionScreen;