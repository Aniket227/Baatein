import React, { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { ImageConstants } from '../../constants/image-constants';
import { Button } from '../common/button';
import { GAME_TYPE, WalletBalance } from '../../types/walletTypes';
import { AppColors } from '../../theme/colors';
import { FONT_WEIGHT, Typography } from '../../theme/typography';

//Interface for Low Balance Modal Component
interface ILowBalanceModal {
  onButtonPress?: () => void;
  entryFee?: number;
  playerCost?: number;
  walletBalances: WalletBalance;
  gameType: GAME_TYPE;
  bonusPercentage: number;
}

//Renders Low Balance Modal Component
export const LowBalanceModal: React.FC<ILowBalanceModal> = (props: ILowBalanceModal) => {
  const { t } = useTranslation();
  const { onButtonPress, entryFee = 0, playerCost = 0, walletBalances, gameType, bonusPercentage = 0 } = props;
  const {
    balanceContainerStyle,
    balanceValueStyle,
    buttonContainerStyle,
    containerStyle,
    titleTextStyle,
    gameBonusDetail,
    amountTitleStyle,
    amountStyle,
  } = styles;
  const [isExpanded, setIsExpanded] = useState(false);
  const upDownIconImage = isExpanded ? ImageConstants.UP_ARROW_ICON : ImageConstants.DOWN_ARROW_ICON;

  const lowBalanceInstruction: string =
    entryFee > 0 ? t('team_selection.low_balance_instruction') : t('buy_sell_message.low_balance_instruction');

  const gameBonusUsable = useMemo(() => {
    if (walletBalances.gameBonusAmount === 0) {
      return 0;
    }
    let gameBonusPercentage = 100;
    switch (gameType) {
      case GAME_TYPE.FANTASY:
      case GAME_TYPE.PNW:
      case GAME_TYPE.TC:
      case GAME_TYPE.CL:
        gameBonusPercentage = bonusPercentage;
        break;
      case GAME_TYPE.SUBSCRIPTION:
        gameBonusPercentage = 0
    }
    const bonusUsable = (entryFee * gameBonusPercentage) / 100;
    if (bonusUsable > walletBalances.gameBonusAmount) {
      return walletBalances.gameBonusAmount;
    }
    return bonusUsable;
  }, [entryFee, walletBalances, bonusPercentage]);

  const requiredAmount = useMemo(() => {
    const cashBonusUsable = walletBalances.cashBonusAmount * (walletBalances.cashBonusPercentage / 100);
    if (entryFee > 0) {
      return entryFee - gameBonusUsable - walletBalances.deposit - walletBalances.withdrawal - cashBonusUsable;
    }
    if (playerCost > 0) {
      return playerCost - walletBalances.deposit - walletBalances.withdrawal - cashBonusUsable;
    }
    return 0;
  }, [entryFee, playerCost, walletBalances]);

  const currrentBalance = useMemo(() => {
    const cashBonusUsable = walletBalances.cashBonusAmount * (walletBalances.cashBonusPercentage / 100);
    return walletBalances.deposit + walletBalances.withdrawal + cashBonusUsable;
  }, []);

  const getInfoView = useMemo(() => {
    let gameBonusPercentage = 100;
    switch (gameType) {
      case GAME_TYPE.FANTASY:
      case GAME_TYPE.PNW:
      case GAME_TYPE.TC:
      case GAME_TYPE.CL:
        gameBonusPercentage = bonusPercentage;
        break;
      case GAME_TYPE.YesNo:
        gameBonusPercentage = 0;
        break;
    }
    return (
      <Text style={gameBonusDetail}>
        ({'Max upto d% of contest fee'.replace('d', gameBonusPercentage ? gameBonusPercentage.toString() : '')})
      </Text>
    );
  }, [walletBalances, gameType]);

  const onViewDetailsPress = () => {
    setIsExpanded(!isExpanded);
  };

  return (
    <View style={containerStyle}>
      <View style={styles.subContainerStyle}>
        <Text style={titleTextStyle}>{t('low_balance').replace(' ', '\n')}</Text>
        <View style={styles.oldBalanceContainerStyle}>
          <Text style={styles.oldCurrentBalanceTextStyle}>{t('usable_bonus')}</Text>
          <View style={styles.currentBalanceContainerStyle}>
            <Text style={balanceValueStyle}>{`₹ ${(currrentBalance + gameBonusUsable).toFixed(2)}`}</Text>
          </View>
        </View>
      </View>
      <Text style={styles.instructionTextStyle}>{lowBalanceInstruction}</Text>
      {gameBonusUsable > 0 && bonusPercentage > 0 ? (
        <TouchableOpacity onPress={onViewDetailsPress}>
          <Text style={styles.viewDetailsText}>
            {t('view_details')} <Image source={upDownIconImage} style={styles.iconImageStyle} />
          </Text>
        </TouchableOpacity>
      ) : null}
      {isExpanded ? (
        <View style={styles.expandedViewStyle}>
          <View style={balanceContainerStyle}>
            <Text style={amountTitleStyle}>{t('to_be_paid')}</Text>
            <Text style={amountStyle}>{`₹ ${entryFee > 0 ? entryFee.toFixed(2) : playerCost.toFixed(2)}`}</Text>
          </View>
          <View style={balanceContainerStyle}>
            <Text style={amountTitleStyle}>{t('cash_balance')}</Text>
            <Text style={amountStyle}>{`₹ ${currrentBalance.toFixed(2)}`}</Text>
          </View>
          {entryFee > 0 ? (
            <View style={balanceContainerStyle}>
              <Text style={amountTitleStyle}>{t('usable_game_bonus')} {getInfoView}</Text>
              <Text style={amountStyle}>{`₹ ${gameBonusUsable.toFixed(2)}`}</Text>
            </View>
          ) : null}
          <View style={styles.dashContainerView}>
            {[...Array(250)].map((_, i) => {
              return <View style={styles.dashStyle} />;
            })}
          </View>
          <View style={balanceContainerStyle}>
            <Text style={amountTitleStyle}>{t('cash_to_be_paid')}</Text>
            <Text style={amountStyle}>{`₹ ${requiredAmount.toFixed(2)}`}</Text>
          </View>
        </View>
      ) : null}
      <Button title={t('wallet.add_cash')} buttonContainerStyle={buttonContainerStyle} onButtonPress={onButtonPress} />
    </View>
  );
};

//Default values for Low Balance Modal Props
LowBalanceModal.defaultProps = {
  onButtonPress: () => { },
};


const styles = StyleSheet.create({
    balanceContainerStyle: {
      alignItems: 'flex-end',
      flexDirection: 'row',
      width: "100%",
      marginTop: 5,
      paddingVertical: 5,
    },
    oldBalanceContainerStyle: {
      alignItems: 'flex-end',
      flex: 4,
    },
    balanceValueStyle: {
      color: AppColors.palette.blackColor,
      fontFamily: Typography.interMedium,
      fontSize: 26,
      fontWeight: FONT_WEIGHT.SEMI_BOLD,
      textAlign: "right"
    },
    currentBalanceTextStyle: {
      color: AppColors.palette.blackColor,
      fontFamily: Typography.interMedium,
      fontSize: 13,
      fontWeight: FONT_WEIGHT.BOLD,
      lineHeight: 20,
      flex: 1
    },
    oldCurrentBalanceTextStyle: {
      color: AppColors.palette.quickLightSilverColor,
      fontFamily: Typography.interMedium,
      fontSize: 10,
      fontWeight: FONT_WEIGHT.NORMAL,
      lineHeight: 12.1,
      textTransform: "uppercase"
    },
    buttonContainerStyle: {
      backgroundColor: AppColors.palette.slimyGreenColor,
      flex: 0,
      height: 46,
      marginTop: 32,
    },
    containerStyle: {
      backgroundColor: AppColors.palette.whiteColor,
      borderTopLeftRadius: 16,
      borderTopRightRadius: 16,
      padding: 32,
    },
    currentBalanceContainerStyle: {
      alignItems: 'center',
      flexDirection: 'row',
      marginTop: 2,
    },
    instructionTextStyle: {
      color: AppColors.palette.quickLightSilverColor,
      fontFamily: Typography.interMedium,
      fontSize: 14,
      fontWeight: FONT_WEIGHT.MEDIUM,
      lineHeight: 24,
      marginTop: 15,
    },
    rupeeIconStyle: {
      height: 26,
      marginRight: 4,
      width: 26,
    },
    subContainerStyle: {
      alignItems: 'center',
      flexDirection: 'row',
      justifyContent: 'space-between',
    },
    titleTextStyle: {
      color: AppColors.palette.winterSkyColor,
      fontFamily: Typography.interSemiBold,
      fontSize: 32,
      fontWeight: FONT_WEIGHT.SEMI_BOLD,
      lineHeight: 42,
      flex: 4,
    },
    infoContainerStyle: {
      height: 12,
      width: 12,
      borderRadius: 6,
      borderColor: AppColors.palette.blackColor,
      borderWidth: 1,
      alignItems: "center",
      flexDirection:"column",
      marginLeft: 2
    },
    infoTextStyle: {
      fontSize: 6,
      color: AppColors.palette.blackColor,
      fontWeight: FONT_WEIGHT.SEMI_BOLD
    },
    gameBonusDetail: {
      backgroundColor: AppColors.palette.whitishPartitionColor,
      fontSize: 8,
      lineHeight: 11,
      color: AppColors.palette.blackColor,
      fontWeight: "500",
      textAlign: "center",
      opacity: 0.54
    },
    amountTitleStyle: {
      color: AppColors.palette.blackColor,
      fontFamily: Typography.interMedium,
      fontSize: 11,
      lineHeight: 12,
      flex: 3,
      opacity: 0.54,
      textAlign: "left",
      fontWeight: FONT_WEIGHT.MEDIUM
    },
    amountStyle: {
      color: AppColors.palette.blackColor,
      fontFamily: Typography.interMedium,
      fontSize: 13,
      lineHeight: 20,
      flex: 1,
      opacity: 0.54,
      textAlign: "right",
      fontWeight: FONT_WEIGHT.MEDIUM
    },
    joinContestTitleStyle: {
      color: AppColors.palette.liveGreenColor,
      fontFamily: Typography.interMedium,
      fontSize: 16,
      lineHeight: 20,
      flex: 2,
      textAlign: "left",
      fontWeight: FONT_WEIGHT.EXTRA_BOLD
    },
    joinContestAmountStyle: {
      color: AppColors.palette.liveGreenColor,
      fontFamily: Typography.interMedium,
      fontSize: 16,
      lineHeight: 20,
      flex: 1,
      textAlign: "right",
      fontWeight: FONT_WEIGHT.EXTRA_BOLD
    },
    dashContainerView: {
      flexDirection: "row",
      marginTop: 5,
      width: "100%",
      overflow: "hidden"
    },
    dashStyle: {
      width: 3,
      height: 1,
      backgroundColor: AppColors.palette.blackColor,
      marginLeft: 3
    },
    viewDetailsText: {
      color: AppColors.palette.quickSilverColor,
      fontSize: 10,
      marginTop: 10,
      lineHeight: 12,
      fontWeight: FONT_WEIGHT.MEDIUM
    },
    iconImageStyle: {
      height: 4,
      width: 8,
      justifyContent: 'center',
      alignSelf: 'center',
      tintColor: AppColors.palette.quickSilverColor
    },
    expandedViewStyle: {
      backgroundColor: "#F0F0F0",
      borderRadius: 4,
      paddingHorizontal: 8,
      paddingBottom: 4,
      marginTop: 4,
    }
  });
  
