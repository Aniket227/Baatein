import { StyleSheet, Text, View } from "react-native";
import { LudoBoardType } from "../cric-ludo-gameplay-scene/cric-ludo-gameplay-screen";
import { useSelector } from "react-redux";
import { BG_COLOR, PlayersPosition } from "../constants/constants";
import React, { useMemo } from "react";
import { TokenDots } from "./ludo-home-token-dots";
import { ClassicTokenDots } from "./classic-ludo/classic-ludo-home-token-dots";
import { RootState } from "../../../store";
import { palette } from "../../../theme/palette";

interface ILudohome {
    boardtype: LudoBoardType
}

export const LudoHome: React.FC<ILudohome> = React.memo(({
    boardtype
}) => {

    const lowerUserColor = useSelector((state: RootState) => { return state.ludo[PlayersPosition.bottom]?.colour })
    const upperUserColor = useSelector((state: RootState) => { return state.ludo[PlayersPosition.top]?.colour })
    const isClassicLudo = useSelector((state: RootState) => { return state.ludo?.isClassicLudo })

    const colourGridBackGround = useMemo(() => {
        if (boardtype == LudoBoardType["2P"] && lowerUserColor && upperUserColor) {
            return (
                <View style={styles.colourGridContainer}>
                    <View style={[styles.panel_2P, { backgroundColor: BG_COLOR[upperUserColor] }]} />
                    <View style={[styles.panel_2P, { backgroundColor: BG_COLOR[lowerUserColor] }]} />
                </View>
            )
        }
        return null
    }, [boardtype, lowerUserColor, upperUserColor])

    return (
        <View style={styles.container}>
            {colourGridBackGround}
            {
                lowerUserColor
                    ? isClassicLudo ? <ClassicTokenDots userBoardPosition={PlayersPosition.bottom} /> :  <TokenDots userBoardPosition={PlayersPosition.bottom} />
                    : null
            }
            {
                upperUserColor
                    ? isClassicLudo ? <ClassicTokenDots userBoardPosition={PlayersPosition.top} /> :   <TokenDots userBoardPosition={PlayersPosition.top} />
                    : null
            }
            <View style={styles.home}>
                <Text style={styles.homeText}>HOME</Text>
            </View>
        </View>
    );
});

const styles = StyleSheet.create({
    container: {
        width: '100%',
        height: '100%',
        padding: 20,
        justifyContent: 'center',
        alignItems: 'center',
        overflow: 'hidden',
        borderRadius: 3
    },
    homeText: {
        fontWeight: '800',
        fontSize: 9,
        color: 'white',
        marginVertical: '8%',
        marginHorizontal: '20%'
    },
    home: {
        borderRadius: 3,
        backgroundColor: palette.offBlue,
        alignItems: 'center',
        justifyContent: 'center'
    },
    colourGridContainer: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: 'pink',

    },
    'panel_2P': {
        flex: 1
    },
    upperContainer: {
        alignItems: 'center',
        justifyContent: 'flex-start'
    },
    lowerContainer: {
        alignItems: 'center',
        justifyContent: 'flex-end'
    }
});

