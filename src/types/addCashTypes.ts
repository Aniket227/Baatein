export interface addCashResponse {
    data: addCashData[]
}

export interface addCashData {
    tileId: string,
    depositAmount: number,
    depositBucketCreditAmount: number,
    bonusAmount: number,
    bonusAmountPercentage: number,
    bestvp: boolean,
    description: string,
    gstAmount: number,
    gstBonusCredit: boolean
}

interface payload {
    clientId: string;
    amount: string;
    merchantId: string;
    clientAuthToken: string;
    clientAuthTokenExpiry: string;
    environment: string;
    action: string;
    customerId: string;
    currency: string;
    customerPhone: string;
    customerEmail: string;
    orderId: string

}

interface sdkPayload {
    requestId: string;
    service: string;
    payload: payload
}

export interface createDepositResponse {
    data: {
        sdkPayload: sdkPayload;
        orderId: string;
        transactionId: number
    };
    status: number
}

export interface addCashStatusResponse {
    data: {
        transactionId: number,
        orderId: string,
        userId: string,
        txType: string,
        status: string,
        txStatus: string,
        amount: string,
        bonusAmount: string,
        walletType: string,
        txTime: string,
        totalAmount: number
    }
}

export interface addCashWallet {
    data: {
        userId: string,
        deposit: number,
        withdrawal: number,
        bonus: number,
        availableBalance: {
            trading: number,
            fantasy: number,
            pnw: number
        },
        bonusWallet: any,
        available: number,
        tdsDeducted: any,
        tdsWithheld: any,
        isDepositor: boolean
    }
}

export enum TxType {
    CREDIT = "CR",
    DEBIT = "DB"
}

export enum Status {
    SUCCESS = "SUCCESS",
    PENDING = "PENDING",
    FAILED = "FAILED"
}

export enum TxStatus {
    SUCCESS = "SUCCESS",
    FAILED = "FAILED",
    PENDING = "PENDING"
}

export enum WalletType {
    DEPOSIT = "DEPOSIT",
    WITHDRAW = "WITHDRAW",
    DEPOSIT_BONUS = "DEPOSIT_BONUS",
    VOICE_MODE_DEBIT = "VOICE_MODE_DEBIT"
}

export interface Transaction {
        transactionId: number,
        orderId: string,
        userId: string,
        referenceId: string,
        txType: TxType,
        status: Status,
        amount: number,
        reasonDesc: string,
        tds: number,
        txStatus: TxStatus,
        txFees: number,
        bankName: string,
        walletType: WalletType,
        bankAccount: string,
        upi: string,
        txTime: number,
        totalAmount: number,
        withdrawTotal: number,
        bonusTypes: string,
        bonusAmount: number,
        failureType: string | null,
        txTimeDate: string
    }

export interface recentTransactionResponse {
    data: Transaction[],
    status: number
}
