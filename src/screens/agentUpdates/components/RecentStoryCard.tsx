import React, { memo, useCallback, useMemo } from "react";
import {
  View,
  Text,
  StyleSheet,
  ImageBackground,
  Pressable,
} from "react-native";
import LinearGradient from "react-native-linear-gradient";
import Video from "react-native-video";
import FastImage from "@d11/react-native-fast-image";
import { palette } from "../../../theme/palette";
import { AgentItem, StoryItem } from "../../../types/stories";
import { GAME_TYPES } from "../../../types/gameTypes";
import { ImageConstants } from "../../../constants/image-constants";
import { fonts } from "../../../utils/fonts";
import { RootState, useAppSelector } from "../../../store";

interface AgentsMap {
  [agentId: string]: AgentItem;
}

interface RecentStoryCardProps {
  agent: AgentsMap;
  onPress: (selectedAgentIndex: number) => void;
  storiesData: Record<string, StoryItem>;
  index: number;
  storyId: string;
}

export const RecentStoryCard = memo(function RecentStoryCard({ agent, onPress, storiesData, index, storyId }: RecentStoryCardProps) {
  const handlePress = useCallback(() => onPress(index), [onPress, index]);
  const story = storiesData?.[storyId]
  const isHindiEnabled = useAppSelector((state: RootState) => state.developerOptions.isHindiEnabled);
  const styles = useMemo(() => createStyles(), [isHindiEnabled]);
  return (
    <View style={styles.card}>
      {story?.content_type === "image" ? (
        <ImageBackground source={{ uri: story?.content?.media_url }} style={styles.media}>
          <Overlay agentName={storiesData?.[storyId]?.agent_name} agentImage={agent?.[story?.agent_id]?.image_url} />
        </ImageBackground>
      ) : (story?.content_type === "text") ?
        <View style={[styles.textContainer, { backgroundColor: story?.content?.background_color || palette.blackColor }]}>
          <Text style={[styles.textStyle, { color: story?.content?.text_color || palette.whiteColor }]}>{story?.content?.text}</Text>
          <View style={styles.innerContainer}>
            <Overlay agentName={storiesData?.[storyId]?.agent_name} agentImage={agent?.[story?.agent_id]?.image_url} />
          </View>
        </View> :  (story?.content_type === "game") ? <View style={styles.media}>
          <GameStoryCard story={story} agent={agent} storyId={storyId} storiesData={storiesData} isHindiEnabled={isHindiEnabled} />
        </View> : (
          <View style={styles.media}>
            {story && (
              <Video
                source={{ uri: story?.content?.media_url }}
                style={StyleSheet.absoluteFill}
                resizeMode="cover"
                muted
                repeat
                pointerEvents="none"
              />
            )}
            <Overlay agentName={storiesData?.[storyId]?.agent_name} agentImage={agent?.[story?.agent_id]?.image_url} />
          </View>
        )}

      <Pressable
        onPress={handlePress}
        style={StyleSheet.absoluteFill}
      />
    </View>
  );
});

const Overlay = ({ agentName, agentImage }: { agentName?: string; agentImage?: string }) => {
const isHindiEnabled = useAppSelector((state: RootState) => state.developerOptions.isHindiEnabled);
const styles = useMemo(() => createStyles(), [isHindiEnabled]);
return (
  <LinearGradient
    colors={["transparent", "rgba(0,0,0,0.8)"]}
    style={styles.overlay}
  >
    <View style={styles.userRow}>
      <FastImage source={{ uri: agentImage }} style={styles.avatar} />
      <Text style={styles.name}>{agentName}</Text>
    </View>
  </LinearGradient>
)};

const GameStoryCard = memo(({ storiesData, storyId, story, agent, isHindiEnabled }: { storiesData?: Record<string, StoryItem>, storyId: string, agent: AgentsMap, story: StoryItem, isHindiEnabled: boolean }) => {
  const gameType = storiesData?.[storyId]?.game_data?.gameType
  const styles = useMemo(() => createStyles(), [isHindiEnabled]);
  const gameTypeImage = useMemo(() => {
    if (gameType == GAME_TYPES.CRIC_LUDO) {
      return ImageConstants.CRIC_LUDO_STORY
    } else if (gameType == GAME_TYPES?.CLASSIC_LUDO) {
      return ImageConstants.LUDO_STORY
    } else if (gameType == GAME_TYPES?.HAND_CRICKET) {
      return ImageConstants.HAND_CRICKET_STORY_BLACK
    } else if (gameType == GAME_TYPES?.TRUMP_CARD) {
      return ImageConstants.STAT_CLASH_STORY
    }
  }, [gameType])
  return <View style={styles.gameStoryContainer}>
    <FastImage source={gameTypeImage} resizeMode="contain" style={styles.gameStoryImage} />
    <View style={styles?.winnerContainer}>
      <FastImage source={{ uri: story?.game_data?.result[0]?.imageUrl }} style={styles.userAvatar} />
      <Text allowFontScaling={false} style={styles?.gameResultText}>{story?.game_data?.result[0]?.isWinner ? "Winner" : "Loser"}</Text>
    </View>
    <Text allowFontScaling={false} style={styles?.captionText}>{story?.content?.text}</Text>
    <View style={styles.innerContainer}>
      <Overlay agentName={storiesData?.[storyId]?.agent_name} agentImage={agent?.[story?.agent_id]?.image_url} />
    </View>
  </View>
})

const createStyles = () => StyleSheet.create({
  card: {
    flex: 1,
    height: 260,
    borderRadius: 18,
    overflow: "hidden",
    margin: 6,
    elevation: 10,
    backgroundColor: palette.whiteColor,
  },
  media: {
    flex: 1,
    justifyContent: "flex-end",
  },
  overlay: {
    padding: 10,
  },
  userRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 2,
    borderColor: palette.whiteColor,
  },
  name: {
    color: palette.whiteColor,
    fontSize: 14,
    fontFamily: fonts.semibold(),
    flex: 1,
  },
  textContainer: {
    backgroundColor: palette.blackColor,
    flex: 1,
    alignItems: "center",
    justifyContent: "center"
  },
  innerContainer: {
    position: 'absolute',
    bottom: 0,
    width: "100%"
  },
  textStyle: {
    fontSize: 16,
    color: palette.whiteColor,
    fontFamily: fonts.bold(),
    textAlign: "center"
  },
  gameStoryContainer:{
    flex: 1,
    alignItems: "center"
  },
  gameStoryImage: {
    width: "90%",
    height: 75,
    resizeMode: "contain",
    marginTop: 10
  },
  winnerContainer:{
    flexDirection: "row",
    gap: 10,
    alignItems: "center",
    paddingVertical: 10
  },
  userAvatar: {
    width: 35,
    height: 35,
    borderRadius: 20,
    borderWidth: 2,
    borderColor: palette.redBorderColor
},
gameResultText: {
  fontSize: 20,
  fontFamily: "Poppins-SemiBold",
  color: "#051E39"
},
captionText: {
  color: "#885200",
  fontSize: 16,
  fontFamily: "Poppins-SemiBold",
  textAlign: "center",
  width: "90%",
}
});

