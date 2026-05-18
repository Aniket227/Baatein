import isBoolean from 'lodash/isBoolean';
import React, { useEffect, useRef } from 'react';
import { StyleSheet, ViewStyle } from 'react-native';
import RBSheet from 'react-native-raw-bottom-sheet';

import { useKeyboard } from '../../hooks/useKeyboard';
import { AppColors } from '../../theme/colors';
import LinearGradient from 'react-native-linear-gradient';
import { palette } from '../../theme/palette';

interface IBottomModalWithoutHeight {
  gradientColor?: Array<string>
  bottomModalStyle?: ViewStyle;
  children: React.ReactNode;
  isVisible: boolean;
  onCloseBottomModal: () => void;
  overlayStyle?: ViewStyle;
  shouldCloseOnOverlayPress?: boolean;
  recommendedContest?: boolean;
  gradientColorLocation?: Array<number>;
  closeOnPressBack?: boolean;
  draggable?: boolean
}

export const BottomModalWithoutHeight: React.FC<IBottomModalWithoutHeight> = (
  props: IBottomModalWithoutHeight,
) => {
  const {
    gradientColor,
    bottomModalStyle,
    children,
    isVisible,
    onCloseBottomModal,
    overlayStyle,
    shouldCloseOnOverlayPress,
    recommendedContest = false,
    gradientColorLocation,
    closeOnPressBack,
    draggable
  } = props;

  const keyboardHeight = useKeyboard();
  const keyboardMargin = isVisible ? {} : {};
  const { bottomCloseContainerStyle, android15StyleFix, emptyStyle } = styles;

  const sheetRef = useRef<RBSheet>(null);
  const isProgrammaticClose = useRef(false);

  // open/close the sheet when `isVisible` changes
  useEffect(() => {
    if (isVisible) {
      sheetRef.current?.open();
    } else {
      isProgrammaticClose.current = true; 
      sheetRef.current?.close();
    }
  }, [isVisible]);

  const handleClose = () => {
    if (isProgrammaticClose.current) {
      isProgrammaticClose.current = false;
      return;
    }
    onCloseBottomModal();
  };

  return (
    <RBSheet
      ref={sheetRef}
      closeOnPressMask={
        isBoolean(shouldCloseOnOverlayPress) ? shouldCloseOnOverlayPress : true
      }
      closeOnPressBack={isBoolean(closeOnPressBack) ? closeOnPressBack : true}
      draggable={isBoolean(draggable) ? draggable : true}
      openDuration={1000}
      useNativeDriver={false}
      onClose={handleClose}
      customStyles={{
        wrapper: {
          backgroundColor: overlayStyle?.backgroundColor ?? 'rgba(0,0,0,0.5)',
        },
        container: [
          bottomCloseContainerStyle,
          bottomModalStyle,

          {
            backgroundColor: recommendedContest
              ? AppColors.palette.whitishPartitionColor
              : AppColors.text,
            paddingTop: !draggable ? 15 : 0
          },
          keyboardMargin,
        ],
      }}
    >
      <LinearGradient style={styles.containerStyle} colors={gradientColor || [palette.transparent, palette.transparent]} locations={gradientColorLocation || [0, 0.9, 1]}>
        {children}
      </LinearGradient>
    </RBSheet>
  );
};

const styles = StyleSheet.create({
  containerStyle: {
    flex: 1,
    overflow:"visible"
  },
  bottomCloseContainerStyle: {
    borderTopStartRadius: 14,
    borderTopEndRadius: 14,
    width: '100%',
    justifyContent: 'flex-start',
    backgroundColor: AppColors.text,
    overflow: "visible"
  },
  android15StyleFix: {
    paddingBottom: 60,
  },
  emptyStyle: {},
});

BottomModalWithoutHeight.defaultProps = {
  bottomModalStyle: {},
  isVisible: false,
  onCloseBottomModal: () => undefined,
  shouldCloseOnOverlayPress: true,
};
