import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  StyleSheet,
  View,
  Text,
  TouchableOpacity,
  Image,
  ScrollView,
  ImageBackground,
} from 'react-native';
import FastImage from '@d11/react-native-fast-image';
import { useNavigation, useRoute } from '@react-navigation/native';
import { useTranslation } from 'react-i18next';
import { useSelector } from 'react-redux';
import { ImageConstants } from '../../constants/image-constants';
import { palette } from '../../theme/palette';
import { RootState, useAppSelector } from '../../store';
import LinearGradient from 'react-native-linear-gradient';
import { GAME_TYPES } from '../../types/gameTypes';
import { fonts } from '../../utils/fonts';
import { ShareGameStory } from './share-game-story';

interface PlayerResult {
  userId: string;
  displayName: string;
  score: number;
  isWinner: boolean;
  avatarUrl?: string;
}

interface GamesResultsScreenProps {
  gradientColor?: Array<string>;
  onPlayAgain?: () => void;
  onReturn: () => void;
  players?: PlayerResult[];
  agentData?: any;
  titleTextStyle?: any;
  containerStyle?: any;
  gameType: string
}

interface routeTypes {
  params: GamesResultsScreenProps
}

const GamesResultsScreen: React.FC<GamesResultsScreenProps> = (props) => {
  const route = useRoute() as routeTypes
  const onPlayAgain = props?.onPlayAgain || route?.params?.onPlayAgain;
  const onReturn = props?.onReturn || route?.params?.onReturn;
  const players = props?.players || route?.params?.players;
  const agentData = props?.agentData || route?.params?.agentData;
  const gradientColor = props?.gradientColor || route?.params?.gradientColor;
  const titleTextStyle = props?.titleTextStyle || route?.params?.titleTextStyle || {};
  const containerStyle = props?.containerStyle || route?.params?.containerStyle || {}
  const gameType = props?.gameType || route?.params?.gameType || null
  const navigation = useNavigation();
  const [shareGameStory, setShareGameStory] = useState(false)
  const [gameStoryData, setGameStoryData] = useState<any>(null)
  const { t } = useTranslation();
  const myAuthId = useSelector((state: RootState) => state.user?.authUid);
  const googleUserData = useAppSelector((state: RootState) => state.user.googleUserData);
  const isHindiEnabled = useAppSelector((state: RootState) => state.developerOptions.isHindiEnabled);
  const styles = useMemo(() => createStyles(), [isHindiEnabled]);
  let timer: any
  let isWinner = false;
  const playersData = useMemo(() => {
    if (!players) return [];

    if (Array.isArray(players)) {
      const me = players.find(p => p.userId === myAuthId);
      isWinner = me?.isWinner ?? false;
      return players.map((p: any, index: number) => ({
        userId: p.userId,
        displayName: p.displayName,
        score: p.score,
        isWinner: p.isWinner,
        avatarUrl: p?.avatarUrl,
      }));
    }

    if (typeof players === 'object') {
      isWinner = players[myAuthId]?.isWinner ?? false;
      return Object.entries(players).map(([userId, p]: any) => ({
        userId,
        displayName: p.displayName,
        score: p.score,
        isWinner: p.isWinner,
        avatarUrl: p?.avatarUrl,
      }));
    }

    return [];
  }, [players]);

  const handlePlayAgain = () => {
    if (onPlayAgain) {
      clearTimeout(timer)
      onPlayAgain();
    } else {
      navigation.goBack();
    }
  };

  // useEffect(() => {
  //   const timer = setTimeout(() => {
  //     // onReturn()
  //   }, 10000);
  //   return () => clearTimeout(timer);
  // }, [navigation]);

  const bgColor = useMemo(() => {
    if (gameType == GAME_TYPES.CRIC_LUDO) {
        return [palette.whiteColor, palette.ludoTipsGradientStart]
    } else if (gameType == GAME_TYPES?.HAND_CRICKET) {
        return palette?.handCricketWinnerScreen
    } else if (gameType == GAME_TYPES?.TRUMP_CARD) {
        return palette?.statClashWinnerScreenGradient
    }
    return [palette.whiteColor, palette.ludoTipsGradientStart]
}, [gameType])

const gameTypeImage = useMemo(() => {
  if (gameType == GAME_TYPES.CRIC_LUDO) {
      return ImageConstants.CRIC_LUDO_STORY
  } else if (gameType == GAME_TYPES?.CLASSIC_LUDO) {
      return ImageConstants.LUDO_STORY
  }  else if (gameType == GAME_TYPES?.HAND_CRICKET) {
      return ImageConstants.HAND_CRICKET_STORY
  } else if (gameType == GAME_TYPES?.TRUMP_CARD) {
      return ImageConstants.STAT_CLASH_STORY
  }
}, [gameType])

const onShareStory = useCallback(() => {
  const storyData = {
    gameType,
    caption: null,
    result: playersData?.map((player) => ({
      name: player.userId === myAuthId ? "You" : player.displayName,
      isWinner: player.isWinner,
      score: player.score,
      imageUrl: player.avatarUrl || (player.userId === myAuthId ? googleUserData?.userAvatar : agentData?.image_url)
    }))
  }
  setGameStoryData(storyData)
  setShareGameStory(true)
}, [playersData, gameType, googleUserData, agentData, myAuthId])

const onCloseShareStory = useCallback(() => {
  setGameStoryData(null)
  setShareGameStory(false)
}, [])

  return (
    <LinearGradient colors={bgColor} style={styles.container}>
      <ScrollView
        contentContainerStyle={[styles.scrollContent, containerStyle]}
        showsVerticalScrollIndicator={false}
      >
        <ImageBackground source={isWinner ? ImageConstants?.WINNER_STORY : ImageConstants.LOSER_STORY} resizeMode="cover" style={styles.background} />
        <FastImage source={gameTypeImage} resizeMode="contain" style={styles.gameTypeImage}/>
        {/* Trophy Icon */}
        {/* <Image
          source={ImageConstants.LUDO_WINNING_ICON}
          style={styles.trophyIcon}
          resizeMode="contain"
        /> */}

        {/* Title */}
        {/* <Text style={[styles.titleText, titleTextStyle]}>
          {isWinner
            ? t('tc_winner_screen.isWinner.congrats_text')
            : t('tc_winner_screen.isLoser.better_luck')
          }
        </Text> */}

        {/* Scoreboard Card */}
        <View style={styles.scoreboardCard}>
          {/* Headers */}
          <View style={styles.scoreboardHeader}>
            <Text style={styles.headerText}>{t('player')}</Text>
            <Text style={styles.headerText}>{t('score')}</Text>
          </View>

          {/* Player Rows */}
          {playersData.map((player, index) => {
            const isCurrentUser = player.userId == myAuthId;
            const displayName = isCurrentUser ? 'You' : player.displayName;

            return (
              <LinearGradient
                colors={player.isWinner ? [palette.whiteColor, "#FFEAC9"] : [palette.whiteColor, palette.whiteColor]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                key={player.userId}
                style={[
                  styles.playerRow
                ]}
              >
                <View style={styles.playerInfo}>
                  {/* Avatar */}
                  <View style={styles.avatarContainer}>
                    <FastImage
                      source={{ uri: isCurrentUser ? googleUserData?.userAvatar : agentData?.image_url }}
                      style={styles.avatar}
                      resizeMode="cover"
                    />
                  </View>

                  {/* Name and Badge */}
                  <View style={styles.nameContainer}>
                    <Text style={styles.playerName}>{displayName}</Text>
                    {player.isWinner && (
                      <Image
                        source={ImageConstants.RANK_1}
                        style={styles.winnerBadge}
                        resizeMode="contain"
                      />
                    )}
                  </View>
                </View>

                {/* Score */}
                <Text style={styles.scoreText}>{player.score}</Text>
              </LinearGradient>
            );
          })}
        </View>

        {/* Action Buttons */}
        <View style={styles.buttonsContainer}>
          <TouchableOpacity
            style={styles.playAgainButton}
            onPress={handlePlayAgain}
            activeOpacity={0.8}
          >
            <Text style={styles.playAgainButtonText}>{t('tc_winner_screen.play_again')}</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.returnToChatButton}
            onPress={onReturn}
            activeOpacity={0.8}
          >
            <Text style={styles.returnToChatButtonText}>{t('tc_winner_screen.return_to_chat')}</Text>
          </TouchableOpacity>
        </View>
        <TouchableOpacity onPress={onShareStory}>
          <Text style={styles.shareText}>{t('tc_winner_screen.share_story')}</Text>
        </TouchableOpacity>
      </ScrollView>
    <ShareGameStory visible={shareGameStory} gameStoryData={gameStoryData} onClose={onCloseShareStory} />
    </LinearGradient>
  );
};

