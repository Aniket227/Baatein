import React, { useEffect, useRef, useState } from 'react';
import { View, Text, Image, StyleSheet, Animated, TouchableOpacity } from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import * as Progress from 'react-native-progress';
import BackgroundTimer from 'react-native-background-timer';
import { RootState } from '../../../store';
import LinearGradient from 'react-native-linear-gradient';
import { ImageConstants } from '../../../constants/image-constants';
import { useNavigation } from '@react-navigation/core';
import LottieView from 'lottie-react-native';
import { SCREEN_WIDTH } from '../../../components/constants/Constants';
import { AppColors } from '../../../theme/colors';
import { palette } from '../../../theme/palette';
import { setLiveLudoIncomingRequestFailed } from '../../redux/actions/ludo-game/ludoLiveGameStore';

const AnimatedLottieView = Animated.createAnimatedComponent(LottieView);

const liveScreenWaitingTimeout = 40000;

export type LiveLudoCallStatusProps = {
  userName: string;
  userAvatar: string;
};

export const LiveLudoCallStatus: React.FC<LiveLudoCallStatusProps> = ({ userName, userAvatar }) => {
  const dispatch = useDispatch();
  const navigation = useNavigation()
  const status = useSelector((state: RootState) => state.ludoLiveGame.voiceChat.callStatus);
  const isRequestRejected = useSelector((state: RootState) => state.ludoLiveGame.requestRejected);
  const isRequestFailed = useSelector((state: RootState) => state.ludoLiveGame.requestFailed);
  const isCreator = useSelector((state: RootState) => state.ludoLiveGame.isCreator);
  const [progress, setProgress] = useState(0);

  const goBackTimer = useRef<number | null>(null);
  const timerRef = useRef<number | null>(null);
  useEffect(() => {
    goBackTimer.current = BackgroundTimer.setTimeout(() => {
      dispatch(setLiveLudoIncomingRequestFailed(true));
    }, liveScreenWaitingTimeout);
    return () => {
      if (goBackTimer.current) {
        BackgroundTimer.clearTimeout(goBackTimer.current)
        goBackTimer.current = null
      }
      if (timerRef.current) {
        setProgress(0)
        BackgroundTimer.clearTimeout(timerRef.current)
      }
    }
  }, [])

  useEffect(() => {
    if ((status === 'oncall' || status === 'disconnected') && goBackTimer.current) {
      BackgroundTimer.clearTimeout(goBackTimer.current)
      goBackTimer.current = null
    }
  }, [status])

  useEffect(() => {
    if (isRequestRejected || isRequestFailed) {
      if (goBackTimer.current) {
        BackgroundTimer.clearTimeout(goBackTimer.current)
        goBackTimer.current = null
      }
      timerRef.current = BackgroundTimer.setTimeout(() => {
        setProgress((_progress: number) => {
          const newProgress = _progress + 0.016
          if (newProgress >= 1 && timerRef) {
            BackgroundTimer.clearTimeout(timerRef)
            navigation.pop()
          }
          return newProgress
        })
      }, 100)
    }
    return () => {
      if (timerRef.current) {
        BackgroundTimer.clearTimeout(timerRef.current)
      }
    }
  }, [isRequestRejected, isRequestFailed, progress])

  const goBack = () => {
    if (timerRef.current) {
      BackgroundTimer.clearTimeout(timerRef.current)
    }
    navigation.goBack()
  }

  return (
    <View style={styles.container}>
      <View style={styles.topContainer}>
        <View style={styles.avatarWrapper}>
          {userAvatar ? (
            <Image
              source={{ uri: userAvatar }}
              style={styles.avatar}
              resizeMode="cover"
            />
          ) : (
            <View style={styles.defaultAvatar} />
          )}
        </View>
        {
          isRequestRejected || isRequestFailed
            ? <Text style={[styles.title, styles.errorTitle]}>
              {userName}'s away right now!
            </Text>
            : status === 'initialised' || status === 'waiting'
              ? <Text style={styles.title}>
                Calling {userName}...
              </Text>
              : status === 'disconnected'
                ? <Text style={[styles.title, styles.errorTitle]}>
                  Connection lost
                </Text>
                : <Text style={styles.title}>
                  Calling {userName}...
                </Text>
        }
      </View>
      <LinearGradient
        start={{ x: 0, y: 0 }}
        end={{ x: 0, y: 1 }}
        colors={[palette.ludoCallGradientStart, palette.ludoCallGradientEnd]}
        locations={[0, 0.45, 1]}
        style={styles.gradientContainer}
      >
        <View style={styles.content}>
          {
            isRequestRejected || isRequestFailed
              ? <View style={styles.subtitleContainer}>
                <Text style={[styles.subtitle, styles.italicSubtitle]}>But don't worry — other creators are online and ready to chat!</Text>
                <TouchableOpacity
                  onPress={() => { goBack() }}
                  style={styles.cta}>
                  <Progress.Bar
                    borderColor={AppColors.palette.transparent}
                    color={palette.ludoCallGreen}
                    height={100}
                    style={styles.progressBarStyle}
                    progress={progress}
                    unfilledColor={AppColors.palette.transparent}
                    width={SCREEN_WIDTH * 0.56}
                  />
                  <Text style={styles.ctaText}>Back to Home</Text>
                </TouchableOpacity>
              </View>
              : status === 'initialised' || status === 'waiting'
                ? (
                  <>
                    <AnimatedLottieView
                      key={'LL_PHONE_ANIMATION-1'}
                      loop={true}
                      autoPlay={true}
                      style={styles.phoneIcon}
                      source={ImageConstants.LL_PHONE_ANIMATION}
                    />
                    <Text style={styles.subtitle}>
                      {isCreator ? 'Connecting...' : `Waiting for ${userName} to join!`}
                    </Text>
                  </>
                )
                : status === 'oncall'
                  ? (
                    <>
                      <View style={styles.dotsRow}>
                        <View style={[styles.dot, styles.redDot]} />
                        <View style={[styles.dot, styles.greenDot]} />
                        <View style={[styles.dot, styles.yellowDot]} />
                        <View style={[styles.dot, styles.blueDot]} />
                      </View>
                      <Text style={styles.subtitle}>
                        Talk to {userName}, meanwhile we're{`\n`}getting your game ready...
                      </Text>
                    </>
                  )
                  : status === 'disconnected'
                    ? (
                      <>
                        <Image source={ImageConstants.LL_PHONE_ICON} style={styles.phoneIcon} />
                        <Text style={styles.subtitle}>Trying to reconnect...</Text>
                      </>
                    )
                    : null
          }
        </View>
      </LinearGradient>
    </View>
  )
};

