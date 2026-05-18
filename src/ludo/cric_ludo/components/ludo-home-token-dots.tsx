import { StyleSheet, View } from "react-native";
import { useSelector } from "react-redux";
import { BG_COLOR, BG_COLOR_LIGHT, PlayersPosition } from "../constants/constants";
import { useEffect } from "react";
import LudoSoundManager, { CricLudoSounds } from "../ludo-sound-manager";
import { cricLudoTokenReachedHome } from "../../../ludo/events/cric-ludo-events";
import { RootState } from "../../../store";

interface ILudohome {
    userBoardPosition: PlayersPosition
}

export const TokenDots: React.FC<ILudohome> = ({
    userBoardPosition
}) => {
    const userColor = useSelector((state: RootState) => { return state.ludo[PlayersPosition[userBoardPosition]]?.colour })
    const userId = useSelector((state: RootState) => { return state.ludo[PlayersPosition[userBoardPosition]]?.userId })
    const totalHomeTokens = useSelector((state: RootState) => { return state.ludo?.homeTokensLimit })

    const tokenDots = []
    for (let i = 0; i < totalHomeTokens; i++) {
        tokenDots.push(<TokenDot key={'Ludo_Token' + i} index={i} userBoardPosition={userBoardPosition} userColor={userColor} user={userId} />)
    }

    const rowOneDots: any[] = []
    const rowTwoDots: any[] = []
    const rowThreeDots: any[] = []
    const rows = [rowOneDots, rowTwoDots, rowThreeDots]

    const rowWiseDistribution = RowWiseCellCounts[totalHomeTokens]
    let tokenIndex = 0
    for (let i = 0; i < rowWiseDistribution.length; i++) {
        for (let j = 0; j < rowWiseDistribution[i]; j++) {
            rows[i].push(tokenDots[tokenIndex++])
        }
    }

    return (
        <View style={[styles.container, styles[userBoardPosition]]}>
            <View style={styles[StylePrefix + RowWiseCellCounts[totalHomeTokens][0]]}>{rowOneDots}</View>
            <View style={styles[StylePrefix + RowWiseCellCounts[totalHomeTokens][1]]}>{rowTwoDots}</View>
            <View style={styles[StylePrefix + RowWiseCellCounts[totalHomeTokens][2]]}>{rowThreeDots}</View>
        </View>
    );
};

interface ILudoTokenDot {
    index: number, userBoardPosition: PlayersPosition, userColor: string
}

const TokenDot: React.FC<ILudoTokenDot> = ({ index, userBoardPosition, userColor, user }) => {
    const tokensReachedHome = useSelector((state: RootState) => { return state.ludo[PlayersPosition[userBoardPosition]]?.tokensReachedHome })
    const gameId = useSelector((state: RootState) => { return state.ludo.gameId })
    const currentRound = useSelector((state: RootState) => { return state.ludo.currentRound })

    useEffect(() => {
        if (tokensReachedHome - 1 >= index) {
            LudoSoundManager.getInstance().playSound(CricLudoSounds.home_1)
            if (userBoardPosition === PlayersPosition.bottom) {
                cricLudoTokenReachedHome(gameId, user, index, currentRound)
            }
        }
    }, [tokensReachedHome])

    return (
        <View key={'tokenDot' + index} style={[
            styles.token,
            tokensReachedHome - 1 >= index
                ? {
                    backgroundColor: BG_COLOR[userColor],
                    borderWidth: 1.5,
                    borderColor: 'white'
                }
                : {
                    backgroundColor: BG_COLOR_LIGHT[userColor]
                }
        ]} />
    )
}

const RowWiseCellCounts = {
    4: [2, 1, 1],
    5: [0, 2, 3],
    6: [1, 2, 3]
}

const StylePrefix = 'containerFor'

const styles = StyleSheet.create({
    container: {
        position: 'absolute',
        width: '60%',
        height: '40%',
    },
    [PlayersPosition.bottom]: {
        bottom: '8%',
    },
    [PlayersPosition.top]: {
        top: '8%',
        transform: [{ rotate: '180deg' }]
    },
    containerFor2: {
        paddingHorizontal: '13%',
        flexDirection: 'row',
        flex: 1,
        alignItems: 'center',
        justifyContent: 'space-around'
    },
    containerFor3: {
        flexDirection: 'row',
        flex: 1,
        alignItems: 'center',
        justifyContent: 'space-between'
    },
    containerFor1: {
        flexDirection: 'row',
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center'
    },
    token: {
        height: 6.5,
        width: 6.5,
        borderRadius: 10,
    }
});

