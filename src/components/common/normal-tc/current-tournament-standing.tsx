import { useEffect, useState } from "react";
import { Text, StyleSheet, View, ActivityIndicator } from "react-native";
import LinearGradient from "react-native-linear-gradient";
import { GetTournamentLeaderboardData, UserRank } from "../../../store/slices/tourneyLeaderboardSlice";
import { useTranslation } from "react-i18next";
interface CurrentStandingprops {
    tournamentInstanceId: number,
    gamesUsed: number,
    totalGames: number,
    latestEntryScore: number
}

const CurrentStanding = ({ tournamentInstanceId, gamesUsed, totalGames, latestEntryScore }: CurrentStandingprops) => {
    const { t } = useTranslation();
    const [topScore, setTopScore] = useState<null | number>(null)

    useEffect(() => {
        GetTournamentLeaderboardData(0, 1, tournamentInstanceId, (response: UserRank) => {
            if (response?.rankList?.length) {
                setTopScore(response?.rankList[0]?.score || 0)
            }
            else setTopScore(0)
        })
    }, [])

    return (
        !tournamentInstanceId
            ? null
            : <View style={[styles.currentStandingParent, styles.parentFlexBox]}>
                <Text style={styles.currentStanding}>Current Standing</Text>
                <View style={[styles.resultsTableParent, styles.parentFlexBox]}>
                    <LinearGradient style={styles.resultsShadowBox} locations={[0, 1]} colors={['rgba(73, 62, 57, 0.5)', 'rgba(145, 129, 94, 0.5)']} useAngle={true} angle={180}>
                        <Text style={[styles.currentRank, styles.textFlexBox]}>{t('top')} {t('score_small')}</Text>
                        {
                            topScore == null
                                ? <ActivityIndicator color={'rgba(0, 0, 0, 0.5)'} animating={topScore == null} />
                                : <Text style={[styles.text, styles.textClr]}>{topScore}</Text>
                        }
                    </LinearGradient>
                    <LinearGradient style={styles.resultsShadowBox} locations={[0, 1]} colors={['rgba(73, 62, 57, 0.5)', 'rgba(145, 129, 94, 0.5)']} useAngle={true} angle={180}>
                        <Text style={[styles.currentRank, styles.textFlexBox]}>{t("tc_winner_screen.current_score", { number: gamesUsed, postfix: gamesUsed > 1 ? 's' : '' })}</Text>
                        <Text style={[styles.text, styles.textClr]}>{latestEntryScore}</Text>
                    </LinearGradient>
                </View>
            </View>
    );
};

const styles = StyleSheet.create({
    parentFlexBox: {
        justifyContent: "space-between",
        alignItems: "center"
    },
    textFlexBox: {
        width: 100,
        justifyContent: "center",
        display: "flex",
        alignItems: "center"
    },
    textClr: {
        color: "#fff",
        textAlign: "center"
    },
    currentStanding: {
        fontSize: 13,
        fontStyle: "italic",
        color: "#f1b928",
        width: 161,
        height: 18,
        justifyContent: "center",
        display: "flex",
        textAlign: "center",
        fontFamily: "Inter-SemiBold",
        fontWeight: "800",
        alignItems: "center"
    },
    currentRank: {
        fontSize: 9,
        fontWeight: "500",
        fontFamily: "Inter-Medium",
        color: "#ffebcc",
        textAlign: "center",
        width: 100
    },
    text: {
        fontSize: 21,
        fontWeight: "700",
        fontFamily: "Inter-Bold",
        width: 100,
        justifyContent: "center",
        display: "flex",
        alignItems: "center"
    },
    resultsShadowBox: {
        backgroundColor: "transparent",
        gap: 8,
        paddingVertical: 8,
        paddingHorizontal: 4,
        overflow: "hidden",
        borderWidth: 0.5,
        borderColor: "#ffd490",
        borderStyle: "solid",
        borderRadius: 8,
        shadowOpacity: 1,
        elevation: 6,
        shadowRadius: 6,
        shadowOffset: {
            width: 0,
            height: 0
        },
        shadowColor: "rgba(0, 0, 0, 0.25)",
        width: 100,
        justifyContent: "center",
        alignItems: "center"
    },
    resultsTableParent: {
        width: 209,
        flexDirection: "row"
    },
    viewLeaderboard: {
        fontSize: 14,
        textDecorationLine: 'underline',
        fontFamily: "Inter-SemiBold",
        fontWeight: "600",
        color: "#fff"
    },
    currentStandingParent: {
        width: "100%",
        height: '16%',
        marginTop: 10,
        marginBottom: 8
    }
});

export default CurrentStanding;



const EntryGameCount = ({ totalGames, gamesLeft }: { totalGames: number, gamesLeft: number }) => {
    return (
        <Text style={styles2.game33}>Game {gamesLeft}/{totalGames}</Text>);
};

const styles2 = StyleSheet.create({
    game33: {
        fontSize: 13,
        fontStyle: "italic",
        fontWeight: "800",
        fontFamily: "Inter-SemiBold",
        color: "#9f8d85",
        textAlign: "center",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        width: 161,
        height: 18,
        marginTop: 4,
        marginBottom: -4
    }
});

export { EntryGameCount };