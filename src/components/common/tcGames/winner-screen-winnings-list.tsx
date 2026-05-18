import { Image, StyleSheet, Text, View } from "react-native";
import { useSelector } from "react-redux";

import { ImageConstants } from "../../../constants/image-constants";
import { RootState } from "../../../store";
import { useTranslation } from "react-i18next";
import { EntryGameCount } from "../current-tournament-standing";
import { LudoGameState } from "../../../ludo/redux/actions/ludo-game/ludo-actions-types";
import store from "../../../store";
import { PlayersPosition } from "../../../ludo/cric_ludo/constants/constants";

const usersSelectorCallback = (state: RootState) => {
    const users: any = {}
    for (const position of [PlayersPosition.bottom, PlayersPosition.top, PlayersPosition.bottomLeft, PlayersPosition.bottomRight, PlayersPosition.topLeft, PlayersPosition.topRight]) {
        if (state.ludo[position]) {
            users[state.ludo[position].userId] = {
                displayName: state.ludo[position].displayName,
                winnings: state.ludo[position].winnings,
                score: state.ludo[position].runs,
                isWinner: state.ludo[position].isWinner
            }
        }
    }
    return { users }
}

export interface IWinningsList {
    isClassicLudo?: boolean,
    isTournament?: boolean,
    gamesUsed?: number,
    totalGames?: number,
    selectorCallback?: (state: RootState | LudoGameState) => any
}

interface users {
    displayName: string;
    winnings: number;
}

interface scoresType {
    [userId: string]: {
        runs: number;
        isWinner: boolean;
        ballByBall: string[];
        wickets: number;
        missedChances: number;
    }
}


const TcWinnersList = ({ isClassicLudo = false, isTournament = false, gamesUsed, totalGames, selectorCallback }: IWinningsList) => {
    const { t } = useTranslation();
    const { users: usersObject }: { users: users } = useSelector(selectorCallback || usersSelectorCallback);

    const users = Object.values(usersObject || {}).sort((a, b) => {
        return b.score - a.score
    })


    const header = <View style={styles.listheader}>
        <View style={styles.playerParent}>
            <Text style={styles.player}>{t('player')}</Text>
        </View>
        <View style={styles.scoreParent}>
            <View style={styles.centerFlexParent}>
                {isClassicLudo ?
                    <Text style={styles.score}>{t('score')}</Text>
                    :
                    <Text style={styles.score}>{t('runs')}</Text>
                }
            </View>
            {
                !isTournament
                    ? <View style={styles.centerFlexParent2}>
                        <Text style={styles.winnings}>{t('Winnings')}</Text>
                    </View>
                    : null
            }
        </View>
    </View>

    const winner = (item: any) => {
        return item
            ? <View key={item.displayName} style={styles.row2}>
                <View style={styles.playerParent}>
                    <Text style={styles.you}>{item?.displayName}</Text>
                    {
                        item.isWinner
                            ? <Image
                                style={styles.vectorIcon}
                                resizeMode="cover"
                                source={ImageConstants.RANK_1}
                            />
                            : null
                    }
                </View>
                <View style={styles.scoreParent}>
                    <View style={styles.centerFlexParent}>
                        <Text style={styles.text}>{item?.score}</Text>
                    </View>
                    {
                        !isTournament
                            ? <View style={styles.centerFlexParent2}>
                                <Text style={styles.text1}>{item?.winnings}</Text>
                            </View>
                            : null
                    }
                </View>
            </View>
            : null
    }

    return (
        <View style={styles.winnerslist}>
            {
                isTournament
                    ? <EntryGameCount totalGames={totalGames} gamesLeft={gamesUsed} />
                    : null
            }
            {header}
            {
                users.map(user => {
                    return winner(user)
                })
            }
        </View>
    );
};

const styles = StyleSheet.create({
    player: {
        fontSize: 9,
        fontFamily: "Inter-Regular",
        color: "#1a51ac",
    },
    score: {
        fontSize: 9,
        fontFamily: "Inter-Regular",
        color: "#1a51ac",
        textAlign: "center",
    },
    playerParent: {
        flex: 1,
        paddingLeft: 16,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "flex-start",
    },
    centerFlexParent: {
        flex: 1,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
    },
    centerFlexParent2: {
        flex: 1,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center"
    },
    scoreParent: {
        flex: 1,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
    },
    winnings: {
        fontSize: 9,
        fontFamily: "Inter-Regular",
        color: "#1a51ac",
        textAlign: "center",
    },
    listheader: {
        width: '100%',
        marginVertical: 10,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
    },
    you: {
        fontSize: 12,
        fontWeight: "700",
        fontFamily: "Inter-Bold",
        color: "#051e39",
    },
    vectorIcon: {
        height: 19,
        width: 21,
        overflow: "hidden",
        marginLeft: 4
    },
    text: {
        fontSize: 12,
        fontWeight: "700",
        fontFamily: "Inter-Bold",
        color: "#051e39",
        textAlign: "center",
    },
    text1: {
        fontSize: 12,
        fontWeight: "700",
        fontFamily: "Inter-Bold",
        color: "#051e39",
        textAlign: "center",
    },
    row1highlight: {
        position: 'absolute',
        borderRadius: 4,
        borderStyle: "solid",
        width: '96%',
        left: '2%',
        height: 32,
    },
    xxxxx905: {
        fontSize: 12,
        fontWeight: "700",
        fontFamily: "Inter-Bold",
        color: "#051e39",
    },
    text2: {
        fontSize: 12,
        fontWeight: "700",
        fontFamily: "Inter-Bold",
        color: "#051e39",
        textAlign: "center",
    },
    text3: {
        fontSize: 12,
        fontWeight: "700",
        fontFamily: "Inter-Bold",
        color: "#051e39",
        textAlign: "center",
    },
    row2: {
        width: '100%',
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        height: 32,
    },
    winnerslist: {
        borderRadius: 8,
        backgroundColor: "#fff",
        shadowColor: "rgba(0, 0, 0, 0.25)",
        shadowOffset: {
            width: 0,
            height: 4,
        },
        shadowRadius: 4,
        elevation: 4,
        shadowOpacity: 1,
        width: '90%',
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        marginTop: 20,
        paddingBottom: 4
    },
});

export default TcWinnersList;
