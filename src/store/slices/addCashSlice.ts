import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { addCashData, addCashResponse, addCashStatusResponse, addCashWallet, Transaction } from "../../types/addCashTypes";
import { Api } from "../../services/api/Api";
import { act } from "react";

interface initialStateTypes {
    addCashTiles: addCashData[] | undefined;
    isLoadingTiles: boolean;
    checkingAddCashStatus: boolean;
    addCashStatusResponse: addCashStatusResponse | undefined;
    walletData?: addCashWallet;
    availableBalance?: number;
    loadingRecentTransactions?: boolean;    
    recentTransactions: Transaction[];
    hasMoreTransactions: boolean
}

type DepositTransactionPayload = {
    transactionId: number;
    bonusTransaction: boolean;
    delay: number
};

const initialState: initialStateTypes = {
    addCashTiles: [],
    isLoadingTiles: false,
    checkingAddCashStatus: false,
    addCashStatusResponse: undefined,
    walletData: undefined,
    availableBalance: 0,
    loadingRecentTransactions: false,
    recentTransactions: [],
    hasMoreTransactions: true
}

export const getAddCashTiles = createAsyncThunk("addCashTiles/fetch", async (user_id: string) => {
    try {
        const response = await Api.getAddCashTiles(user_id)
        return response?.data
    } catch (err) {
        console.log('Error in getting data', err)
    }
})

export const getAddCashWallet = createAsyncThunk("addCashWallet/fetch", async () => {
    try {
        const response = await Api.getAddCashWallet()
        return response
    } catch (err) {
        console.log('Error in getting data', err)
    }
})

export const depositTransactionUpdateRequest = createAsyncThunk<addCashStatusResponse | undefined, DepositTransactionPayload>("depositTransaction", async ({ transactionId, bonusTransaction, delay }, thunkAPI) => {
    try {
        const txnResult = await Api.getAddCashStatus(transactionId)
        if (!bonusTransaction && txnResult?.data) {
            setTimeout(() => {
                return txnResult
            }, delay)
        }
        return txnResult
    } catch (err) {
        console.log("Error getting status", err)
        thunkAPI.rejectWithValue(err)
    }
})

export const getRecentTransactionsData = createAsyncThunk("recentTransactions/fetch", async ({offset, limit}: {offset: number, limit: number}, {  }) => {
    try {
        const response = await Api.getRecentTransactions(offset, limit);
        return { res: response?.data, isInitialConversation: (offset == 0) };
    } catch (err) {
        console.log('Error in getting data', err)
    }
})

const addCashSlice = createSlice({
    name: "addCashSlice",
    initialState: initialState,
    reducers: {
        clearAddCashResponse: (state) => {
            state.addCashStatusResponse = undefined
        },
        setAvailableBalance: (state, action) => {
            state.availableBalance = action?.payload
        },
        resetRecentTransactions: (state) => {
            state.recentTransactions = [];
        }
    },
    extraReducers: (builder) => {
        builder.addCase(getAddCashTiles.pending, (state, action) => {
            state.isLoadingTiles = true
        })
        builder.addCase(getAddCashTiles.fulfilled, (state, action) => {
            state.addCashTiles = action.payload
            state.isLoadingTiles = false
        })
        builder.addCase(getAddCashTiles.rejected, (state, action) => {
            state.isLoadingTiles = false
        })
        builder.addCase(getAddCashWallet.fulfilled, (state, action) => {
            state.walletData = action?.payload
            state.availableBalance = action?.payload?.data?.available
        })
        builder.addCase(getAddCashWallet.rejected, (state, action) => {
            state.walletData = undefined
        })
        builder.addCase(depositTransactionUpdateRequest.pending, (state, action) => {
            state.checkingAddCashStatus = true
        })
        builder.addCase(depositTransactionUpdateRequest.fulfilled, (state, action) => {
            state.addCashStatusResponse = action.payload
            state.availableBalance = action.payload?.data?.totalAmount
            state.checkingAddCashStatus = false
        })
        builder.addCase(depositTransactionUpdateRequest.rejected, (state, action) => {
            state.checkingAddCashStatus = false
        })
        builder.addCase(getRecentTransactionsData.pending, (state, action) => {
            state.loadingRecentTransactions = true
        })
        builder.addCase(
          getRecentTransactionsData.fulfilled,
          (state, action) => {
            state.hasMoreTransactions = action?.payload?.res?.length === 15;
            const newData = action.payload?.res || [];
            if (action?.payload?.isInitialConversation) {
                state.recentTransactions = newData
            } else {
              const existingIds = new Set(
                (state.recentTransactions || []).map(tx => tx.transactionId),
              );

              const filteredData = newData.filter(
                tx => !existingIds.has(tx.transactionId),
              );

              state.recentTransactions = [
                ...(state.recentTransactions || []),
                ...filteredData,
              ];
            }
            state.loadingRecentTransactions = false;
          },
        );
        builder.addCase(getRecentTransactionsData.rejected, (state, action) => {
            state.loadingRecentTransactions = false
        })
    }
})
export const { clearAddCashResponse, setAvailableBalance } = addCashSlice.actions
export default addCashSlice.reducer;