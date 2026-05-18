import { FlatList, StyleSheet, View } from "react-native"
import LinearGradient from "react-native-linear-gradient"
import { Header } from "../../components/common/header"
import { palette } from "../../theme/palette"
import { useSelector } from "react-redux"
import { RootState, useAppDispatch } from "../../store"
import { useCallback, useEffect, useMemo, useState } from "react"
import { useNavigation } from "@react-navigation/native"
import TransactionItem from "./components/TransactionItem"
import { getRecentTransactionsData } from "../../store/slices/addCashSlice"
import { useTranslation } from "react-i18next"
import { resetRecentTransactionList } from "../../store/slices"

export const Transactions = () => {
    const availableBalance = useSelector((state: RootState) => state?.addCash?.availableBalance)
    const data = useSelector((state: RootState) => state?.addCash?.recentTransactions)
    const loadingRecentTransactions = useSelector((state: RootState) => state?.addCash?.loadingRecentTransactions)
    const hasMoreTransactions = useSelector((state: RootState) => state?.addCash?.hasMoreTransactions)
    const navigation = useNavigation()
    const dispatch = useAppDispatch()
    const {t} = useTranslation();

    useEffect(()=>{
        dispatch(getRecentTransactionsData({offset: 0, limit: 15}))
    },[])

    const onGoBack = useCallback(() => {
        navigation.goBack()
    }, [])

    return <View style={styles.container}>
        <Header disableAddCashNavigation={false} availableBalance={availableBalance || 0} title={t('profiles.Transactions')} showAddCoin={true} backButtonStyle={styles.backButtonStyle} showBackButton={true} containerStyle={styles.headerContainer} titleTextStyle={styles.titleTextStyle} onGoBack={onGoBack} />
        <LinearGradient colors={[palette.baateinThemeColor2, palette.whiteColor, palette.whiteColor, palette.baateinThemeColor2]} locations={[0, 0.1, .9, 1]} style={styles.subContainer}>
            <FlatList
                data={data}
                keyExtractor={(item) => item.transactionId.toString()}
                renderItem={({ item }) => <TransactionItem txTimeDate={item?.txTimeDate} walletType={item?.walletType} transactionId={item?.transactionId}  title={item?.reasonDesc} txnTime={item?.txTime} amount={item?.amount} status={item?.status} txnType={item?.txType}/>}
                onEndReachedThreshold={0.3}
                onEndReached={() => {
                    if(!loadingRecentTransactions && hasMoreTransactions && data && data?.length >= 10) {
                        dispatch(getRecentTransactionsData({offset: data?.length || 0, limit: 15}))
                    }
                }}
                initialNumToRender={10}
                maxToRenderPerBatch={10}
            />
        </LinearGradient>
    </View>
}
const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    subContainer: {
        flex: 1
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
        fontFamily: "Poppins-SemiBold",
        color: palette.blackColor
    },
    backButtonStyle: {
        width: 18,
        height: 18,
        marginRight: 10
    },
})