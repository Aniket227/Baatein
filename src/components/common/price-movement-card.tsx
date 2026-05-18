import React from 'react';
import { Image, Text, TextStyle, View } from 'react-native';
import { ImageConstants } from '../../constants/image-constants';
import { AppColors } from '../../theme/colors';
import { SYMBOLS } from '../constants/Constants';
import styles from './price-movement-card-style';
import PriceMovementShimmer from './shimmer/price-movement-shimmer';

//Interface for Price Movement Component
interface IPriceMovement {
  activeShimmer?: boolean;
  inrMovementPriceStyle?: TextStyle;
  isComingFromHeader?: boolean;
  isDirectionRow: boolean;
  isPriceMovementIncreased: boolean | null;
  isPriceMovePercentageIncreased: boolean | null;
  movementSize: number;
  movementLineHeight?: number;
  priceMovement: number;
  priceMovementInPercentage: string;
  showOnlyPercentage?: boolean;
  showTotalAmount?: boolean;
  totalAmount?: number;
  totalAmountSize?: number;
}

//Renders Price Movement Component
export const PriceMovementCard: React.FC<IPriceMovement> = (props: IPriceMovement) => {
  const {
    activeShimmer,
    inrMovementPriceStyle,
    isComingFromHeader,
    isDirectionRow,
    isPriceMovementIncreased,
    isPriceMovePercentageIncreased,
    movementSize,
    movementLineHeight,
    priceMovement,
    priceMovementInPercentage,
    showOnlyPercentage,
    showTotalAmount,
    totalAmount,
    totalAmountSize,
  } = props;

  const {
    percentageTextStyle,
    percentContainerStyle,
    totalAmountContainerStyle,
    totalAmountFontStyle,
    totalAmountRupeeStyle,
    upDownIconBigStyle,
    upDownIconSmallStyle,
  } = styles;

  let amountStyle = {
    fontSize: totalAmountSize,
    color: isPriceMovementIncreased ? AppColors.liveGreenColor : AppColors.primary,
  };

  let amountFontStyle = {
    fontSize: totalAmountSize,
    color: AppColors.tertiary,
  };

  let priceMovementFontStyle = {
    fontSize: movementSize,
    lineHeight: movementLineHeight ? movementLineHeight : movementSize + 4,
    color: isPriceMovementIncreased ? AppColors.liveGreenColor : AppColors.palette.darkPinkColor,
  };

  let iconStyle = {
    marginHorizontal: isDirectionRow && !isComingFromHeader ? 8 : 2,
  };

  let amount = totalAmount || totalAmount === 0 ? `${totalAmount?.toFixed(2)}` : '';
  const priceMovementSymbol = isPriceMovePercentageIncreased ? SYMBOLS.PROFIT : '';
  const priceMovementText = showOnlyPercentage
    ? `${priceMovementSymbol}${priceMovementInPercentage}${SYMBOLS.PERCENT}`
    : `${priceMovement.toFixed(2)} (${`${priceMovementSymbol}${priceMovementInPercentage}${SYMBOLS.PERCENT})`}`;
  const upDownIconImage = isPriceMovementIncreased ? ImageConstants.UP_ARROW_ICON : ImageConstants.DOWN_ARROW_ICON;
  const totalAmountStyle = isDirectionRow ? amountStyle : amountFontStyle;
  const totalAmountBottomStyle = isDirectionRow ? 0 : 8;
  const containerStyle = isDirectionRow ? styles.flexDirectionRowStyle : styles.flexDirectionColumnStyle;
  const movementStyle = isDirectionRow ? upDownIconSmallStyle : upDownIconBigStyle;

  if (activeShimmer) {
    return <PriceMovementShimmer isDirectionRow={isDirectionRow} />;
  }
  return (
    <View style={[containerStyle]}>
      {showTotalAmount && (
        <View style={totalAmountContainerStyle}>
          <Text style={[totalAmountFontStyle, totalAmountStyle, totalAmountRupeeStyle, inrMovementPriceStyle]}>
            {SYMBOLS.RUPEES}
          </Text>
          <Text style={[totalAmountStyle, totalAmountFontStyle, inrMovementPriceStyle, { marginBottom: totalAmountBottomStyle }]}>
            {amount}
          </Text>
        </View>
      )}
      <View style={percentContainerStyle}>
        <Image source={upDownIconImage} resizeMode="stretch" style={[iconStyle, movementStyle]} />
        <Text style={[percentageTextStyle, priceMovementFontStyle, inrMovementPriceStyle]}>{priceMovementText}</Text>
      </View>
    </View>
  );
};

PriceMovementCard.defaultProps = {
  activeShimmer: false,
  inrMovementPriceStyle: {},
  isComingFromHeader: false,
  isDirectionRow: false,
  isPriceMovementIncreased: null,
  isPriceMovePercentageIncreased: null,
  movementSize: 0,
  priceMovement: 0,
  priceMovementInPercentage: '0',
  showOnlyPercentage: false,
  showTotalAmount: true,
  totalAmount: 0,
  totalAmountSize: 0,
};
