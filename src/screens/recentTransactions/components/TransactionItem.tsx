import { StyleSheet, Text, View } from "react-native";
import { palette } from "../../../theme/palette";
import { formatTxnTime } from "../../../utils/common";
import { Typography } from "../../../theme/typography";
import { useMemo } from "react";
import { Status, TxType, WalletType } from "../../../types/addCashTypes";

interface TransactionProps {
    walletType: string;
    transactionId: number;
    title: string;
    txnTime: number;
    amount: number;
    status: string;
    txnType: TxType;
    txTimeDate: string;
}

export default function TransactionItem(props: TransactionProps) {
    const { walletType, transactionId, title, txnTime, amount, status, txnType, txTimeDate } = props
    const isCredit = useMemo(() => (txnType === TxType.CREDIT), [txnType]);
    const formattedAmount = useMemo(() => (`${isCredit ? "+" : "-"}₹${amount.toFixed(2)}`), [isCredit, amount]);
    const txnTypeTittle = useMemo(() => {
        switch(walletType) {
            case WalletType.VOICE_MODE_DEBIT:
                return title || "Voice Mode Debit";
            case WalletType.DEPOSIT:
                return title || "Deposit";
            default:
                return title || walletType;
        }
    }, [walletType])
    return <View key={transactionId} style={styles.container}>
        <View style={styles.avatar}>
            <Text style={styles.avatarText}>{txnType}</Text>
        </View>

        <View style={styles.content}>
            <Text style={styles.title}>{txnTypeTittle}</Text>
            <Text style={styles.date}>{txTimeDate || formatTxnTime(txnTime)}</Text>
        </View>

        {/* Right Section */}
        <View style={styles.rightSection}>
            <Text style={styles.amount}>{formattedAmount}</Text>
            <Text style={[styles.status, status === Status.FAILED && styles.failed]}>{status}</Text>
        </View>
    </View>
}
const styles = StyleSheet.create({
    container: {
        flexDirection: "row",
        alignItems: "center",
        paddingVertical: 14,
        paddingHorizontal: 16,
        borderBottomWidth: 1,
        borderBottomColor: palette.ludoCreatorNew
    },

    avatar: {
        width: 44,
        height: 44,
        borderRadius: 22,
        backgroundColor: "#2F80ED",
        alignItems: "center",
        justifyContent: "center",
        marginRight: 12,
    },

    avatarText: {
        color: "#FFFFFF",
        fontWeight: "600",
        fontSize: 16,
    },

    content: {
        flex: 1,
    },

    title: {
        fontSize: 14,
        color: "#2C2C2C",
        fontFamily: Typography.poppinsMedium
    },
    date: {
        fontSize: 12,
        color: "#777777",
        fontFamily: Typography.poppinsRegular
    },
    rightSection: {
        alignItems: "flex-end",
    },
    amount: {
        fontSize: 14,
        fontFamily: Typography.poppinsSemiBold,
        color: palette.blackColor,
    },
    status: {
        fontSize: 12,
        color: palette.forestGreenColor,
        fontFamily: Typography.poppinsRegular
    },
    failed: {
        color: palette.redColor
    }
})