import { StyleSheet, Text, View, TouchableOpacity } from "react-native";
import { BottomModalWithoutHeight } from "../../../components/common/bottom-modal-without-height";
import { palette } from "../../../theme/palette";
import { useEffect, useMemo, useState } from "react";
import FastImage from "@d11/react-native-fast-image";
import { ImageConstants } from "../../../constants/image-constants";
import { ButtonWithImage } from "../../../components/common/button-with-image";
import { ADD_CASH_WIDGETS, buyStarsLogService, EVENT_KEY } from "../../../services/analyticsService";
import { ROUTE_NAMES } from "../../../navigation/constants";

enum AddCashStatus {
    PENDING = "PENDING",
    SUCCESS = "SUCCESS",
    FAILED = "FAILED",
}

interface AddCashStatusPopupProps {
    addCashStatus: string;
    isPopupVisible: boolean;
    onClose: () => void;
    onGoToHome: () => void;
    transactionData?: any;
}

export const AddCashStatusPopup = ({
    onClose,
    isPopupVisible,
    onGoToHome,
    addCashStatus,
    transactionData,
}: AddCashStatusPopupProps) => {
    const [contentHeight, setContentHeight] = useState<number | null>(null);
    const [showDetails, setShowDetails] = useState(false);

    const modalHeight = useMemo(() => {
        if (contentHeight) {
            return contentHeight + 20;
        }
        return "45%";
    }, [contentHeight]);

    const isSuccess = addCashStatus === AddCashStatus.SUCCESS;
    const isPending = addCashStatus === AddCashStatus.PENDING;
    const isFailed = addCashStatus === AddCashStatus.FAILED;

    useEffect(() => {
        if (isSuccess) {
            buyStarsLogService(ADD_CASH_WIDGETS.ADD_CASH_SUCCESS_SCREEN, {
                [EVENT_KEY.PAGE_NAME_KEY]: ROUTE_NAMES.ADD_FUNDS_SCREEN,
            });
        } else if (isPending) {
            buyStarsLogService(ADD_CASH_WIDGETS.ADD_CASH_PENDING_SCREEN, {
                [EVENT_KEY.PAGE_NAME_KEY]: ROUTE_NAMES.ADD_FUNDS_SCREEN,
            });
        } else {
            buyStarsLogService(ADD_CASH_WIDGETS.ADD_CASH_FAILED_SCREEN, {
                [EVENT_KEY.PAGE_NAME_KEY]: ROUTE_NAMES.ADD_FUNDS_SCREEN,
            });
        }
    }, [isSuccess, isPending])

    const image = useMemo(() => {
        if (isSuccess) return ImageConstants.TXN_SUCCESS;
        if (isPending) return ImageConstants.TXN_PENDING;
        return ImageConstants.TXN_FAILED;
    }, [addCashStatus]);

    const title = useMemo(() => {
        if (isSuccess) return "Transaction Successful";
        if (isPending) return "Transaction Pending";
        return "Transaction Failed";
    }, [addCashStatus]);

    const description = useMemo(() => {
        if (isSuccess) return `₹${transactionData?.totalAmount ?? transactionData?.amount} has been added to your account`;
        if (isPending)
            return "There seems to be some issue with the payment servers.\n\nPlease wait for some time!";
        return "There seems to be some issue with the payment servers.\n\nPlease Try Again!";
    }, [addCashStatus, transactionData]);

    const formattedDate = useMemo(() => {
        if (!transactionData?.txTime) return "";
        const date = new Date(transactionData.txTime);
        return date.toDateString();
    }, [transactionData]);

    const gstDeducted = useMemo(() => {
        if (!transactionData) return 0;
        return transactionData.amount - transactionData.totalAmount + transactionData.bonusAmount;
    }, [transactionData]);

    return (
        <BottomModalWithoutHeight
            gradientColor={[
                palette.whiteColor,
                palette.comingSoonGradient[2],
                palette.comingSoonGradient[3],
            ]}
            gradientColorLocation={[0.35, 0.92, 1]}
            bottomModalStyle={{ height: modalHeight }}
            isVisible={isPopupVisible}
            onCloseBottomModal={onClose}
            draggable={false}
        >
            <View
                style={styles.container}
                onLayout={(e) => {
                    const height = e.nativeEvent.layout.height;
                    if (((!contentHeight) || showDetails)) setContentHeight(height);
                }}
            >
                {!showDetails && <FastImage
                    source={image}
                    resizeMode="contain"
                    style={styles.image}
                />}

                {/* If Details NOT opened */}
                {!showDetails && (
                    <>
                        <Text style={styles.amountText}>₹{transactionData?.amount}</Text>
                        <Text style={styles.title}>{title}</Text>
                        <Text style={styles.successDesc}>
                            {description}
                        </Text>
                    </>
                )}

                {/* DETAILS VIEW */}
                {(showDetails && transactionData && addCashStatus == AddCashStatus.SUCCESS) && (
                    <View style={styles.detailsContainer}>
                        <Text style={styles.depositTitle}>Deposit Amount</Text>
                        <Text style={styles.depositAmount}>
                            ₹{transactionData.amount.toFixed(2)}
                        </Text>

                        <View style={styles.row}>
                            <Text style={styles.label}>Date</Text>
                            <Text style={styles.value}>{formattedDate}</Text>
                        </View>

                        <View style={styles.row}>
                            <Text style={styles.label}>Reference num</Text>
                            <Text style={styles.value}>
                                {transactionData.transactionId}
                            </Text>
                        </View>

                        <View style={styles.lineSeperator}/>

                        <View style={styles.row}>
                            <Text style={styles.label}>Deposit Wallet</Text>
                            <Text style={styles.value}>
                                ₹{transactionData.amount.toFixed(2)}
                            </Text>
                        </View>

                        <View style={styles.row}>
                            <Text style={styles.label}>Cash Bonus</Text>
                            <Text style={styles.value}>
                                ₹{transactionData.bonusAmount.toFixed(2)}
                            </Text>
                        </View>

                        <View style={styles.row}>
                            <Text style={styles.youGot}>You Got</Text>
                            <Text style={styles.youGotAmount}>
                                ₹{transactionData.totalAmount.toFixed(2)}
                            </Text>
                        </View>
                    </View>
                )}

                <ButtonWithImage
                    touchEnabled={true}
                    buttonTitleStyle={styles.buttonText}
                    containerStyle={styles.button}
                    onButtonPress={onGoToHome}
                    buttonTitle="DONE"
                />
                {/* Details Button */}
                {(isSuccess && !showDetails) && (
                    <TouchableOpacity onPress={() => setShowDetails(true)}>
                        <Text style={styles.detailsText}>Details</Text>
                    </TouchableOpacity>
                )}
            </View>
        </BottomModalWithoutHeight>
    );
};


