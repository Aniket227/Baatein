import React, { useMemo } from 'react';
import { ImageBackground, StyleSheet, View, Dimensions } from 'react-native';
import { RouteProp, useRoute } from '@react-navigation/native';
import { ImageConstants } from '../../../constants/image-constants';
import { ChatScreen } from '../../../screens/chat/ChatScreen';
import { palette } from '../../../theme/palette';
import { useKeyboard } from '../../../hooks/useKeyboard';
import CricLudoGameplayLobby from '../../cric_ludo/cric-ludo-gameplay-scene/cric-ludo-gameplay-lobby';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useSelector } from 'react-redux';
import { RootState } from '../../../store';
import { GAME_TYPES } from '../../../types/gameTypes';

const { height } = Dimensions.get("window");


const ChatLudoGamePlayScreen: React.FC = () => {
  const insets = useSafeAreaInsets();
  const route = useRoute<RouteProp<Record<string, { conversationId: string; showHeader?: boolean; agentId?: string; profileName?: string, agentData: any, showPlayLudoButton?: boolean, contestInstanceId: string, comingGamesTab?: boolean }>, string>>();
  const conversationId = route?.params?.conversationId;
  const agentId = route?.params?.agentId;
  const agentData = route?.params?.agentData
  const contestInstanceId = route?.params?.contestInstanceId
  const comingGamesTab = route?.params?.comingGamesTab
  const visibleHeight = height - (insets.top + insets.bottom);
  const keyboardHeight = useKeyboard();
  const isKeyboardVisible = keyboardHeight > 0;
  const isClassicLudo = useSelector((state: RootState) => { return state.ludo?.isClassicLudo })
  const memoizedContainerStyle = useMemo(
    () => (isKeyboardVisible ? [styles.keyboardOpenContainerStyle,{ height: visibleHeight}] : styles.container),
    [isKeyboardVisible]
  );

  const memoizedChatContainer = useMemo(() => ([styles.chatContainer, isKeyboardVisible && { height: height * .09, bottom: keyboardHeight }]), [keyboardHeight, isKeyboardVisible])

  return (
    <ImageBackground
      source={ImageConstants.CLASSIC_LUDO_GAME_PLAY_BG}
      style={memoizedContainerStyle}
    >
      <View style={[styles.ludoBoardContainer]}>
        <CricLudoGameplayLobby comingGamesTab={comingGamesTab} agentId={agentId} agentData={agentData} conversationId={conversationId} isChatWithLudo={true} />
      </View>
      <View style={memoizedChatContainer}>
        <ChatScreen
          gradientColor={[palette.baateinThemeColor1, palette.baateinThemeColor1, palette.whiteColor]}
          location={[0, .01, .2]}
          showPlayLudoButton={false}
          showHeader={false}
          agent_id={agentId}
          conversation_id={conversationId}
          agentData={agentData}
          contestInstanceId={contestInstanceId}
          gameType={isClassicLudo ? GAME_TYPES.CLASSIC_LUDO : GAME_TYPES.CRIC_LUDO}
        />
      </View>
    </ImageBackground>
  );
};

const styles = StyleSheet.create({
  container: {
    width: '100%',
    height: "100%",
  },
  keyboardOpenContainerStyle: {
    width: '100%'
  },
  ludoBoardContainer: {
    height: height * .6,
    alignItems: "center",
    justifyContent: "center"
  },
  chatContainer: {
    width: "100%",
    height: height * .4,
    borderTopLeftRadius: 15,
    borderTopRightRadius: 15,
    overflow: "hidden",
    position: "absolute",
    bottom: 0,
    zIndex: 10
  },
});

export default ChatLudoGamePlayScreen; 