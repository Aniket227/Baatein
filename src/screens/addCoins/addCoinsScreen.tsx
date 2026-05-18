import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { View, StyleSheet, Text, FlatList, NativeEventEmitter, NativeModules } from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { Header } from '../../components/common/header';
import { palette } from '../../theme/palette';
import { useNavigation } from '@react-navigation/native';
import { fonts } from '../../utils/fonts';
import { RootState, useAppDispatch, useAppSelector } from '../../store';
import AddCashCard from './components/AddCashCard';
import AddCashFooter from './components/AddCashFooter';
import { useTranslation } from 'react-i18next';
import { clearAddCashResponse, getAddCashTiles, getAddCashWallet } from '../../store/slices/addCashSlice';
import { useSelector } from 'react-redux';
import { Api } from '../../services/api/Api';
import HyperSdkReact from 'hyper-sdk-react';
import { JUSPAY_INCOMING_EVENTS } from '../../services/analyticsService/juspay-event-constant';
import { handleJuspaySdkEvents } from '../../utils/juspay-init';
import { addCashData, createDepositResponse } from '../../types/addCashTypes';
import { ActivityIndicator } from '../../components/common/activity-indicator';
import { AddCashStatusPopup } from './components/AddCashStatusPopup';
import FastImage from '@d11/react-native-fast-image';
import { ImageConstants } from '../../constants/image-constants';
import { ADD_CASH_WIDGETS, buyStarsLogService, CLICK_EVENT, EVENT_KEY, PAGE_VISITED_EVENT } from '../../services/analyticsService';
import { ROUTE_NAMES } from '../../navigation/constants';

