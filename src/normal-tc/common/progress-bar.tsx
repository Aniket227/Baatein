import React, { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Animated, StyleSheet, Text, View } from 'react-native';
import BackgroundTimer from 'react-native-background-timer';
import { LinearGradient } from 'react-native-linear-gradient';
import { isMenaApp } from '../../components/constants/Constants';
import { AppColors } from '../../theme/colors';
import { FONT_WEIGHT } from '../../theme/typography';
import { scale360Width } from '../../utils/normalize-styles';

interface ProgressBarTypes {
  duration: number,
  onTimerEnd: () => void,
  comingFrom: string 
}

const ProgressBar = ({ duration, onTimerEnd, comingFrom = "" }: ProgressBarTypes) => {
  const { t } = useTranslation();
  const [timer, setTimer] = useState(duration || 0);
  const [progressWidth] = useState(() => new Animated.Value(0));
  const [startingDuration] = useState(duration);
  const animationRef = useRef<Animated.CompositeAnimation | null>(null);

  useEffect(() => {
    if (duration <= 0) {
      onTimerEnd();
      return;
    }
    const interval = BackgroundTimer.setInterval(() => {
      setTimer((prevTimer) => {
        if (prevTimer > 0) {
          return prevTimer - 1;
        } else {
          BackgroundTimer.clearInterval(interval);
          onTimerEnd();
          return 0;
        }
      });

    }, 1000);

    return () => BackgroundTimer.clearInterval(interval);
  }, []);

  useEffect(() => {
    animateProgressBar((timer / startingDuration) * scale360Width(312));
  }, [timer]);

  const animateProgressBar = (newWidth: number) => {
    animationRef.current?.stop();
    animationRef.current = Animated.timing(progressWidth, {
      toValue: (scale360Width(312)) - newWidth,
      duration: 1000, // Animation duration in milliseconds
      useNativeDriver: false, // Make sure to set useNativeDriver to false for width animation
    });
    animationRef.current.start();
  };

  useEffect(() => {
    return () => {
      animationRef.current?.stop();
      animationRef.current = null;
    };
  }, []);

  const innerFill = isMenaApp? '#503e67' : '#3d3726'


  return (<View style={styles.textAndProgressContainer}>
    <View style={styles.textContainer}>
      <Text style={styles.secondsText}><Text style={styles.secondsBold}>{`${timer}s `}</Text>{t('seconds_left')}</Text>
    </View>
    <View style={styles.container}>
      <LinearGradient colors={[AppColors.palette.sunflowerYellow, '#FFF9C9']} locations={[0, 1]} useAngle={true} angle={90} style={{ flex: 1 }}>

        <Animated.View style={[styles.progressBar, { width: progressWidth, backgroundColor: innerFill }]}>
        </Animated.View>
      </LinearGradient>

    </View>
  </View>

  );
};

const styles = StyleSheet.create({
  container: {
    height: scale360Width(12),
    borderColor: 'rgba(253,253,184,0.2)',
    borderWidth: scale360Width(1),
    borderRadius: scale360Width(6),
    overflow: 'hidden',
    width: scale360Width(312),
  },
  progressBar: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  textContainer: {
    justifyContent: 'center',
    alignItems: 'center',
  },

  progressText: {
    color: AppColors.palette.whiteColor,
    fontSize: 10,
    fontWeight: FONT_WEIGHT.BOLD,
  },
  secondsText: {
    color: '#ADA04B',
    fontSize: 10,
    fontWeight: FONT_WEIGHT.SEMI_BOLD,
    lineHeight: 14
  },
  textAndProgressContainer: {
    justifyContent: 'center',
    alignItems: 'center'
  },
  secondsBold: {
    color: AppColors.palette.lightButtercreamYellow,
    fontSize: 14,
    fontWeight: FONT_WEIGHT.BOLD,
  }
});

export default ProgressBar;