import {
    KYC_DOCUMENT_TYPE,
    KYC_STATUS_TYPE,
    MODE_OF_TRANSFER,
    PAYMENT_STATUS,
    TRANSACTION_TYPE,
  } from '../components/constants/Constants';
  export const GET_WALLET_CONFIG = 'GET_WALLET_CONFIG';
  export const WALLET_CONFIG_FETCH_FAIL = 'WALLET_CONFIG_FETCH_FAIL';
  export const WALLET_CONFIG_FETCH_SUCCESS = 'WALLET_CONFIG_FETCH_SUCCESS';
  
  export const FETCH_WALLET_BALANCE = 'FETCH_WALLET_BALANCE';
  export const FETCH_WALLET_BALANCE_FAILURE = 'FETCH_WALLET_BALANCE_FAILURE';
  export const FETCH_WALLET_BALANCE_SUCCESS = 'FETCH_WALLET_BALANCE_SUCCESS';
  
  export const RECENT_TRANSACTION_LOADING = 'RECENT_TRANSACTION_LOADING';
  export const RECENT_TRANSACTION_FAIL = 'RECENT_TRANSACTION_FAI';
  export const RECENT_TRANSACTION_SUCCESS = 'RECENT_TRANSACTION_SUCCESS';
  export const RECENT_TRANSACTION_RESET_OFFSET = 'RECENT_TRANSACTION_RESET_OFFSET';
  export const RECENT_TRANSACTION_RESET_DATA = 'RECENT_TRANSACTION_RESET_DATA';
  export const RECENT_TRANSACTION_RESET_MAKE_NEXT_CALL = 'RECENT_TRANSACTION_RESET_MAKE_NEXT_CALL';
  export const RESET_RECENT_TRANSACTION_LIST = 'RESET_RECENT_TRANSACTION_LIST';
  
  export const TRANSACTION_DETAILS_REQUEST = 'TRANSACTION_DETAILS_REQUEST';
  export const TRANSACTION_DETAILS_FAILURE = 'TRANSACTION_DETAILS_FAILURE';
  export const TRANSACTION_DETAILS_SUCCESS = 'TRANSACTION_DETAILS_SUCCESS';
  
  export const GET_VALID_PAYMENT_OPTION = 'GET_VALID_PAYMENT_OPTION';
  export const GET_VALID_PAYMENT_OPTION_SUCCESS = 'GET_VALID_PAYMENT_OPTION_SUCCESS';
  export const GET_VALID_PAYMENT_OPTION_FAIL = 'GET_VALID_PAYMENT_OPTION_FAIL';
  
  export const WITHDRAW_MONEY_FROM_WALLET = 'WITHDRAW_MONEY_FROM_WALLET';
  export const WITHDRAW_MONEY_FROM_WALLET_SUCCESS = 'WITHDRAW_MONEY_FROM_WALLET_SUCCESS';
  export const WITHDRAW_MONEY_FROM_WALLET_FAIL = 'WITHDRAW_MONEY_FROM_WALLET_FAIL';
  
  export const WITHDRAW_MONEY_TO_DEPOSIT_IN_PROGRESS = 'WITHDRAW_MONEY_TO_DEPOSIT_IN_PROGRESS';
  export const WITHDRAW_MONEY_TO_DEPOSIT_DONE = 'WITHDRAW_MONEY_TO_DEPOSIT_DONE';
  export const WITHDRAW_MONEY_TO_DEPOSIT_FAILED = 'WITHDRAW_MONEY_TO_DEPOSIT_FAILED';
  export const WITHDRAW_MONEY_TO_DEPOSIT_RESET = 'WITHDRAW_MONEY_TO_DEPOSIT_RESET';
  
  export const RESET_WALLET = 'RESET_WALLET';
  
  // For Wallet Config
  export type WalletDepositData = {
    id: number;
    name: string;
    value: string;
    description: string;
  };
  
  export type WalletConfig = {
    min_deposit: WalletDepositData;
    max_deposit: WalletDepositData;
    max_withdraw: WalletDepositData;
    min_withdraw: WalletDepositData;
    bonus_config: WalletDepositData;
    add_cash_config: WalletDepositData;
    gst_config: WalletDepositData;
    fgf_config: WalletDepositData;
    add_cash_delay: WalletDepositData;
    user_add_cash_cohort: WalletDepositData;
    tds_offer: WalletDepositData;
    withdrawal_limit_daily: WalletDepositData;
    WITHDRAWAL_TO_DEPOSIT: WalletDepositData;
    raf_config: WalletDepositData;
    withdrawal_limit_weekly: WalletDepositData;
    bonusConfigJson?: any;
    fgfConfigJson?: any;
    gstConfigJson?: any;
    tdsOfferConfig?: any;
    rafConfigJson?: any;
    mena_coin_config?: WalletDepositData;
    menaCoinConfigJson?: any;
  };
  
  export interface ITDSOfferConfig {
    id?: number;
    userId?: string;
    offerId?: string;
    remainingTDSToBeClaimed?: number;
    offer?: {
      tdsRefundRatio: number;
      minimumDeposit: number;
      bannerUrl?: string;
      bannerClickUrl?: string;
      fullRefundAfter: number;
    };
    withdrawalOffer?: {
      bannerUrl?: string;
      bannerClickUrl?: string;
    };
  }
  
  export enum GAME_TYPE {
    PNW = 'PNW',
    FANTASY = 'FANTASY',
    TC = 'TC',
    TRADE = 'TRADE',
    YesNo = 'Yes_No',
    HC = 'HC',
    CL = 'CL',
    SUBSCRIPTION = 'SUBSCRIPTION'
  }
  
  export const FETCH_KYC_STATUS = 'FETCH_KYC_STATUS';
  export const FETCH_KYC_STATUS_FAILURE = 'FETCH_KYC_STATUS_FAILURE';
  export const FETCH_KYC_STATUS_SUCCESS = 'FETCH_KYC_STATUS_SUCCESS';
  
  export const WALLET_DEPOSIT_TOKEN = 'WALLET_DEPOSIT_TOKEN';
  export const WALLET_DEPOSIT_TOKEN_FAILURE = 'WALLET_DEPOSIT_TOKEN_FAILURE';
  export const WALLET_DEPOSIT_TOKEN_SUCCESS = 'WALLET_DEPOSIT_TOKEN_SUCCESS';
  export const JUSPAY_WALLET_DEPOSIT_TOKEN_SUCCESS = 'JUSPAY_WALLET_DEPOSIT_TOKEN_SUCCESS';
  
  export const KYC_VERIFICATION_REQUEST = 'KYC_VERIFICATION_REQUEST';
  export const KYC_VERIFICATION_FAILURE = 'KYC_VERIFICATION_FAILURE';
  export const KYC_VERIFICATION_SUCCESS = 'KYC_VERIFICATION_SUCCESS';
  
  export const TRANSACTION_UPDATE_REQUEST = 'TRANSACTION_UPDATE_REQUEST';
  export const TRANSACTION_UPDATE_FAILURE = 'TRANSACTION_UPDATE_FAILURE';
  export const TRANSACTION_UPDATE_SUCCESS = 'TRANSACTION_UPDATE_SUCCESS';
  export const BONUS_TRANSACTION_UPDATE_SUCCESS = 'BONUS_TRANSACTION_UPDATE_SUCCESS';
  
  export const MANAGE_BENEFICIARY_REQUEST = 'MANAGE_BENEFICIARY_REQUEST';
  export const MANAGE_BENEFICIARY_REQUEST_SUCCESS = 'MANAGE_BENEFICIARY_REQUEST_SUCCESS';
  export const MANAGE_BENEFICIARY_REQUEST_FAILURE = 'MANAGE_BENEFICIARY_REQUEST_FAILURE';
  
  export const RESET_TRANSACTION_DETAIL = 'RESET_TRANSACTION_DETAIL';
  export const SET_SHOW_PAYMENT_DOWN_MODAL = 'SET_SHOW_PAYMENT_DOWN_MODAL';
  export const SET_IS_PAYMENT_DOWN = 'SET_IS_PAYMENT_DOWN';
  export const SET_ADD_CASH_BUTTON_DISABLED = 'SET_ADD_CASH_BUTTON_DISABLED';

  export enum PayoutType {
    CASHBACK = 'CASHBACK', DISCOUNT = 'DISCOUNT', PLAYERCARD = 'PLAYERCARD', BONUS = 'BONUS', NA = 'NA', EXPIRABLE_GAME_BONUS = 'EXPIRABLE_GAME_BONUS', AUDIENCE = 'AUDIENCE', QUANTITY = 'QUANTITY',
  }
  
  export type WalletConfigData = {
    id: number;
    name: string;
    value: string;
    description: string;
  };
  
  export type WalletConfigResult = {
    data: WalletConfig;
    status: number;
    statusText: string;
  };
  export interface IGetWalletConfig {
    type: typeof GET_WALLET_CONFIG;
  }
  export interface IWalletConfigFetchFail {
    type: typeof WALLET_CONFIG_FETCH_FAIL;
  }
  
  export interface IGstConfigRange {
    bonus: number;
    offerId: string;
    threshold: string;
    gameBonusPercentage: number;
  }
  
  export interface IGstConfig {
    cohortId: number;
    max_bonus: number;
    ranges: IGstConfigRange[];
    game_bonus_percentage: number;
    type: string;
    is_gst: boolean;
  }
  
  export interface IRafConfig {
    cohortId: number;
    max_bonus: number;
    ranges: IGstConfigRange[];
    game_bonus_percentage: number;
    type: string;
    is_referral_offer: boolean;
  }
  
  export interface IWalletConfigFetchSuccess {
    type: typeof WALLET_CONFIG_FETCH_SUCCESS;
    payload: WalletConfig;
  }
  
  /**
   * Types for the wallet balances.
   */
  export type WalletBalanceResult = {
    data: WalletBalance;
    status: number;
    statusText: string;
  };
  
  export interface IWalletBalance {
    type: typeof FETCH_WALLET_BALANCE;
  }
  export interface IWalletBalanceFail {
    type: typeof FETCH_WALLET_BALANCE_FAILURE;
    payload: unknown;
    isComingFromHeader: boolean;
  }
  export interface IWalletBalanceSuccess {
    type: typeof FETCH_WALLET_BALANCE_SUCCESS;
    payload: WalletBalance;
    isComingFromHeader: boolean;
  }
  
  export type BonusType = {
    amount: number;
    helpText: string;
  };
  
  export type ExpiryBonusType = {
    amount: number;
    expiryTime: string;
  };
  
  export type WalletBalance = {
    deposit: number;
    withdrawal: number;
    bonus: number;
    coins: number;
    available: number;
    availableBalance: {
      trading: number;
      game: number;
    };
    gameBonusAmount: number;
    cashBonusAmount: number;
    cashBonusPercentage: number;
    bonusWallet: {
      depositBonus: {
        amount: number;
        displayName: string;
        helpText: string;
        gamePercentage: number;
      };
      cashBonus: {
        config: {
          [key: string]: number;
        };
        expiryBonusWalletsDetailsModels: Array<ExpiryBonusType>;
        amount: number;
        displayName: string;
        helpText: string;
        gamePercentage: number;
      };
    };
    tdsDeducted: number;
    tdsWithheld: number;
    isDepositor: boolean;
  };
  
  /**
   *  Types for the fetching Juspay SDK Payload
   */
  
  export type JuspaySdkPayload = {
    requestId: string;
    service: string;
    payload: JuspayTokenPayload;
  };
  
  export type JuspayTokenPayload = {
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
    orderId: string;
    description: string;
  };
  
  export type JuspayWalletDepositToken = {
    sdkPayload: JuspaySdkPayload;
    orderId: string;
    transactionId: number;
  };
  
  export type KycVerificationToken = {
    imageUrl: string;
    type: KYC_DOCUMENT_TYPE;
    panNumber?: string;
  };
  export type KycVerificationData = {
    status: KYC_STATUS_TYPE;
  };
  export type KycVerificationResult = {
    status: number;
    statusText: string;
    data: KycResponse;
  };
  export type WalletDepositFundsData = {
    orderAmount: number;
    orderCurrency: string;
    userAddCashCohort: string;
    offerId: string;
    gstOfferId: string | null;
    tdsUserOfferId: string | null;
    fgfOfferId: string | null;
    rafOfferId: string | null;
  };
  
  export type JuspayWalletDepositTokenResult = {
    data: JuspayWalletDepositToken;
    status: number;
    statusText: string;
  };
  export interface IWalletDepositTokenRequest {
    type: typeof WALLET_DEPOSIT_TOKEN;
    payload: undefined;
  }
  export interface IWalletDepositFail {
    type: typeof WALLET_DEPOSIT_TOKEN_FAILURE;
  }
  export interface IJuspayWalletDepositSuccess {
    type: typeof JUSPAY_WALLET_DEPOSIT_TOKEN_SUCCESS;
    payload: JuspayWalletDepositToken;
  }
  export interface IKycVerificationRequest {
    type: typeof KYC_VERIFICATION_REQUEST;
    payload: undefined;
  }
  export interface IKycVerificationFail {
    type: typeof KYC_VERIFICATION_FAILURE;
  }
  export interface IKycVerificationSuccess {
    type: typeof KYC_VERIFICATION_SUCCESS;
    payload: KycResponse;
  }
  /**
   *  API to make the deposit status update once success/failed.
   */
  export type TransactionUpdateData = {
    orderAmount: number;
    orderId: string;
    paymentMode: string;
    referenceId: string;
    signature: string;
    txMsg: string;
    txStatus: PAYMENT_STATUS;
    txTime: Date;
  };
  export type ITransactionUpdateResult = {
    status: number;
    statusText: string;
  };
  export interface ITransactionUpdateRequest {
    type: typeof TRANSACTION_UPDATE_REQUEST;
    payload: undefined;
  }
  export interface ITransactionUpdateFail {
    type: typeof TRANSACTION_UPDATE_FAILURE;
  }
  export interface ITransactionUpdateSuccess {
    type: typeof TRANSACTION_UPDATE_SUCCESS;
    payload: TransactionData;
  }
  
  export interface IBonusTransactionUpdateSuccess {
    type: typeof BONUS_TRANSACTION_UPDATE_SUCCESS;
    payload: TransactionData;
  }
  
  export type TransactionOrderDetailRequest = {
    orderId: string;
  };
  export type TransactionOrderDetailResult = {
    data: TransactionData;
    status: number;
    statusText: string;
  };
  export interface ITransactionDetailsRequest {
    type: typeof TRANSACTION_DETAILS_REQUEST;
    payload: TransactionOrderDetailRequest;
  }
  export interface ITransactionDetailsFailure {
    type: typeof TRANSACTION_DETAILS_FAILURE;
  }
  export interface ITransactionDetailsSuccess {
    type: typeof TRANSACTION_DETAILS_SUCCESS;
    payload: TransactionData;
  }
  
  export interface IResetWallet {
    type: typeof RESET_WALLET;
  }
  
  export type UserInformation = {
    id?: number | undefined;
    firstName: string;
    lastName: string;
    email: string;
    contactNumber: number;
    activeStatus: boolean;
    kycVerificationStatus: KYC_STATUS_TYPE;
    authUid: string;
  };
  
  export type KycResponse = {
    editable: boolean;
    kycRejectionReason?: string;
    kycRejectionReasonDesc?: string;
    noOfEditLeft: number;
    noOfRetryLeft: number;
    status: KYC_STATUS_TYPE;
    pan?: string;
  };
  
  export type KYCStatusResult = {
    data: KycResponse;
    status: number;
    statusText: string;
  };
  
  // For Recent Transaction
  export type TransactionData = {
    amount: number;
    bankAccount: string;
    bankName: string;
    orderId: string;
    reasonDesc: string;
    referenceId: string;
    tds: number;
    totalAmount: number;
    transactionId: number;
    txFees: number;
    txStatus: PAYMENT_STATUS;
    txTime: string;
    txType: TRANSACTION_TYPE;
    upi: string;
    walletType: string;
    bonusAmount: number;
    status: string;
    failureType?: string;
  };
  
  export type RecentTransactionResult = {
    data: Array<TransactionData>;
    status: number;
    statusText: string;
  };
  export interface IRecentTransactionResetData {
    type: typeof RECENT_TRANSACTION_RESET_DATA;
  }
  export interface IRecentTransactionLoading {
    type: typeof RECENT_TRANSACTION_LOADING;
  }
  export interface IRecentTransactionFail {
    type: typeof RECENT_TRANSACTION_FAIL;
  }
  
  export interface IRecentTransactionListReset {
    type: typeof RESET_RECENT_TRANSACTION_LIST;
  }
  export interface IRecentTransactionResetOffset {
    type: typeof RECENT_TRANSACTION_RESET_OFFSET;
    payload: number;
  }
  
  export interface IRecentTransactionResetMakeNextCall {
    type: typeof RECENT_TRANSACTION_RESET_MAKE_NEXT_CALL;
    payload: boolean;
  }
  export interface IRecentTransactionSuccess {
    type: typeof RECENT_TRANSACTION_SUCCESS;
    payload: Array<TransactionData>;
    offset: number;
    isComingFromAccountBalanceScreen: boolean;
  }
  export interface IKYCStatus {
    type: typeof FETCH_KYC_STATUS;
  }
  export interface IKYCStatusFail {
    type: typeof FETCH_KYC_STATUS_FAILURE;
  }
  export interface IKYCStatusSuccess {
    type: typeof FETCH_KYC_STATUS_SUCCESS;
    payload: KycResponse;
  }
  
  export enum WITHDRAWAL_OPTION_STATUS {
    'FAILED',
    'PENDING',
    'INITIATED',
    'COMPLETED',
  }
  
  export enum WITHDRAWAL_STATUS {
    FAILED = 'FAILED',
    PENDING = 'PENDING',
    INITIATED = 'INITIATED',
    COMPLETED = 'COMPLETED'
  }
  
  export type UPIValidPaymentOption = {
    failureReason: string;
    isEditable: boolean;
    migratePaymentVendor?: string;
    status?: WITHDRAWAL_OPTION_STATUS;
    vpa?: string;
  };
  
  export type BankValidPaymentOption = {
    bankAccount?: string;
    bankIfsc?: string;
    failureReason: string;
    isEditable: boolean;
    migratePaymentVendor: string;
    status?: WITHDRAWAL_OPTION_STATUS;
  };
  
  export type ValidPaymentOption = {
    upi?: UPIValidPaymentOption;
    bank?: BankValidPaymentOption;
  };
  
  export type ValidPaymentOptionResult = {
    data: ValidPaymentOption;
    status: number;
    statusText: string;
  };
  
  export type WithdrawToDepositPayload = {
    offerId: number;
    withdrawalToDepositAmount: number;
  }
  
  export interface IGetValidPaymentOption {
    type: typeof GET_VALID_PAYMENT_OPTION;
  }
  
  export interface IGetValidPaymentOptionFail {
    type: typeof GET_VALID_PAYMENT_OPTION_FAIL;
  }
  
  export interface IGetValidPaymentOptionSuccess {
    type: typeof GET_VALID_PAYMENT_OPTION_SUCCESS;
    payload: ValidPaymentOption;
  }
  
  export type WithdrawMoney = {
    amount: number;
    transferMode: string;
    tdsAmount?: number;
  };
  
  export type WithdrawMoneyFromWalletResult = {
    data: TransactionData;
    status: number;
    statusText: string;
  };
  
  export interface IWithdrawMoneyFromWallet {
    type: typeof WITHDRAW_MONEY_FROM_WALLET;
    payload: WithdrawMoney;
  }
  
  export interface IWithdrawToDepositInProgress {
    type: typeof WITHDRAW_MONEY_TO_DEPOSIT_IN_PROGRESS;
    payload: {
      amount: number;
      tdsAmount: number;
      cashBonus: number;
    }
  }
  
  export interface IWithdrawToDepositDone {
    type: typeof WITHDRAW_MONEY_TO_DEPOSIT_DONE;
  }
  
  export interface IWithdrawToDepositFailed {
    type: typeof WITHDRAW_MONEY_TO_DEPOSIT_FAILED;
  }
  
  export interface IWithdrawMoneyFromWalletFail {
    type: typeof WITHDRAW_MONEY_FROM_WALLET_FAIL;
  }
  
  export interface IWithdrawMoneyFromWalletSuccess {
    type: typeof WITHDRAW_MONEY_FROM_WALLET_SUCCESS;
    payload: TransactionData;
  }
  
  export type NetBankingModel = {
    ifsc: string;
    accountNo: string;
  };
  
  export type UPIModel = {
    vpa: string;
  };
  
  export interface ManageBeneficiaryRequest {
    paymentOption: MODE_OF_TRANSFER;
    bankAccount?: NetBankingModel | undefined;
    upi?: UPIModel | undefined;
    onSuccess?: () => void;
    onFail?: () => void;
  }
  export interface ManageBeneficiaryResult {
    statusText: string;
    status: number;
    data: ValidPaymentOption;
  }
  export interface IManageBeneficiaryRequest {
    type: typeof MANAGE_BENEFICIARY_REQUEST;
  }
  
  export interface ISetAddCashButtonDisabled {
    type: typeof SET_ADD_CASH_BUTTON_DISABLED;
    payload: boolean;
  }
  
  export interface ISetShowPaymentDownModal {
    type: typeof SET_SHOW_PAYMENT_DOWN_MODAL;
    payload: boolean;
  }
  
  export interface ISetIsPaymentDown {
    type: typeof SET_IS_PAYMENT_DOWN;
    payload: boolean;
  }
  
  export interface IManageBeneficiaryRequestSuccess {
    type: typeof MANAGE_BENEFICIARY_REQUEST_SUCCESS;
    payload: ValidPaymentOption;
  }
  
  export interface IManageBeneficiaryRequestFail {
    type: typeof MANAGE_BENEFICIARY_REQUEST_FAILURE;
  }
  
  export interface IResetTransactionDetail {
    type: typeof RESET_TRANSACTION_DETAIL;
  }
  
  export interface IResetWithdrawToMoneyDeposit {
    type: typeof WITHDRAW_MONEY_TO_DEPOSIT_RESET;
  }
  
  export const RESET_ADD_CASH_TOKEN_GENERATED_ERROR = 'RESET_ADD_CASH_TOKEN_GENERATED_ERROR';
  
  export interface IResetAddCashTokenGeneratedError {
    type: typeof RESET_ADD_CASH_TOKEN_GENERATED_ERROR;
  }
  export type WalletDispatchTypes =
    | IGetValidPaymentOption
    | IGetValidPaymentOptionFail
    | IGetValidPaymentOptionSuccess
    | IGetWalletConfig
    | IKYCStatus
    | IKYCStatusFail
    | IKYCStatusSuccess
    | IKycVerificationFail
    | IKycVerificationRequest
    | IKycVerificationSuccess
    | IManageBeneficiaryRequest
    | IManageBeneficiaryRequestFail
    | IManageBeneficiaryRequestSuccess
    | IRecentTransactionFail
    | IRecentTransactionListReset
    | IRecentTransactionLoading
    | IRecentTransactionResetData
    | IRecentTransactionResetMakeNextCall
    | IRecentTransactionResetOffset
    | IRecentTransactionSuccess
    | IResetTransactionDetail
    | IResetWallet
    | ITransactionDetailsFailure
    | ITransactionDetailsRequest
    | ITransactionDetailsSuccess
    | ITransactionUpdateFail
    | ITransactionUpdateRequest
    | ITransactionUpdateSuccess
    | IBonusTransactionUpdateSuccess
    | IWalletBalance
    | IWalletBalanceFail
    | IWalletBalanceSuccess
    | IWalletConfigFetchFail
    | IWalletConfigFetchSuccess
    | IWalletDepositFail
    | IJuspayWalletDepositSuccess
    | IWalletDepositTokenRequest
    | IWithdrawMoneyFromWallet
    | IWithdrawMoneyFromWalletFail
    | IWithdrawMoneyFromWalletSuccess
    | IResetAddCashTokenGeneratedError
    | ISetShowPaymentDownModal
    | ISetIsPaymentDown
    | ISetAddCashButtonDisabled
    | IWithdrawToDepositInProgress
    | IWithdrawToDepositDone
    | IWithdrawToDepositFailed
    | IResetWithdrawToMoneyDeposit;
  