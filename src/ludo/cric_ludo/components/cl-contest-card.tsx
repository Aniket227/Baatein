import { useNavigation } from "@react-navigation/core";
import { isEmpty } from "lodash";
import * as React from "react";
import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { Image, KeyboardAvoidingView, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import BackgroundTimer from 'react-native-background-timer';
import FastImage from "@d11/react-native-fast-image";
import { useDispatch, useSelector } from "react-redux";
import { LowBalanceModal } from "../../../components/buy-sell";
import { FirstDeposit } from "../../../components/buy-sell/deposite-first-time-modal";
import { BottomModalWithoutHeight, ButtonWithImage } from "../../../components/common";
import AutoImageLayout from "../../../components/common/auto-image-layout";
import { isMenaApp, SYMBOLS } from "../../../components/constants";
import { TourneyContestCard } from "../../../components/non-seasonal-tourney/tourney-contest-card";
import TimedContestCardTimer from "../../../components/timed-contest/timed-contest-card-timer";
import { ImageConstants } from "../../../constants/image-constants";
import { BonusPercentage } from "../../../fantasy/components/common/bonus-percentage";
import { getRandomInt } from "../../../hand-cricket/components/match-making";
import { LiveStreamService } from "../../../live-stream/service/live-stream-service";
import { classicLudoConfirmationPopupJoinButton, classicLudoContestCardJoinButton, classicLudoJoinButton, classicLudoLowBalancePopup, classicLudoTourneyConfirmPopup, classicLudoTourneyContestCardJoinButton, classicLudoTourneyFirstTimePopup, cricLudoConfirmationPopupJoinButton, cricLudoContestCardJoinButton, cricLudoJoinButton, cricLudoLowBalancePopup, cricLudoTourneyConfirmPopup, cricLudoTourneyContestCardJoinButton, cricLudoTourneyFirstTimePopup } from "../../../ludo/events/cric-ludo-events";
import { CRIC_LUDO_NAMES, ROUTE_NAMES } from "../../../navigators/constants";
import { playersTextstyles as styles } from "../../../normal-tc/components/lobby/contest-card/styles/normal-contest-card-styles";
import { BannerDiscoveryResult, DiscountOfferDetails, GAME_TYPE, PayoutType } from "../../../redux/actions";
import { RootState } from "../../../store";
import { AppColors } from "../../../theme/colors";
import { palette } from "../../../theme/palette";
import { isAndroid, rupeeFormatter } from "../../../utils/common";
import { CLContest } from "../../redux/actions/ludo-contests/action/cl-all-contests-action-types";
import LudoSubscriptionManager from "../ludo-firebase-subscribers-manger";
import TournamentLudoSubscriptionManager from "../tournament-ludo-firebase-subscribers-manager";

interface ICLContestCard {
    contest: CLContest;
}

const data = {
    '2am-6am': [
        { 10: { min: 0, max: 5 } },
        { 20: { min: 0, max: 5 } },
        { 30: { min: 0, max: 5 } },
        { 50: { min: 0, max: 5 } },
        { 100: { min: 0, max: 5 } },
        { 500: { min: 0, max: 2 } },
        { 1000: { min: 0, max: 2 } },
        { 100000: { min: 0, max: 1 } }
    ],
    '7am-10am': [
        { 10: { min: 11, max: 20 } },
        { 20: { min: 11, max: 20 } },
        { 30: { min: 6, max: 10 } },
        { 50: { min: 6, max: 10 } },
        { 100: { min: 0, max: 5 } },
        { 500: { min: 0, max: 5 } },
        { 1000: { min: 0, max: 5 } },
        { 100000: { min: 0, max: 2 } }
    ],
    '11am-6pm': [
        { 10: { min: 20, max: 40 } },
        { 20: { min: 20, max: 40 } },
        { 30: { min: 11, max: 20 } },
        { 50: { min: 11, max: 20 } },
        { 100: { min: 6, max: 10 } },
        { 500: { min: 0, max: 10 } },
        { 1000: { min: 0, max: 10 } },
        { 100000: { min: 0, max: 2 } }
    ],
    '7pm-2am': [
        { 10: { min: 40, max: 60 } },
        { 20: { min: 40, max: 60 } },
        { 30: { min: 20, max: 35 } },
        { 50: { min: 20, max: 35 } },
        { 100: { min: 11, max: 20 } },
        { 500: { min: 0, max: 10 } },
        { 1000: { min: 0, max: 10 } },
        { 100000: { min: 0, max: 2 } }
    ]
};

const getTimeRange = () => {
    const now = new Date();
    const hours = now.getHours();

    if (hours >= 2 && hours < 6) {
        return '2am-6am';
    } else if (hours >= 7 && hours < 10) {
        return '7am-10am';
    } else if (hours >= 11 && hours < 18) {
        return '11am-6pm';
    } else {
        return '7pm-2am';
    }
};

export const CLContestCardv2: React.FC<ICLContestCard> = (props) => {
    const { t } = useTranslation();

    const { contest } = props;
    const [containerWidth, updateContainerWidth] = useState(1);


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

    let discoveryOffer: BannerDiscoveryResult | null = contest?.offerList?.orderType === 'TRUMP_CARD_JOIN'
        ? (contest?.offerList?.discoveryDetails || [])[0]
        : null
    let contestBanner: string = discoveryOffer?.bannerDetails?.imageUrl || ''

    const walletBalances = useSelector((state: RootState) => state.wallet.walletBalances);
    const isUserFirstTimeCL = useSelector((state: RootState) => state.user.isUserFirstTimeCLV1);
    const ftueVideos = useSelector((state: RootState) => state.trumpFTUE.ftueVideos);
    const ruleImages = useSelector((state: RootState) => state.trumpFTUE.contestImages);
    const isRefreshing = useSelector((state: RootState) => state.clAllContests.isLoading);
    const clVersion = useSelector((state: RootState) => state.clAllContests?.clVersion);
    const contestFormatIdForSelectedTab = useSelector((state: RootState) => state.clAllContests.contestFormatIdForSelectedTab);
    const userSubscription = useSelector((state: RootState) => state.subscription.userSubscriptionPlan);

    const [showLowBalanceModal, setShowLowBalanceModal] = useState(false);
    const [showFirstDeposit, setShowFirstDeposit] = useState(false);
    const [isFundAdded, setIsFundAdded] = useState(false);
    const [showBottomModal, setShowBottomModal] = useState(false);
    const disablePopUpJoinButton = useRef(false)

    const firsDepositRef = useRef(false);
    const isJoinDisable = useRef(false);
    const isProcessingJoin = useRef(false);

    const isFreeContest = contest?.marketingText === '0.0' || contest?.marketingText === "0" || contest?.entryFee === 0;

    const dispatch = useDispatch();

    const navigation = useNavigation();

    const handleAddFundTransaction = () => {
        setIsFundAdded(true);
    };

    const onClose = () => {
        setShowBottomModal(false);
        disablePopUpJoinButton.current = false;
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
        const gameBonusUsableForEntryFee = (contest.entryFee * bonusPercentage) / 100;
        const gameBonusUsable =
            gameBonusUsableForEntryFee > walletBalances.gameBonusAmount ? walletBalances.gameBonusAmount : gameBonusUsableForEntryFee;

        const availableBalance =
            walletBalances.deposit +
            walletBalances.withdrawal +
            walletBalances.cashBonusAmount +
            gameBonusUsable;
        return availableBalance;
    }, [contest.subscriptionBonusPercentage, contest?.bonusPercentage, walletBalances.cashBonusAmount, walletBalances.deposit, walletBalances.gameBonusAmount, walletBalances.withdrawal]);

    useEffect(() => {
        const isAmountSufficient: boolean = available >= Number(contest?.entryFee - discountQuantity);

        if (isProcessingJoin.current) {
            return;
        }
        if (walletBalances?.isDepositor && firsDepositRef.current === true && isAmountSufficient) {
            firsDepositRef.current = false;
            isProcessingJoin.current = true;
            onFirstDeposit();
            return;
        }
        if (isFundAdded && isAmountSufficient) {
            setIsFundAdded(false);
            isProcessingJoin.current = true;
            joinAndNavigateToGamePlayScreen();
            return;
        }
    }, [walletBalances?.isDepositor, isFundAdded, available]);

    const getSize = React.useMemo(() => {
        const timeRange = getTimeRange();
        const rangeData = data[timeRange];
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
            amountNeeded: 10,
            comingFrom: CRIC_LUDO_NAMES.CL_GAME_PLAY_SCREEN,
            defaultAmount: 10
        });
    };

    const joinAndNavigateToGamePlayScreen = React.useCallback(() => {
        const resetProcessingFlag = () => {
            isProcessingJoin.current = false;
        };

        LiveStreamService.handleLeave()
        if (contest?.isTournament) {
            TournamentLudoSubscriptionManager.getInstance().handleJoin(contest, { formatId: contestFormatIdForSelectedTab, version: clVersion }, false, () => {
                setShowBottomModal(false);
                resetProcessingFlag();
            })
        } else {
            LudoSubscriptionManager.getInstance().handleJoin(contest, { formatId: contestFormatIdForSelectedTab, version: clVersion }, false, () => {
                setShowBottomModal(false);
                resetProcessingFlag();
            })
        }
        disablePopUpJoinButton.current = false;
        isJoinDisable.current = false
    }, [contest, contestFormatIdForSelectedTab, clVersion]);

    const onJoinPress = async () => {
        disablePopUpJoinButton.current = true;
        if (isJoinDisable.current) {
            return
        }
        isJoinDisable.current = true
        if (!contest?.isTournament) {
            if (clVersion === "LUDO_V1") {
                cricLudoConfirmationPopupJoinButton(contest);
            } else {
                classicLudoConfirmationPopupJoinButton(contest)
            }
        }
        if (isUserFirstTimeCL && (!isEmpty(ftueVideos) || !isEmpty(ruleImages))) {
            LiveStreamService.handleLeave()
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
        if (contest?.entryFee - discountQuantity > available) {
            setShowBottomModal(false);
            if (contest?.isTournament && contest.gamesLeft === 0) {
                if (clVersion === "LUDO_V1") {
                    cricLudoLowBalancePopup(contest)
                } else {
                    classicLudoLowBalancePopup
                }
                setShowLowBalanceModal(true);
                return;
            }
            if (!contest?.isTournament) {
                if (clVersion === "LUDO_V1") {
                    cricLudoLowBalancePopup(contest)
                } else {
                    classicLudoLowBalancePopup
                }
                setShowLowBalanceModal(true);
                return;
            }
        }
        else if (contest?.entryFee > 0 && !walletBalances.isDepositor) {
            setShowFirstDeposit(true);
            return
        }
        joinAndNavigateToGamePlayScreen();
    };

    const entryTitle: string = isFreeContest
        ? contest.noOfFreeContestAvailable + " Games Left" : "Entry";
    const entryRupee = isFreeContest
        ? "Join" :
        contest?.entryFee > 0 && contest.multiplier === 0 ? `${SYMBOLS.RUPEES}${contest?.entryFee?.toString()}` : `${SYMBOLS.RUPEES}${contest.marketingText?.toString()}`;

    const onContestCardClick = () => {
        LiveStreamService.handleLeave()
        if (contest?.isTournament) {
            if (clVersion === "LUDO_V1") {
                cricLudoTourneyContestCardJoinButton(contest)
            } else {
                classicLudoTourneyContestCardJoinButton(contest)
            }
        } else {
            if (clVersion === "LUDO_V1") {
                cricLudoContestCardJoinButton(contest)
            } else {
                classicLudoContestCardJoinButton(contest)
            }
        }
        setShowBottomModal(true);
    }

    const onJoinButtonClick = () => {
        if (clVersion === "LUDO_V1") {
            cricLudoJoinButton(contest);
        } else {
            classicLudoJoinButton(contest)
        }
        setShowBottomModal(true);
    };

    const handleCardPress = () => {
        LiveStreamService.handleLeave()
        if (clVersion === "LUDO_V1") {
            cricLudoTourneyContestCardJoinButton(contest)
        } else {
            classicLudoTourneyContestCardJoinButton(contest)
        }
        navigation.navigate(ROUTE_NAMES.LUDO_TOURNEY_CONTEST_DETAIL_SCREEN, {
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
            onContestCardClick,
            tournamentRewardStructure: contest.tournamentRewardStructure,
            tournamentTnC: contest.tournamentTnC,
            graceTime: contest.graceTime,
            tournamentInstanceId: contest.tournamentInstanceId,
            refundScoreThreshold: contest?.refundScoreThreshold,
            thresholdRefundAmount: contest?.thresholdRefundAmount
        });
    }

    const handlePopupModalPress = () => {
        if (contest.totalUserEntriesAvailable === contest.totalUserEntries) {
            if (clVersion === "LUDO_V1") {
                cricLudoTourneyFirstTimePopup(contest)
            } else {
                classicLudoTourneyFirstTimePopup(contest)
            }
        } else {
            if (clVersion === "LUDO_V1") {
                cricLudoTourneyConfirmPopup(contest)
            } else {
                classicLudoTourneyConfirmPopup(contest)
            }
        }
        onJoinPress();
    };
    const prizeText = isFreeContest ? 'Free to Play' : `${SYMBOLS.RUPEES}${rupeeFormatter(contest.prizePoolPerUser * contest.size, true, false)}`;
    const debounceCallfRef = useRef<any>(null);
    const debounceUpdateWidth = (width: number) => {
        debounceCallfRef.current = BackgroundTimer.setTimeout(() => {
            updateContainerWidth(width);
            debounceCallfRef.current = null;
        }, 500);
    };
    const containerOnLayout = ({ nativeEvent: { layout } }: any) => {
        const { width } = layout || {};
        if (debounceCallfRef.current) {
            BackgroundTimer.clearTimeout(debounceCallfRef.current);
        }
        debounceUpdateWidth(width);
    };

    const lowBalanceModalStyle = React.useMemo(() => [
        styles.joinPopupContainer,
        isMenaApp ? {} : { borderWidth: 0 }
    ], [isMenaApp]);

    const entryFeeContainerStyle = React.useMemo(() => [
        styles.entryFeeContainer,
        isMenaApp ? styles.borderWidthZero : styles.emptyStyle
    ], [isMenaApp]);

    const entryFeeTitleStyle = React.useMemo(() => [
        isMenaApp ? styles.entryFeeTitleMena : styles.entryFeeTitle
    ], [isMenaApp]);

    const entryFeeTextStyle = React.useMemo(() => [
        styles?.entryFee,
        !isMenaApp ? styles.blackText : {}
    ], [isMenaApp]);

    const popupTitleStyle = React.useMemo(() => [
        styles.popupTitle,
        !isMenaApp ? styles.blackText : styles.emptyStyle
    ], [isMenaApp]);

    const joinButtonTitle = React.useMemo(() => {
        return !discountQuantity
            ? entryRupee
            : (contest?.entryFee || 0) - discountQuantity === 0
                ? 'Free'
                : SYMBOLS.RUPEES + ' ' + Math.max((contest?.entryFee || 0) - discountQuantity, 0);
    }, [discountQuantity, entryRupee, contest?.entryFee]);


    return contest?.isTournament ? (
        <View style={styles.ludoTourneyTrumpContestCardContainerStyle}>
            <TourneyContestCard contest={contest} onJoinPress={onContestCardClick} onCardPress={handleCardPress} comingFromLudo={true} />
            <KeyboardAvoidingView
                keyboardVerticalOffset={isAndroid() ? 120 : 0}
                enabled
                behavior={isAndroid() ? 'height' : 'padding'}>
                <BottomModalWithoutHeight
                    isVisible={showLowBalanceModal || showFirstDeposit}
                    onCloseBottomModal={onCloseLowBalance}>
                    {!showFirstDeposit
                        ? <LowBalanceModal
                            entryFee={contest?.entryFee}
                            onButtonPress={onLowBalanceModalPress}
                            walletBalances={walletBalances}
                            gameType={GAME_TYPE.CL}
                            bonusPercentage={0}
                        />
                        : <FirstDeposit onAddCash={onFirstDepositModalPress} />
                    }
                </BottomModalWithoutHeight>
                <BottomModalWithoutHeight
                    isVisible={showBottomModal}
                    onCloseBottomModal={onClose}>
                    <View style={lowBalanceModalStyle}>
                        <View style={boxStyles.prizePoolParent}>
                            <Text style={boxStyles.prizePool}>Prize Pool</Text>
                            <Text style={boxStyles.text}>{SYMBOLS.RUPEES}{contest.tournamentPrizePool}</Text>
                        </View>
                        <View style={entryFeeContainerStyle}>
                            <Text
                                style={entryFeeTitleStyle}>
                                {t('entry_fee')}
                            </Text>
                            <Text style={styles.entryFee}>
                                {discountQuantity > 0 && !isFreeContest ? (
                                    <Text style={styles.entryFeeStrikeThrough}>
                                        {SYMBOLS.RUPEES}
                                        {contest?.entryFee}{' '}
                                    </Text>
                                ) : null}{' '}
                                {!isFreeContest && (((contest?.entryFee || 0) - discountQuantity) > 0)
                                    ? `${SYMBOLS.RUPEES}${(contest?.entryFee || 0) - discountQuantity}`
                                    : 'FREE'}
                            </Text>
                        </View>
                        <TouchableOpacity
                            disabled={disablePopUpJoinButton.current}
                            onPress={handlePopupModalPress}
                            style={styles.firstButtonContainerStyle}>
                            <Text style={styles.firstButtonTextStyle}>{t('join_now')}</Text>
                        </TouchableOpacity>
                    </View>
                </BottomModalWithoutHeight>
            </KeyboardAvoidingView>
        </View>
    ) :
        (
            <TouchableOpacity onPress={onContestCardClick} style={[styles.trumpContestCardContainerStyle, contestBanner ? styles.noBottomRadius : {}]}>
                <View style={styles.contestTypeAbsolute}>
                    {contest.visualAidConfig?.contestTypeIcon ? <AutoImageLayout uri={contest.visualAidConfig?.contestTypeIcon} imageStyle={styles.contestTypeIconStyle} /> : null}
                </View>
                <View style={styles.upperContainerStyle}>
                    <View style={styles.winUptoContainer}>
                        {!isFreeContest ? <Text style={styles.winUptoText}>{t('price-pool')}</Text> : null}
                        <View style={styles.prizeMoneyContainer} onLayout={containerOnLayout}>
                            <Text
                                style={[
                                    isFreeContest ? styles.freePrizeMoneyText : styles.prizeMoneyText,
                                    {
                                        fontSize: Math.sqrt(
                                            (containerWidth * (contest?.isTimed ? isFreeContest ? 18 : 12 : 8)) /
                                            (prizeText.length + 2),
                                        ),
                                    },
                                ]}
                                numberOfLines={1}
                                adjustsFontSizeToFit>
                                {prizeText}
                            </Text>
                        </View>
                    </View>
                    <TimedContestCardTimer contest={contest} />
                    <View style={styles.playButtonContainer}>
                        <View style={styles.playButtonInnerContainer}>
                            {!isEmpty(entryTitle) ? (
                                <Text
                                    style={styles.approxEntryStyle}
                                    numberOfLines={1}
                                    adjustsFontSizeToFit>
                                    {entryTitle}
                                    {discountQuantity ? (
                                        <Text>
                                            {' '}
                                            <Text
                                                style={styles.strikethroughText}>
                                                {entryRupee}
                                            </Text>
                                        </Text>
                                    ) : null}
                                </Text>
                            ) : null}
                            <ButtonWithImage
                                buttonTitle={joinButtonTitle}
                                buttonTitleStyle={styles.joinButtonTextStyle}
                                containerStyle={styles.joinButtonContainerStyle}
                                onButtonPress={onJoinButtonClick}
                            />
                        </View>
                    </View>
                </View>
                <View style={styles.dividerFooterStyle} />
                <View style={[styles.bottomContainerParent, (contest.subscriptionBonusPercentage > 0 && contest.subscriptionBonusPercentage > contest.bonusPercentage) || (contest.marketingBonusPercentage > 0 && discountQuantity <= 0 && isEmpty(userSubscription)) ? {} : styles.bottomContainerParentWithPadding]}>
                    <View style={styles.bottomContainerLeft}>
                        <Image
                            style={styles.teamIcon}
                            resizeMode="contain"
                            source={ImageConstants.TEAMS_ICON}
                        />
                        <Text style={styles.sizeText}>{getSize}</Text>
                        <Text style={styles.playersText}>Playing</Text>
                    </View>
                    {contest.bonusPercentage > 0 || contest.subscriptionBonusPercentage > 0 || (contest.marketingBonusPercentage > 0 && discountQuantity <= 0 && isEmpty(userSubscription)) ? (
                        <View style={styles.bottomContainerRight}>
                            <BonusPercentage
                                subscriptionBonusPercentage={contest.subscriptionBonusPercentage || 0}
                                bonusPercentage={contest.bonusPercentage}
                                marketingBonusPercentage={contest.marketingBonusPercentage || 0}
                            />
                        </View>
                    ) : null}
                </View>
                {contestBanner ? (
                    <FastImage
                        source={{
                            uri: contestBanner,
                        }}
                        style={styles.bannerImageStyle}
                        resizeMode="cover"
                    />
                ) : null}
                <KeyboardAvoidingView
                    keyboardVerticalOffset={isAndroid() ? 120 : 0}
                    enabled
                    behavior={isAndroid() ? 'height' : 'padding'}>
                    <BottomModalWithoutHeight
                        isVisible={showLowBalanceModal || showFirstDeposit}
                        onCloseBottomModal={onCloseLowBalance}>
                        {!showFirstDeposit ? (
                            <LowBalanceModal
                                entryFee={contest?.entryFee}
                                onButtonPress={onLowBalanceModalPress}
                                walletBalances={walletBalances}
                                gameType={GAME_TYPE.TC}
                                bonusPercentage={contest.bonusPercentage || 0}
                            />
                        ) : (
                            <FirstDeposit onAddCash={onFirstDepositModalPress} />
                        )}
                    </BottomModalWithoutHeight>
                    <BottomModalWithoutHeight
                        isVisible={showBottomModal}
                        onCloseBottomModal={onClose}>
                        <View
                            style={lowBalanceModalStyle}>
                            <Image
                                source={ImageConstants.CP_RUPEE}
                                resizeMode="contain"
                                style={styles.marginTop20}
                            />
                            <Text
                                style={popupTitleStyle}>
                                {t('confirm_payment')}
                            </Text>
                            <View
                                style={[
                                    styles.entryFeeContainer,
                                    isMenaApp ? styles.borderWidthZero : styles.emptyStyle,
                                ]}>
                                <Text style={styles.entryFeeTitle}>{t('entry_fee')}</Text>
                                <Text
                                    style={entryFeeTextStyle}>
                                    {discountQuantity > 0 && !isFreeContest ? (
                                        <Text style={styles.entryFeeStrikeThrough}>
                                            {SYMBOLS.RUPEES}
                                            {contest?.entryFee}{' '}
                                        </Text>
                                    ) : null}{' '}
                                    {!isFreeContest
                                        ? `${SYMBOLS.RUPEES}${(contest?.entryFee || 0) - discountQuantity}`
                                        : t('free_tourney')}
                                </Text>
                            </View>
                            <TouchableOpacity
                                disabled={disablePopUpJoinButton.current}
                                onPress={() => onJoinPress()}
                                style={styles.firstButtonContainerStyle}>
                                <Text style={styles.firstButtonTextStyle}>{t('join_now')}</Text>
                            </TouchableOpacity>
                        </View>
                    </BottomModalWithoutHeight>

                </KeyboardAvoidingView>
            </TouchableOpacity>
        );
};


