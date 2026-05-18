import React, { useCallback, useEffect, useMemo, useRef } from 'react';
import { Text, View, StyleSheet } from 'react-native';
import Animated from 'react-native-reanimated';
import { useSelector } from 'react-redux';
import BackgroundTimer from 'react-native-background-timer';
import { useFlashingBorder } from '../../constants/customHooks/useFlashingBorder';
import { TokenColours } from './cell';
import { RootState } from '../../../../store';
import { BG_COLOR } from '../../constants/constants';
import { AppColors } from '../../../../theme/colors';
import { FONT_WEIGHT, Typography } from '../../../../theme/typography';
import { ImageConstants } from '../../../../constants/image-constants';

interface ITokenStyles {
  left?: number;
  right?: number;
  top?: number;
  position: 'absolute';
}

interface ITokenAvatarProps {
  style: ITokenStyles;
  tokenType: string;
  index: number;
  tokenScore?: number;
  showTokenScore?: boolean;
  setShowTokenScore?: (showTokenScore: boolean) => void;
  numberOfTokens: number 
}

const TokenAvatarComponent: React.FC<ITokenAvatarProps> = ({
  style,
  tokenType,
  index,
  tokenScore = 0,
  showTokenScore = false,
  numberOfTokens,
  setShowTokenScore = () => {},
}) => {
  const currentTurn = useSelector((state: RootState) => state.ludo.currentTurn);
  const myColour = useSelector((state: RootState) => state.ludo.bottom?.colour);
  const diceValue = useSelector((state: RootState) => state.ludo.diceValue);
  const contest = useSelector((state: RootState) => state.ludo?.contest);
  const diceRollStatus = useSelector((state: RootState) => state.ludo?.diceRollStatus);
  const myAuthId = useSelector((state: RootState) => state.user?.authUid);

  const isTournament = contest?.isTournament ?? false;
  const isMyTurn = myAuthId === currentTurn;

  const scoreTimer = useRef<any>(null);

  const borderStyle = useFlashingBorder({
    isMyTurn,
    isTournament,
    myColour,
    tokenType,
    diceValue,
    diceRollStatus,
    BG_COLOR,
    numberOfTokens
  });

  useEffect(() => {
    if (isTournament && showTokenScore) {
      scoreTimer.current = BackgroundTimer.setTimeout(() => {
        setShowTokenScore(false);
      }, 2000);
    }
    return () => {
      BackgroundTimer.clearTimeout(scoreTimer.current);
    };
  }, [isTournament, showTokenScore]);


  const getImageSource = useCallback((type: string) => {
    switch (type) {
      case TokenColours.BLUE:
        return ImageConstants.CL_BLUE_TOKEN_ICON;
      case TokenColours.GREEN:
        return ImageConstants.CL_GREEN_TOKEN_ICON;
      case TokenColours.RED:
        return ImageConstants.CL_RED_TOKEN_ICON;
      case TokenColours.YELLOW:
        return ImageConstants.CL_YELLOW_TOKEN_ICON;
    }
  }, []);

  const memoizedFastImageStyle = useMemo(() => {
    return [style, styles.tokenImage];
  }, [style]);

  const tokenColorStyle = useMemo(() => {
    return {
      backgroundColor: BG_COLOR[tokenType as keyof typeof BG_COLOR],
      borderColor: '#000000',
    };
  }, [tokenType]);

  const tokenContainerStyle = useMemo(
    () => [style, styles.tokenScoreContainer, tokenColorStyle],
    [style, tokenColorStyle]
  );

  return showTokenScore && tokenType !== TokenColours.YELLOW ? (
    <View style={tokenContainerStyle}>
      <Text style={styles.tokenScoreStyle}>{tokenScore}</Text>
    </View>
  ) : (
    <Animated.View
      style={[
        borderStyle,
      ]}
    >
      <Animated.Image source={getImageSource(tokenType)} resizeMode="stretch" style={memoizedFastImageStyle} />
    </Animated.View>
  );
};

const TokenAvatar = React.memo(TokenAvatarComponent);

export default TokenAvatar;

const styles = StyleSheet.create({
  tokenScoreStyle: {
    color: AppColors.palette.whiteColor,
    fontSize: 10,
    fontWeight: FONT_WEIGHT.BOLD,
    fontFamily: Typography.interExtraBold,
  },
  tokenScoreContainer: {
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 1,
    marginLeft: 1,
    aspectRatio: 1,
    borderWidth: 1.5,
    borderRadius: 100,
  },
  tokenImage: {
    width:"100%",
    height:"100%",
    borderRadius: 100,
  },
});
