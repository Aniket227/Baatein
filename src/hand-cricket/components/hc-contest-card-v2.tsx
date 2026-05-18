import { useNavigation } from "@react-navigation/core";
import { isEmpty } from "lodash";
import * as React from "react";
import { useRef, useState } from "react";
import { Image, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { useDispatch, useSelector } from "react-redux";
import { LowBalanceModal } from "../../components/buy-sell";
import { FirstDeposit } from "../../components/buy-sell/deposite-first-time-modal";
import { BottomModalWithoutHeight } from "../../components/common/bottom-modal-without-height";
import { SYMBOLS, WINDOW_WIDTH } from "../../components/constants/Constants";
import { TourneyContestCard } from "../../components/non-seasonal-tourney/tourney-contest-card";
import { getTimeRange, timeData } from "../../constants/app-constants";
import { ImageConstants } from "../../constants/image-constants";
import { BonusPercentage } from "../../fantasy/components/common/bonus-percentage";
import { LiveStreamService } from "../../live-stream/service/live-stream-service";
import { HAND_CRICKET_NAMES, ROUTE_NAMES } from "../../navigators/constants";
import { BannerDiscoveryResult, DiscountOfferDetails, GAME_TYPE, PayoutType } from "../../redux/actions";
import { RootState } from "../../store";
import { buyStarsLogService } from "../../services/analyticsService";
import { HC_EVENT } from "../../services/analyticsService/hc-event-constants";
import { AppColors } from "../../theme/colors";
import { FONT_WEIGHT, Typography } from "../../theme/typography";
import { rupeeFormatter } from "../../utils/common";
import { fetchHCAllContests, hcJoinContest } from "../action/hc-contest-action";
import { HCContest } from "../action/hc-contest-action-types";
import { getRandomInt } from "./match-making";
import TimedContestCardTimer from "../../components/timed-contest/timed-contest-card-timer";
import AutoImageLayout from "../../components/common/auto-image-layout";

interface IHCContestCard {
    contest: HCContest;
}

export const HCContestCardv2: React.FC<IHCContestCard> = (props) => {
    const { contest } = props;


    let offer: DiscountOfferDetails | null = null
    offer = contest?.offerList?.orderType === 'TRUMP_CARD_JOIN'
        ? (contest?.offerList?.discountOfferDetails || [])[0]
        : null

    let discountPercentage: number = 0;
    let discountQuantity: number = 0;
    if (!!offer && offer?.offerDetails?.payoutType === PayoutType.DISCOUNT) {
        const { offerAmount = 0, minOrderAmount = 0, isPercentageOffer } = offer?.offerDetails
        if (offerAmount) {
            if (isPercentageOffer && minOrderAmount) {
                discountQuantity = offerAmount;
                discountPercentage = minOrderAmount > 0
                    ? (offerAmount / minOrderAmount) * 100
                    : 0

                discountPercentage = parseFloat(discountPercentage.toFixed(1))
            }
            else {
                discountQuantity = offerAmount
            }
        }
    }

    let discoveryOffer: BannerDiscoveryResult | null = null
    discoveryOffer = contest?.offerList?.orderType === 'TRUMP_CARD_JOIN'
        ? (contest?.offerList?.discoveryDetails || [])[0]
        : null
    let contestBanner: string = discoveryOffer?.bannerDetails?.imageUrl || ''

    const isUserFirstTimeHC = useSelector((state: RootState) => state.user.isUserFirstTimeHC);
    const isRefreshing = useSelector((state: RootState) => state.hcContestReducer.isRefreshing);
    const walletBalances = useSelector((state: RootState) => state.wallet.walletBalances);
    const ftueVideos = useSelector((state: RootState) => state.trumpFTUE.ftueVideos);
    const userSubscriptionPlan = useSelector((state: RootState) => state.subscription.userSubscriptionPlan);

    const [showLowBalanceModal, setShowLowBalanceModal] = useState(false);
    const [showFirstDeposit, setShowFirstDeposit] = useState(false);
    const [isFundAdded, setIsFundAdded] = useState(false);
    const [showBottomModal, setShowBottomModal] = useState(false);
    const firsDepositRef = useRef(false);

    const isJoinDisable = useRef(false);
    const disablePopUpJoinButton = useRef(false)

    const isFreeContest = contest?.marketingText === '0.0' || contest?.marketingText === "0";

    const dispatch = useDispatch();

    const navigation = useNavigation();

    const handleAddFundTransaction = () => {
        setIsFundAdded(true);
    };

    const onClose = () => {
        disablePopUpJoinButton.current = false;
        setShowBottomModal(false);
        isJoinDisable.current = false
    }

    const onCloseLowBalance = () => {
        setShowLowBalanceModal(false);
        setShowFirstDeposit(false);
        isJoinDisable.current = false;
    }

    const onFirstDeposit = () => {
        joinAndNavigateToGamePlayScreen();
    }

    const available = React.useMemo(() => {
        const bonusPercentage = contest?.subscriptionBonusPercentage > 0 ? contest?.subscriptionBonusPercentage : contest?.bonusPercentage || 0;
        const gameBonusUsableForEntryFee = (contest.entryFee * (bonusPercentage)) / 100;
        const gameBonusUsable =
            gameBonusUsableForEntryFee > walletBalances.gameBonusAmount ? walletBalances.gameBonusAmount : gameBonusUsableForEntryFee;

        const available =
            walletBalances.deposit +
            walletBalances.withdrawal +
            walletBalances.cashBonusAmount +
            gameBonusUsable;
        return available;
    }, [contest?.bonusPercentage, walletBalances.cashBonusAmount, walletBalances.deposit, walletBalances.gameBonusAmount, walletBalances.withdrawal]);

    React.useEffect(() => {

        const isAmountSufficient: boolean =
            available >= Number(contest?.entryFee - discountQuantity);
        if (walletBalances?.isDepositor && firsDepositRef.current === true && isAmountSufficient) {
            firsDepositRef.current = false
            onFirstDeposit()
        }
    }, [walletBalances?.isDepositor])

    React.useEffect(() => {
        const isAmountSufficient: boolean = available >= Number(contest?.entryFee - discountQuantity);
        if (isFundAdded && isAmountSufficient) {
            setIsFundAdded(false);
            joinAndNavigateToGamePlayScreen();
        }
    }, [isFundAdded, walletBalances]);

    const onLowBalanceModalPress = () => {
        const priceForJoin = !discountQuantity
            ? contest?.entryFee
            : contest?.entryFee - discountQuantity;
        const requiredAmount: number = Math.ceil(priceForJoin - available);
        setShowLowBalanceModal(false);
        navigation.navigate(ROUTE_NAMES.ADD_FUNDS_SCREEN, {
            amountNeeded: requiredAmount,
            comingFrom: ROUTE_NAMES.PLAYER_SELECTION_SCREEN,
            defaultAmount: requiredAmount,
            handleAddFundTransaction,
        });
    };

    const onFirstDepositModalPress = () => {
        setShowFirstDeposit(false);
        firsDepositRef.current = true
        navigation.navigate(ROUTE_NAMES.ADD_FUNDS_SCREEN, {
            amountNeeded: contest?.entryFee,
            comingFrom: HAND_CRICKET_NAMES.HC_GAME_PLAY_SCREEN,
            defaultAmount: contest?.entryFee
        });
    };

    const joinAndNavigateToGamePlayScreen = () => {
        LiveStreamService.handleLeave()
        dispatch(hcJoinContest(contest));
        setShowBottomModal(false);
        disablePopUpJoinButton.current = false;
        navigation.navigate(HAND_CRICKET_NAMES.HC_GAME_PLAY_SCREEN);
        isJoinDisable.current = false
        dispatch(fetchHCAllContests(false));
    }

    const onJoinPress = async () => {
        if (isJoinDisable.current) {
            return
        }
        isJoinDisable.current = true
        disablePopUpJoinButton.current = true;
        const eventParams = { contestId: contest.contestId, entryFee: contest?.entryFee };
        buyStarsLogService(HC_EVENT.JOIN_BUTTON_CLICK, eventParams);
        if (isUserFirstTimeHC && !isEmpty(ftueVideos)) {
            dispatch({
                type: 'SHOW_FTUE_VIDEO',
                payload: {
                    showVideo: true,
                    onVideoComplete: onVideoComplete,
                    screen: 'lobby',
                },
            });
            setShowBottomModal(false);
            disablePopUpJoinButton.current = false;
            return;
        }
        onVideoComplete();
    };

    const onVideoComplete = () => {
        setShowBottomModal(false)
        if (contest?.entryFee - discountQuantity > available) {
            const eventParams = { contestId: contest.contestId, entryFee: contest?.entryFee };
            if (contest?.isTournament && contest.gamesLeft === 0) {
                buyStarsLogService(HC_EVENT.HC_LOW_BALANCE_POPUP, eventParams)
                setShowLowBalanceModal(true);
                return;
            }
            if (!contest?.isTournament) {
                buyStarsLogService(HC_EVENT.HC_LOW_BALANCE_POPUP, eventParams)
                setShowLowBalanceModal(true);
                return;
            }
        }
        else if (contest?.entryFee > 0 && !walletBalances.isDepositor) {
            setShowFirstDeposit(true);
            return
        }
        if (contest?.isTournament) {
            setShowBottomModal(true);
            return;
        }
        joinAndNavigateToGamePlayScreen();
    };

    const entryTitle: string = isFreeContest
        ? contest.noOfFreeContestAvailable + " Games Left" : "Entry";
    const entryRupee = isFreeContest
        ? "FREE" :
        contest?.entryFee > 0 && contest.multiplier === 0 ? `${SYMBOLS.RUPEES}${contest?.entryFee?.toString()}` : `${SYMBOLS.RUPEES}${contest.marketingText?.toString()}`;

    const onContestCardClick = () => {
        const eventParams = { contestId: contest.contestId, entryFee: contest?.entryFee };
        buyStarsLogService(HC_EVENT.CONTEST_CARD_CLICK, eventParams)
        setShowBottomModal(true);
    }

    const onJoinButtonClick = () => {
        ;
        const eventParams = { contestId: contest.contestId, entryFee: contest?.entryFee };
        buyStarsLogService(HC_EVENT.JOIN_BUTTON_CLICK, eventParams);
        setShowBottomModal(true);
    };

    const getSize = React.useMemo(() => {
        const timeRange = getTimeRange();
        const rangeData = timeData[timeRange];
        const entryFees = rangeData.map(feeObj => Object.keys(feeObj)[0]).map(Number).sort((a, b) => a - b);
        const closestFee = entryFees.find(fee => fee >= contest?.entryFee);

        if (closestFee !== undefined) {
            const feeData = rangeData.find(feeObj => feeObj[closestFee]);
            const size = getRandomInt(feeData[closestFee].min, feeData[closestFee].max)
            return size;
        } else {
            return 0;
        }

    }, [contest?.entryFee, isRefreshing]);

    const handleCardPress = () => {
        const eventParams = { contestId: contest.contestId, entryFee: contest?.entryFee };
        buyStarsLogService(HC_EVENT.TOURNEY_CONTEST_CARD_CLICK, eventParams)
        navigation.navigate(ROUTE_NAMES.TOURNEY_CONTEST_DETAIL_SCREEN, {
            prizePool: contest.tournamentPrizePool,
            entryFee: contest?.entryFee,
            firstPrize: contest.firstPrize,
            totalTournamentSpots: contest.totalTournamentSpots,
            tournamentSpotsAvailable: contest.tournamentSpotsAvailable,
            totalUserEntries: contest.totalUserEntries,
            totalUserEntriesAvailable: contest.totalUserEntriesAvailable,
            totalGamesPerEntry: contest.totalGamesPerEntry,
            gamesLeft: contest.gamesLeft,
            tournamentEndTime: contest.tournamentEndTime,
            tournamentStartTime: contest.tournamentStartTime,
            contest: contest,
            onContestCardClick: onJoinPress,
            tournamentRewardStructure: contest.tournamentRewardStructure,
            tournamentTnC: contest.tournamentTnC,
            graceTime: contest.graceTime,
            tournamentInstanceId: contest.tournamentInstanceId
        });
    }

    const handlePopupModalPress = () => {
        const eventParams = { contestId: contest.contestId, entryFee: contest?.entryFee };
        if (contest.totalUserEntriesAvailable === contest.totalUserEntries) {
            buyStarsLogService(HC_EVENT.TOURNEY_FIRST_TIME_CONFIRM_CLICK, eventParams);
        } else {
            buyStarsLogService(HC_EVENT.TOURNEY_CONFIRM_CLICK, eventParams);
        }
        disablePopUpJoinButton.current = true
        joinAndNavigateToGamePlayScreen();
    };

    return contest?.isTournament ? (
        <View style={[styles.trumpContestCardContainerStyle]}>
            <TourneyContestCard contest={contest} onJoinPress={onJoinPress} onCardPress={handleCardPress} />
            <BottomModalWithoutHeight
                isVisible={showLowBalanceModal || showFirstDeposit}
                onCloseBottomModal={onCloseLowBalance}>
                {!showFirstDeposit
                    ? <LowBalanceModal
                        entryFee={contest?.entryFee}
                        onButtonPress={onLowBalanceModalPress}
                        walletBalances={walletBalances}
                        gameType={GAME_TYPE.TC}
                        bonusPercentage={contest.bonusPercentage || 0}
                    />
                    : <FirstDeposit onAddCash={onFirstDepositModalPress} />
                }
            </BottomModalWithoutHeight>
            <BottomModalWithoutHeight
                isVisible={showBottomModal}
                onCloseBottomModal={onClose}>
                <View style={styles.joinPopupContainer}>
                    <View style={[boxStyles.frameParent, boxStyles.parentFlexBox]}>
                        <View style={boxStyles.gameRulesParent}>
                            <Text style={boxStyles.gameRules}>Game Rules</Text>
                            <View style={[boxStyles.vectorParent, boxStyles.parentFlexBox]}>
                                <Image
                                    style={boxStyles.vectorIcon}
                                    resizeMode="cover"
                                    source={ImageConstants.BLUE_TICK}
                                />
                                <Text
                                    style={[
                                        boxStyles.finalScoreTypo,
                                    ]}>

                                    <Text style={boxStyles.youGet}>{`You get `}</Text>
                                    <Text style={boxStyles.gamesTypo}>
                                        {contest.totalGamesPerEntry} {contest.totalGamesPerEntry > 1 ? "games" : 'game'}
                                    </Text>
                                    <Text style={boxStyles.youGet}>
                                        {' '}
                                        to play. Try to score higher points in each game
                                    </Text>
                                </Text>
                            </View>
                            <View style={[boxStyles.vectorParent, boxStyles.parentFlexBox]}>
                                <Image
                                    style={boxStyles.vectorIcon}
                                    resizeMode="cover"
                                    source={ImageConstants.BLUE_TICK}
                                />
                                <Text
                                    style={[boxStyles.finalScore, boxStyles.finalScoreTypo]}>
                                    Final Score = Sum of Pts. of {contest.totalGamesPerEntry}{' '}
                                    {contest.totalGamesPerEntry > 1 ? "games" : 'game'}
                                </Text>
                            </View>
                        </View>
                    </View>
                    <View style={boxStyles.prizePoolParent}>
                        <Text style={boxStyles.prizePool}>Prize Pool</Text>
                        <Text style={boxStyles.text}>{SYMBOLS.RUPEES}{contest.tournamentPrizePool}</Text>
                    </View>
                    <View style={styles.entryFeeContainer}>
                        <Text style={styles.entryFeeTitle}>Entry Fee</Text>
                        <Text style={styles.entryFee}>
                            {discountQuantity > 0 && !isFreeContest ? (
                                <Text style={styles.entryFeeStrikeThrough}>
                                    {SYMBOLS.RUPEES}
                                    {contest?.entryFee}{' '}
                                </Text>
                            ) : null}{' '}
                            {!isFreeContest
                                ? `${SYMBOLS.RUPEES}${(contest?.entryFee || 0) - discountQuantity}`
                                : 'FREE'}
                        </Text>
                    </View>
                    <TouchableOpacity
                        onPress={handlePopupModalPress}
                        disabled={disablePopUpJoinButton.current}
                        style={styles.firstButtonContainerStyle}>
                        <Text style={styles.firstButtonTextStyle}>JOIN NOW</Text>
                    </TouchableOpacity>
                </View>
            </BottomModalWithoutHeight>
        </View>
    ) :
        (
            <TouchableOpacity onPress={onContestCardClick}>
                <View style={[styles.contestCard, contestBanner ? { borderBottomEndRadius: 0, borderBottomStartRadius: 0 } : {}, contest.marketingBonusPercentage > 0 && !discountQuantity && (contest.discountQuantity || 0) <= 0 && isEmpty(userSubscriptionPlan) ? styles.contestCardWithHeight103 : {}]}>
                    <View style={styles.contestTypeAbsolute}>
                        {contest.visualAidConfig?.contestTypeIcon ? <AutoImageLayout uri={contest.visualAidConfig?.contestTypeIcon} imageStyle={styles.contestTypeIconStyle} /> : null}
                    </View>
                    <View style={[styles.height100, styles.prizeFlexBox]}>
                        <View style={[styles.prizePoolCta, styles.prizeFlexBox]}>
                            <View style={[styles.prizePool, styles.prizeFlexBox, { alignItems: 'flex-start' }]}>
                                <Text style={[styles.prizePool1, styles.textLayout]}>Prize Pool</Text>
                                <Text style={[styles.text, styles.textTypo]}>{`${SYMBOLS.RUPEES}${rupeeFormatter(contest.prizePoolPerUser * contest.size, true, false)}`}</Text>
                            </View>
                            <TimedContestCardTimer contest={contest} />
                            <View style={[styles.prizePool, styles.prizeFlexBox, { alignItems: 'flex-end' }]}>
                                {!isEmpty(entryTitle)
                                    ? <Text style={[styles.gamesLeft, styles.playersTypo]}>
                                        {entryTitle}
                                        {
                                            discountQuantity
                                                ? <Text>{' Fee '}<Text style={{ color: AppColors.palette.azureRadianceColor, textDecorationLine: 'line-through' }}>{entryRupee}</Text></Text>
                                                : null
                                        }
                                    </Text>
                                    : null
                                }
                                <TouchableOpacity onPress={onJoinButtonClick} style={[styles.cta, styles.ctaFlexBox]}>
                                    <Text style={styles.free}>{
                                        !discountQuantity
                                            ? entryRupee
                                            : ((contest?.entryFee || 0) - discountQuantity) === 0
                                                ? 'Free'
                                                : SYMBOLS.RUPEES + ' ' + Math.max((contest?.entryFee || 0) - discountQuantity, 0)
                                    }</Text>
                                </TouchableOpacity>
                            </View>
                        </View>
                        <View style={[styles.prizePoolBottom, (contest.marketingBonusPercentage > 0 && !discountQuantity && (contest.discountQuantity || 0) <= 0) || (contest.subscriptionBonusPercentage > 0 && contest.subscriptionBonusPercentage > contest.bonusPercentage) ? {} : styles.prizePoolBottomPaddingRight]}>
                            <View style={styles.bottomContainer}>
                                <Image style={styles.teamIcon} resizeMode='contain' source={ImageConstants.TEAMS_ICON} />
                                <Text style={styles.sizeText}>{getSize}</Text>
                                <Text style={styles.playersText}>Playing</Text>
                            </View>
                            {contest.subscriptionBonusPercentage > 0 || contest.bonusPercentage > 0 || (contest.marketingBonusPercentage > 0 && !discountQuantity && (contest.discountQuantity || 0) <= 0) ? (
                                <View style={styles.bottomContainer}>
                                    <BonusPercentage
                                        bonusPercentage={contest.bonusPercentage}
                                        marketingBonusPercentage={contest.marketingBonusPercentage || 0}
                                        subscriptionBonusPercentage={contest.subscriptionBonusPercentage || 0}
                                    />
                                </View>
                            ) : null}
                        </View>
                        <BottomModalWithoutHeight
                            isVisible={showLowBalanceModal || showFirstDeposit}
                            onCloseBottomModal={onCloseLowBalance}>
                            {!showFirstDeposit
                                ? <LowBalanceModal
                                    entryFee={contest?.entryFee}
                                    onButtonPress={onLowBalanceModalPress}
                                    walletBalances={walletBalances}
                                    gameType={GAME_TYPE.TC}
                                    bonusPercentage={contest.subscriptionBonusPercentage > 0 ? contest.subscriptionBonusPercentage : contest.bonusPercentage || 0}
                                />
                                : <FirstDeposit onAddCash={onFirstDepositModalPress} />
                            }
                        </BottomModalWithoutHeight>
                        <BottomModalWithoutHeight
                            isVisible={showBottomModal}
                            onCloseBottomModal={onClose}
                        >
                            <View style={styles.joinPopupContainer}>
                                <Image source={ImageConstants.CP_RUPEE} resizeMode="contain" style={{ marginTop: 20 }} />
                                <Text style={styles.popupTitle}>Confirm Payment</Text>
                                <View style={styles.entryFeeContainer}>
                                    <Text style={styles.entryFeeTitle}>Entry Fee</Text>
                                    <Text style={styles.entryFee}>{discountQuantity > 0 && !isFreeContest ? <Text style={styles.entryFeeStrikeThrough}>{SYMBOLS.RUPEES}{contest?.entryFee} </Text> : null} {!isFreeContest ? `${SYMBOLS.RUPEES}${(contest?.entryFee || 0) - discountQuantity}` : "FREE"}</Text>
                                </View>
                                <TouchableOpacity
                                    disabled={disablePopUpJoinButton.current}
                                    onPress={onJoinPress}
                                    style={styles.firstButtonContainerStyle}
                                >
                                    <Text style={styles.firstButtonTextStyle}>JOIN NOW</Text>
                                </TouchableOpacity>
                            </View>
                        </BottomModalWithoutHeight>
                    </View>
                </View>
                {contestBanner
                    ?
                    <View style={styles.bannerImageStyle}>
                        <Image source={{ uri: contestBanner }} style={styles.bannerImageStyle} />
                    </View>
                    : null
                }
            </TouchableOpacity>
        );
};

const styles = StyleSheet.create({
    contestTypeAbsolute: {
        position: 'absolute', alignSelf: 'center', top: 0
    },
    contestTypeIconStyle: {
        height: 20,
    },
    height100: {
        height: "100%",
        backgroundColor: AppColors.palette.transparent
    },
    prizeFlexBox: {
        justifyContent: "space-between",
        alignContent: 'space-between',
        alignItems: "center",
        backgroundColor: AppColors.palette.transparent,
    },
    textLayout: {
        width: 90,
        textAlign: "left",
        color: "#051e39"
    },
    textTypo: {
        fontFamily: "Inter-Bold",
        fontWeight: "700",
        backgroundColor: AppColors.palette.transparent,
    },
    playersTypo: {
        textAlign: "center",
        fontSize: 9,
    },
    ctaFlexBox: {
        justifyContent: "center",
        alignItems: "center",
        marginTop: 4,
    },
    prizePool1: {
        fontSize: 10,
        fontWeight: "500",
        fontFamily: "Inter-Medium",
        backgroundColor: AppColors.palette.transparent
    },
    text: {
        fontSize: 18,
        width: 90,
        textAlign: "left",
        color: "#051e39",
        backgroundColor: AppColors.palette.transparent
    },
    prizePool: {
        height: 37,
        backgroundColor: AppColors.palette.transparent,
        flex: 1
    },
    gamesLeft: {
        color: "#426da5",
        width: 76,
        fontFamily: "Inter-Regular"
    },
    free: {
        fontSize: 12,
        letterSpacing: 0,
        fontWeight: "600",
        fontFamily: "Inter-SemiBold",
        color: "#fff",
        textAlign: "left"
    },
    cta: {
        shadowColor: "black",
        shadowRadius: 4,
        elevation: 20,
        borderRadius: 4,
        backgroundColor: "#1cb358",
        borderStyle: "solid",
        borderColor: "#1cb358",
        borderWidth: 1,
        height: 24,
        width: 76,
        flexDirection: "row",
        shadowOpacity: 1,
        shadowOffset: {
            width: 4,
            height: 1
        }
    },
    prizePoolCta: {
        width: "100%",
        paddingHorizontal: 12,
        flexDirection: "row",
        backgroundColor: AppColors.palette.transparent
    },
    prizePoolBottom: {
        width: "100%",
        paddingLeft: 10,
        flexDirection: "row",
        justifyContent: 'space-between',
        alignItems: 'flex-end',
        paddingVertical: 2,
        backgroundColor: AppColors.palette.whiteColor,
    },
    prizePoolBottomPaddingRight: {
        paddingRight: 10,
    },
    players1: {
        fontFamily: "Inter-Regular",
    },
    players: {
        color: "#051e39",
        fontSize: 9
    },
    sizeText: {
        color: "#051e39",
        fontSize: 9,
        fontFamily: "Inter-Bold",
        fontWeight: "700",
        backgroundColor: AppColors.palette.transparent,
    },
    playersText: {
        color: "#051e39",
        fontSize: 9,
        fontFamily: "Inter-Regular",
        marginLeft: 2,
    },
    trophyIcon: {
        width: 9,
        height: 9,
        marginLeft: 4
    },
    teamIcon: {
        width: 14,
        height: 9,
        marginRight: 4
    },
    players1Winner: {
        width: 91,
        flexDirection: "row"
    },
    playersIcon: {
        width: 14,
        height: 7
    },
    contestCard: {
        shadowColor: "#83a8e2",
        shadowRadius: 12,
        elevation: 12,
        borderRadius: 10,
        backgroundColor: "rgba(243, 248, 255, 0.7)",
        width: WINDOW_WIDTH * 0.93,
        height: 83,

        paddingTop: 12,
        overflow: "hidden",
        shadowOpacity: 1,
        shadowOffset: {
            width: 0,
            height: 2
        }
    },
    contestCardWithHeight103: {
        height: 103,
    },
    trumpContestCardContainerStyle: {
        width: WINDOW_WIDTH,
        borderRadius: 5,
        flexDirection: "column"
    },
    bannerImageStyle: {
        height: 32,
        width: '100%',
        resizeMode: 'stretch'
    },
    firstButtonContainerStyle: {
        alignItems: 'center',
        borderRadius: 4,
        justifyContent: 'center',
        backgroundColor: AppColors.palette.slimyGreenColor,
        marginTop: 10,
        marginBottom: 20,
        height: 40,
    },
    firstButtonTextStyle: {
        fontSize: 16,
        color: AppColors.text,
        fontFamily: Typography.interSemiBold,
        fontWeight: FONT_WEIGHT.SEMI_BOLD,
        letterSpacing: 0,
        lineHeight: 22,
        paddingHorizontal: 20,
    },
    joinPopupContainer: {
        justifyContent: "center",
        alignItems: "center"
    },
    popupTitle: {
        color: AppColors.palette.blackColor,
        fontSize: 18,
        lineHeight: 22,
        textAlign: "center",
        alignSelf: "center",
        fontWeight: FONT_WEIGHT.BOLD,
        marginVertical: 5,
    },
    entryFeeContainer: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        width: "88%",
        marginVertical: 10,
        borderRadius: 4,
        borderWidth: 1,
        borderColor: AppColors.palette.Gray81Color,
        paddingHorizontal: 20,
        height: 40
    },
    entryFeeStrikeThrough: {
        color: AppColors.palette.blackColor,
        fontSize: 14,
        lineHeight: 16,
        textDecorationLine: 'line-through',
        fontWeight: FONT_WEIGHT.LIGHT
    },
    entryFeeTitle: {
        color: AppColors.palette.blackColor,
        fontSize: 14,
        lineHeight: 16,
        fontWeight: FONT_WEIGHT.SEMI_BOLD
    },
    entryFee: {
        color: AppColors.palette.blackColor,
        fontSize: 14,
        lineHeight: 16,
        fontWeight: FONT_WEIGHT.SEMI_BOLD
    },
    bottomContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        height: "100%"
    }
});

