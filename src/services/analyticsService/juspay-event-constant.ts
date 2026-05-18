export const JUSPAY_CLICK_STREAM_PAYMENT_MODE = 'Payment Mode Selected';
export const JUSPAY_CLICK_STREAD_PROCEED_TO_PAY_CLICKED =
  'Proceed To Pay Clicked';
export const JUSPAY_CLICK_STREAM_PAYMENT_SCREEN_CHANGED =
  'Payment Screen Changed';
export const JUSPAY_SDK_EVENT_RECEIVED = 'Juspay Payment Status Received';
export const JUSPAY_PAYMENT_PAGE_OPENED = 'Juspay Payment Page Opened';
export const JUSPAY_SDK_EVENT_NOT_RECEIVED =
  'Juspay Payment Status Not Received';
export const JUSPAY_CLICK_STREAM_EVENT_KEY = {
  TRANSACTION_ID: 'Transaction ID',
  PAYMENT_METHOD: 'Payment METHOD',
  CARD_DETAILS: 'Card Details',
  CARD_BANK_NAME: 'Bank Name',
  CARD_NETWORK: 'Card Network',
  CARD_TYPE: 'Card Type',
  WALLET_DETAILS: 'Wallet Details',
  WALLET_NAME: 'Wallet Name',
  WALLET_TYPE: 'Wallet Type',
  UPI_APP_NAME: 'UPI App Name',
  CURRENT_SCREEN: 'Current Screen',
};

export const JUSPAY_CLICK_STREAM_EVENT_VALUES = {
  STORED_CARD: 'Stored Card',
  CARD: 'Card',
  ADD_CARD_SCREEN: 'Add Card Screen',
  PAYMENT_PAGE_SCREEN: 'Payment Page Screen',
  WALLET: 'Wallet',
  UPI: 'UPI',
};

export const JUSPAY_CLICK_STREAM_EVENT_LABELS = {
  USER: 'user',
  STORED_CARD_SELECTED: 'stored_card_selected',
  CARD_SELECTED: 'card_selected',
  WALLET_SELECTED: 'wallet_selected',
  UPI_SELECTED: 'upi_apps',
  BUTTON_CLICKED: 'button_clicked',
  CURRENT_SCREEN: 'current_screen',
  PAYMENT_PAGE_SCREEN: 'PaymentPageScreen',
  ADD_CARD_SCREEN: 'AddCardScreen',
  PROCEED_TO_PAY_BUTTON: 'proceed_to_pay',
};

export const JUSPAY_STATUSES = {
  SUCCESS: 'Success',
  PENDING: 'Pending',
  AUTHENTICATION_FAILED: 'Authentication Failed',
  AUTHORIZATION_FAILED: 'Authorization Failed',
  DECLINED: 'Juspay Declined',
  AUTHORIZING: 'Bank Authorization In Progress',
  PAYMENT_FAILED: 'Failed',
  USER_DROPPED: 'User Dropped',
};

export const JUSPAY_INCOMING_EVENTS = {
  HYPER_EVENT: 'HyperEvent',
  LOG_STREAM: 'log_stream',
  HIDE_LOADER: 'hide_loader',
  PROCESS_RESULT: 'process_result',
  INITIATE_RESULT: 'initiate_result',
  BACKPRESSED: 'backpressed',
  USER_ABORTED: 'user_aborted',
  PENDING_VBV: 'pending_vbv',
  AUTHORIZING: 'authorizing',
  AUTHENTICATION_FAILED: 'authentication_failed',
  AUTHORIZATION_FAILED: 'authorization_failed',
  API_FAILURE: 'api_failure',
  NEW: 'new',
};
