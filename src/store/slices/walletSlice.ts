import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { 
  WalletConfig, 
  WalletBalance, 
  TransactionData, 
  JuspayWalletDepositToken, 
  ValidPaymentOption, 
  KycResponse,
  ManageBeneficiaryRequest,
  WithdrawToDepositPayload,
  
} from '../../types/walletTypes';
import { Api } from '../../services/api';
import { API_STATUS } from '../../services/api-constants';
import { KYC_DOCUMENT_TYPE, KYC_STATUS_TYPE } from '../../components/constants/Constants';

// Constants
const MIN_DEPOSIT_AMOUNT = 100;
const MAX_DEPOSIT_AMOUNT = 100000;
const BONUS_CONFIG_INITIAL = "{}";
const ADD_CASH_CONFIG_INITIAL = "{}";
const ADD_CASH_DELAY_INITIAL = "0";
const PAGE_LIMIT = 20;

// Initial state interface
export interface WalletState {
  isLoading: boolean;
  isWalletLoading: boolean;
  isKYCStatusLoading: boolean;
  isRecentTransactionLoading: boolean;
  isRecentTransactionShimmer: boolean;
  walletBalanceFetched: boolean;
  walletConfig: WalletConfig;
  walletBalances: WalletBalance;
  recentTransactions: TransactionData[];
  recentTransactionOffset: number;
  makeNextCall: boolean;
  JuspayWalletDepositToken: JuspayWalletDepositToken | undefined;
  transactionDetail: TransactionData | undefined;
  bonusTransactionDetail: TransactionData | undefined;
  recentTransactionDetail: TransactionData | undefined;
  validPaymentOption: ValidPaymentOption;
  kycStatusResult: KYC_STATUS_TYPE;
  kycVerificationRequested: boolean;
  kycResponse?: KycResponse;
  loadMoreHappening: boolean;
  isAddCashTokenGeneratedError: boolean;
  showPaymentDownModal: boolean;
  isPaymentDown: boolean;
  addCashButtonDisabled: boolean;
  isWithdrawToDespoitInProgress: boolean;
  isWithdrawToDespositDone: boolean;
  isWithdrawToDespositFailed: boolean;
  withdrawAmount: number;
  withdrawTdsAmount: number;
  withdrawCashBonus: number;
  withdrawToWalletSuccess: boolean;
}

// Initial state
const initialState: WalletState = {
  isLoading: false,
  isWalletLoading: true,
  walletBalanceFetched: false,
  isKYCStatusLoading: true,
  isRecentTransactionLoading: true,
  isRecentTransactionShimmer: true,
  kycVerificationRequested: false,
  loadMoreHappening: false,
  walletConfig: {
    min_deposit: { id: 0, name: '', value: MIN_DEPOSIT_AMOUNT.toString(), description: '' },
    max_deposit: { id: 0, name: '', value: MAX_DEPOSIT_AMOUNT.toString(), description: '' },
    min_withdraw: { id: 0, name: '', value: "-1", description: '' },
    max_withdraw: { id: 0, name: '', value: "-1", description: '' },
    bonus_config: { id: 0, name: '', value: BONUS_CONFIG_INITIAL, description: '' },
    add_cash_config: { id: 0, name: '', value: ADD_CASH_CONFIG_INITIAL, description: '' },
    add_cash_delay: { id: 0, name: '', value: ADD_CASH_DELAY_INITIAL, description: '' },
    user_add_cash_cohort: { id: 0, name: '', value: '', description: '' },
    gst_config: { id: 0, name: '', value: '', description: '' },
    fgf_config: { id: 0, name: '', value: '', description: '' },
    tds_offer: { id: 0, name: '', value: '', description: '' },
    withdrawal_limit_daily: { id: 0, name: '', value: '', description: '' },
    WITHDRAWAL_TO_DEPOSIT: { id: 0, name: '', value: '', description: '' },
    raf_config: { id: 0, name: '', value: '', description: '' },
    withdrawal_limit_weekly: { id: 0, name: '', value: '', description: '' },
    mena_coin_config: { id: 0, name: '', value: '', description: '' },
    bonusConfigJson: {},
    fgfConfigJson: {},
    gstConfigJson: undefined,
    tdsOfferConfig: {},
    rafConfigJson: undefined,
    menaCoinConfigJson: {},
  },
  walletBalances: {
    deposit: 0.0,
    withdrawal: 0.0,
    bonus: 0.0,
    coins: 0,
    available: 0.0,
    availableBalance: { trading: 0.0, game: 0.0 },
    gameBonusAmount: 0,
    cashBonusAmount: 0,
    cashBonusPercentage: 100,
    tdsDeducted: 0,
    tdsWithheld: 0,
    isDepositor: false,
    bonusWallet: {
      depositBonus: { amount: 0.0, helpText: "", displayName: "Deposit Bonus", gamePercentage: 100 },
      cashBonus: {
        config: { FANTASY: 100, TRUMP_CARD: 100, PNW: 100 },
        expiryBonusWalletsDetailsModels: [],
        amount: 0.0,
        helpText: "",
        displayName: "Game Bonus",
        gamePercentage: 100,
      }
    }
  },
  recentTransactionOffset: 0,
  makeNextCall: false,
  recentTransactions: [],
  JuspayWalletDepositToken: undefined,
  transactionDetail: undefined,
  bonusTransactionDetail: undefined,
  recentTransactionDetail: undefined,
  kycStatusResult: KYC_STATUS_TYPE.PENDING,
  validPaymentOption: {
    upi: { failureReason: "", isEditable: false, migratePaymentVendor: "", status: undefined, vpa: "" },
    bank: { bankAccount: "", bankIfsc: "", failureReason: "", isEditable: false, migratePaymentVendor: "", status: undefined }
  },
  isAddCashTokenGeneratedError: false,
  showPaymentDownModal: false,
  isPaymentDown: false,
  addCashButtonDisabled: false,
  kycResponse: undefined,
  isWithdrawToDespoitInProgress: false,
  isWithdrawToDespositDone: false,
  isWithdrawToDespositFailed: false,
  withdrawAmount: 0,
  withdrawCashBonus: 0,
  withdrawTdsAmount: 0,
  withdrawToWalletSuccess: false
};