const styles = StyleSheet.create({
    container: {
        alignItems: "center",
        paddingHorizontal: 20,
        paddingBottom: 25,
        gap: 12,
    },
    image: {
        height: 95,
        width: 95,
        marginTop: 10,
    },
    amountText: {
        color: palette.blackColor,
        fontSize: 32,
        fontFamily: "inter-bold",
        textAlign: "center",
    },
    title: {
        color: palette.blackColor,
        fontSize: 25,
        fontFamily: "Poppins-SemiBold",
        textAlign: "center",
    },
    description: {
        color: "#8A8A8A",
        fontSize: 14,
        fontFamily: "Poppins-Regular",
        textAlign: "center",
        paddingHorizontal: 10,
        lineHeight: 20,
        marginBottom: 20
    },
    button: {
        backgroundColor: palette.purpleColor,
        borderRadius: 50,
        width: "95%",
        paddingVertical: 14,
        marginTop: 10,
    },
    buttonText: {
        color: palette.whiteColor,
        fontSize: 18,
        fontFamily: "Poppins-SemiBold",
        textAlign: "center",
    },
    detailsText: {
        color: "#636262",
        fontSize: 14,
        textDecorationLine: "underline",
        marginTop: 5,
    },

    successDesc: {
        fontSize: 18,
        color: "#8A8A8A",
        textAlign: "center",
    },

    detailsContainer: {
        width: "100%",
        paddingHorizontal: 15,
        marginTop: 10,
    },

    depositTitle: {
        fontSize: 14,
        color: "#9FA2AB",
        textAlign: "center",
    },

    depositAmount: {
        fontSize: 26,
        fontFamily: "Inter-Bold",
        textAlign: "center",
        marginBottom: 15,
    },

    row: {
        flexDirection: "row",
        justifyContent: "space-between",
        marginVertical: 6,
    },

    label: {
        color: "#9FA2AB",
        fontSize: 14,
    },

    value: {
        color: palette.blackColor,
        fontSize: 14,
    },

    youGot: {
        fontSize: 15,
        fontFamily: "Poppins-SemiBold",
    },

    youGotAmount: {
        fontSize: 15,
        fontFamily: "Poppins-SemiBold",
        color: palette.purpleColor,
    },
    lineSeperator: {
        borderBottomWidth: 1,
        borderStyle: "dashed",
        width: "100%",
        marginVertical: 10,
        borderColor: "#1D1B23"
    }
});