const boxStyles = StyleSheet.create({
    parentFlexBox: {
        alignItems: 'center',
        justifyContent: 'space-between',
    },
    finalScoreTypo: {
        width: '94%',
        color: palette.liteSkyBlue,
        fontSize: 12,
        display: 'flex',
        textAlign: 'left',
        alignItems: 'center',
        marginLeft: 10,
    },
    gameRules: {
        fontSize: 11,
        letterSpacing: 2,
        textTransform: 'uppercase',
        color: palette.grayishlightBlue,
        width: 139,
        height: 14,
        display: 'flex',
        textAlign: 'left',
        fontFamily: 'Inter-Bold',
        fontWeight: '700',
        alignItems: 'center',
        marginBottom: 10,
    },
    vectorIcon: {
        width: 10,
        height: 10,
        opacity: 0.3,
        tintColor: palette.liteSkyBlue,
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
        backgroundColor: palette.whiteSmokeColor,
        padding: 21,
        justifyContent: 'space-between',
        width: '78%',
        marginTop: 24,
    },
    prizePool: {
        fontSize: 12,
        fontWeight: '600',
        fontFamily: 'Inter-SemiBold',
        color: palette.steelBlue,
        textAlign: 'right',
    },
    text: {
        fontSize: 24,
        fontWeight: '700',
        fontFamily: 'Inter-Bold',
        color: palette.parrotDarkGreen,
        textAlign: 'left',
    },
    prizePoolParent: {
        marginTop: 10,
        width: '100%',
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 9,
    },
    borderWidthZero: {
        borderWidth: 0,
    },
    noBottomRadius: {
        borderBottomEndRadius: 0,
        borderBottomStartRadius: 0
    },
    strikethroughText: {
        color: AppColors.palette.azureRadianceColor,
        textDecorationLine: 'line-through'
    }
});