// Async thunks
export const getWalletConfig = createAsyncThunk(
  'wallet/getWalletConfig',
  async (apiCallCount: number = 1) => {
    for (let i = 0; i < apiCallCount; i++) {
      try {
        const walletConfigResult = await Api.getWalletConfig();
        if (walletConfigResult.status === API_STATUS.SUCCESSFUL) {
          return walletConfigResult.data;
        }
      } catch (e) {
        // Continue to next iteration if there's an error
      }
      if (i + 1 < apiCallCount) {
        await new Promise(resolve => setTimeout(() => resolve(undefined), 4000));
      }
    }
    throw new Error('Failed to fetch wallet config');
  }
);

export const fetchWalletBalance = createAsyncThunk(
  'wallet/fetchWalletBalance',
  async (isComingFromHeader: boolean = false) => {
    const response = await Api.getWalletBalance();
    if (response.status === API_STATUS.SUCCESSFUL) {
      const data = response.data;
      data.available = data.available > 0 ? data.available : data.deposit + data.withdrawal + data.bonus;
      return { data, isComingFromHeader };
    }
    throw new Error('Failed to fetch wallet balance');
  }
);

export const getRecentTransactions = createAsyncThunk(
  'wallet/getRecentTransactions',
  async (params: { offset: number; limit: number; isComingFromAccountBalanceScreen: boolean }) => {
    const { offset, limit, isComingFromAccountBalanceScreen } = params;
    const recentTransactionResult = await Api.getRecentTransaction(offset, limit);
    if (recentTransactionResult.status === API_STATUS.SUCCESSFUL) {
      return {
        data: recentTransactionResult.data,
        offset,
        isComingFromAccountBalanceScreen,
        hasMore: recentTransactionResult.data.length === PAGE_LIMIT
      };
    }
    throw new Error('Failed to fetch recent transactions');
  }
);

export const fetchKYCStatus = createAsyncThunk(
  'wallet/fetchKYCStatus',
  async () => {
    const kycStatusResult = await Api.getKYCStatus();
    if (kycStatusResult.status === API_STATUS.SUCCESSFUL) {
      return kycStatusResult.data;
    }
    throw new Error('Failed to fetch KYC status');
  }
);

