import React, { useCallback, useEffect, useRef } from 'react';
import { Dimensions, StyleSheet } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  runOnJS,
  withSequence,
  cancelAnimation
} from 'react-native-reanimated';
import { ImageConstants } from '../../../../constants/image-constants';
import SoundManager, { CricLudoSounds } from '../../ludo-sound-manager';
import { TokenColours } from './cell';
import { useSelector } from 'react-redux';
import { RootState } from '../../../../store';

interface AnimatedTokenProps {
  isClassicLudo: boolean;
  path: { x: number; y: number }[];
  onMoveEnd?: () => void;
  tokenColour: any;
}

const AnimatedToken: React.FC<AnimatedTokenProps> = ({ path, tokenColour, onMoveEnd, isClassicLudo }) => {
  const translateX = useSharedValue(path[0]?.x ?? 0);
  const translateY = useSharedValue(path[0]?.y ?? 0);
  const scale = useSharedValue(1);
  const isMounted = useSharedValue(true);
  const isTokenMounted = useRef(true);
  const HopAnimationTimeMS = 180;

  const hopOffset = 20;

  const playMoveSound = () => {
    SoundManager.getInstance().playSound(CricLudoSounds.token_move);
  };

  useEffect(() => {
    if (!path || path.length <= 1) return;

    const animateStep = (i: number) => {
      if (!isMounted.value || (!isTokenMounted.current)) return;
      if (i >= path.length) {
        onMoveEnd && runOnJS(onMoveEnd)();
        return;
      }

      runOnJS(playMoveSound)();

      const next = path[i];
      const currentX = translateX.value;
      const currentY = translateY.value;
      const dx = next.x - currentX;
      const dy = next.y - currentY;

      if (isClassicLudo) {
        if (Math.abs(dy) > Math.abs(dx)) {
          const directionY = dy < 0 ? -1 : 1;
          translateY.value = withSequence(
            withTiming(next.y - hopOffset * directionY, { duration: HopAnimationTimeMS / 2 }),
            withTiming(next.y, { duration: HopAnimationTimeMS / 2 }, (finished) => {
              if (finished) runOnJS(animateStep)(i + 1);
            })
          );
          translateX.value = withTiming(next.x, { duration: HopAnimationTimeMS });
        } else {
          const directionX = dx < 0 ? -1 : 1;
          translateX.value = withSequence(
            withTiming(next.x - hopOffset * directionX, { duration: HopAnimationTimeMS / 2 }),
            withTiming(next.x, { duration: HopAnimationTimeMS / 2 }, (finished) => {
              if (finished) runOnJS(animateStep)(i + 1);
            })
          );
          translateY.value = withTiming(next.y, { duration: HopAnimationTimeMS });
        }

        scale.value = withSequence(
          withTiming(1.2, { duration: HopAnimationTimeMS / 2 }),
          withTiming(1, { duration: HopAnimationTimeMS / 2 })
        );

      } else {
        // Animation for cric ludo
        let animationsCompleted = 0;
        const totalAnimations = 2;
        
        const checkAndProceed = () => {
          animationsCompleted++;
          if (animationsCompleted >= totalAnimations) {
            runOnJS(animateStep)(i + 1);
          }
        };

        translateX.value = withTiming(next.x, { duration: HopAnimationTimeMS }, (finished) => {
          if (finished) {
            runOnJS(checkAndProceed)();
          }
        });
        
        translateY.value = withTiming(next.y, { duration: HopAnimationTimeMS }, (finished) => {
          if (finished) {
            runOnJS(checkAndProceed)();
          }
        });
      }
    };

    animateStep(1);
    return () => {
      isMounted.value = false;
      isTokenMounted.current = false
      cancelAnimation(translateX);
      cancelAnimation(translateY);
      cancelAnimation(scale);
    };
  }, [path, isClassicLudo]);

  const getImageSource = useCallback((type: string) => {
    switch (type) {
      case TokenColours.BLUE:
        return isClassicLudo ? ImageConstants.CLASSIC_BLUE_PEG_ICON : ImageConstants.CL_BLUE_TOKEN_ICON;
      case TokenColours.GREEN:
        return isClassicLudo ? ImageConstants.CLASSIC_GREEN_PEG_ICON : ImageConstants.CL_GREEN_TOKEN_ICON;
      case TokenColours.RED:
        return isClassicLudo ? ImageConstants.CLASSIC_RED_PEG_ICON : ImageConstants.CL_RED_TOKEN_ICON;
      case TokenColours.YELLOW:
        return isClassicLudo ? ImageConstants.CLASSIC_YELLOW_PEG_ICON : ImageConstants.CL_YELLOW_TOKEN_ICON;
    }
  }, [isClassicLudo]);

  const animatedStyle = useAnimatedStyle(() => ({
    position: 'absolute',
    transform: [
      { translateX: translateX.value },
      { translateY: translateY.value },
      { scale: scale.value }
    ],
  }));

  return (
    <Animated.View style={[isClassicLudo ? styles.classicToken : styles.token, animatedStyle]}>
      <Animated.Image source={getImageSource(tokenColour)} style={styles.image} />
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  classicToken: {
    width: 22,
    height: 35,
    zIndex: 1000,
  },
  token: {
    width: (Dimensions.get('window').width * 0.065),
    height: (Dimensions.get('window').width * 0.065),
    zIndex: 1000,
  },
  image: {
    width: "100%",
    height: "100%",
  },
});

export default AnimatedToken;
