import React, { useCallback } from "react";
import { FlatList, StyleSheet, View } from "react-native";
import { ChatBubble } from "./ChatBubble";
import { ChatDateDivider } from "./ChatDateDivider";
import { GameMessage } from "./GameMessage";
import { MessageSkeleton } from "./MessageSkeleton";
import { ListItem } from "../types";
import { Message } from "../../../types/aiTypes";
import { palette } from "../../../theme/palette";

interface MessageListProps {
  messagesWithDateDividers: ListItem[];
  isLoadingMessages: boolean;
  regularMessages: Message[];
  agentImageUrl?: string;
  onRetry: (ts: number) => void;
  startPlayback: (audioUrl: string) => void;
  stopPlayback: () => void;
  playingMessageId?: string;
  recordingDuration: string;
}

export const MessageList: React.FC<MessageListProps> = ({
  messagesWithDateDividers,
  isLoadingMessages,
  regularMessages,
  agentImageUrl,
  onRetry,
  startPlayback,
  stopPlayback,
  playingMessageId,
  recordingDuration,
}) => {
  const keyExtractor = useCallback((item: ListItem, index: number) => {
    if ('type' in item && item.type === 'dateDivider') {
      return `date-${item.ts}-${index}`;
    }
    return `message-${item.ts}-${index}`;
  }, []);

  const renderItem = useCallback(({ item }: { item: ListItem }) => {
    // Render date divider
    if ('type' in item && item.type === 'dateDivider') {
      return <ChatDateDivider date={item.date} />;
    }

    // Render message
    const message = item as Message;
    if (message.sender === "user" || message.sender === "agent") {
      return (
        <ChatBubble
          ts={message.ts}
          onRetry={onRetry}
          opponentImgUrl={agentImageUrl}
          startPlayback={startPlayback}
          stopPlayback={stopPlayback}
          isAudioPlaying={playingMessageId}
          type={message.sender === "user" ? "sent" : "received"}
          text={(message.message_type === "voice" || message.message_type === "image") ? message.url : message.content}
          message_type={message.message_type}
          status={message.status}
          duration={message.duration}
          currentDuration={recordingDuration}
          time={new Date(message.ts).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
        />
      );
    } else {
      return <GameMessage message={message} />;
    }
  }, [onRetry, agentImageUrl, startPlayback, stopPlayback, playingMessageId, recordingDuration]);

  if (isLoadingMessages && regularMessages.length === 0) {
    return (
      <View style={[styles.container, styles.chatList]}>
        {new Array(6).fill(0).map((_, idx) => (
          <MessageSkeleton key={idx} align={idx % 2 === 0 ? 'left' : 'right'} />
        ))}
      </View>
    );
  }

  return (
    <FlatList
      data={messagesWithDateDividers}
      keyExtractor={keyExtractor}
      renderItem={renderItem}
      contentContainerStyle={styles.chatList}
      showsVerticalScrollIndicator={false}
      inverted
    />
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  chatList: {
    padding: 12,
  },
});