export const fetchJuspayWalletDepositToken = createAsyncThunk(
  'wallet/fetchJuspayWalletDepositToken',
  async (params: {
    orderAmount: number;
    orderCurrency: string;
    userAddCashCohort: string;
    offerId: string;
    gstOfferId?: string;
    tdsOfferId?: string;
    fgfOfferId?: string;
    rafOfferId?: string;
  }) => {
    const juspayWalletTokenResult = await Api.fetchJuspayWalletDepositToken({
      orderAmount: params.orderAmount,
      orderCurrency: params.orderCurrency,
      userAddCashCohort: params.userAddCashCohort,
      offerId: params.offerId,
      gstOfferId: params.gstOfferId || null,
      tdsUserOfferId: params.tdsOfferId || null,
      fgfOfferId: params.fgfOfferId || null,
      rafOfferId: params.rafOfferId || null
    });

    if (juspayWalletTokenResult.status === API_STATUS.SUCCESSFUL) {
      return juspayWalletTokenResult.data;
    }
    throw new Error('Failed to fetch Juspay wallet deposit token');
  }
);

export const getValidPaymentOption = createAsyncThunk(
  'wallet/getValidPaymentOption',
  async () => {
    const validPaymentOptionResult = await Api.getValidPaymentOption();
    if (validPaymentOptionResult.status === API_STATUS.SUCCESSFUL) {
      return validPaymentOptionResult.data;
    }
    throw new Error('Failed to fetch valid payment options');
  }
);

export const withdrawMoneyFromWallet = createAsyncThunk(
  'wallet/withdrawMoneyFromWallet',
  async (params: { amount: number; transferMode: string; tdsAmount: number }) => {
    const { amount, transferMode, tdsAmount } = params;
    const withdrawMoneyFromWalletResult = await Api.withdrawMoneyFromWallet(amount, transferMode);
    return { data: withdrawMoneyFromWalletResult.data, tdsAmount };
  }
);

export const manageBeneficiary = createAsyncThunk(
  'wallet/manageBeneficiary',
  async (request: ManageBeneficiaryRequest) => {
    const result = await Api.manageBeneficiary(request);
    if (result.status === API_STATUS.SUCCESSFUL) {
      return result.data;
    }
    throw new Error('Failed to manage beneficiary');
  }
);

export const verifyKycDocument = createAsyncThunk(
  'wallet/verifyKycDocument',
  async (params: { imageUrl: string; type: KYC_DOCUMENT_TYPE; panNumber?: string }) => {
    const { imageUrl, type, panNumber } = params;
    const verificationResult = await Api.fetchKycVerification({
      imageUrl,
      type,
      panNumber
    });
    if (verificationResult.status === API_STATUS.SUCCESSFUL) {
      return verificationResult.data;
    }
    throw new Error('Failed to verify KYC document');
  }
);

