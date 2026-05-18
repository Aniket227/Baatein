import React, { useMemo } from "react";
import { Image, StyleSheet, Text, View } from "react-native";
import LinearGradient from "react-native-linear-gradient";
import { useSelector } from "react-redux";
import { isEmpty } from "lodash";
import { useTranslation } from "react-i18next";

import { ImageConstants } from "../../constants/image-constants";
import { RootState } from "../../store";
import { INormalTCContest } from "../../types/hcTypes";
// import { INormalTCContest } from "../../redux/actions";

export const StreakComponent = () => {
    const { t } = useTranslation();
    const { contestId } = useSelector((state: RootState) => state.normalTCMatchMakingData);
    const { normalTCAllContestCategories, normalTCAllContests, normalTCSelectedFormatId } = useSelector((state: RootState) => state.normaTCAllContests);

    const contestMetaData = useMemo(() => {
        if (contestId) {
            const contestCategoryIds = Object.keys(normalTCAllContests[normalTCSelectedFormatId]);
            for (var i = 0; i < contestCategoryIds.length; i++) {
                const contests: INormalTCContest[] = normalTCAllContests[normalTCSelectedFormatId][contestCategoryIds[i]];
                if (!isEmpty(contests)) {
                    for (var j = 0; j < contests.length; j++) {
                        if (contests[j].contestId === contestId) {
                            return contests[j];
                        }
                    }
                }
            }
        }
        return undefined;
    }, [contestId, normalTCAllContests, normalTCSelectedFormatId]);

    const discountAmount = useMemo(() => {
        if (isEmpty(contestMetaData?.offerList)) {
            return 0;
        }
        if (isEmpty(contestMetaData?.offerList?.discountOfferDetails)) {
            return 0;
        }
        if (contestMetaData?.offerList?.discountOfferDetails[0].offerDetails.isPercentageOffer) {
            const threshold = contestMetaData.offerList.discountOfferDetails[0].offerDetails.offerThreshold;
            const discountAmountVal = (contestMetaData?.entryFee * contestMetaData?.offerList?.discountOfferDetails[0].offerDetails.offerAmount) / 100;
            return Math.min(threshold, Math.ceil(discountAmountVal));
        }
        return contestMetaData?.offerList?.discountOfferDetails[0].offerDetails.offerAmount;
    }, [contestMetaData, contestMetaData?.offerList, contestMetaData?.offerList?.discountOfferDetails?.length]);

    const userStreak = contestMetaData?.userStreak;

    const { previousOfferOffset = 0, currentOfferOffset = 0, nextOfferOffset = 0, nextOfferAmount = 0 } = userStreak || {}
    const streakPresent = previousOfferOffset && currentOfferOffset && nextOfferOffset && nextOfferAmount

    const totalLevels = nextOfferOffset - previousOfferOffset
    const currentLevel = currentOfferOffset - previousOfferOffset

    const streakTitle = useMemo(() => {
        let message = ''
        if (streakPresent) {
            if (currentOfferOffset === nextOfferOffset)
                message = 'Streak Complete!'
            else if (currentOfferOffset - previousOfferOffset == 1) message = 'Game Streak Started!'
            else message = 'Streak In Progress!'
        }
        return message
    }, [userStreak])

    const streakMessage = useMemo(() => {
        let message = null
        if (streakPresent) {
            const entryFees = contestMetaData && contestMetaData?.entryFee > 0 && contestMetaData?.multiplier === 0
                ? contestMetaData?.entryFee
                : parseFloat(contestMetaData?.marketingText || '0');

            if (currentOfferOffset === nextOfferOffset) {
                message =
                    parseFloat((entryFees - discountAmount).toFixed(1)) === 0
                        ? <Text style={styles.get10Discount}>{t('next_free')}</Text>
                        : <Text style={styles.get10Discount}>{`₹${nextOfferAmount} discount on your next game!`}</Text>
            }
            else {
                const remainingCount = nextOfferOffset - currentOfferOffset
                message = [
                    <Text style={styles.play4More}>{`Play ${remainingCount} more game${remainingCount > 1 ? 's' : ''} &`}</Text>,
                    <Text style={styles.get10Discount}>{` Get ₹${nextOfferAmount} discount`}</Text>
                ]
            }
        }
        return message
    }, [userStreak])

    const streaksUI = React.useMemo(() => {
        const levels = []
        if (streakPresent) {
            for (let i = 1; i <= totalLevels; i++) {
                let childComponent
                let isFirstLevel = i === 1
                let isCurrentLevel = i === currentLevel
                let isLastLevel = i === totalLevels
                if (i <= currentLevel) { childComponent = <OneLevel active /> }
                else { childComponent = <OneLevel /> }
                if (isFirstLevel) { childComponent = <TailLevel /> }
                levels.push(
                    <View key={'SteakLevel' + i} style={styles.frameOuterContainer}>
                        {childComponent}
                        {isLastLevel
                            ? <GoalIndicator />
                            : isCurrentLevel
                                ? <CurrentIndicator />
                                : null
                        }
                    </View>
                )
            }
        }
        return levels

    }, [totalLevels, currentLevel])

    return (
        streakPresent
            ? <View style={[styles.streakcomponent, styles.streaktitleFlexBox]}>
                <View style={[styles.streaktitle, styles.streaktitleFlexBox]}>
                    <Image style={styles.vectorIcon} resizeMode="cover" source={ImageConstants.FIRE_ICON_YN_LIVE} />
                    <Text style={[styles.gameStreakStarted, styles.gameStreakStartedTypo]}>{streakTitle}</Text>
                </View>
                <Text style={styles.gameStreakStartedTypo}>
                    {streakMessage}
                </Text>
                <View style={styles.streaklevels}>
                    {streaksUI}
                </View>
            </View>
            : null
    );
};