const createStyles = () => StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    alignItems: 'center',
    padding: 20
  },
  background: {
    width: "100%",
    height: "65%",
    position: "absolute"
},
  trophyIcon: {
    width: 100,
    height: 100,
  },
  titleText: {
    fontSize: 20,
    fontWeight: '700',
    fontFamily: 'Inter-Bold',
    color: palette.blackColor,
    textAlign: 'center',
    fontStyle: 'italic',
    marginBottom: 20,
    textShadowColor: 'rgba(0, 0, 0, 0.1)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },
  scoreboardCard: {
    width: '95%',
    backgroundColor: palette.whiteColor,
    borderRadius: 8,
    padding: 16,
    marginBottom: 30,
    shadowColor: palette.blackColor,
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 5,
  },
  scoreboardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingBottom: 6,
    marginBottom: 6,
    borderBottomWidth: 1,
    borderBottomColor: '#E8E8E8',
  },
  headerText: {
    fontSize: 10,
    fontFamily: fonts.medium(),
    color: '#1A51AC',
    textTransform: 'uppercase',
  },
  playerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 8,
    borderRadius: 8,
    marginBottom: 5,
  },
  playerInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  avatarContainer: {
    width: 30,
    height: 30,
    borderRadius: 20,
    overflow: 'hidden',
    marginRight: 12,
    backgroundColor: palette.lightGray,
  },
  avatar: {
    width: '100%',
    height: '100%',
  },
  nameContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  playerName: {
    fontSize: 15,
    fontWeight: '600',
    fontFamily: 'Inter-SemiBold',
    color: '#051e39',
    marginRight: 8,
  },
  winnerBadge: {
    width: 24,
    height: 24,
  },
  scoreText: {
    fontSize: 15,
    fontWeight: '700',
    fontFamily: 'Inter-Bold',
    color: '#051e39',
  },
  buttonsContainer: {
    width: '100%',
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 10,
    marginTop: 8,
  },
  playAgainButton: {
    flex: 1,
    backgroundColor: palette.purpleColor,
    borderRadius: 8,
    paddingVertical: 10,
    paddingHorizontal: 20,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
    overflow: "visible",
    shadowColor: palette.purpleColor,
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  playAgainButtonText: {
    fontSize: 15,
    fontFamily: fonts.semibold(),
    color: palette.whiteColor,
    textAlign: 'center'
  },
  returnToChatButton: {
    flex: 1,
    backgroundColor: palette.whiteColor,
    borderRadius: 8,
    paddingVertical: 10,
    paddingHorizontal: 20,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: palette.blackColor,
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 3,
  },
  returnToChatButtonText: {
    fontSize: 15,
    fontFamily: fonts.semibold(),
    color: palette.purpleColor,
    textAlign: 'center'
  },
  gameTypeImage: {
    height: 100,
    width: 250,
    marginVertical: 25
},
shareText: {
  fontSize: 15,
  fontFamily: fonts.semibold(),
  color: palette.blackColor,
  textAlign: 'center',
   marginTop: 10,
   textDecorationLine: 'underline'
}
});

export default GamesResultsScreen;

