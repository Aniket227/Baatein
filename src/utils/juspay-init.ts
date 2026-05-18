import HyperSdkReact from 'hyper-sdk-react';
import Config from 'react-native-config';
import uuid from 'react-native-uuid';
import { JUSPAY_CLICK_STREAD_PROCEED_TO_PAY_CLICKED, JUSPAY_CLICK_STREAM_EVENT_KEY, JUSPAY_CLICK_STREAM_EVENT_LABELS, JUSPAY_CLICK_STREAM_EVENT_VALUES, JUSPAY_CLICK_STREAM_PAYMENT_MODE, JUSPAY_CLICK_STREAM_PAYMENT_SCREEN_CHANGED, JUSPAY_INCOMING_EVENTS, JUSPAY_PAYMENT_PAGE_OPENED, JUSPAY_SDK_EVENT_NOT_RECEIVED, JUSPAY_SDK_EVENT_RECEIVED, JUSPAY_STATUSES } from '../services/analyticsService/juspay-event-constant';
import { buyStarsLogService, EVENT_KEY } from '../services/analyticsService';
import { createDepositResponse } from '../types/addCashTypes';
import { Dispatch } from 'react';
import { depositTransactionUpdateRequest } from '../store/slices/addCashSlice';
import { AppEventsLogger } from 'react-native-fbsdk-next';

export const initializeJuspay = () => {
    HyperSdkReact.createHyperServices();
    const initialJuspayPayload = {
        requestId: uuid.v4(),
        service: 'in.juspay.hyperpay',
        payload: {
            action: 'initiate',
            merchantId: 'baatein',
            clientId: 'baatein',
            environment: Config.ENV === "PROD" ? 'production' : 'sandbox',
            logLevel: '1',
        },
    };
    HyperSdkReact.initiate(JSON.stringify(initialJuspayPayload));
}