// Wallet slice
const walletSlice = createSlice({
  name: 'wallet',
  initialState,
  reducers: {
    resetWallet: (state) => {
      return { ...initialState };
    },
    resetTransactionDetail: (state) => {
      state.transactionDetail = undefined;
      state.bonusTransactionDetail = undefined;
    },
    resetRecentTransactionList: (state) => {
      state.recentTransactions = [];
      state.isRecentTransactionLoading = true;
      state.isRecentTransactionShimmer = true;
    },
    resetWithdrawToDepositDetails: (state) => {
      state.isWithdrawToDespositFailed = false;
      state.isWithdrawToDespoitInProgress = false;
      state.isWithdrawToDespositDone = false;
      state.withdrawAmount = 0;
      state.withdrawTdsAmount = 0;
      state.withdrawCashBonus = 0;
    },
    setShowPaymentDownModal: (state, action: PayloadAction<boolean>) => {
      state.showPaymentDownModal = action.payload;
    },
    setIsPaymentDown: (state, action: PayloadAction<boolean>) => {
      state.isPaymentDown = action.payload;
    },
    setAddCashButtonDisabled: (state, action: PayloadAction<boolean>) => {
      state.addCashButtonDisabled = action.payload;
    },
    resetAddCashTokenGeneratedError: (state) => {
      state.isAddCashTokenGeneratedError = false;
    },
    clearRecentTransaction: (state) => {
      state.recentTransactions = [];
      state.isRecentTransactionLoading = true;
      state.isRecentTransactionShimmer = true;
    },
    setRecentTransactionOffset: (state, action: PayloadAction<number>) => {
      state.recentTransactionOffset = action.payload;
    },
    setMakeNextCall: (state, action: PayloadAction<boolean>) => {
      state.makeNextCall = action.payload;
    },
  },
  extraReducers: (builder) => {
    // Wallet config
    builder
      .addCase(getWalletConfig.pending, (state) => {
        state.isLoading = true;
        state.JuspayWalletDepositToken = undefined;
        state.transactionDetail = undefined;
        state.bonusTransactionDetail = undefined;
        state.isWithdrawToDespositDone = false;
      })
      .addCase(getWalletConfig.fulfilled, (state, action) => {
        state.isLoading = false;
        const payload = action.payload;
        
        // Parse JSON configs
        let bonusConfigJson = {};
        try {
          bonusConfigJson = JSON.parse(payload.bonus_config.value);
        } catch (error) {
          bonusConfigJson = {};
        }

        let menaCoinConfigJson = {};
        try {
          menaCoinConfigJson = payload.mena_coin_config && JSON.parse(payload.mena_coin_config.value);
        } catch (error) {
          menaCoinConfigJson = {};
        }

        let fgfConfigJson = {};
        try {
          fgfConfigJson = JSON.parse(payload.fgf_config.value);
        } catch (error) {
          fgfConfigJson = {};
        }

        let gstConfigJson;
        try {
          gstConfigJson = JSON.parse(payload.gst_config.value);
        } catch (error) {
          gstConfigJson = undefined;
        }

        let tdsOfferConfig = {};
        try {
          tdsOfferConfig = JSON.parse(payload.tds_offer.value);
        } catch (error) {
          tdsOfferConfig = {};
        }

        let rafConfigJson;
        try {
          rafConfigJson = JSON.parse(payload.raf_config.value);
        } catch (error) {
          rafConfigJson = undefined;
        }

        state.walletConfig = {
          ...payload,
          bonusConfigJson,
          fgfConfigJson,
          gstConfigJson,
          tdsOfferConfig,
          rafConfigJson,
          menaCoinConfigJson
        };
      })
      .addCase(getWalletConfig.rejected, (state) => {
        state.isLoading = false;
      });

    // Wallet balance
    builder
      .addCase(fetchWalletBalance.pending, (state) => {
        state.isWalletLoading = true;
        state.walletBalanceFetched = false;
        state.JuspayWalletDepositToken = undefined;
        state.transactionDetail = undefined;
      })
      .addCase(fetchWalletBalance.fulfilled, (state, action) => {
        const { data, isComingFromHeader } = action.payload;
        state.isWalletLoading = false;
        state.walletBalanceFetched = true;
        
        const newWalletBalances: WalletBalance = {
          ...data,
          cashBonusAmount: data.bonusWallet.depositBonus.amount,
          cashBonusPercentage: data.bonusWallet.depositBonus.gamePercentage || 100,
          gameBonusAmount: data.bonusWallet.cashBonus.amount
        };
        state.walletBalances = newWalletBalances;
      })
      .addCase(fetchWalletBalance.rejected, (state) => {
        state.isWalletLoading = false;
        state.walletBalanceFetched = false;
      });

    // Recent transactions
    builder
      .addCase(getRecentTransactions.pending, (state) => {
        state.isRecentTransactionLoading = true;
        state.loadMoreHappening = true;
        state.JuspayWalletDepositToken = undefined;
        state.transactionDetail = undefined;
      })
      .addCase(getRecentTransactions.fulfilled, (state, action) => {
        const { data, offset, isComingFromAccountBalanceScreen, hasMore } = action.payload;
        
        state.isLoading = false;
        state.isRecentTransactionLoading = false;
        state.isRecentTransactionShimmer = isComingFromAccountBalanceScreen;
        state.loadMoreHappening = false;
        state.recentTransactions = offset === 0 ? data : [...state.recentTransactions, ...data];
        state.recentTransactionOffset = hasMore ? state.recentTransactionOffset + 1 : state.recentTransactionOffset;
        state.makeNextCall = hasMore;
      })
      .addCase(getRecentTransactions.rejected, (state) => {
        state.isRecentTransactionLoading = false;
      });

    // KYC status
    builder
      .addCase(fetchKYCStatus.pending, (state) => {
        state.isKYCStatusLoading = true;
      })
      .addCase(fetchKYCStatus.fulfilled, (state, action) => {
        state.isKYCStatusLoading = false;
        state.kycStatusResult = action.payload.status;
        state.kycResponse = action.payload;
      })
      .addCase(fetchKYCStatus.rejected, (state) => {
        state.isKYCStatusLoading = false;
        state.kycStatusResult = KYC_STATUS_TYPE.UNFILLED;
      });

    // Juspay wallet deposit token
    builder
      .addCase(fetchJuspayWalletDepositToken.pending, (state) => {
        state.isLoading = true;
        state.isAddCashTokenGeneratedError = false;
      })
      .addCase(fetchJuspayWalletDepositToken.fulfilled, (state, action) => {
        state.isLoading = false;
        state.JuspayWalletDepositToken = action.payload;
        state.isAddCashTokenGeneratedError = false;
      })
      .addCase(fetchJuspayWalletDepositToken.rejected, (state) => {
        state.isLoading = false;
        state.isAddCashTokenGeneratedError = true;
      });

    // Valid payment option
    builder
      .addCase(getValidPaymentOption.pending, (state) => {
        state.isLoading = true;
        state.transactionDetail = undefined;
      })
      .addCase(getValidPaymentOption.fulfilled, (state, action) => {
        state.isLoading = false;
        state.validPaymentOption = action.payload;
        state.isWithdrawToDespositDone = false;
      });

    // Withdraw money from wallet
    builder
      .addCase(withdrawMoneyFromWallet.pending, (state, action) => {
        const { amount, tdsAmount } = action.meta.arg;
        state.isLoading = true;
        state.transactionDetail = undefined;
        state.withdrawAmount = amount;
        state.withdrawCashBonus = 0;
        state.withdrawTdsAmount = tdsAmount || 0;
      })
      .addCase(withdrawMoneyFromWallet.fulfilled, (state, action) => {
        state.isLoading = false;
        state.transactionDetail = action.payload.data;
      })
      .addCase(withdrawMoneyFromWallet.rejected, (state) => {
        state.isLoading = false;
        state.transactionDetail = undefined;
      });

    // Manage beneficiary
    builder
      .addCase(manageBeneficiary.pending, (state) => {
        state.isLoading = true;
        state.transactionDetail = undefined;
      })
      .addCase(manageBeneficiary.fulfilled, (state, action) => {
        state.isLoading = false;
        state.validPaymentOption = action.payload;
      })
      .addCase(manageBeneficiary.rejected, (state) => {
        state.isLoading = false;
      });

    // KYC verification
    builder
      .addCase(verifyKycDocument.pending, (state) => {
        state.isKYCStatusLoading = true;
      })
      .addCase(verifyKycDocument.fulfilled, (state, action) => {
        state.isKYCStatusLoading = false;
        state.kycStatusResult = action.payload.status;
        state.kycResponse = action.payload;
      })
      .addCase(verifyKycDocument.rejected, (state) => {
        state.isKYCStatusLoading = false;
        state.kycStatusResult = KYC_STATUS_TYPE.REJECTED;
      });
  },
});

