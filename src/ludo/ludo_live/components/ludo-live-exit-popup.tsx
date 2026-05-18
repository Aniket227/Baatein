import React, { useRef, useEffect } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Animated } from 'react-native';
import { useSelector } from 'react-redux';
import { RootState } from '../../../store';
import { AppColors } from '../../../theme/colors';
import { FONT_WEIGHT, Typography } from '../../../theme/typography';
import { palette } from '../../../theme/palette';

export type LudoLiveExitPopupProps = {
  showExitPopup: boolean;
  updateShowExit: (show: boolean) => void;
  onExit: () => void;
};

export const LudoLiveExitPopup: React.FC<LudoLiveExitPopupProps> = ({
  showExitPopup,
  updateShowExit,
  onExit,
}) => {
  const callStatus = useSelector((state: RootState) => state.ludoLiveGame.voiceChat.callStatus);
  const slideAnim = useRef(new Animated.Value(-200)).current;
  const springRef = useRef<Animated.CompositeAnimation | null>(null);

  const animateModal = () => {
    springRef.current?.stop();
    slideAnim.setValue(300);

    springRef.current = Animated.spring(slideAnim, {
      toValue: 0,
      useNativeDriver: true,
      tension: 100,
      friction: 8,
    });
    springRef.current.start();
  };

  useEffect(() => {
    if (showExitPopup) {
      animateModal();
    }
    return () => {
      springRef.current?.stop();
      springRef.current = null;
    };
  }, [showExitPopup]);

  const getModalContent = () => {
    switch (callStatus) {
      case 'waiting':
        return {
          title: '🚫 CANNOT EXIT NOW',
          message: 'Please wait for the call to connect or disconnect before leaving the game.',
          showExitButton: false,
        };
      case 'initialised':
        return {
          title: '🚫 CANNOT EXIT NOW',
          message: 'Please wait for the call to initialize before leaving the game.',
          showExitButton: false,
        };
      case 'oncall':
        return {
          title: '📞 LEAVE CALL?',
          message: 'You are currently on a voice call. Are you sure you want to leave the game?',
          showExitButton: true,
          buttonText: 'LEAVE CALL & GAME',
        };
      default:
        return {
          title: '🎮 LEAVE GAME?',
          message: 'Are you sure you want to leave the live ludo game?',
          showExitButton: true,
          buttonText: 'LEAVE GAME',
        };
    }
  };

  const modalContent = getModalContent();

  const handleExit = () => {
    if (callStatus !== 'waiting' && callStatus !== 'initialised') {
      onExit();
      updateShowExit(false);
    }
  };

  const handleClose = () => {
    updateShowExit(false);
  };

  return (
    showExitPopup
      ? <View style={styles.modalContainer}>
          <Animated.View
            style={[
              styles.mainContainerStyle,
              {
                transform: [{ translateY: slideAnim }]
              }
            ]}
          >
            <Text style={styles.titleText}>
              <Text style={styles.iconStyle}>🎮</Text> {modalContent.title}
            </Text>
            <View style={styles.detailContainer}>
              <Text style={styles.detailText}>{modalContent.message}</Text>
            </View>
            <TouchableOpacity
              style={styles.stayButtonContainer}
              onPress={handleClose}
            >
              <Text style={styles.stayButtonText}>STAY IN GAME</Text>
            </TouchableOpacity>
            {modalContent.showExitButton && (
              <TouchableOpacity
                style={styles.exitButtonContainer}
                onPress={handleExit}
              >
                <Text style={styles.exitButtonText}>{modalContent.buttonText}</Text>
              </TouchableOpacity>
            )}
          </Animated.View>
        </View>
      : null
  );
};

const styles = StyleSheet.create({
  mainContainerStyle: {
    backgroundColor: AppColors.palette.whiteColor,
    borderTopLeftRadius: 10,
    borderTopRightRadius: 10,
    borderColor: AppColors.palette.trumpCardPlayerSelectionMinusText,
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 20,
  },
  iconStyle: {
    fontSize: 20,
  },
  titleText: {
    fontSize: 18,
    color: AppColors.palette.blackColor,
    fontFamily: Typography.interSemiBold,
    fontWeight: FONT_WEIGHT.SEMI_BOLD,
    marginBottom: 12,
    marginTop: 8,
    textAlign: 'center',
  },
  detailContainer: {
    width: '100%',
    marginVertical: 15,
  },
  detailText: {
    textAlign: 'center',
    fontSize: 16,
    color: AppColors.palette.blackColor,
    fontFamily: Typography.interMedium,
    fontWeight: FONT_WEIGHT.MEDIUM,
    lineHeight: 22,
  },
  stayButtonContainer: {
    width: '100%',
    marginVertical: 8,
    borderRadius: 18,
    paddingHorizontal: '20%',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: AppColors.palette.azureRadianceColor,
    paddingVertical: 12,
  },
  stayButtonText: {
    color: AppColors.palette.whiteColor,
    fontSize: 16,
    textAlign: 'center',
    fontFamily: Typography.interBlack,
    fontWeight: FONT_WEIGHT.BOLD,
  },
  exitButtonContainer: {
    width: '100%',
    marginVertical: 8,
  },
  exitButtonText: {
    marginBottom: 8,
    color: AppColors.palette.redColor,
    fontSize: 16,
    fontWeight: FONT_WEIGHT.SEMI_BOLD,
    textAlign: 'center',
    fontFamily: Typography.interMedium,
    textDecorationLine: 'underline',
  },
  modalContainer: {
    backgroundColor: palette.ludoOverlayDark,
    alignItems: 'center',
    justifyContent: 'flex-end',
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 1000,
  },
});

export default LudoLiveExitPopup; 