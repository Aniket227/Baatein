# Wallet Slice

This is a Redux Toolkit slice that manages the wallet state for the Buystars application.

## Features

- Wallet configuration management
- Wallet balance tracking
- Recent transaction history
- KYC status management
- Payment option validation
- Juspay wallet deposit token management
- Beneficiary management
- Withdrawal operations

## Usage

### Import the slice

```typescript
import { useAppDispatch, useAppSelector } from '../../store';
import { 
  getWalletConfig,
  fetchWalletBalance,
  getRecentTransactions,
  fetchKYCStatus,
  selectWalletState,
  selectWalletBalances,
  selectRecentTransactions
} from '../../store/slices/walletSlice';
```

### Using in components

```typescript
import React, { useEffect } from 'react';
import { useAppDispatch, useAppSelector } from '../../store';
import { 
  getWalletConfig,
  fetchWalletBalance,
  selectWalletState,
  selectWalletBalances
} from '../../store/slices/walletSlice';

const WalletComponent = () => {
  const dispatch = useAppDispatch();
  const walletState = useAppSelector(selectWalletState);
  const walletBalances = useAppSelector(selectWalletBalances);

  useEffect(() => {
    // Fetch wallet config and balance on component mount
    dispatch(getWalletConfig());
    dispatch(fetchWalletBalance());
  }, [dispatch]);

  if (walletState.isLoading) {
    return <div>Loading...</div>;
  }

  return (
    <div>
      <h2>Wallet Balance</h2>
      <p>Available: ₹{walletBalances.available}</p>
      <p>Deposit: ₹{walletBalances.deposit}</p>
      <p>Bonus: ₹{walletBalances.bonus}</p>
    </div>
  );
};

export default WalletComponent;
```

### Available Actions

#### Async Thunks

- `getWalletConfig(apiCallCount?)` - Fetch wallet configuration
- `fetchWalletBalance(isComingFromHeader?)` - Fetch wallet balance
- `getRecentTransactions(params)` - Get recent transactions
- `fetchKYCStatus()` - Fetch KYC status
- `fetchJuspayWalletDepositToken(params)` - Get Juspay deposit token
- `getValidPaymentOption()` - Get valid payment options
- `withdrawMoneyFromWallet(params)` - Withdraw money from wallet
- `manageBeneficiary(request)` - Manage beneficiary information
- `verifyKycDocument(params)` - Verify KYC documents

#### Synchronous Actions

- `resetWallet()` - Reset entire wallet state
- `resetTransactionDetail()` - Reset transaction details
- `resetRecentTransactionList()` - Reset recent transaction list
- `resetWithdrawToDepositDetails()` - Reset withdraw to deposit state
- `setShowPaymentDownModal(show)` - Set payment down modal visibility
- `setIsPaymentDown(isDown)` - Set payment down status
- `setAddCashButtonDisabled(disabled)` - Set add cash button disabled state
- `resetAddCashTokenGeneratedError()` - Reset add cash token error
- `clearRecentTransaction()` - Clear recent transactions
- `setRecentTransactionOffset(offset)` - Set recent transaction offset
- `setMakeNextCall(canMakeNext)` - Set whether next call can be made

### Available Selectors

- `selectWalletState` - Get entire wallet state
- `selectWalletConfig` - Get wallet configuration
- `selectWalletBalances` - Get wallet balances
- `selectRecentTransactions` - Get recent transactions
- `selectKYCStatus` - Get KYC status
- `selectValidPaymentOption` - Get valid payment options
- `selectIsWalletLoading` - Get wallet loading state
- `selectIsRecentTransactionLoading` - Get recent transaction loading state
- `selectTransactionDetail` - Get transaction details
- `selectJuspayWalletDepositToken` - Get Juspay wallet deposit token

### State Structure

The wallet state includes:

- Loading states for various operations
- Wallet configuration data
- Current wallet balances
- Recent transaction history
- KYC status and verification data
- Payment option validation data
- UI state flags for modals and buttons
- Withdrawal operation states

### Error Handling

All async thunks include proper error handling and will update the state accordingly. Failed operations will set appropriate error states that can be used to show error messages to users.

### Persistence

The wallet slice is not persisted by default. If you need to persist wallet data, you can add it to the persist configuration in the store setup.