export const handleJuspayClickStreamEvent = (data: any, transactionId: number) => {
    if (data.payload?.subcategory === JUSPAY_CLICK_STREAM_EVENT_LABELS.USER) {
        if (data.payload?.label === JUSPAY_CLICK_STREAM_EVENT_LABELS.STORED_CARD_SELECTED) {
            const cardDetails = data.payload?.value?.card_details;
            buyStarsLogService(JUSPAY_CLICK_STREAM_PAYMENT_MODE, {
                [JUSPAY_CLICK_STREAM_EVENT_KEY.TRANSACTION_ID]: transactionId,
                [JUSPAY_CLICK_STREAM_EVENT_KEY.PAYMENT_METHOD]: JUSPAY_CLICK_STREAM_EVENT_VALUES.STORED_CARD,
                [JUSPAY_CLICK_STREAM_EVENT_KEY.CARD_BANK_NAME]: cardDetails.bank_name,
                [JUSPAY_CLICK_STREAM_EVENT_KEY.CARD_NETWORK]: cardDetails.card_brand,
                [JUSPAY_CLICK_STREAM_EVENT_KEY.CARD_TYPE]: cardDetails.card_type,
            });
        } else if (data.payload?.label === JUSPAY_CLICK_STREAM_EVENT_LABELS.CARD_SELECTED) {
            const cardDetails = data.payload?.value?.card_details;
            buyStarsLogService(JUSPAY_CLICK_STREAM_PAYMENT_MODE, {
                [JUSPAY_CLICK_STREAM_EVENT_KEY.TRANSACTION_ID]: transactionId,
                [JUSPAY_CLICK_STREAM_EVENT_KEY.PAYMENT_METHOD]: JUSPAY_CLICK_STREAM_EVENT_VALUES.CARD,
                [JUSPAY_CLICK_STREAM_EVENT_KEY.CARD_BANK_NAME]: cardDetails.bank_name,
                [JUSPAY_CLICK_STREAM_EVENT_KEY.CARD_NETWORK]: cardDetails.card_brand,
                [JUSPAY_CLICK_STREAM_EVENT_KEY.CARD_TYPE]: cardDetails.card_type,
            });
        } else if (data.payload?.label === JUSPAY_CLICK_STREAM_EVENT_LABELS.WALLET_SELECTED) {
            const walletDetails = data.payload?.value;
            buyStarsLogService(JUSPAY_CLICK_STREAM_PAYMENT_MODE, {
                [JUSPAY_CLICK_STREAM_EVENT_KEY.TRANSACTION_ID]: transactionId,
                [JUSPAY_CLICK_STREAM_EVENT_KEY.PAYMENT_METHOD]: JUSPAY_CLICK_STREAM_EVENT_VALUES.WALLET,
                [JUSPAY_CLICK_STREAM_EVENT_KEY.WALLET_NAME]: walletDetails.walletName,
                [JUSPAY_CLICK_STREAM_EVENT_KEY.WALLET_TYPE]: walletDetails.walletType,
            });
        } else if (data.payload?.label === JUSPAY_CLICK_STREAM_EVENT_LABELS.UPI_SELECTED) {
            const upiDetails = data.payload?.value?.upi_app_selected;
            buyStarsLogService(JUSPAY_CLICK_STREAM_PAYMENT_MODE, {
                [JUSPAY_CLICK_STREAM_EVENT_KEY.TRANSACTION_ID]: transactionId,
                [JUSPAY_CLICK_STREAM_EVENT_KEY.PAYMENT_METHOD]: JUSPAY_CLICK_STREAM_EVENT_VALUES.UPI,
                [JUSPAY_CLICK_STREAM_EVENT_KEY.UPI_APP_NAME]: upiDetails.appName,
            });
        } else if (data.payload?.label === JUSPAY_CLICK_STREAM_EVENT_LABELS.BUTTON_CLICKED) {
            if (data.payload.value?.button_name === JUSPAY_CLICK_STREAM_EVENT_LABELS.PROCEED_TO_PAY_BUTTON)
                buyStarsLogService(JUSPAY_CLICK_STREAD_PROCEED_TO_PAY_CLICKED, {
                    [JUSPAY_CLICK_STREAM_EVENT_KEY.TRANSACTION_ID]: transactionId,
                });
        }
    } else if (data.payload?.label === JUSPAY_CLICK_STREAM_EVENT_LABELS.CURRENT_SCREEN) {
        if (data.payload.value?.screen_name === JUSPAY_CLICK_STREAM_EVENT_LABELS.PAYMENT_PAGE_SCREEN) {
            buyStarsLogService(JUSPAY_CLICK_STREAM_PAYMENT_SCREEN_CHANGED, {
                [JUSPAY_CLICK_STREAM_EVENT_KEY.TRANSACTION_ID]: transactionId,
                [JUSPAY_CLICK_STREAM_EVENT_KEY.CURRENT_SCREEN]: JUSPAY_CLICK_STREAM_EVENT_VALUES.PAYMENT_PAGE_SCREEN,
            });
        } else if (data.payload.value?.screen_name === JUSPAY_CLICK_STREAM_EVENT_LABELS.ADD_CARD_SCREEN) {
            buyStarsLogService(JUSPAY_CLICK_STREAM_PAYMENT_SCREEN_CHANGED, {
                [JUSPAY_CLICK_STREAM_EVENT_KEY.TRANSACTION_ID]: transactionId,
                [JUSPAY_CLICK_STREAM_EVENT_KEY.CURRENT_SCREEN]: JUSPAY_CLICK_STREAM_EVENT_VALUES.ADD_CARD_SCREEN,
            });
        }
    }
};

const juspayEventLogging = (
    status: string,
    transactionId: number,
    pi: string | undefined,
    pig: string,
    errorCode: string,
    errorMessage: string
) => {
    buyStarsLogService(JUSPAY_SDK_EVENT_RECEIVED, {
        [EVENT_KEY.TRANSACTION_ID]: transactionId.toString(),
        [EVENT_KEY.STATUS]: status,
        [EVENT_KEY.PAYMENT_INSTRUMENT]: pi,
        [EVENT_KEY.PAYMENT_INSTRUMENT_GROUP]: pig,
        [EVENT_KEY.ERROR_CODE]: errorCode,
        [EVENT_KEY.ERROR_MESSAGE]: errorMessage,
    }, status === JUSPAY_STATUSES.SUCCESS);
};