export const AddCoinsScreen = () => {
    const [showLoading, setShowLoading] = useState(false)
    const [showAddCashStatus, setShowAddCashStatus] = useState(false)
    const [addCashStatus, setAddCashStatus] = useState<string>('')
    const [normalAddCashTiles, setNormalAddCashTiles] = useState<addCashData[]>([])
    const [bestVP, setBestVP] = useState<addCashData[]>([])
    const navigation = useNavigation()
    const isHindiEnabled = useAppSelector((state: RootState) => state.developerOptions.isHindiEnabled);
    const styles = useMemo(() => createStyles(), [isHindiEnabled]);
    const { t } = useTranslation()
    const dispatch = useAppDispatch()
    const userId = useSelector((state: RootState) => state?.userRegister?.userData?.userId)
    const addCashTiles = useSelector((state: RootState) => state?.addCash?.addCashTiles)
    const addCashStatusResponse = useSelector((state: RootState) => state?.addCash?.addCashStatusResponse)
    const availableBalance = useSelector((state: RootState)=>state.addCash.availableBalance)

    useEffect(() => {
        dispatch(getAddCashTiles(userId || ''))
        buyStarsLogService(PAGE_VISITED_EVENT, {
            [EVENT_KEY.PAGE_NAME_KEY]: ROUTE_NAMES.ADD_FUNDS_SCREEN,
        });
    }, [userId])

    useEffect(()=>{
        if(addCashTiles){
            const normalTiles = addCashTiles.filter((tile)=>!tile.bestvp)
            const bestVPTiles = addCashTiles.filter((tile)=>tile.bestvp)
            setNormalAddCashTiles(normalTiles)
            setBestVP(bestVPTiles)
        }
    },[addCashTiles])

    useEffect(() => {
        if (addCashStatusResponse != undefined) {
            setAddCashStatus(addCashStatusResponse?.data?.txStatus)
            dispatch(getAddCashWallet())
            setShowAddCashStatus(true)
        }
    }, [addCashStatusResponse])

    const initiateJuspayFlow = (processPayload: createDepositResponse) => {
        try {
            HyperSdkReact.process(JSON.stringify(processPayload?.data?.sdkPayload))
            dispatch(clearAddCashResponse())
            const eventEmitter = new NativeEventEmitter(NativeModules.HyperSdkReact);
            eventEmitter.removeAllListeners(JUSPAY_INCOMING_EVENTS.HYPER_EVENT);
            eventEmitter.addListener(JUSPAY_INCOMING_EVENTS.HYPER_EVENT, (resp) => {
                const data = JSON.parse(resp);
                handleJuspaySdkEvents(data, processPayload, userId, 1000, setShowLoading, dispatch);
            });
        } catch (err) {
            setShowLoading(false)
            console.log("Failed to initialze sdk")
        }
    }

    const onPay = useCallback(async (tileId: string, amount: number) => {
        setShowLoading(true)
        try {
            const response = await Api.createDeposite(tileId, amount)
            buyStarsLogService(CLICK_EVENT, {
                [EVENT_KEY.PAGE_NAME_KEY]: ROUTE_NAMES.ADD_FUNDS_SCREEN,
                [EVENT_KEY.WIDGET_NAME_KEY]: ADD_CASH_WIDGETS.PAY_BTN,
            });
            setShowLoading(true)
            if (response?.status == 200) {
                initiateJuspayFlow(response)
            }
        } catch (err) {
            setShowLoading(false)
            console.log("Error createing deposite", err)
        }
    }, [Api.createDeposite])

    const onGoBack = useCallback(() => {
        navigation.goBack()
        buyStarsLogService(CLICK_EVENT, {
            [EVENT_KEY.PAGE_NAME_KEY]: ROUTE_NAMES.ADD_FUNDS_SCREEN,
            [EVENT_KEY.WIDGET_NAME_KEY]: ADD_CASH_WIDGETS.BACK_BTN,
        });
    }, [])

    const onClose = useCallback(() => {
        setShowAddCashStatus(false)
        dispatch(clearAddCashResponse())
    }, [])

    const onGoToHome = useCallback(() => {
        setShowAddCashStatus(false)
        dispatch(clearAddCashResponse())
        navigation.goBack()
    }, [])

    return (
        <View style={styles.container}>
            <Header availableBalance={availableBalance} title={t("addCash.add_coins")} showAddCoin={true} backButtonStyle={styles.backButtonStyle} showBackButton={true} containerStyle={styles.headerContainer} titleTextStyle={styles.titleTextStyle} onGoBack={onGoBack} />
            <LinearGradient colors={[palette.baateinThemeColor2, palette.whiteColor, palette.whiteColor, palette.baateinThemeColor2]} locations={[0, 0.1, .9, 1]} style={styles.subContainer}>
                <Text allowFontScaling={false} style={styles?.headerText}>{t("addCash.add_cash")}</Text>
                <View><FlatList data={normalAddCashTiles} numColumns={3} columnWrapperStyle={styles.gap} renderItem={({ item }) => <AddCashCard payNow={onPay} tileId={item?.tileId} pay={item?.depositAmount} get={(item?.gstBonusCredit) ? (item?.depositBucketCreditAmount + item?.bonusAmount + item?.gstAmount) : (item?.depositBucketCreditAmount + item?.bonusAmount) } offer={item?.bonusAmountPercentage ? `${item?.bonusAmountPercentage}% Extra` : null} />} /></View>
                <AddCashStatusPopup transactionData={addCashStatusResponse?.data} addCashStatus={addCashStatus} onGoToHome={onGoToHome} onClose={onClose} isPopupVisible={showAddCashStatus} />
                <ActivityIndicator isLoaderActive={showLoading} shouldShowOverlay={true} />
                <FastImage resizeMode="contain" source={ImageConstants.BEST_VALUE_PACK} style={styles?.bestValuePack} />
                <View><FlatList data={bestVP} numColumns={3} columnWrapperStyle={styles.gap} renderItem={({ item }) => <AddCashCard payNow={onPay} tileId={item?.tileId} pay={item?.depositAmount} get={(item?.gstBonusCredit) ? (item?.depositBucketCreditAmount + item?.bonusAmount + item?.gstAmount) : (item?.depositBucketCreditAmount + item?.bonusAmount) } offer={item?.bonusAmountPercentage ? `${item?.bonusAmountPercentage}% Extra` : null} />} /></View>
            </LinearGradient>
            <AddCashFooter />
        </View>
    );
};

const createStyles = () => StyleSheet.create({
    container: {
        flex: 1,
    },
    subContainer: {
        flex: 1,
        padding: 10
    },
    gap: {
        gap: 10
    },
    headerContainer: {
        backgroundColor: palette.whiteColor,
        width: "100%",
        overflow: "visible",
        paddingVertical: 15,
        paddingHorizontal: 20,
        elevation: 5,
    },
    headerText: {
        color: palette.navyBlue,
        fontSize: 28,
        fontFamily: "Poppins-SemiBold",
        textAlign: "center",
        marginVertical: 12
    },
    titleTextStyle: {
        fontSize: 16,
        fontFamily: fonts.semibold(),
        color: palette.blackColor
    },
    backButtonStyle: {
        width: 18,
        height: 18,
        marginRight: 10
    },
    bestValuePack: {
        width: "60%",
        height: 30,
        alignSelf: "center",
        marginVertical: 10
    }
});