const CurrentIndicator = () => <Image style={styles.vectorIcon1} resizeMode="cover" source={ImageConstants.STREAK_LEVEL} />
const GoalIndicator = () => <Image style={styles.vectorIcon2} resizeMode="cover" source={ImageConstants.STREAK_GOAL} />
const OneLevel = ({ active }: any) => <View style={styles.frameInnerContainer}>
    <View style={[styles.frameInnerPosition, active === true ? { backgroundColor: '#f1b928' } : { backgroundColor: 'rgba(217, 217, 217, 0.2)' }]} />
    <View style={styles.lineView} />
</View>

const TailLevel = () => <View style={styles.frameInnerContainer}>
    <LinearGradient style={styles.frameInnerPosition} locations={[0, 1]} colors={['#f1b928', 'rgba(241, 185, 40, 0)']} useAngle={true} angle={270} />
    <View style={styles.lineView} />
</View>

const currentLevelIndicatorWidth = 6
const goalLevelIndicatorWidth = 14
const styles = StyleSheet.create({
    streaktitleFlexBox: {
        justifyContent: "space-between",
        alignItems: "center"
    },
    gameStreakStartedTypo: {
        textAlign: "center",
        fontSize: 9
    },
    frameInnerContainer: {
        height: 4,
        flexDirection: 'row',
        overflow: 'visible',
        marginRight: 1
    },
    frameOuterContainer: {
        height: 4,
        flex: 1,
        overflow: 'visible'
    },
    frameLayout: {
        width: 0,
        height: 4,
    },
    frameInnerPosition: {
        height: 4,
        width: '100%',
        backgroundColor: 'transparent'
    },
    vectorIcon: {
        width: 8,
        height: 10
    },
    gameStreakStarted: {
        fontWeight: "600",
        fontFamily: "Inter-SemiBold",
        color: "#f1b928",
        marginLeft: 3
    },
    streaktitle: {
        borderRadius: 11,
        backgroundColor: "#493e39",
        overflow: "hidden",
        paddingHorizontal: 5,
        paddingVertical: 1,
        flexDirection: "row"
    },
    play4More: {
        fontFamily: "Inter-Regular",
        color: "#c8c8c8"
    },
    get10Discount: {
        fontWeight: "700",
        fontFamily: "Inter-Bold",
        color: "#fff"
    },
    rectangleParent: {
        height: 4,
        width: 44
    },
    lineView: {
        borderRightWidth: 1,
        borderColor: "white",
        width: 0,
        borderStyle: "solid",
        height: 4
    },
    rectangleGroup: {
        width: 43,
        height: 4
    },
    streaklevels: {
        flexDirection: "row",
        width: '100%',
    },
    vectorIcon1: {
        width: currentLevelIndicatorWidth,
        height: 6,
        position: "absolute",
        right: (-currentLevelIndicatorWidth / 2),
        top: -1,
        alignSelf: 'center'
    },
    vectorIcon2: {
        right: -goalLevelIndicatorWidth / 2,
        width: goalLevelIndicatorWidth,
        top: -5.5,
        position: "absolute",
        height: 14
    },
    streakcomponent: {
        width: "74.6%",
        height: 45,
        marginVertical: 12
    }
});