export const handleJuspaySdkEvents = (
    data: any,
    tokenInfo: createDepositResponse,
    userId: string | undefined,
    addCashRedirectionDelay: number,
    setShowLoading: Function,
    dispatch: Dispatch<any>
) => {
    const event = data.event || '';
    console.log("handleJuspaySdkEvents event", event, tokenInfo?.data?.transactionId)
    switch (event) {
        case JUSPAY_INCOMING_EVENTS.LOG_STREAM:
            handleJuspayClickStreamEvent(data, tokenInfo?.data?.transactionId);
            break;
        case JUSPAY_INCOMING_EVENTS.HIDE_LOADER:
            buyStarsLogService(JUSPAY_PAYMENT_PAGE_OPENED);
            setShowLoading(false);
            break;
        case JUSPAY_INCOMING_EVENTS.PROCESS_RESULT:
            const error = data?.error || false;
            const innerPayload = data?.payload || {};
            const status = innerPayload?.status || '';
            const pi = innerPayload.paymentInstrument || '';
            const pig = innerPayload.paymentInstrumentGroup || '';
            const transactionId = tokenInfo?.data?.transactionId || 0;
            if (!error) {
                transactionId && dispatch(depositTransactionUpdateRequest({ transactionId, bonusTransaction: false, delay: 0 }));
                juspayEventLogging(JUSPAY_STATUSES.SUCCESS, transactionId, pi, pig, '', '');
                AppEventsLogger.logPurchase(
                    Number(tokenInfo?.data?.sdkPayload?.payload?.amount || "0"),
                    'INR',
                  );
            } else {
                const errorCode = data.errorCode || '';
                const errorMessage = data.errorMessage || '';
                setShowLoading(false)
                switch (status) {
                    case JUSPAY_INCOMING_EVENTS.BACKPRESSED:
                        juspayEventLogging(JUSPAY_STATUSES.USER_DROPPED, transactionId, pi, pig, errorCode, errorMessage);
                        break;
                    case JUSPAY_INCOMING_EVENTS.USER_ABORTED:
                        juspayEventLogging(JUSPAY_STATUSES.USER_DROPPED, transactionId, pi, pig, errorCode, errorMessage);
                        break;
                    case JUSPAY_INCOMING_EVENTS.PENDING_VBV:
                        juspayEventLogging(JUSPAY_STATUSES.PENDING, transactionId, pi, pig, errorCode, errorMessage);
                        transactionId && dispatch(depositTransactionUpdateRequest({ transactionId, bonusTransaction: false, delay: addCashRedirectionDelay }));
                        break;
                    case JUSPAY_INCOMING_EVENTS.AUTHORIZING:
                        juspayEventLogging(JUSPAY_STATUSES.AUTHORIZING, transactionId, pi, pig, errorCode, errorMessage);
                        transactionId && dispatch(depositTransactionUpdateRequest({ transactionId, bonusTransaction: false, delay: addCashRedirectionDelay }));
                        break;
                    case JUSPAY_INCOMING_EVENTS.AUTHORIZATION_FAILED:
                        juspayEventLogging(JUSPAY_STATUSES.AUTHORIZATION_FAILED, transactionId, pi, pig, errorCode, errorMessage);
                        transactionId && dispatch(depositTransactionUpdateRequest({ transactionId, bonusTransaction: false, delay: 0 }));
                        break;
                    case JUSPAY_INCOMING_EVENTS.AUTHENTICATION_FAILED:
                        juspayEventLogging(JUSPAY_STATUSES.AUTHENTICATION_FAILED, transactionId, pi, pig, errorCode, errorMessage);
                        transactionId && dispatch(depositTransactionUpdateRequest({ transactionId, bonusTransaction: false, delay: 0 }));
                        break;
                    case JUSPAY_INCOMING_EVENTS.API_FAILURE:
                        juspayEventLogging(JUSPAY_STATUSES.PAYMENT_FAILED, transactionId, pi, pig, errorCode, errorMessage);
                        transactionId && dispatch(depositTransactionUpdateRequest({ transactionId, bonusTransaction: false, delay: 0 }));
                        break;
                    case JUSPAY_INCOMING_EVENTS.NEW:
                        juspayEventLogging(JUSPAY_STATUSES.PAYMENT_FAILED, transactionId, pi, pig, errorCode, errorMessage);
                        transactionId && dispatch(depositTransactionUpdateRequest({ transactionId, bonusTransaction: false, delay: 0 }));
                        break;
                    default:
                        buyStarsLogService(JUSPAY_SDK_EVENT_NOT_RECEIVED);
                        transactionId && dispatch(depositTransactionUpdateRequest({ transactionId, bonusTransaction: false, delay: 0 }));
                }
                // if txn was attempted, pi and pig would be non-empty
                // can be used to show in UI if you are into that
                // errorMessage can also be shown in UI
            }
            break;
        default:
    }
};