import React, { useCallback, useMemo, useState } from "react";
import { View, Text, StyleSheet, Platform, Image, TouchableOpacity, Dimensions } from "react-native";
import { palette } from "../../../theme/palette";
import LinearGradient from "react-native-linear-gradient";
import TypingIndicator from "./TypingIndicator";
import FastImage from "@d11/react-native-fast-image";
import { ImageConstants } from "../../../constants/image-constants";
import { ButtonWithImage } from "../../../components/common/button-with-image";
import LottieView from "lottie-react-native";
import { useTranslation } from "react-i18next";
import { fonts } from "../../../utils/fonts";
import { RootState, useAppSelector } from "../../../store";
import { AnimatedMic } from "../../../components/common/PulseImage";

interface Props { 
  agentName?: string;
  type?: string;
  text?: string;
  time?: any;
  isTyping?: boolean;
  status?: 'pending' | 'sent' | 'delivered' | 'seen' | 'failed';
  message_type?: string;
  isAudioPlaying?: string;
  startPlayback?: (audioUrl: string) => void;
  stopPlayback?: () => void;
  currentDuration?: string;
  duration?: string;
  opponentImgUrl?: string;
  onRetry?: (ts: number) => void;
  ts?: number;
  isAgentStartTyping?: boolean;
  isLastMessage?: boolean;
  caption?: string;
  mediaUrl?: string;
  voiceModeEnabled?: boolean
}
const { width} = Dimensions.get('screen')
export const ChatBubble = React.memo(({ type, text, time, isTyping, status, message_type, isAudioPlaying, startPlayback, stopPlayback, currentDuration, duration, opponentImgUrl, onRetry, ts, agentName, isAgentStartTyping, isLastMessage, caption, mediaUrl, voiceModeEnabled }: Props) => {
  const isSent = type === "sent";
  const [aspectRatio, setAspectRatio] = useState(1)
  const [bubbleStartPosition, setBubbleStartPosition] = useState(0)
  const isHindiEnabled = useAppSelector((state: RootState) => state.developerOptions.isHindiEnabled);
  const {t}  = useTranslation()
  const styles = useMemo(() => createStyles(), [isHindiEnabled]);

 const handleLoad = useCallback((evt: any) => {
  const w = evt.nativeEvent.width;
  const h = evt.nativeEvent.height;
  if (w && h) setAspectRatio(w / h);
}, []);

  return (
    <TouchableOpacity disabled={message_type != "voice"} onPress={() => (isAudioPlaying == text) ? stopPlayback?.() : startPlayback?.(text || '')} style={[styles.container, isSent ? styles.sentContainer : styles.receivedContainer]}>
      <View style={styles.msgBubbleContainer}>
        {!isSent && <LinearGradient
          colors={[palette.lavenderLightBlue, palette.lavenderLightBlue, palette.transparent, palette.transparent]}
          locations={[0, 0.5, 0.5, 1]}
          start={{ x: 1, y: 0 }}
          end={{ x: 0, y: 1 }}
          style={[styles.receivedTail]}
        />}
        <View onLayout={(e)=>isSent && setBubbleStartPosition(e.nativeEvent.layout.x)} style={[styles.bubble, isSent ? styles.sentBubble : styles.receivedBubble, voiceModeEnabled ? styles.voiceMsgStyle : {}]}>
          {(isTyping && !voiceModeEnabled) ? <TypingIndicator /> : 
          (isTyping && voiceModeEnabled) ? <AnimatedMic isActive={true} />  :
           <>
            {message_type == "voice" ? <View style={styles.audioMessageContainer}>
              <TouchableOpacity onPress={() => (isAudioPlaying == text) ? stopPlayback?.() : startPlayback?.(text || '')}><FastImage style={styles.btnStyle} source={isSent ? ((isAudioPlaying == text) ? ImageConstants.SENDER_PAUSE : ImageConstants.SENDER_PLAY) : ((isAudioPlaying == text) ? ImageConstants.REC_PAUSE : ImageConstants.REC_PLAY)} resizeMode='contain' /></TouchableOpacity>
              {(isAudioPlaying == text || duration) && <Text style={isSent ? styles.senderDuration : styles.recDuration}>{(isAudioPlaying == text && currentDuration) ? currentDuration : duration}</Text>}
              {(isAudioPlaying == text) ? <LottieView source={isSent ? ImageConstants.AUDIO_YELLOW : ImageConstants.AUDIO_BLUE} style={styles.wavesStyle} resizeMode="cover" autoPlay/> : <FastImage style={styles.wavesStyle} source={isSent ? ImageConstants.SENDER_WAVES : ImageConstants.REC_WAVES} resizeMode='contain' /> }
              {!isSent && <FastImage source={{uri: opponentImgUrl}} style={styles.opponentImgStyle}/>}
            </View> 
            : (message_type == 'image') ? <FastImage onLoad={handleLoad} source={{ uri: text }} resizeMode="contain" style={[styles.imageStyle,{aspectRatio}]} /> 
                : (message_type == "story") ? <View style={styles?.mainStoryContainer}>
                  <StoryCard isSent={isSent} agentName={agentName || ""} caption={caption || ""} imageUrl={(mediaUrl || '')} />
                  <Text allowFontScaling={false} style={styles.message}>{text}</Text>
                </View>
            : <Text style={styles.message}>{text}</Text>}
            <View style={styles.timeContainer}>
              <Text style={styles.time}>{time}</Text>
              {(isSent && status !== "failed") && <Image source={status == 'seen' ? ImageConstants.BLUE_TICK_ICON : status == 'sent' ? ImageConstants.SINGLE_TICK_ICON : status == 'delivered' ? ImageConstants.DOUBLE_TICK_ICON : status == 'pending' ? '' : ImageConstants.BLUE_TICK_ICON} resizeMode="contain" style={styles.tickImage} />}
            </View>
          </>}
        </View>
        {(isSent && status == "failed") && <FastImage source={ImageConstants.MSG_FAILED} style={styles.failedMsg}/>}
        {isSent && <LinearGradient
          colors={[palette.transparent, palette.transparent, palette.paleYellow, palette.paleYellow]}
          locations={[0, 0.5, 0.5, 1]}
          start={{ x: 1, y: 0 }}
          end={{ x: 0, y: 1 }}
          style={[styles.sentTail]}
        />}
      </View>
      {isTyping && voiceModeEnabled && <Text allowFontScaling={false} style={styles.recordingText}>{t('chat.recording')}</Text>}
      {(message_type == "voice" && status == "seen" && !isAgentStartTyping && isLastMessage ) &&  <View style={[styles.listeningContainer, bubbleStartPosition != null ? { left: bubbleStartPosition } : null]}><Text style={styles.listeningText}>{t('chat.listening', { name: agentName?.split(" ")?.[0] })}</Text></View>}
      {(isSent && status == "failed") && <View style={styles.failedContainer}>
        <Text style={styles.failedText}>{t('chat.message_not_delivered')}</Text>
        <ButtonWithImage onButtonPress={()=>onRetry && onRetry(ts || 0)} touchEnabled={true} containerStyle={styles.buttonContainer} buttonTitleStyle={styles.buttonTitleColor} buttonTitle={t('chat.send_again')}  />
      </View>}
    </TouchableOpacity >
  );
});

