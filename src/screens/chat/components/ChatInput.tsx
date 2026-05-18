import FastImage from "@d11/react-native-fast-image";
import React, { useCallback, useEffect, useMemo, useState } from "react";
import { View, TextInput, StyleSheet, TouchableOpacity } from "react-native";
import { ImageConstants } from "../../../constants/image-constants";
import { palette } from "../../../theme/palette";
import { useTranslation } from "react-i18next";
import { RootState, useAppSelector } from "../../../store";

interface Props {
  isExpertAstro: boolean;
  onSendMessage: (text: string) => void;
  onStickerPress?: () => void;
  onInputFocus?: () => void;
  onStartRecording: () => void;
  onImagePress: () => void;
  setShowGameBottomSelectionModal: (v: boolean) => void;
  /** When set, append this emoji to the input and clear (avoids parent re-renders on every keystroke) */
  pendingEmoji?: string;
  onClearPendingEmoji?: () => void;
  onMsgInput?: (text: string) => void;
}

export const ChatInput = ({
  isExpertAstro,
  setShowGameBottomSelectionModal,
  onSendMessage,
  onStickerPress,
  onInputFocus,
  onStartRecording,
  onImagePress,
  pendingEmoji,
  onClearPendingEmoji,
  onMsgInput
}: Props) => {
  const [value, setValue] = useState("");
  const tabsConfig = useAppSelector((state: RootState)=> state?.abExp?.tabsConfig) ?? [];
  const { t } = useTranslation();

  useEffect(() => {
    if (pendingEmoji) {
      setValue((v) => v + pendingEmoji);
      onClearPendingEmoji?.();
    }
  }, [pendingEmoji, onClearPendingEmoji]);

  const handleSend = useCallback(() => {
    const trimmed = value.trim();
    if (!trimmed) return;
    onSendMessage(trimmed);
    setValue("");
  }, [value, onSendMessage]);

  const onChangeText = useCallback((text: string) => {
    setValue(text);
    onMsgInput?.(text);
  }, [])

  const canSend = useMemo(() => (value.trim().length > 0), [value]);

  const shouldShowGamesButton = useMemo(() => {
    const gamesTab = Array.isArray(tabsConfig)
      ? tabsConfig?.find(item => item?.EntityName === 'GAMES')
      : undefined;
    const isGamesTabVisible = !gamesTab || gamesTab?.status !== 'INACTIVE';
    return isGamesTabVisible;
  }, [tabsConfig]);

  return (
    <View style={styles.container}>
      {(shouldShowGamesButton && !isExpertAstro) && <TouchableOpacity style={styles.gameBtn} onPress={() => setShowGameBottomSelectionModal(true)}>
        <FastImage source={ImageConstants.LUDO_DICE_ICON} resizeMode="contain" style={styles.gameIcon} />
      </TouchableOpacity>}
      <View style={styles.textInputContainer}>
        <TouchableOpacity onPress={onStickerPress}>
          <FastImage source={ImageConstants.STICKER_ICON} resizeMode="contain" style={styles.stickerIconStyle} />
        </TouchableOpacity>
        <TextInput
          multiline
          numberOfLines={2}
          value={value}
          onChangeText={onChangeText}
          onFocus={onInputFocus}
          placeholder={t('chat.type_msg')}
          placeholderTextColor="#898B8A"
          style={styles.input}
        />
        <TouchableOpacity onPress={onImagePress}>
          <FastImage source={ImageConstants.CAMERA_ICON} resizeMode="contain" style={styles.camerIconStyle} />
        </TouchableOpacity>
      </View>
      <TouchableOpacity
        style={styles.sendBtn}
        onPress={canSend ? handleSend : onStartRecording}
      >
        <FastImage
          source={canSend ? ImageConstants.MESSAGE_SEND_ICON : ImageConstants.MIC_ICON}
          resizeMode="contain"
          style={styles.sendIcon}
        />
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    padding: 10,
    columnGap: 5,
    borderTopWidth: 1,
    borderColor: "#eee",
    backgroundColor: "#fff",
    width: "100%"
  },
  textInputContainer: {
    // width: "86%",
    flex: 1,
    flexDirection: "row",
    gap: 5,
    paddingVertical: 7,
    paddingHorizontal: 15,
    borderRadius: 50,
    alignItems: "center",
    backgroundColor: palette.offWhiteTextInputColor
  },
  input: {
    flex: 1,
  },
  sendBtn: {
    width: 50,
    height: 50,
    borderRadius: 50,
    backgroundColor: palette.purpleColor,
    justifyContent: "center",
    alignItems: "center",
  },
  stickerIconStyle: {
    width: 20,
    height: 20
  },
  sendIcon: {
    width: 22,
    height: 22
  },
  camerIconStyle: {
    width: 24,
    height: 24
  },
  gameBtn: {
    width: 50,
    height: 50,
    borderRadius: 50,
    backgroundColor: palette.whiteColor,
    borderWidth: 1,
    borderColor: palette.purpleColor,
    justifyContent: "center",
    alignItems: "center",
  },
  gameIcon: {
    width: 25,
    height: 25
  }
});
