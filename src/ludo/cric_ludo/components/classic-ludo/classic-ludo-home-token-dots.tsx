import { StyleSheet, View } from "react-native";
import { useSelector } from "react-redux";
import { BG_COLOR, BG_COLOR_LIGHT, PlayersPosition } from "../../constants/constants";
import { useEffect, useMemo } from "react";
import LudoSoundManager, { CricLudoSounds } from "../../ludo-sound-manager";
import { classicLudoTokenReachedHome } from "../../../../ludo/events/cric-ludo-events";
import { RootState } from "../../../../store";

interface ILudohome {
    userBoardPosition: PlayersPosition
}

export const ClassicTokenDots: React.FC<ILudohome> = ({
    userBoardPosition
}) => {
    const userColor = useSelector((state: RootState) => { return state.ludo[PlayersPosition[userBoardPosition]]?.colour })
    const userId = useSelector((state: RootState) => { return state.ludo[PlayersPosition[userBoardPosition]]?.colour })
    const totalHomeTokens = useSelector((state: RootState) => { return state.ludo?.homeTokensLimit })

    const tokenDots = []
    for (let i = 0; i < totalHomeTokens; i++) {
        tokenDots.push(<ClassicTokenDot key={'Ludo_Token' + i} index={i} userBoardPosition={userBoardPosition} userColor={userColor} user={userId} />)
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

const ClassicTokenDot: React.FC<ILudoTokenDot> = ({ index, userBoardPosition, userColor, user }) => {
    const tokensReachedHome = useSelector((state: RootState) => { return state.ludo[PlayersPosition[userBoardPosition]]?.tokensReachedHome })
    const gameId = useSelector((state: RootState) => { return state.ludo.gameId })
    const currentRound = useSelector((state: RootState) => { return state.ludo.currentRound })

    useEffect(() => {
        if (tokensReachedHome - 1 >= index) {
            LudoSoundManager.getInstance().playSound(CricLudoSounds.home_1)
            classicLudoTokenReachedHome(gameId, user, index, currentRound)

        }
    }, [tokensReachedHome])

    const memoizedTokenStyle = useMemo(() => {
        const style =[
            styles.token,
            tokensReachedHome - 1 >= index
                ? [styles.tokenReached, { backgroundColor: BG_COLOR[userColor] }]
                : { backgroundColor: BG_COLOR_LIGHT[userColor] }
        ];
        return style;
      }, [tokensReachedHome, index, userColor]);

    return (
        <View key={'tokenDot' + index} style={memoizedTokenStyle} />
    )
}

const RowWiseCellCounts = {
    4: [0, 0, 4],
    5: [0, 2, 3],
    6: [1, 2, 3]
}

const StylePrefix = 'containerFor'

const styles = StyleSheet.create({
    container: {
        position: 'absolute',
        width: '80%',
        height: '40%',
    },
    [PlayersPosition.bottom]: {
        bottom: '1%',
    },
    [PlayersPosition.top]: {
        top: '1%',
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
    containerFor4: {
        flexDirection: 'row',
        flex: 1,
        alignItems: 'center',
        justifyContent: 'space-between'
    },
    token: {
        height: 8.5,
        width: 8.5,
        borderRadius: 14,
    },
    tokenReached: {
        borderWidth: 1.5,
        borderColor: 'white'
    }
});

