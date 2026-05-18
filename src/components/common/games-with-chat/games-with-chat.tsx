import React, { useMemo } from 'react';
import { StyleSheet, View, Dimensions } from 'react-native';
import { RouteProp, useRoute } from '@react-navigation/native';
import { ChatScreen } from '../../../screens/chat/ChatScreen';
import { palette } from '../../../theme/palette';
import { useKeyboard } from '../../../hooks/useKeyboard';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { GAME_TYPES } from '../../../types/gameTypes';
import { GamePlayScreen } from '../../../hand-cricket/screens/game-play-screen';
import TrumpGamePlayScreenV4 from '../../../normal-tc/screens/normal-tc-game-play-screen';

const { height } = Dimensions.get("window");

const ChatGamePlayScreen: React.FC = () => {
  const insets = useSafeAreaInsets();
  const route = useRoute<RouteProp<Record<string, {gameType:string, children: any, conversationId: string; showHeader?: boolean; agentId?: string; profileName?: string, agentData: any, showPlayLudoButton?: boolean, contestInstanceId: string, comingFrom?: string }>, string>>();
  const conversationId = route?.params?.conversationId;
  const agentId = route?.params?.agentId;
  const agentData = route?.params?.agentData
  const contestInstanceId = route?.params?.contestInstanceId
  const gameType = route?.params?.gameType
  const children = route?.params?.children;
  const comingFrom = route?.params?.comingFrom
  const visibleHeight = height - (insets.top + insets.bottom);
  const keyboardHeight = useKeyboard();
  const isKeyboardVisible = keyboardHeight > 0;

  const memoizedContainerStyle = useMemo(
    () => (isKeyboardVisible ? [styles.keyboardOpenContainerStyle,{ height: visibleHeight}] : styles.container),
    [isKeyboardVisible]
  );
  const memoizedChatContainer = useMemo(() => ([styles.chatContainer, isKeyboardVisible ? { height: height * .09, bottom: keyboardHeight } : {height: gameType == GAME_TYPES.STAT_CLASH ? visibleHeight*.35 : visibleHeight*.4}]), [keyboardHeight, isKeyboardVisible])
  const memoizedGameContainer = useMemo(()=>[styles.gameContainer,{height: gameType == GAME_TYPES.STAT_CLASH ? visibleHeight * .69 : visibleHeight * .62}],[visibleHeight])

  return (
    <View style={memoizedContainerStyle}>
      <View style={memoizedGameContainer}>
        {gameType == GAME_TYPES.HAND_CRICKET ? <GamePlayScreen comingFrom={comingFrom} isChatGameplay={true} conversationId={conversationId} /> : gameType == GAME_TYPES.STAT_CLASH ? <TrumpGamePlayScreenV4 comingFrom={comingFrom} conversationId={conversationId}/> : children}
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
          gameType={gameType}
        />
      </View>
    </View>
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
  gameContainer: {
    height: height * .6,
    width: '100%',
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

export default ChatGamePlayScreen; 