const boxStyles = StyleSheet.create({
    parentFlexBox: {
        alignItems: 'center',
        justifyContent: 'space-between',
    },
    finalScoreTypo: {
        width: "94%",
        color: '#5e758d',
        fontSize: 12,
        display: 'flex',
        textAlign: 'left',
        alignItems: 'center',
        marginLeft: 10
    },
    gameRules: {
        fontSize: 11,
        letterSpacing: 2,
        textTransform: 'uppercase',
        color: '#90a3b7',
        width: 139,
        height: 14,
        display: 'flex',
        textAlign: 'left',
        fontFamily: 'Inter-Bold',
        fontWeight: '700',
        alignItems: 'center',
        marginBottom: 10
    },
    vectorIcon: {
        width: 10,
        height: 10,
        opacity: 0.3,
        tintColor: '#5E758D',
    },
    youGet: {
        fontWeight: '500',
        fontFamily: 'Inter-Medium',
    },
    gamesTypo: {
        fontFamily: 'Inter-Bold',
        fontWeight: '700',
    },
    youGet3Container1: {
        // width: '100%',
    },
    youGet3Container: {
        height: 35,
    },
    vectorParent: {
        flexDirection: 'row',
        justifyContent: 'space-between',

    },
    finalScore: {
        fontFamily: 'Inter-Bold',
        fontWeight: '700',
    },
    gameRulesParent: {
        justifyContent: 'space-between',
    },
    frameParent: {
        borderRadius: 20,
        backgroundColor: '#F7F7F7',
        padding: 21,
        justifyContent: 'space-between',
        width: '78%',
        marginTop: 24,
    },
    prizePool: {
        fontSize: 12,
        fontWeight: "600",
        fontFamily: "Inter-SemiBold",
        color: "#68829d",
        textAlign: "right"
    },
    text: {
        fontSize: 24,
        fontWeight: "700",
        fontFamily: "Inter-Bold",
        color: "#2cb108",
        textAlign: "left"
    },
    prizePoolParent: {
        marginTop: 10,
        width: "100%",
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        gap: 9
    }
});

