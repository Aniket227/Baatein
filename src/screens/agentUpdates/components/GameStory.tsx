import { Image, ImageBackground, StyleSheet, Text, View } from "react-native";
import LinearGradient from "react-native-linear-gradient";
import { palette } from "../../../theme/palette";
import { ImageConstants } from "../../../constants/image-constants";
import FastImage from "@d11/react-native-fast-image";
import { useTranslation } from "react-i18next";
import { useMemo } from "react";
import { GAME_TYPES } from "../../../types/gameTypes";
import { RootState, useAppSelector } from "../../../store";

interface GameStoryProps {
    gameStoryData: any
}

export function GameStory({ gameStoryData }: GameStoryProps) {
    const { t } = useTranslation();
    const googleUserData = useAppSelector((state: RootState) => state.user.googleUserData);
    const bgColor = useMemo(() => {
        if (gameStoryData?.gameType == GAME_TYPES.CRIC_LUDO) {
            return [palette.whiteColor, palette.ludoTipsGradientStart]
        } else if (gameStoryData?.gameType == GAME_TYPES?.HAND_CRICKET) {
            return palette?.handCricketWinnerScreen
        } else if (gameStoryData?.gameType == GAME_TYPES?.TRUMP_CARD) {
            return palette?.statClashWinnerScreenGradient
        }
        return [palette.whiteColor, palette.ludoTipsGradientStart]
    }, [gameStoryData?.gameType])

    const captionTextColor = useMemo(() => {
        if ((gameStoryData?.gameType == GAME_TYPES.CRIC_LUDO) || (gameStoryData?.gameType == GAME_TYPES.CLASSIC_LUDO) || (gameStoryData?.gameType == GAME_TYPES.TRUMP_CARD)) {
            return palette.ludoCaptionColor
        } else if (gameStoryData?.gameType == GAME_TYPES?.HAND_CRICKET) {
            return palette?.handCricketCaption
        }
        return palette.ludoCaptionColor
    }, [gameStoryData?.gameType])

    const isWinner = useMemo(() => gameStoryData?.result?.[0]?.isWinner, [gameStoryData])

    const gameTypeImage = useMemo(() => {
        if (gameStoryData?.gameType == GAME_TYPES.CRIC_LUDO) {
            return ImageConstants.CRIC_LUDO_STORY
        } else if (gameStoryData?.gameType == GAME_TYPES?.CLASSIC_LUDO) {
            return ImageConstants.LUDO_STORY
        }  else if (gameStoryData?.gameType == GAME_TYPES?.HAND_CRICKET) {
            return ImageConstants.HAND_CRICKET_STORY
        } else if (gameStoryData?.gameType == GAME_TYPES?.TRUMP_CARD) {
            return ImageConstants.STAT_CLASH_STORY
        }
    }, [gameStoryData?.gameType])

    return <LinearGradient colors={bgColor} style={styles.mainContainer}>
        <ImageBackground source={isWinner ? ImageConstants?.WINNER_STORY : ImageConstants.LOSER_STORY} resizeMode="cover" style={styles.background} />
        <FastImage source={gameTypeImage} resizeMode="contain" style={styles.gameTypeImage}/>
        <View style={styles.subHeaderContainer}>
            {gameStoryData?.result?.map((item: any, index: number) => <UserWithResult index={index} text={item?.isWinner ? "Winner" : "Loser"} image_url={(item?.imageUrl || googleUserData?.userAvatar)} gameType={gameStoryData?.gameType} />)}
        </View>
        {/* Scoreboard Card */}
        <View style={styles.scoreboardCard}>
            {/* Headers */}
            <View style={styles.scoreboardHeader}>
                <Text style={styles.headerText}>{t('player')}</Text>
                <Text style={styles.headerText}>{t('score')}</Text>
            </View>

            {/* Player Rows */}
            {gameStoryData?.result?.map((player: any) => {
                return (
                    <LinearGradient
                        colors={player.isWinner ? [palette.whiteColor, "#FFEAC9"] : [palette.whiteColor, palette.whiteColor]}
                        start={{ x: 0, y: 0 }}
                        end={{ x: 1, y: 0 }}
                        key={player.name}
                        style={[
                            styles.playerRow
                        ]}
                    >
                        <View style={styles.playerInfo}>
                            {/* Avatar */}
                            <View style={styles.avatarContainer}>
                                <FastImage
                                    source={{ uri: (player.imageUrl || googleUserData?.userAvatar ) }}
                                    style={styles.avatar}
                                    resizeMode="cover"
                                />
                            </View>

                            {/* Name and Badge */}
                            <View style={styles.nameContainer}>
                                <Text style={styles.playerName}>{player?.name || googleUserData?.userProfileName}</Text>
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
        {gameStoryData?.caption && <Text style={[styles.captionText, { color: captionTextColor }]}>{gameStoryData?.caption}</Text>}
    </LinearGradient>
}

const UserWithResult = ({ text, image_url, gameType, index }: { text: string, image_url?: string, gameType: string, index: number }) => {
    return <View style={styles.userContainer}>
        <Image source={{uri: image_url}} resizeMode="cover" style={[styles.userAvatar, index > 0 && { borderColor: palette.aquaBorderColor }]} />
        <Text allowFontScaling={false} style={[styles.resultText, (gameType == GAME_TYPES.CRIC_LUDO || gameType == GAME_TYPES.CLASSIC_LUDO) && { color: palette?.ludoStoryResult }]}>{text}</Text>
    </View>
}

const styles = StyleSheet.create({
    mainContainer: {
        flex: 1,
        alignItems: "center"
    },
    subHeaderContainer: {
        alignItems: "flex-start",
        paddingVertical: 20
    },
    background: {
        width: "100%",
        height: "65%",
        position: "absolute"
    },
    userContainer: {
        flexDirection: "row",
        padding: 10,
        alignItems: "center",
        justifyContent: "center",
        gap: 10
    },
    userAvatar: {
        width: 70,
        height: 70,
        borderRadius: 50,
        borderWidth: 3,
        borderColor: palette.redBorderColor
    },
    resultText: {
        fontSize: 32,
        fontFamily: "Poppins-SemiBold",
        color: palette.handCricketStoryResult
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
        fontFamily: 'Poppins-Medium',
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
    captionText: {
        fontSize: 24,
        fontStyle: "italic",
        fontFamily: "Poppins-SemiBold",
        color: palette?.handCricketCaption,
        textAlign: "center"
    },
    gameTypeImage: {
        height: 100,
        width: 250,
        marginVertical: 10
    }
})