const styles = StyleSheet.create({
  topContainer: { flex: 0.38, alignItems: 'center', justifyContent: 'flex-end' },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  container: {
    backgroundColor: palette.ludoWhite,
    borderRadius: 16,
    alignItems: 'center',
    width: '80%',
    height: '35%',
    alignSelf: 'center',
    shadowColor: palette.ludoBlack,
    shadowOpacity: 0.08,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  avatarWrapper: {
    width: '35%',
    position: 'absolute',
    top: '-45%',
    aspectRatio: 1,
    borderRadius: 500,
    borderWidth: 4,
    borderColor: palette.ludoWhite,
    alignContent: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    backgroundColor: palette.ludoGray,
  },
  avatar: {
    aspectRatio: 1,
    height: '100%',
    borderRadius: 500,
  },
  defaultAvatar: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: palette.ludoGray,
  },
  title: {
    fontWeight: 'bold',
    fontSize: 18,
    marginVertical: 8,
    color: palette.ludoDarkGray,
    textAlign: 'center',
  },
  timerContainer: {
    position: 'absolute',
    flexDirection: 'row',
    zIndex: 1000,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: palette.ludoRed,
    borderRadius: 20,
    paddingVertical: 2,
    height: '16%',
    bottom: '-8%'
  },
  timerText: {
    fontSize: 14,
    fontWeight: "600",
    textAlignVertical: 'center',
    fontFamily: "Inter-SemiBold",
    color: palette.ludoWhite,
    textAlign: "center"
  },
  content: {
    alignItems: 'center',
    height: '100%',
    justifyContent: 'flex-start'
  },
  phoneIcon: {
    marginTop: '3%',
    height: '60%',
    aspectRatio: 1,
  },
  subtitle: {
    fontFamily: 'Inter-Medium',
    fontWeight: '500',
    fontSize: 16,
    textAlign: 'center',
    marginTop: '3%',
    fontStyle: 'italic'
  },
  dotsRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginVertical: 12,
  },
  dot: {
    width: 18,
    height: 18,
    borderRadius: 9,
    marginHorizontal: 4,
  },
  gradientContainer: {
    width: '100%',
    borderBottomRightRadius: 20,
    borderBottomLeftRadius: 20,
    alignItems: 'center',
    justifyContent: 'flex-start',
    flex: 0.62,
  },
  subtitleContainer: {
    height: '100%',
    width: '100%',
    flex: 1,
    alignItems: 'center',
    justifyContent: 'space-around',
  },
  cta: {
    overflow: 'hidden',
    shadowColor: "black",
    height: '25%',
    width: SCREEN_WIDTH * 0.6,
    shadowRadius: 4,
    elevation: 20,
    borderRadius: 8,
    backgroundColor: palette.ludoGreen,
    borderStyle: "solid",
    borderColor: palette.ludoGreen,
    shadowOpacity: 1,
    flexWrap: 'nowrap',
    shadowOffset: {
      width: 4,
      height: 1
    },
    justifyContent: "center",
    alignItems: "center",
  },
  ctaText: {
    fontSize: 15,
    fontWeight: "700",
    fontFamily: "Inter-SemiBold",
    color: palette.ludoWhite
  },
  errorTitle: {
    color: palette.ludoRed
  },
  italicSubtitle: {
    fontStyle: 'italic'
  },
  progressBarStyle: {
    height: '200%',
    position: 'absolute',
    top: '-50%',
    width: '111%',
    left: '-10%'
  },
  redDot: {
    backgroundColor: palette.ludoCallRed
  },
  greenDot: {
    backgroundColor: palette.ludoCallGreenDot
  },
  yellowDot: {
    backgroundColor: palette.ludoCallYellowDot
  },
  blueDot: {
    backgroundColor: palette.ludoCallBlueDot
  }

});

export default LiveLudoCallStatus; 