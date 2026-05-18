import React, { useCallback, useMemo } from 'react';
import { View, StyleSheet, Image } from 'react-native';
import Animated, { useSharedValue, useAnimatedStyle, interpolate } from 'react-native-reanimated';
import { useSelector } from 'react-redux';
import { RootState } from '../../store';
import LinearGradient from 'react-native-linear-gradient';
import { ImageConstants } from '../../constants/image-constants';
import { PlayersPosition } from '../../ludo/cric_ludo/constants/constants';
import { palette } from '../../theme/palette';

interface OptimizedAudioLevelIndicatorProps {
  onToggleMute?: () => void;
  isMuted?: boolean;
  style?: any;
  showMicButton?: boolean;
  height: number;
  width: number;
  updateInterval?: number;
  smoothingFactor?: number;
  threshold?: number;
  position: PlayersPosition;
}

const OptimizedAudioLevelIndicator: React.FC<OptimizedAudioLevelIndicatorProps> = ({
  onToggleMute,
  style,
  showMicButton = true,
  height,
  width,
  updateInterval = 50,
  smoothingFactor = 0.3,
  threshold = 5,
  position
}) => {
  const animatedValue = useSharedValue(0);

  const voiceChatMuted = useSelector((state: RootState) => state.ludoLiveGame?.voiceChat?.isMuted || false);
  const activeSpeakers = useSelector((state: RootState) => state.ludoLiveGame?.voiceChat?.activeSpeakers[position]);

  const isActuallyMuted = voiceChatMuted;

  // Smooth animation for audio level changes
  React.useEffect(() => {
    const targetValue = isActuallyMuted ? 0 : (activeSpeakers?.volume || 0) / 255;
    animatedValue.value = targetValue
    // animatedValue.value = withTiming(targetValue, {
    //   duration: 10,
    // });
  }, [activeSpeakers?.volume, isActuallyMuted]);

  // Animated style for the audio level fill
  const animatedStyle = useAnimatedStyle(() => {
    const barWidth = interpolate(
      animatedValue.value,
      [0, 1],
      [width, 0]
    );

    return {
      width: barWidth,
      height: height + 3,
    };
  });

  /** 🔹 Memoized dynamic styles */
  const barContainerStyle = useMemo(
() => [
      styles.barContainer,
      { height, width },
      position === PlayersPosition.bottom ? styles.barContainerFlipVertical : null
    ],
    [height, width, position]
  );

  const gradientBarStyle = useMemo(
    () => [styles.gradientBar, { height, width }],
    [height, width]
  );

  const micButtonStyle = useMemo(
    () => [
      styles.micButton,
      styles.micButtonInner,
      { height, width: height },
      position === PlayersPosition.bottom ? styles.micButtonBottom : null
    ],
    [height, position]
  );

  const micImageStyle = useMemo(
    () => ({ height, width: height }),
    [height]
  );

  // Memoized gradient colors to prevent recreation
  const gradientColors = useMemo(() => [
    palette.blackColor, // Black
    palette.lightRedColor, // Red
    palette.orange, // Orange
    palette.darkYellowColor, // Yellow
    palette.lightGreenClr, // Green
  ], []);

  // Memoized gradient locations
  const gradientLocations = useMemo(() => [0, 0.2, 0.4, 0.6, 1], []);

  // Optimized render function for gradient bar
  const renderGradientBar = useCallback(() => {
    return (
      <View style={barContainerStyle}>
        <LinearGradient
          colors={gradientColors}
          locations={gradientLocations}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={gradientBarStyle}
        >
          <Animated.View
            style={[
              styles.audioLevelFill,
              animatedStyle
            ]}
          />
        </LinearGradient>
      </View>
    );
  }, [width, height, showMicButton, gradientColors, gradientLocations, animatedStyle, position]);

  // Optimized render function for mic button
  const renderMicButton = useCallback(() => {
    if (!showMicButton) return null;

    return (
      <View style={micButtonStyle}>
        <Image source={!isActuallyMuted ? ImageConstants.LL_MUTED : ImageConstants.LL_MUTED} resizeMode="stretch" style={micImageStyle} />
      </View>
    );
  }, [showMicButton, height, onToggleMute, isActuallyMuted]);

  return (
    <View style={[styles.container, style]}>
      {renderGradientBar()}
      {renderMicButton()}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  barContainer: {
    position: 'relative',
    borderRadius: 20,
    overflow: 'hidden',
    borderWidth: 0.5,
    borderColor: palette.whiteColor,
  },
  barContainerFlipVertical: {
    transform: [{ rotate: '180deg' }]
  },
  gradientBar: {
    position: 'absolute',
    left: 0,
    top: 0,
    borderRadius: 18,
    justifyContent: 'center',
  },
  audioLevelFill: {
    backgroundColor: palette.bluePurpleColor
  },
  micButton: {
    position: 'absolute',
    right: '-18%',
    borderRadius: 25,
    backgroundColor: palette.quickLightSilverColor,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: palette.blackColor,
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5
  },
  micButtonBottom: {
    left: '-18%',
  },
  micButtonInner: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  micButtonRing: {
    position: 'absolute',
    borderRadius: 25,
    borderWidth: 1,
    opacity: 0.6,
  },
});

export default React.memo(OptimizedAudioLevelIndicator); 