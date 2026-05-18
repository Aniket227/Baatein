import { StyleSheet, View } from 'react-native';
import FastImage from '@d11/react-native-fast-image';
import BackgroundTimer from 'react-native-background-timer';

import { ImageConstants } from '../../../../constants/image-constants';
import React, { useEffect, useMemo, useState } from 'react';
import { TokenColours } from './cell';
import { rearrangeTokens } from '../../utility';
import { useSelector } from 'react-redux';
import LudoSubscriptionManager from '../../ludo-firebase-subscribers-manger';
import { BG_COLOR } from '../../constants/constants';
import SoundManagerClass, { CricLudoSounds } from '../../ludo-sound-manager';
import { SCREEN_HEIGHT } from '../../../../components/constants/Constants';
import { RootState } from '../../../../store';
import TournamentLudoSubscriptionManager from '../../tournament-ludo-firebase-subscribers-manager';

interface ICricLudoUserHome {
  widespread: boolean
  aspectRatio: number;
  tokens?: TokenColours[];
}

interface ITokenStyles {
  left: number;
  top: number;
  position: 'absolute';
}

interface ITokenAvatarProps {
  style: ITokenStyles;
  tokenType: string;
  index: number;
}

const TokenAvatar: React.FC<ITokenAvatarProps> = ({ style, tokenType, index }) => {
  const currentTurn = useSelector((state: RootState) => state.ludo.currentTurn)
  const myColour = useSelector((state: RootState) => state.ludo.bottom?.colour)
  const diceValue = useSelector((state: RootState) => state.ludo.diceValue)
  const contest = useSelector((state: RootState) => state.ludo?.contest)
  const diceRollStatus = useSelector((state: RootState) => state.ludo?.diceRollStatus)
  const myAuthId = useSelector((state: RootState) => state.user?.authUid)

  const { isTournament } = contest

  const isMyTurn = myAuthId === currentTurn

  const [flashToken, setFlashing] = useState(false)
  useEffect(() => {
    SoundManagerClass.getInstance().playSound(CricLudoSounds.token_move)
  }, [])

  useEffect(() => {
    if(isTournament && isMyTurn && diceRollStatus === 'DICE_ROLLED' && myColour === tokenType){
      BackgroundTimer.setTimeout(() => {
        setFlashing(!flashToken)
      }, 300);
    }else if (!isTournament && isMyTurn && diceValue && myColour === tokenType) {
      BackgroundTimer.setTimeout(() => {
        setFlashing(!flashToken)
      }, 300);
    }
    else {
      setFlashing(false)
    }
  }, [isMyTurn, myColour, diceValue, flashToken, diceRollStatus])
  const getImageSource = (type: string) => {
    switch (type) {
      case TokenColours.BLUE:
        return ImageConstants.CLASSIC_BLUE_PEG_ICON;
      case TokenColours.GREEN:
        return ImageConstants.CLASSIC_GREEN_PEG_ICON;
      case TokenColours.RED:
        return ImageConstants.CLASSIC_RED_PEG_ICON;
      case TokenColours.YELLOW:
        return ImageConstants.CLASSIC_YELLOW_PEG_ICON;
    }
  };

  const dynamicBorderStyle = useMemo(() => {
    return {
      aspectRatio: 0.65,
      borderColor: BG_COLOR[tokenType as keyof typeof BG_COLOR],
      borderWidth: flashToken ? 1.5 : 0,
      borderRadius: SCREEN_HEIGHT * 0.02
    };
  }, [tokenType, flashToken]);

  const memoizedFastImageStyle = useMemo(() => {
    return [style, dynamicBorderStyle];
  }, [style, dynamicBorderStyle]);

  return (
    <FastImage
      source={getImageSource(tokenType)}
      resizeMode='stretch'
      style={memoizedFastImageStyle}
    />
  );
};

const ClassicTokenCellGroup: React.FC<ICricLudoUserHome> = props => {

  const {
    aspectRatio,
    widespread = false,
    tokens = []
  } = props;

  const isTallCell = aspectRatio >= 1
  const groupedTokens = useMemo(() => rearrangeTokens(tokens), [tokens]);
  const memoizedTokenGroupContainerStyle = useMemo(() => {
    return [styles.tokenGroupContainer, { width: widespread ? '100%' : styles.tokenGroupContainer.width }];
  }, [widespread]);

  return <View style={memoizedTokenGroupContainerStyle}>
    {
      groupedTokens.map((token, index) => (
        <TokenAvatar key={'TokenAvatar small' + index} style={getStyles(index, groupedTokens.length, isTallCell, aspectRatio)} tokenType={token} index={index} />
      ))
    }
  </View>
};

const getStyles = (index: number, totalTokens: number, isTallCell: boolean, aspectRatio: number): ITokenStyles => {

  const row = Math.floor(index / 2);
  const isFirstInRow = index % 2 === 0;

  const tokenDimentions = {
      height: isTallCell
        ? '110%'
        : '130%'
    }


  let rowPosition = totalTokens === 1
    ? { alignSelf: 'center' }
    : isFirstInRow
      ? { left: '5%' }
      : isTallCell ? { right: '5%' } : {right: "10%"}


    let topUnit = isTallCell
      ? totalTokens <= 2
        ? 20 * aspectRatio * (1 - row)
        : 24 * row
      : totalTokens <= 2
        ? 20 * (1 -row)
        :  24 * row

  return {
    ...rowPosition,
    bottom: `${topUnit}%`,
    ...tokenDimentions,
    position: 'absolute',
    zIndex: (1-index)
  };
};

const styles = StyleSheet.create({
  tokenGroupContainer: {
    width: '82%',
    height: '100%',
    position: 'absolute',
    zIndex: +1,
    alignSelf: 'flex-start',
  }
});

export default ClassicTokenCellGroup;