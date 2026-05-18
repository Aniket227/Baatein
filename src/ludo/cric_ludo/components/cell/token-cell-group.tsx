import { StyleSheet, View } from 'react-native';
import { ImageConstants } from '../../../../constants/image-constants';
import React, {useMemo} from 'react';
import { TokenColours } from './cell';
import { rearrangeTokens } from '../../utility';
import { useSelector } from 'react-redux';
import { RootState } from '../../../../store';
import LottieView from 'lottie-react-native';
import { AppColors } from '../../../../theme/colors';
import { FONT_WEIGHT, Typography } from '../../../../theme/typography';
import TokenAvatar from './TokenAvatar';

interface ICricLudoUserHome {
  widespread: boolean
  aspectRatio: number;
  tokens?: TokenColours[];
  showPointerAnimation?: boolean;
  tokenScore?: [];
  showTokenScore?: boolean;
  setShowTokenScore?: (showTokenScore: boolean) => void;
}

interface ITokenStyles {
  left?: number;
  right?: number;
  top?: number;
  position: 'absolute';
}


const TokenCellGroup: React.FC<ICricLudoUserHome> = props => {

  const {
    aspectRatio,
    widespread = false,
    tokens = [],
    showPointerAnimation = false,
    tokenScore = [],
    showTokenScore = false,
    setShowTokenScore = () => {}
  } = props;
  const isTallCell = aspectRatio >= 1
  const groupedTokens = useMemo(() => rearrangeTokens(tokens), [tokens]);
  const currentTurn = useSelector((state: RootState) => state.ludo.currentTurn)
  const memoizedTokenGroupContainerStyle = useMemo(() => {
    return [styles.tokenGroupContainer, styles.tokenCellContainer];
  }, [widespread]);

  const tokenStylesList = useMemo(() => {
    return groupedTokens.map((_, index) =>
      getStyles(index, groupedTokens.length, isTallCell, aspectRatio)
    );
  }, [groupedTokens.length, isTallCell, aspectRatio]);

  return <View style={memoizedTokenGroupContainerStyle}>
    {tokenStylesList.map((style, index) => (
      <TokenAvatar
        numberOfTokens={tokenStylesList?.length} 
        key={'TokenAvatar small' + index}
        style={style}
        tokenType={groupedTokens[index]}
        index={index}
        tokenScore={tokenScore[index]}
        showTokenScore={showTokenScore}
        setShowTokenScore={setShowTokenScore}
      />
    ))}
     {showPointerAnimation && !currentTurn ?
        <View style={styles.container}>
          <LottieView key={'ludoMM'} style={styles.loader} source={ImageConstants.TOURNEY_POINTER} autoPlay />
        </View>
    : null}
  </View>
};

const getStyles = (index: number, totalTokens: number, isTallCell: boolean, aspectRatio: number): ITokenStyles => {

  const row = Math.floor(index / 2);
  const isFirstInRow = index % 2 === 0;

  const tokenDimentions = isTallCell
    ? {
      width: totalTokens === 1
        ? '95%'
        : '70%'
    }
    : {
      height: totalTokens === 1
        ? '95%'
        : '70%'
    }


  let rowPosition = totalTokens === 1
    ? { alignSelf: 'center' }
    : isFirstInRow
      ? { left: '5%' }
      : { right: '10%' }


  let topUnit = isTallCell
    ? totalTokens <= 2
      ? 24 * aspectRatio * row
      : totalTokens <= 4
        ? 24 * aspectRatio * row
        : totalTokens <= 6
          ? 14 * aspectRatio * row
          : totalTokens <= 8
            ? 10 * aspectRatio * row
            : 0
    : totalTokens <= 2
      ? 24 * row
      : totalTokens <= 4
        ? 24 * row
        : totalTokens <= 6
          ? 14 * row
          : totalTokens <= 8
            ? 10 * row
            : 0

  return {
    ...rowPosition,
    top: `${topUnit}%`,
    ...tokenDimentions,
    position: 'absolute',
    zIndex: -1
  };
};

const styles = StyleSheet.create({
  tokenGroupContainer: {
    width: '82%',
    height: '100%',
    position: 'absolute',
    zIndex: -1,
    alignSelf: 'flex-start'
  },
  container: {position: 'absolute', height: 40, width: 40, left: "60%", overflow: 'visible'},
  loader: {
    width: '100%',
    height: "100%",
  },
  tokenScoreStyle: {color: AppColors.palette.whiteColor, fontSize: 10, fontWeight: FONT_WEIGHT.BOLD, fontFamily: Typography.interExtraBold},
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
    aspectRatio: 1,
    borderRadius: 100,
  },
  tokenCellContainer: {
    width: '100%',
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    height: "100%"
  }
});

export default TokenCellGroup;