import { View, StyleSheet, FlatList } from 'react-native';
import { ChatCard } from './ChatCard';
import { palette } from '../../../theme/palette';
import { Shimmer } from '../../../components/common/native/shimmer';
import { RootState, useAppDispatch, useAppSelector } from '../../../store';
import { selectAiState } from '../../../store/slices/aiSlice';
import { ProfileCardSkeleton } from './ProfileCardSkeleton';
import Sound from 'react-native-nitro-sound';
import { useCallback, useState } from 'react';
import { RecentStories } from './RecentStories';
import { setUserTapPlayButton } from '../../../store/slices';
import { useSelector } from 'react-redux';
import { useFocusEffect } from '@react-navigation/native';

interface AiProfiles {
  _id: string,
  index: number;
  imageUrl: string;
  status: string;
  location?: string;
  name: string;
  age?: string;
  key_traits?: string;
  likes?: string;
  unreadMessages?: number
  tag_line?: string
  audioUrl?: string | null
}

interface Props {
  items: Array<AiProfiles>;
  openChatModal: (selectedAgentId: string) => void;
  moveToChatScreen: (_id:string) => void;
  setShowCameraPicker: ()=>void
}

export const ProfileCardsGrid = ({ items, openChatModal, moveToChatScreen, setShowCameraPicker }: Props) => {
  const { isLoadingAgents } = useAppSelector(selectAiState);
  const dispatch = useAppDispatch();
  const isUserTapPlayButton = useSelector((state: RootState) => state.user.isUserTapPlayButton)
  const [soundPlayingAgentId, setSoundPlayingAgentId] = useState<string>()
  
    const playSound = async (audioUrl: string | null | undefined, agent_id: string) => {
      if (!audioUrl?.trim()) {
        return;
      }
      if (isUserTapPlayButton == false) {
        dispatch(setUserTapPlayButton(true))
      }
      try {
        await Sound.startPlayer(audioUrl);
        setSoundPlayingAgentId(agent_id)

        Sound.addPlaybackEndListener(() => {
          setSoundPlayingAgentId('')
          Sound.removePlayBackListener();
          Sound.removePlaybackEndListener();
        });
      } catch (err) {
        console.error('Failed to start playback', err);
        setSoundPlayingAgentId('');
      }
    }

  useFocusEffect(
  useCallback(() => {
    return () => {
      pauseSound();
      Sound.removePlayBackListener();
      Sound.removePlaybackEndListener();
    };
  }, [])
);

  const pauseSound = () => {
    try {
      Sound.pausePlayer();
    } catch (err) {
      console.error('Failed to pause playback', err);
    }
    setSoundPlayingAgentId('')
  }

  // If odd number of items, add a dummy placeholder
  const data = items.length % 2 === 1 ? [...items, { index: -1 } as AiProfiles] : items;

  if (isLoadingAgents && data.length == 0) {
    const skeletonData = new Array(6).fill(0).map((_, i) => ({ index: i } as AiProfiles));
    return (
      <FlatList
        data={skeletonData}
        keyExtractor={(item, i) => `skeleton_${item.index}_${i}`}
        contentContainerStyle={styles.row}
        renderItem={() => (
          <View style={styles.cell}>
            <ProfileCardSkeleton />
          </View>
        )}
        showsVerticalScrollIndicator={false}
      />
    );
  }

  return (
    <FlatList
      ListHeaderComponent={<RecentStories onStoryPress={setShowCameraPicker}/>}
      data={data}
      keyExtractor={(item, i) => `${item.index}_${i}`}
      contentContainerStyle={styles.row}
      renderItem={({ item, index }) =>
        item.index === -1 ? (
          <View style={[styles.cell, styles.placeholder]} />
        ) : (
          <View style={styles.cell}>
            <ChatCard
              tag_line={item.tag_line}
              _id={item._id}
              name={item.name}
              age={item?.age}
              imageUrl={item.imageUrl}
              location={item.location}
              status={item.status}
              openChatModal={openChatModal}
              index={index}
              key_traits={item.key_traits}
              likes={item.likes}
              unreadMessages={item.unreadMessages}
              moveToChatScreen={moveToChatScreen}
              audioUrl={item.audioUrl}
              playSound={playSound}
              pauseSound={pauseSound}
              soundPlayingAgentId={soundPlayingAgentId}
              isUserTapPlayButton={isUserTapPlayButton}
            />
          </View>
        )
      }
      showsVerticalScrollIndicator={false}
    />
  );
};

const styles = StyleSheet.create({
  row: {
    gap: 10,
    width:"100%",
    alignSelf: "center"
  },
  cell: {
    flex: 1,
    paddingHorizontal: 15,
  },
  placeholder: {
    backgroundColor: palette.transparent
  },
  cardContainer: {
    backgroundColor: palette.whiteColor,
    borderRadius: 12,
    padding: 8,
    elevation: 5,
    shadowColor: palette.blackColor,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: .2,
    shadowRadius: 4,
    marginTop: 5
  },
  headerLine: {
    width: 90,
    height: 12,
    borderRadius: 6,
  },
  imageBlock: {
    height: 120,
    width: '100%',
    borderRadius: 5,
    marginTop: 8
  },
  textLinePrimary: {
    width: '70%',
    height: 16,
    borderRadius: 8,
    marginTop: 10
  },
  textLineSecondary: {
    width: '40%',
    height: 12,
    borderRadius: 6,
    marginTop: 6,
    marginBottom: 4
  },
});