// Export actions
export const {
  resetWallet,
  resetTransactionDetail,
  resetRecentTransactionList,
  resetWithdrawToDepositDetails,
  setShowPaymentDownModal,
  setIsPaymentDown,
  setAddCashButtonDisabled,
  resetAddCashTokenGeneratedError,
  clearRecentTransaction,
  setRecentTransactionOffset,
  setMakeNextCall,
} = walletSlice.actions;

// Export reducer
export default walletSlice.reducer;

// Export selectors
export const selectWalletState = (state: { wallet: WalletState }) => state.wallet;
export const selectWalletConfig = (state: { wallet: WalletState }) => state.wallet.walletConfig;
export const selectWalletBalances = (state: { wallet: WalletState }) => state.wallet.walletBalances;
export const selectRecentTransactions = (state: { wallet: WalletState }) => state.wallet.recentTransactions;
export const selectKYCStatus = (state: { wallet: WalletState }) => state.wallet.kycStatusResult;
export const selectValidPaymentOption = (state: { wallet: WalletState }) => state.wallet.validPaymentOption;
export const selectIsWalletLoading = (state: { wallet: WalletState }) => state.wallet.isWalletLoading;
export const selectIsRecentTransactionLoading = (state: { wallet: WalletState }) => state.wallet.isRecentTransactionLoading;
export const selectTransactionDetail = (state: { wallet: WalletState }) => state.wallet.transactionDetail;
export const selectJuspayWalletDepositToken = (state: { wallet: WalletState }) => state.wallet.JuspayWalletDepositToken;
