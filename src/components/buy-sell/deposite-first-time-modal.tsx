import * as React from "react";
import { StyleSheet, View, Text, Image, TouchableOpacity } from "react-native";
import { Typography, FONT_WEIGHT } from "../../theme/typography";
import { ImageConstants } from "../../constants/image-constants";
import { useSelector } from "react-redux";
import { RootState } from "../../store";
import { CASH_BONUS_UNLOCK_ADDCASH_CLICKED, CASH_BONUS_UNLOCK_POPUP_SHOWN, buyStarsLogService } from "../../services/analyticsService";
import { useTranslation } from "react-i18next";
import { GAME_TYPE, WalletBalance } from "../../types/walletTypes";
import { WalletState } from "../../store/slices";


interface IFirstDeposite {
  onFinish?: () => void;
  onAddCash?: () => void;
  entryFee?: number;
  walletBalances?: WalletBalance;
  gameType?: GAME_TYPE;
}

export const FirstDeposit: React.FC<IFirstDeposite> = (props: IFirstDeposite) => {
  const { onAddCash = () => { } } = props
  const { walletBalances } = useSelector((state: RootState) => { return state.wallet }) as WalletState;
  const { t } = useTranslation();

  React.useEffect(() => {
    buyStarsLogService(CASH_BONUS_UNLOCK_POPUP_SHOWN);
  })
  return (
    <View style={[styles.lowBalance, styles.bg]}>
      <View style={styles.walletUnlockedContainer}>
        <Image
          style={styles.walletUnlocked1}
          resizeMode="cover"
          source={ImageConstants.WALLET_UNLOCKED}
        />
      </View>
      <View
        style={styles.depositToUnlock15CashBonWrapper}
      >
        <Text style={[styles.depositToUnlock, styles.addCashTypo]}>
          {t('deposit_to_unlock')}
        </Text>
        {
          walletBalances?.cashBonusAmount
            ? <Text style={styles.cashBonus}>{t('amount_cash_bonus', { amount: walletBalances?.cashBonusAmount.toString()})}</Text>
            : <Text style={styles.cashBonus}>{t('your_cash_bonus')}</Text>
        }
      </View>
      <Text style={styles.makeYourFirst}>
        {t('make_your_first_deposit')}
      </Text>
      <TouchableOpacity onPress={() => {
        buyStarsLogService(CASH_BONUS_UNLOCK_ADDCASH_CLICKED);
        onAddCash()
      }} style={styles.addCashWrapper}>
        <Text style={styles.addCash}>{t('wallet.add_cash')}</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  bg: {
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    backgroundColor: 'white',
    shadowColor: "rgba(0, 0, 0, 0.25)",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowRadius: 20,
    elevation: 20,
    shadowOpacity: 1,
    width: '100%'
  },
  depositToUnlock: {
    color: "#08294c",
  },
  cashBonus: {
    fontSize: 28,
    lineHeight: 37,
    textAlign: "center",
    fontWeight: FONT_WEIGHT.BOLD,
    fontFamily: Typography.interSemiBold,
    color: "#0a84ff",
  },
  depositToUnlock15CashBonWrapper: {
    justifyContent: "space-between",
    alignSelf: "stretch",
  },
  makeYourFirst: {
    fontSize: 14,
    lineHeight: 24,
    fontWeight: FONT_WEIGHT.MEDIUM,
    fontFamily: Typography.interMedium,
    color: "#666",
    marginTop: 24,
    marginHorizontal: 32,
    marginBottom: 32,
    textAlign: "center"
  },
  addCashTypo: {
    fontFamily: Typography.interSemiBold,
    fontWeight: "600",
    fontSize: 28,
    lineHeight: 37,
    textAlign: "center",
  },
  addCash: {
    fontSize: 17,
    letterSpacing: 0,
    lineHeight: 22,
    color: 'white',
    textAlign: "center",
    fontFamily: Typography.interSemiBold,
    fontWeight: FONT_WEIGHT.SEMI_BOLD,
  },
  addCashWrapper: {
    borderRadius: 4,
    backgroundColor: "#2bb20a",
    justifyContent: "center",
    alignItems: "center",
    height: 46,
    width: '91%',
  },
  walletUnlocked1: {
    width: 244,
    height: 244,
  },
  lowBalance: {
    width: "100%",
    justifyContent: "center",
    alignItems: "center",
    paddingTop: 24,
    paddingBottom: 32
  },
  walletUnlockedContainer: { height: 198, width: '100%', alignItems: 'center', overflow: 'visible' }
});
