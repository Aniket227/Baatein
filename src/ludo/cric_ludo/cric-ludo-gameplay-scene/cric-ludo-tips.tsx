import { useEffect, useMemo, useRef, useState } from "react";
import { useSelector } from "react-redux";
import { Image, StyleSheet, Text, View } from "react-native";
import LinearGradient from "react-native-linear-gradient";
import BackgroundTimer from 'react-native-background-timer';

import { ImageConstants } from "../../../constants/image-constants";
import { useTranslation } from "react-i18next";
import { RootState } from "../../../store";
import { palette } from "../../../theme/palette";


const dynamicMessagesIndices = [1, 3]
const staticMessageIndices = [0, 2, 4]
const LudoTipstransitionTIme = 3000
export const CricLudoTipView = () => {
    const { t } = useTranslation();
    const totalMoves = useSelector((state: RootState) => state.ludo.tipsData?.totalMoves)
    const totalWickets = useSelector((state: RootState) => state.ludo.tipsData?.totalWickets)
    const homeRun = useSelector((state: RootState) => state.ludo.tipsData?.homeRun)
    const isClassicLudo: boolean = useSelector((state: RootState) => state.ludo?.isClassicLudo)

    const configDataready = !!totalMoves && !!totalWickets && !!homeRun
    const [lastSelection, setSelection] = useState(staticMessageIndices[0])

    const TimerRef = useRef(null)
    const tipText = useMemo(() => {
        let messages;
        isClassicLudo ?
            messages = [
                <Text style={styles.tip}>
                    {t('cl_tips.classic_start_the_games')}
                </Text>,
                <Text style={styles.tip}>
                    {t('cl_tips.equal_rolls')}
                </Text>,
                <Text style={styles.tip}>
                    {t('cl_tips.home_runs_classic', { homeRun })}
                    <Text style={styles.tipBold}>'HOME'</Text>
                </Text>,
                <Text style={styles.tip}>
                {t('cl_tips.classic_killing_opponent')}
            </Text>,
                <Text style={styles.tip}>
                    {t('cl_tips.most_run_wins_i')}
                    <Text style={styles.tipBold}>{t('cl_tips.classic_most_points_wins_ii')}</Text>
                    {t('cl_tips.most_run_wins_iii')}
                </Text> //5th need
            ]
        :
            messages = [
                <Text style={styles.tip}>
                    {t('cl_tips.equal_rolls')}
                </Text>,
                <Text style={styles.tip}>
                    {t('cl_tips.equal_wickets_and_moves_i')}
                    <Text style={styles.tipBold}>{t('cl_tips.equal_wickets_and_moves_ii', { totalMoves })}</Text>
                    {t('cl_tips.equal_wickets_and_moves_iii')}
                    <Text style={styles.tipBold}>{t('cl_tips.equal_wickets_and_moves_iv', { totalWickets: totalWickets && !isNaN(totalWickets) ? totalWickets - 1 : '' })}</Text>
                    {t('cl_tips.equal_wickets_and_moves_v')}
                </Text>,
                <Text style={styles.tip}>
                    {t('cl_tips.six_on_six')}
                </Text>,
                <Text style={styles.tip}>
                    {t('cl_tips.home_runs', { homeRun })}
                    <Text style={styles.tipBold}>'HOME'</Text>
                </Text>,
                <Text style={styles.tip}>
                    {t('cl_tips.most_run_wins_i')}
                    <Text style={styles.tipBold}>{t('cl_tips.most_run_wins_ii')}</Text>
                    {t('cl_tips.most_run_wins_iii')}
                </Text>
            ]
        const validMessages = [...staticMessageIndices, ...(configDataready ? dynamicMessagesIndices : [])]
        let newIndex = lastSelection + 1
        if (newIndex >= validMessages.length) {
            newIndex = 0
        }
        TimerRef.current = BackgroundTimer.setTimeout(() => {
            setSelection(newIndex)
        }, LudoTipstransitionTIme);
        return messages[validMessages[newIndex]]
    }, [lastSelection, configDataready])

    useEffect(() => () => {
        BackgroundTimer.clearTimeout(TimerRef.current)
    }, [])

    return (
        <View style={styles.container}>
            <View style={styles.firstContainer}>
                <Image style={styles.vectorIcon} resizeMode="contain" source={ImageConstants.CL_BULB} />
                <Text style={styles.winningTips}>{t('tips')}</Text>
            </View>
            <View style={styles.secondContainer}>
                <LinearGradient style={styles.gradient} locations={[0.48, 1]} colors={[palette.ludoTipsGradientStart, palette.ludoTipsGradientEnd]} useAngle={true} angle={90} >
                    {tipText}
                </LinearGradient>
            </View>
        </View>
    )
};
const styles = StyleSheet.create({
    container: { position: 'absolute', height: '6.6%', width: '92%', backgroundColor: 'white', alignSelf: 'center', bottom: 35, borderRadius: 8, flexDirection: 'row', overflow: 'hidden', zIndex: 101 },
    firstContainer: { flex: 0.26, flexDirection: 'row', alignItems: 'center', justifyContent: 'center' },
    secondContainer: { flex: 0.74 },
    gradient: { flex: 1, height: '100%', paddingHorizontal: 8, justifyContent: 'center' },
    winningTips: {
        fontSize: 11,
        fontWeight: "600",
        fontFamily: "Inter-SemiBold",
        color: palette.seaBlue,
        flexWrap: 'wrap',
        marginLeft: 4,
        textAlign: "left"
    },
    vectorIcon: {
        width: '16%',
        height: '40%',
    },
    tipBold: {
        fontWeight: "700",
        fontFamily: "Inter-Bold"
    },
    tip: {
        fontSize: 13,
        color: palette.seaBlue,
        textAlign: "left",
        flexWrap: 'wrap',
        fontWeight: "500",
        fontFamily: "Inter-Medium"
    }
});