interface StoryCardProps {
  imageUrl: string;
  caption: string;
  agentName: string;
  isSent: boolean
}

const StoryCard = ({imageUrl, caption, agentName, isSent}: StoryCardProps) => {
  const {t}  = useTranslation() 
  const isHindiEnabled = useAppSelector((state: RootState) => state.developerOptions.isHindiEnabled);
  const styles = useMemo(() => createStyles(), [isHindiEnabled]);
  return <View style={styles?.storyContainer}>
    <View style={styles.storyTextContainer}>
      <Text allowFontScaling={false} style={styles.storyHeaderText}>{isSent ? `${agentName} . ${t('story')}` : t('your_story')}</Text>
      {caption && <Text allowFontScaling={false} style={styles.captionText}>{caption}</Text>}
    </View>
    <FastImage source={{uri: imageUrl}} style={styles.image}/>
  </View>
}

const createStyles = () => StyleSheet.create({
  mainStoryContainer: {
    gap: 6
  },
  storyContainer: {
    borderLeftWidth: 2,
    borderColor: "#A0812F",
    backgroundColor: "#FFEAB5",
    borderRadius: 6,
    flexDirection: "row",
    // minWidth:"70%",
    minWidth: "90%",
    overflow: "hidden"
  },
  storyTextContainer: {
    gap: 5,
    padding: 10,
    flex: 1
  },
  storyHeaderText: {
    color: "#A0812F",
    fontFamily: fonts.medium(),
    fontSize: 10
  },
  captionText: {
    color: palette.blackColor,
    fontFamily: fonts.regular(),
    fontSize: 10
  },
  image: {
    width: "30%",
    minHeight: 60
  },
  container: {
    marginBottom: 12,
  },
  audioMessageContainer: {
    flexDirection: "row",
    gap: 5,
    alignItems: "center"
  },
  btnStyle: {
    width: 20,
    height: 20
  },
  wavesStyle: {
    width: 80,
    height: 40
  },
  senderDuration:{
    color: "#B4943D",
    fontSize: 11,
    fontFamily : fonts.regular()
  },
  recDuration:{
    color: "#375FFF",
    fontSize: 11,
    fontFamily : fonts.regular()
  },
  msgBubbleContainer: {
    flexDirection: "row"
  },
  sentContainer: {
    justifyContent: "flex-end",
  },
  receivedContainer: {
    justifyContent: "flex-start",
  },
  avatar: {
    width: 35,
    height: 35,
    borderRadius: 50,
    marginHorizontal: 5,
  },
  bubble: {
    maxWidth: "75%",
    minWidth: '25%',
    borderRadius: 15,
    padding: 10,
  },
  sentBubble: {
    backgroundColor: palette.paleYellow,
    marginLeft: "auto",
    borderTopRightRadius: 0
  },
  receivedBubble: {
    backgroundColor: palette.lavenderLightBlue,
    marginRight: "auto",
    borderTopLeftRadius: 0
  },
  sentTail: {
    width: 15,
    height: 15,
    right: 4,
    transform: Platform.OS == "android" ? [{ rotate: "90deg" }] : [{ rotate: "45deg" }],
    borderTopRightRadius: 3
  },
  receivedTail: {
    width: 15,
    height: 15,
    left: 4,
    borderTopLeftRadius: 3
  },
  message: {
    fontSize: 12,
    color: palette.blackColor,
    fontFamily: fonts.semibold(),
    marginBottom: 4,
    flexShrink: 1,
  },
  time: {
    fontSize: 10,
    color: palette.blackColor,
    textAlign: "right",
  },
  timeContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap:5,
    alignSelf: "flex-end"
  },
  tickImage: {
    width: 12,
    height:11
  },
  imageStyle: {
    width: width * .65,
    aspectRatio : 1,
  },
  opponentImgStyle:{
    width: 33,
    height: 33,
    borderRadius: 17,
    borderWidth: 3,
    borderColor: palette.whiteColor,
    elevation: 5
  },
  failedMsg: {
    width: 17,
    height: 17,
    resizeMode: "contain",
    position: "absolute",
    right: -6,
    top: 8
  },
  buttonContainer: {
    backgroundColor: palette.whiteColor,
    borderRadius: 50,
    borderWidth: 1,
    paddingVertical : 4,
    paddingHorizontal: 10,
    borderColor: palette.purpleColor
  },
  buttonTitleColor: {
    color: palette.purpleColor,
    fontSize: 10,
    fontFamily: fonts.semibold()
  },
  failedText:{
    color: "#7A7979",
    fontSize: 11,
    fontFamily: fonts.regular()
  },
  listeningContainer:{
    marginTop: 5
  },
  listeningText: {
    color: "#7A7979",
    fontSize: 10,
    fontFamily: fonts.regular(),
    marginRight: 15
  },
  failedContainer: {
    justifyContent: 'center',
    alignItems: "flex-end",
    marginTop: 5
  },
  micIconStyle: {
    width: 30,
    height: 30
  },
  voiceMsgStyle:{
    width: 'auto',
    minWidth: 'auto',
  },
  recordingText: {
    color: "#7A7979",
    fontSize: 11,
    fontFamily: "Poppins-Regular",
    marginLeft: 18
  }
});
