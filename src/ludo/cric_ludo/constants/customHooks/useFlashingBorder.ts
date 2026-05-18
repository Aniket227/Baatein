import { useEffect, useRef } from 'react';
import { useSharedValue, useAnimatedStyle, withRepeat, withSequence, withTiming, cancelAnimation } from 'react-native-reanimated';
import BackgroundTimer from 'react-native-background-timer';
import { Dimensions } from 'react-native';
const { width: screenWidth } = Dimensions.get('window');
export function useFlashingBorder({
  isMyTurn,
  isTournament,
  myColour,
  tokenType,
  diceValue,
  diceRollStatus,
  BG_COLOR,
  numberOfTokens
}: {
  isMyTurn: boolean;
  isTournament: boolean;
  myColour?: string;
  tokenType: string;
  diceValue: number | null;
  diceRollStatus: string  | number | null;
  BG_COLOR: Record<string, string>;
  numberOfTokens: number;
}) {
  const flashToken = useSharedValue(0);
  const pulseScale = useSharedValue(1);
  const timerRef = useRef<number | null>(null);

  const stopFlashing = () => {
    if (timerRef.current !== null) {
      BackgroundTimer.clearInterval(timerRef.current);
      timerRef.current = null;
    }
    flashToken.value = 0;
    pulseScale.value = 1;
    cancelAnimation(pulseScale);
  };

  useEffect(() => {
    const shouldFlash =
      (isTournament &&
        isMyTurn &&
        diceRollStatus === 'DICE_ROLLED' &&
        myColour === tokenType) ||
      (!isTournament && isMyTurn && diceValue && myColour === tokenType);

    if (shouldFlash) {
      timerRef.current = BackgroundTimer.setInterval(() => {
        flashToken.value = flashToken.value === 0 ? 1 : 0;
      }, 300);
            pulseScale.value = withRepeat(
        withSequence(
          withTiming(1.25, { duration: 400 }),
          withTiming(1, { duration: 400 })
        ),
        -1,
        true
      );
    } else {
      stopFlashing()
    }
    return () => {
      stopFlashing();
    };
  }, [isMyTurn, myColour, diceValue, diceRollStatus, tokenType]);

  const animatedBorderStyle = useAnimatedStyle(() => {
    return {
      borderColor: BG_COLOR[tokenType as keyof typeof BG_COLOR],
      borderWidth: flashToken.value ? 1.5 : 0,
      width: numberOfTokens > 1 ? (screenWidth * 0.05) :(screenWidth * 0.065),
      height: numberOfTokens > 1 ? (screenWidth * 0.05) :(screenWidth * 0.065),
      borderRadius: 50,
      zIndex: -1,
    };
  });
  return animatedBorderStyle;
}
