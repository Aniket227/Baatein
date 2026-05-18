import { useEffect, useMemo, useState } from "react";
import { Text, StyleSheet, View, ActivityIndicator, Image } from "react-native";
import LinearGradient from "react-native-linear-gradient";
// import { GetTournamentLeaderboardLudoData, TournamentEntry } from "../../redux/actions";
import { useTranslation } from "react-i18next";
import MatchTimer from "../../nativeComponents/common/match-timer";
import { SCREEN_WIDTH } from "../../components/constants/Constants";
import { AppColors } from "../../theme/colors";
import { FONT_WEIGHT, Typography } from "../../theme/typography";
import { checkGracePeriod, isWithinHalfHour } from "../../utils/common";
import { isEmpty } from "lodash";
import { ImageConstants } from "../../constants/image-constants";
import { TournamentEntry } from "../../store/slices/tourneyLeaderboardSlice";
interface CurrentStandingprops {
    tournamentInstanceId: number,
    tournamentEndTime: number,
    tournamentStartTime: number,
    graceTime: number,
    currentGameScoreData: TournamentEntry
}

const CurrentStandingLudo = ({ tournamentInstanceId, tournamentEndTime, tournamentStartTime, graceTime, currentGameScoreData }: CurrentStandingprops) => {
    const { t } = useTranslation();

    const date = new Date(tournamentEndTime);
    const formattedDate = new Date(date.getTime() + (5.5 * 60 * 60 * 1000))
    .toISOString()
    .replace('Z', '+05:30');

    const lessThanHalfHour = isWithinHalfHour(tournamentEndTime)

    const { gaveOverWithoutGraceTime } = useMemo(() => {
        return checkGracePeriod(tournamentEndTime, tournamentStartTime, graceTime);
      }, [tournamentEndTime, tournamentStartTime]);

    return (
        !tournamentInstanceId
            ? null
            : <View style={[styles.currentStandingParent, styles.parentFlexBox]}>
                <View style={[styles.resultsTableParent, styles.parentFlexBox]}>
                    <LinearGradient style={styles.resultsShadowBox} locations={[0, 1]} colors={['rgba(92, 132, 168, 0.40)', 'rgba(69, 100, 130, 0.40)']} useAngle={true} angle={180}>
                        <Text style={[styles.currentRank, styles.textFlexBox]}>{t('tc_winner_screen.current_rank')}</Text>
                        {
                            isEmpty(currentGameScoreData)
                                ? <ActivityIndicator color={'rgba(0, 0, 0, 0.5)'} animating={isEmpty(currentGameScoreData) == null} />
                                : <Text style={[styles.text, styles.textClr]}>#{currentGameScoreData?.teamRank}</Text>
                        }
                    </LinearGradient>
                    <LinearGradient style={styles.resultsScoreShadowBox} locations={[0, 1]} colors={['rgba(92, 132, 168, 0.40)', 'rgba(69, 100, 130, 0.40)']} useAngle={true} angle={180}>
                        <Text style={[styles.currentRank, styles.textFlexBox]}>{t("score")}</Text>
                        <Text style={[styles.text, styles.textClr]}>{currentGameScoreData?.points}/{currentGameScoreData?.wickets}</Text>
                    </LinearGradient>
                </View>
                {gaveOverWithoutGraceTime ? 
                    <Text style={[styles.endText, {color: AppColors.palette.redColor}]}>Tournament Ended</Text> 
                : 
                    <View style={styles.ludoContentContainerStyle}>
                        <Text style={styles.firstPrizeTextStyle}>Tournament Ends in</Text>
                        <MatchTimer
                            onCountdownDone={() => {}}
                            matchDateTime={formattedDate}
                            style={styles.ludoMatchTimeStyle}
                            nativeStyle={styles.ludoMatchTimeNativeStyle}
                            textColor={lessThanHalfHour ? AppColors.palette.redColor : "#A4CEF9"}
                        />
                    </View>
                }
            </View>
    );
};

const styles = StyleSheet.create({
    parentFlexBox: {
        justifyContent: "space-between",
        alignItems: "center"
    },
    textFlexBox: {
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
        fontSize: 11,
        fontWeight: FONT_WEIGHT.MEDIUM,
        fontFamily: Typography.interMedium,
        color: AppColors.palette.lsProfileUpdateTextBg,
        textAlign: "center",
    },
    text: {
        fontSize: 28,
        fontWeight: FONT_WEIGHT.BOLD,
        fontFamily: "Inter-Bold",
        justifyContent: "center",
        display: "flex",
        alignItems: "center"
    },
    endText: {
        fontSize: 11,
        fontWeight: FONT_WEIGHT.NORMAL,
        fontFamily: Typography.interRegular,
        color: AppColors.palette.redColor,
        textAlign: "center",
        marginVertical: 6
    },
    resultsShadowBox: {
        backgroundColor: "transparent",
        gap: 8,
        paddingVertical: 8,
        paddingHorizontal: 8,
        overflow: "hidden",
        borderWidth: 0.5,
        borderColor: 'rgba(164, 206, 249, 0.40)',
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
        minWidth: 100,
        justifyContent: "center",
        alignItems: "center"
    },
    resultsScoreShadowBox: {
        backgroundColor: "transparent",
        gap: 8,
        paddingVertical: 8,
        paddingHorizontal: 8,
        overflow: "hidden",
        borderWidth: 0.5,
        borderColor: 'rgba(164, 206, 249, 0.40)',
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
        minWidth: 100,
        justifyContent: "center",
        alignItems: "center"
    },
    resultsTableParent: {
        width: "78%",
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
        marginTop: 10,
        marginBottom: 8
    },
    ludoContentContainerStyle: {
        alignSelf: 'center',
        borderRadius: 4,
        alignItems: 'center',
        marginBottom: 12,
        paddingHorizontal: 4 
    },
    ludoMatchTimeNativeStyle: {
        height: 24,
        width: SCREEN_WIDTH*0.3,
      },
    ludoMatchTimeStyle: {
        fontSize: 11,
        color: "#A4CEF9",
        fontWeight: FONT_WEIGHT.NORMAL,   
    },
    firstPrizeTextStyle: {
       color: "#A4CEF9",
       fontFamily: Typography.interRegular,
       fontSize: 9,
       fontWeight: FONT_WEIGHT.NORMAL,
     },
});

export default CurrentStandingLudo;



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