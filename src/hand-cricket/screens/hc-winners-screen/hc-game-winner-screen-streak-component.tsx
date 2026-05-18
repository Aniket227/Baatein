import { isEmpty } from "lodash";
import { useTranslation } from "react-i18next";
import { Image, StyleSheet, Text, View } from "react-native";
import LinearGradient from "react-native-linear-gradient";
import { useSelector } from "react-redux";

import { ImageConstants } from "../../../constants/image-constants";
import { RootState } from "../../../store";
import { UserStreak } from "../../../types/hcTypes";

export const StreakComponent = ({ currentContest }) => {
    const { t } = useTranslation();

    const hcAllContests = useSelector((state: RootState) => Object.fromEntries(state.hcContestReducer.contests.entries()));

    let streakObj
    let streakDetails: UserStreak = currentContest?.offerList?.orderType === 'TRUMP_CARD_JOIN'
        ? currentContest?.offerList?.userCurrentStreaks || {}
        : null
    const { previousOfferOffset: _previousOfferOffset, currentOfferOffset: _currentOfferOffset, nextOfferOffset: _nextOfferOffset, nextOfferAmount: _nextOfferAmount } = streakDetails || {}
    if (_previousOfferOffset && _currentOfferOffset && _nextOfferOffset && _nextOfferAmount) {
        streakObj = streakDetails
    }
    else streakObj = {}
    const { previousOfferOffset = 0, currentOfferOffset = 0, nextOfferOffset = 0, nextOfferAmount = 0 } = streakObj

    let perDiscountAmount = isEmpty(currentContest?.offerList?.discountOfferDetails) ? 0 : (currentContest?.entryFee * currentContest?.offerList?.discountOfferDetails[0]?.offerDetails?.offerAmount) / 100;
    const threshold = (perDiscountAmount > 0 ? currentContest?.offerList?.discountOfferDetails[0]?.offerDetails?.offerThreshold : 0) || 0;
    perDiscountAmount = Math.min(threshold, Math.ceil(perDiscountAmount))
    const discountAmount = isEmpty(currentContest?.offerList)
        ? 0
        : isEmpty(currentContest?.offerList?.discountOfferDetails)
            ? 0
            : currentContest?.offerList?.discountOfferDetails[0].offerDetails.isPercentageOffer
                ? perDiscountAmount
                : currentContest?.offerList?.discountOfferDetails[0].offerDetails.offerAmount;


    const streakPresent = previousOfferOffset && currentOfferOffset && nextOfferOffset && nextOfferAmount


    const totalLevels = nextOfferOffset - previousOfferOffset
    const currentLevel = currentOfferOffset - previousOfferOffset

    const streaksUI = []
    for (let i = 1; i <= totalLevels; i++) {
        let isCurrentLevel = i === currentLevel
        let isLastLevel = i === totalLevels
        streaksUI.push(
            <View style={styles.frameOuterContainer}>
                <OneLevel active={i <= currentLevel} />
                {isLastLevel
                    ? <GoalIndicator />
                    : isCurrentLevel
                        ? <CurrentIndicator />
                        : null
                }
            </View>
        )
    }

    let streakTitle = ''
    if (streakPresent) {
        if (currentOfferOffset === nextOfferOffset)
            streakTitle = 'Streak Complete!'
        else if (currentOfferOffset - previousOfferOffset == 1) streakTitle = 'Game Streak Started!'
        else streakTitle = 'Streak In Progress!'
    }




    let streakMessage = null
    if (streakPresent) {
        const entryFees = currentContest && currentContest?.entryFee > 0 && currentContest?.multiplier === 0
            ? currentContest?.entryFee
            : parseFloat(currentContest?.marketingText || '0');
        if (currentOfferOffset === nextOfferOffset) {
            streakMessage =
                parseFloat((entryFees - discountAmount).toFixed(1)) === 0
                    ? <Text style={styles.get10Discount}>{t('next_free')}</Text>
                    : <Text style={styles.get10Discount}>{`₹${nextOfferAmount} discount on your next game!`}</Text>

        }
        else {
            const remainingCount = nextOfferOffset - currentOfferOffset
            streakMessage = <>
                <Text style={styles.play4More}>{`Play ${remainingCount} more game${remainingCount > 1 ? 's' : ''} &`}</Text>
                <Text style={styles.get10Discount}>{` Get ₹${nextOfferAmount} discount`}</Text>
            </>
        }
    }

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
                    <GradientProgress width={(currentLevel / totalLevels * 100).toFixed(2) + '%'} />
                    {streaksUI}
                </View>
            </View>
            : null
    );
};

const CurrentIndicator = () => <Image style={styles.vectorIcon1} resizeMode="cover" source={ImageConstants.STREAK_LEVEL_TC} />
const GoalIndicator = () => <Image style={styles.vectorIcon2} resizeMode="cover" source={ImageConstants.STREAK_GOAL_TC} />
const OneLevel = ({ active }: any) => <View style={styles.frameInnerContainer}>
    <View style={[styles.frameInnerPosition, active === true ? {} : { backgroundColor: '#7DA2CB' }]} />
    <View style={styles.lineView} />
</View>

const GradientProgress = ({ width = '50%' }) => <View style={[styles.frameInnerContainer, { position: 'absolute', width: width, top: 0, left: 0 }]}>
    <LinearGradient style={styles.frameInnerPosition} locations={[0, 0.3, 1]} colors={['rgba(255, 216, 115, 0)', 'rgba(255, 216, 115, 1)', 'rgba(255, 110, 17, 1)']} useAngle={true} angle={90} />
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
        overflow: 'visible'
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
        width: '99%',
        backgroundColor: 'transparent'
    },
    vectorIcon: {
        width: 8,
        height: 10,
        marginRight: 6
    },
    gameStreakStarted: {
        fontWeight: "600",
        fontFamily: "Inter-SemiBold",
        color: "#fff"
    },
    streaktitle: {
        borderRadius: 11,
        backgroundColor: "#055ab0",
        overflow: "hidden",
        paddingHorizontal: 5,
        paddingVertical: 1,
        flexDirection: "row"
    },
    play4More: {
        fontFamily: "Inter-Regular",
        color: "#2e4a69"
    },
    get10Discount: {
        fontWeight: "700",
        fontFamily: "Inter-Bold",
        color: "#051e39"
    },
    rectangleParent: {
        height: 4,
        width: 44
    },
    lineView: {
        borderRightWidth: 0.5,
        borderColor: "black",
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
        height: 4,
        overflow: 'visible'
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
        marginTop: 30
    }
});

