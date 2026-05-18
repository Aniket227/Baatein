import { View, Text, StyleSheet, TouchableOpacity, Platform } from 'react-native';
import FastImage from '@d11/react-native-fast-image';
import { palette } from '../../theme/palette';
import { ImageConstants } from '../../constants/image-constants';
import { useNavigation } from '@react-navigation/native';
import { ROUTE_NAMES } from '../../navigation/constants';
import { RootState, useAppSelector } from '../../store';
import { fonts } from '../../utils/fonts';
import { useMemo } from 'react';

interface IBaateinHeader {
    showAddCoin?: boolean;
    availableBalance?: number
}

export const BaateinHeader = ({ showAddCoin, availableBalance }: IBaateinHeader) => {
    const navigation = useNavigation()
    const googleUserData = useAppSelector((state: RootState) => state.user.googleUserData);
    const isHindiEnabled = useAppSelector((state: RootState) => state.developerOptions.isHindiEnabled);
    const styles = useMemo(() => createStyles(), [isHindiEnabled]);
    const addCashExp = useAppSelector((state: RootState) => state.abExp?.addCashExp);
    const voiceModeExp = useAppSelector((state: RootState) => state.abExp?.voiceModeExp);
    const onProfileClick = () => {
        navigation.navigate(ROUTE_NAMES.PROFILE_SCREEN)
    }

    const disableAddCashNavigation = useMemo(() => {
        if (addCashExp?.enabled) {
            return false
        } else {
            return true
        }
    }, [addCashExp])

    const showAddCash = useMemo(() => {
        if (addCashExp?.enabled || voiceModeExp?.enabled) {
            return true
        } else {
            return false
        }
    }, [voiceModeExp, addCashExp])

    return (
        <View style={styles.container}>
            <View style={styles.left}>
                <TouchableOpacity onPress={onProfileClick}><FastImage source={googleUserData.userAvatar ? {uri: googleUserData.userAvatar} :ImageConstants.USER_AVATAR} style={styles.avatar} /></TouchableOpacity>
                <FastImage resizeMode='contain' source={ImageConstants.LOGO_ICON} style={styles.logo} />
            </View>
            {(showAddCoin && showAddCash) && <View style={styles.right}>
                <AddCoin disable={disableAddCashNavigation} navigation={navigation} coins={availableBalance} />
            </View>}
        </View>
    );
};

export const AddCoin = ({ coins, navigation, disable = false }: { coins?: number, navigation: any, disable?: boolean }) => {
    const isHindiEnabled = useAppSelector((state: RootState) => state.developerOptions.isHindiEnabled);
    const styles = useMemo(() => createStyles(), [isHindiEnabled]);
    return <TouchableOpacity disabled={disable} onPress={()=>navigation?.navigate(ROUTE_NAMES.ADD_FUNDS_SCREEN)} style={styles.coinContainer}>
        <FastImage source={ImageConstants.WALLET_ICON_GREEN} style={styles.addCoinIcon} />
        <Text style={styles.coinText}>₹{(coins && coins > 0) ? coins : 0}</Text>
        <FastImage source={ImageConstants.ADD_ICON} style={styles.addIcon} />
    </TouchableOpacity>
}

const createStyles = () => StyleSheet.create({
    container: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 16,
        paddingVertical: 12,
        backgroundColor: palette.whiteColor,
        elevation: 10,
        zIndex: 10,
        ...Platform.select({
            ios: {
                shadowColor: palette.blackColor,
                shadowOffset: { width: 0, height: 3 },
                shadowOpacity: 0.2,
                shadowRadius: 3,
            },
        }),
    },
    left: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
    },
    avatar: {
        width: 36,
        height: 36,
        borderRadius: 18,
        borderWidth: 2,
        borderColor: palette.peechColor,
        backgroundColor: palette.loginGrayColor,
    },
    logo: {
        width: 116,
        height: 24,
    },
    right: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
    },
    coinContainer: {
        backgroundColor: '#E7EAFF',
        borderRadius: 50,
        alignItems: 'center',
        justifyContent: 'center',
        flexDirection: 'row',
        gap: 8,
    },
    coinText: {
        color: palette.blackColor,
        fontFamily: fonts.bold(),
    },
    addCoinIcon: {
        width: 28,
        height: 28,
        left: -5
    },
    addIcon: {
        width: 18,
        height: 18,
        marginRight: 7,
    },
});
