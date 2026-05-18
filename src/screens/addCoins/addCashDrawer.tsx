import { FlatList, NativeEventEmitter, NativeModules, StyleSheet, Text, View } from "react-native"
import { BottomModalWithoutHeight } from "../../components/common/bottom-modal-without-height"
import { palette } from "../../theme/palette"
import { useCallback, useEffect, useMemo, useState } from "react"
import { Typography } from "../../theme/typography"
import { useSelector } from "react-redux"
import { RootState, useAppDispatch } from "../../store"
import AddCashCard from "./components/AddCashCard"
import { clearAddCashResponse, getAddCashTiles, getAddCashWallet } from "../../store/slices/addCashSlice"
import { Api } from "../../services/api/Api"
import { handleJuspaySdkEvents } from "../../utils/juspay-init"
import { JUSPAY_INCOMING_EVENTS } from "../../services/analyticsService/juspay-event-constant"
import { addCashData, createDepositResponse } from "../../types/addCashTypes"
import HyperSdkReact from 'hyper-sdk-react';
import { ActivityIndicator } from "../../components/common/activity-indicator"
import FastImage from "@d11/react-native-fast-image"
import { ImageConstants } from "../../constants/image-constants"
import { useTranslation } from "react-i18next"
import { ADD_CASH_WIDGETS, buyStarsLogService, CLICK_EVENT, EVENT_KEY, LOW_BALANCE_ADD_CASH_DRAWER_OPENED } from "../../services/analyticsService"
import { ROUTE_NAMES } from "../../navigation/constants"

interface AddCashDrawerProps {
    visible: boolean;
    onReject: ()=>void
}

const headerHeight = 70
const extraPadding = 40
const imageHeight = 50

export const AddCashDrawer = ({visible, onReject}: AddCashDrawerProps) => {
    const [normalHeight, setNormalHeight] = useState(0)
    const [bestVPHeight, setBestVPHeight] = useState(0)
    const [showLoading, setShowLoading] = useState(false)
    const [addCashStatus, setAddCashStatus] = useState<string>('')
    const [normalAddCashTiles, setNormalAddCashTiles] = useState<addCashData[]>([])
    const [bestVP, setBestVP] = useState<addCashData[]>([])
    const addCashTiles = useSelector((state: RootState) => state?.addCash?.addCashTiles)
    const userId = useSelector((state: RootState) => state.userRegister?.userData?.userId)
    const addCashStatusResponse = useSelector((state: RootState) => state?.addCash?.addCashStatusResponse)
    const dispatch = useAppDispatch()
    const { t } = useTranslation()
    const modalHeight = useMemo(() => Math.min(
        normalHeight + bestVPHeight + headerHeight + extraPadding + imageHeight,
        500
    ), [normalHeight, bestVPHeight])

    useEffect(() => {
        dispatch(getAddCashTiles(userId || ''))
        buyStarsLogService(LOW_BALANCE_ADD_CASH_DRAWER_OPENED, {
            [EVENT_KEY.PAGE_NAME_KEY]: ROUTE_NAMES.CHAT_SCREEN,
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
        }
    }, [addCashStatusResponse])

    const initiateJuspayFlow = (processPayload: createDepositResponse) => {
        try {
            onReject()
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
        buyStarsLogService(CLICK_EVENT, {
            [EVENT_KEY.PAGE_NAME_KEY]: ROUTE_NAMES.ADD_CASH_DRAWER,
            [EVENT_KEY.WIDGET_NAME_KEY]: ADD_CASH_WIDGETS.PAY_BTN,
        });
        setShowLoading(true)
        try {
            const response = await Api.createDeposite(tileId, amount)
            if (response?.status == 200) {
                initiateJuspayFlow(response)
            }
        } catch (err) {
            setShowLoading(false)
            console.log("Error createing deposite", err)
        }
    }, [Api.createDeposite])
    return <BottomModalWithoutHeight draggable={false} gradientColor={[palette.whiteColor, palette.whiteColor]} gradientColorLocation={[0.8, 0.92, 1]} isVisible={visible} onCloseBottomModal={onReject} bottomModalStyle={{ height: modalHeight }}>
        <View style={styles.containerStyle}>
            <Text style={styles?.headerText}>{t("addCash.low_balance")}</Text>
            <View style={styles.addCashTilesContainer}>
                <FlatList data={normalAddCashTiles} numColumns={3} columnWrapperStyle={styles.gap} renderItem={({ item }) =>  <AddCashCard payNow={onPay} tileId={item?.tileId} pay={item?.depositAmount} get={(item?.gstBonusCredit) ? (item?.depositBucketCreditAmount + item?.bonusAmount + item?.gstAmount) : (item?.depositBucketCreditAmount + item?.bonusAmount) } offer={item?.bonusAmountPercentage ? `${item?.bonusAmountPercentage}% Extra` : null} />} onContentSizeChange={(w, h) => {
                    setNormalHeight(h)
                }} />
                <FastImage resizeMode="contain" source={ImageConstants.BEST_VALUE_PACK} style={styles?.bestValuePack} />
                <FlatList data={bestVP} numColumns={3} columnWrapperStyle={styles.gap} renderItem={({ item }) =>  <AddCashCard payNow={onPay} tileId={item?.tileId} pay={item?.depositAmount} get={(item?.gstBonusCredit) ? (item?.depositBucketCreditAmount + item?.bonusAmount + item?.gstAmount) : (item?.depositBucketCreditAmount + item?.bonusAmount) } offer={item?.bonusAmountPercentage ? `${item?.bonusAmountPercentage}% Extra` : null} />} onContentSizeChange={(w, h) => {
                    setBestVPHeight(h);
                }} />
            </View>
            <ActivityIndicator isLoaderActive={showLoading} shouldShowOverlay={true} />
        </View>
    </BottomModalWithoutHeight>
}
const styles = StyleSheet.create({
    containerStyle: {
        alignItems: "center",
        justifyContent: "center",
        padding: 10,
        width: "100%"
    },
    headerText: {
        fontSize: 18,
        color: "#26325A",
        fontFamily: Typography.poppinsSemiBold,
        textAlign: "center"
    },
    gap: {
        gap: 10
    },
    addCashTilesContainer: {
        width: "100%"
    },
    bestValuePack: {
        width: "60%",
        height: 30,
        alignSelf: "center",
        marginVertical: 10
    }
})