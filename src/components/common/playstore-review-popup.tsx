import { isEmpty } from "lodash";
import React, { useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { BackHandler, Image, Keyboard, Platform, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from "react-native";
import { useDispatch, useSelector } from "react-redux";
import { ImageConstants } from "../../constants/image-constants";
import keepAwake from "../../native-modules/keep-awake";
import { setFeedbackForUser } from "../../store/slices/commonConfigSlice";
import { RootState } from "../../store";
import { AppColors } from "../../theme/colors";
import { FONT_WEIGHT, Typography } from "../../theme/typography";
import { BottomModalWithoutHeight } from "../common/bottom-modal-without-height";
import { ButtonWithImage } from '../common/button-with-image'
import { palette } from "../../theme/palette";
import { setReviewResponse, setShowReviewModal, setAppReviewDatePopup } from "../../store/slices";
import { useKeyboard } from "../../hooks/useKeyboard";
import dayjs from "dayjs";
import { canShowReviewPopup } from "../../utils/common";
import { ROUTE_NAMES } from "../../navigation/constants";
import {
    buyStarsLogService,
    EVENT_KEY,
    HOME_SCREEN_WIDGETS,
    PLAYSTORE_REVIEW_FEEDBACK_SUBMITTED,
    PLAYSTORE_REVIEW_POPUP_CLOSED,
    PLAYSTORE_REVIEW_POPUP_NO_CLICKED,
    PLAYSTORE_REVIEW_POPUP_OPEN,
    PLAYSTORE_REVIEW_POPUP_REMIND_LATER_CLICKED,
    PLAYSTORE_REVIEW_POPUP_YES_CLICKED
} from "../../services/analyticsService";


const PlaystoreReviewPopup = () => {
    const { t } = useTranslation();
    const showReviewModal = useSelector((state: RootState) => state.user.showReviewModal);
    const reviewResponse = useSelector((state: RootState) => state.user.reviewResponse);
    const isAppReviewed = useSelector((state: RootState) => state.user.isReviewSubmitted);
    const appReviewDatePopup = useSelector((state: RootState) => state.user.appReviewDatePopup);
    const userId = useSelector((state: RootState) => state.userRegister.userData?.userId);
    const [showSubtitle, setShowSubtitle] = useState(!isEmpty(reviewResponse) && reviewResponse === "NO" ? true : false);
    const [feedbackText, setFeedbackText] = useState("");
    const [contentHeight, setContentHeight] = useState<number | null>(null);
    const keyboardHeight = useKeyboard()
    const isKeyboardVisible = keyboardHeight > 0
    const dispatch = useDispatch<any>();
    const MAX_RETRY = 5;
    let retryCount = 0;
    let retryTimeoutId : any = null

    const isPopupVisible = useMemo(
        () =>
            showReviewModal &&
            canShowReviewPopup(appReviewDatePopup) &&
            !isAppReviewed &&
            (isEmpty(reviewResponse) || reviewResponse === "NO"),
        [showReviewModal, appReviewDatePopup, isAppReviewed, reviewResponse]
    );

    const onRemindLater = () => {
        buyStarsLogService(PLAYSTORE_REVIEW_POPUP_REMIND_LATER_CLICKED, {
            [EVENT_KEY.PAGE_NAME_KEY]: ROUTE_NAMES.HOME_SCREEN,
            [EVENT_KEY.WIDGET_NAME_KEY]: HOME_SCREEN_WIDGETS.HOME_PLAYSTORE_REVIEW_POPUP,
        });
        onClose();
    }

    const onSubmitFeedback = () => {
        const trimmedFeedback = feedbackText?.trim();
        if (!isEmpty(trimmedFeedback) && userId) {
            // send feedback to firebase
            dispatch(setFeedbackForUser(userId, trimmedFeedback));
            buyStarsLogService(PLAYSTORE_REVIEW_FEEDBACK_SUBMITTED, {
                [EVENT_KEY.PAGE_NAME_KEY]: ROUTE_NAMES.HOME_SCREEN,
                [EVENT_KEY.WIDGET_NAME_KEY]: HOME_SCREEN_WIDGETS.HOME_PLAYSTORE_REVIEW_POPUP,
                feedback_length: trimmedFeedback.length,
            });
        }
    }

    const requestReview = async () => {
        const ready = await keepAwake.isReviewReady();

        if (!ready) {
            if (retryCount < MAX_RETRY) {
                retryCount++;
                retryTimeoutId = setTimeout(requestReview, 1000);
                return;
            }
            retryCount = 0;
            return;
        }

        retryCount = 0;
        if (retryTimeoutId) {
            clearTimeout(retryTimeoutId);
            retryTimeoutId = null;
        }

        keepAwake.triggerAppReview();
    };

    useEffect(() => {
        if (!showReviewModal || isEmpty(reviewResponse) || isAppReviewed) {
            return;
        }
        if (reviewResponse === "NO") {
            setShowSubtitle(true)
        } else if (reviewResponse === "YES") {
            requestReview()
        }
    }, [reviewResponse, showReviewModal, isAppReviewed])

    useEffect(() => {
        if (isPopupVisible) {
            buyStarsLogService(PLAYSTORE_REVIEW_POPUP_OPEN, {
                [EVENT_KEY.PAGE_NAME_KEY]: ROUTE_NAMES.HOME_SCREEN,
                [EVENT_KEY.WIDGET_NAME_KEY]: HOME_SCREEN_WIDGETS.HOME_PLAYSTORE_REVIEW_POPUP,
            });
        }
    }, [isPopupVisible, userId]);

    useEffect(() => {
        return () => {
            if (retryTimeoutId) {
                clearTimeout(retryTimeoutId);
            }
        };
    }, []);

    const onChangeText = (val: string) => {
        setFeedbackText(val);
    }

    const onNoButtonPress = () => {
        buyStarsLogService(PLAYSTORE_REVIEW_POPUP_NO_CLICKED, {
            [EVENT_KEY.PAGE_NAME_KEY]: ROUTE_NAMES.HOME_SCREEN,
            [EVENT_KEY.WIDGET_NAME_KEY]: HOME_SCREEN_WIDGETS.HOME_PLAYSTORE_REVIEW_POPUP,
        });
        dispatch(setReviewResponse("NO"))
    }

    const onYesButtonPress = () => {
        buyStarsLogService(PLAYSTORE_REVIEW_POPUP_YES_CLICKED, {
            [EVENT_KEY.PAGE_NAME_KEY]: ROUTE_NAMES.HOME_SCREEN,
            [EVENT_KEY.WIDGET_NAME_KEY]: HOME_SCREEN_WIDGETS.HOME_PLAYSTORE_REVIEW_POPUP,
        });
        onClose();
        keepAwake.triggerAppReview();
        dispatch(setReviewResponse("YES"))
    }

    const onClose = () => {
        if (isPopupVisible) {
            buyStarsLogService(PLAYSTORE_REVIEW_POPUP_CLOSED, {
                [EVENT_KEY.PAGE_NAME_KEY]: ROUTE_NAMES.HOME_SCREEN,
                [EVENT_KEY.WIDGET_NAME_KEY]: HOME_SCREEN_WIDGETS.HOME_PLAYSTORE_REVIEW_POPUP,
            });
        }
        dispatch(setShowReviewModal(false));
        dispatch(setAppReviewDatePopup(dayjs().valueOf()));
        setShowSubtitle(false);
        setFeedbackText("");
        setContentHeight(null);
    }

    const modalHeight = useMemo(() => {
        if (isKeyboardVisible) {
            return Platform.OS === 'ios' ? '65%' : '75%';
        }
        if (contentHeight) {
            return contentHeight + 20;
        }
        return '35%';
    }, [isKeyboardVisible, contentHeight]);

    return (
        <BottomModalWithoutHeight
            gradientColor={[palette.whiteColor, palette.comingSoonGradient[2], palette.baateinThemeColor1]} gradientColorLocation={[0.8, 0.92, 1]}
            bottomModalStyle={{ height: modalHeight }}
            isVisible={isPopupVisible}
            onCloseBottomModal={onClose}
            >
            <ScrollView
                style={styles.scrollView}
                contentContainerStyle={[
                    styles.scrollContent,
                    isKeyboardVisible && styles.scrollContentKeyboard
                ]}
                keyboardShouldPersistTaps="handled"
                showsVerticalScrollIndicator={false}
                bounces={false}>
                <View style={[styles.container, isKeyboardVisible ? styles.containerKeyboard : null]} onLayout={(e) => {
                    const height = e.nativeEvent.layout.height;
                    if (!isKeyboardVisible && (!contentHeight || Math.abs(contentHeight - height) > 10)) {
                        setContentHeight(height);
                    }
                }}>
                    <Image source={ImageConstants.RATING_PS} style={[styles.imageStyle, isKeyboardVisible ? styles.imageStyleKeyboard : null]} resizeMode="contain" />
                    <Text style={[styles.title, isKeyboardVisible ? styles.titleKeyboard : null]}>{t('enjoying_baatein')}</Text>
                    {showSubtitle ? (<Text style={[styles.subtitle, isKeyboardVisible ? styles.subtitleKeyboard : null]}>{t('make_it_better')}</Text>) : null}
                    {showSubtitle ? (
                        <TextInput
                            onChangeText={onChangeText}
                            style={[styles.textInputStyle, isKeyboardVisible ? styles.textInputStyleKeyboard : null]}
                            scrollEnabled
                            multiline
                            autoCapitalize="none"
                            autoCorrect={false}
                            placeholder={t('write_feedback')}
                            placeholderTextColor={AppColors.palette.quickSilverColor}
                        />
                    ) : null}
                    {!showSubtitle ? (
                        <View style={styles.buttonsContainer}>
                            <ButtonWithImage
                                touchEnabled={true}
                                buttonTitle={t('no')}
                                containerStyle={styles.noContainerStyle}
                                onButtonPress={onNoButtonPress}
                                buttonTitleStyle={styles.noTitleStyle} />
                            <ButtonWithImage
                                touchEnabled={true}
                                buttonTitle={t('yes')}
                                containerStyle={styles.yesContainerStyle}
                                onButtonPress={onYesButtonPress}
                                buttonTitleStyle={styles.yesTitleStyle} />
                        </View>
                    ) : null}
                    {showSubtitle ? (
                        <ButtonWithImage
                            touchEnabled={!isEmpty(feedbackText?.trim())}
                            buttonTitle={t('submit_feedback')}
                            containerStyle={{ ...styles.submitFeedback, ...(isKeyboardVisible ? styles.submitFeedbackKeyboard : {}) }}
                            onButtonPress={onSubmitFeedback}
                            buttonTitleStyle={styles.yesTitleStyle} />
                    ) : null}
                    <TouchableOpacity onPress={onRemindLater}>
                        <Text style={[styles.remindLaterButton, isKeyboardVisible ? styles.remindLaterButtonKeyboard : null]}>{t('remind_me_later')}</Text>
                    </TouchableOpacity>
                </View>
            </ScrollView>
        </BottomModalWithoutHeight>
    )
}

const styles = StyleSheet.create({
    scrollView: {
        flex: 1
    },
    scrollContent: {
        flexGrow: 1,
        paddingBottom: 20,
    },
    scrollContentKeyboard: {
        paddingBottom: 10,
    },
    container: {
        justifyContent: "flex-start",
        alignItems: "center",
        paddingVertical: 16,
        width: '100%',
    },
    containerKeyboard: {
        paddingVertical: 8,
    },
    imageStyle: {
        height: 150,
        width: 175
    },
    imageStyleKeyboard: {
        height: 100,
        width: 120
    },
    title: {
        color: AppColors.palette.azureRadianceColor,
        fontSize: 22,
        lineHeight: 24,
        fontFamily: Typography.interBlack,
        fontWeight: FONT_WEIGHT.BOLD,
        marginTop: 20
    },
    titleKeyboard: {
        fontSize: 18,
        lineHeight: 20,
        marginTop: 10
    },
    subtitle: {
        color: palette.darkGrayTC4,
        fontSize: 16,
        fontFamily: Typography.interMedium,
        fontWeight: FONT_WEIGHT.MEDIUM,
        marginBottom: 30,
    },
    subtitleKeyboard: {
        fontSize: 14,
        marginBottom: 15,
    },
    remindLaterButton: {
        color: palette.blackColor,
        fontSize: 14,
        fontFamily: Typography.interMedium,
        fontWeight: FONT_WEIGHT.MEDIUM,
        marginBottom: 30,
        textDecorationLine: "underline"
    },
    buttonsContainer: {
        flexDirection: "row",
        justifyContent: 'space-between',
        width: "90%",
        marginVertical: 20,
    },
    noContainerStyle: {
        backgroundColor: "white",
        width: "45%",
        borderWidth: 1,
        borderRadius: 30,
        borderColor: AppColors.palette.azureRadianceColor,
        justifyContent: "center",
        alignItems: "center",
        height: 40
    },
    yesContainerStyle: {
        backgroundColor: AppColors.palette.azureRadianceColor,
        width: "45%",
        borderWidth: 1,
        borderRadius: 30,
        borderColor: AppColors.palette.azureRadianceColor,
        justifyContent: "center",
        alignItems: "center",
    },
    noTitleStyle: {
        color: AppColors.palette.azureRadianceColor,
        fontSize: 16,
        fontFamily: Typography.interSemiBold,
        paddingVertical: 8,
        textTransform: "uppercase"
    },
    yesTitleStyle: {
        color: AppColors.palette.whiteColor,
        fontSize: 16,
        fontFamily: Typography.interSemiBold,
        paddingVertical: 8,
        textTransform: "uppercase",
        textAlign: "center"
    },
    submitFeedback: {
        width: "90%",
        marginVertical: 20,
        color: AppColors.palette.whiteColor,
        fontSize: 16,
        fontFamily: Typography.interSemiBold,
        paddingVertical: 8,
        textTransform: "uppercase",
        backgroundColor: AppColors.palette.purpleColor,
        borderRadius: 30
    },
    submitFeedbackKeyboard: {
        marginVertical: 10,
    },
    remindLaterButtonKeyboard: {
        marginBottom: 10,
    },
    textInputStyle: {
        width: "90%",
        height: 100,
        color: "black",
        paddingVertical: 8,
        paddingHorizontal: 16,
        borderRadius: 8,
        fontSize: 16,
        fontFamily: Typography.interMedium,
        borderWidth: 1,
        borderColor: AppColors.palette.quickLightSilverColor,
        marginTop: 10,
    },
    textInputStyleKeyboard: {
        height: 80,
        fontSize: 14,
        marginTop: 5,
    }
});

export default PlaystoreReviewPopup;