import { Image, InteractionManager, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import React, { forwardRef, useEffect, useImperativeHandle, useMemo, useRef, useState } from 'react';
import FastImage from '@d11/react-native-fast-image';
import database from '@react-native-firebase/database';
import TokenCellGroup from '../../components/cell/token-cell-group';
import { ImageConstants } from '../../../../constants/image-constants';
import { CellType, HOME_ARROW, HOME_CELL_COLOR, PlayersPosition } from '../../constants/constants';
import { CellsManager } from '../../cric-ludo-gameplay-scene/ludo-cells-manager';
import { LudoBoardType } from '../../cric-ludo-gameplay-scene/cric-ludo-matchmaking-screen';
import { checkSpecialCell, getCellName } from '../../utility';
import { useDispatch, useSelector } from 'react-redux';
import { SpecialCells, Token_Game_State } from '../../../../ludo/redux/actions/ludo-game/ludo-actions-types';
import SoundManager, { CricLudoSounds } from '../../ludo-sound-manager';
import ClassicTokenCellGroup from '../../components/cell/classic-token-cell-group';
import { RootState } from '../../../../store';
import { buyStarsLogService, CL_EVENT_KEY, CLICK_EVENT, EVENT_KEY } from '../../../../services/analyticsService';
import TournamentLudoSubscriptionManager from '../../tournament-ludo-firebase-subscribers-manager';
import { isEmpty } from 'lodash';
// import Bugsnag from '@bugsnag/react-native';

interface ICricLudoUserHome {
  boardType: LudoBoardType;
  cellType: CellType;
  index: number;
  positionNumber: number;
  positionColor?: boolean | string;
  isSmallCells?: boolean;
  cellValue?: number | null;
  isSpecialCell: boolean;
  cellName: string;
  isStar?: boolean;
  isWicket?: boolean;
  myTokenColor: string;
  showArrow: boolean | string;
}

const TokenNameSeparator = '__';

const TourneyCell: React.FC<ICricLudoUserHome> = forwardRef((props, ref) => {
  const {
    cellType,
    boardType,
    index,
    positionNumber,
    positionColor = false,
    isSmallCells,
    myTokenColor
  } = props;

  const dispatch = useDispatch()

  const myTokenNumbersRef = useRef<Array<number>>([]);
  const specialCells = useSelector((state: RootState) => state.ludo.specialCells);
  const isClassicLudo: boolean = useSelector((state: RootState) => state.ludo.isClassicLudo);
  const currentTurn = useSelector((state: RootState) => state.ludo.currentTurn)
  const currentRound = useSelector((state: RootState) => state.ludo.currentRound)
  const gameId = useSelector((state: RootState) => state.ludo.gameId)
  const move = useSelector((state: RootState) => state.ludo[PlayersPosition.bottom]?.move)
  const diceRollStatus = useSelector((state: RootState) => state.ludo?.diceRollStatus)
  const turnEpochTimeLimit = useSelector((state: RootState) => state.ludo[PlayersPosition.bottom]?.turnEpochTimeLimit || 0)
  const myAuthId = useSelector((state: RootState) => state.user?.authUid)
  const lowerUsertokens = useSelector((state: RootState) => state.ludo[PlayersPosition.bottom]?.tokens)

  const [showPointerAnimation, setShowPointerAnimation] = useState(false);

  const [showTokenScore, setShowTokenScore] = useState<boolean>(false)

  const contest = useSelector((state: RootState) => state.ludo.contest)

  useEffect(() => {
      if(currentTurn && currentRound > 0){
        setShowPointerAnimation(false)
      }
  }, [currentTurn, currentRound])


  let {
    cellName,
    isSpecialCell,
    isWicket,
    isStar,
    specialType: cellValue,
    showArrow,
    showHomeCellColor = false } = getCellDetails(boardType,
      cellType,
      index,
      positionNumber,
      positionColor,
      specialCells,
      positionColor)

  const onCellPressed = () => {
    const timeAvailableInSeconds = Math.floor((turnEpochTimeLimit - database().getServerTime().getTime()) / 1000)
    try {
      if(myTokenNumbersRef.current?.length === 0){
        setShowTokenScore(true)
      }
      if(myTurn && myTokenNumbersRef.current?.length > 0 && diceRollStatus === 'DICE_ROLLED'){
        let currenToken = lowerUsertokens?.[myTokenNumbersRef.current[0] - 1] || null
        if(currenToken && currenToken?.state === Token_Game_State.OUT){
          CellsManager.getInstance().removeTokenFromBoard(myAuthId, (myTokenNumbersRef.current[0] - 1).toString(), cellName, myTokenColor)
        }else{
          TournamentLudoSubscriptionManager.getInstance().moveToken(
            myTokenNumbersRef.current[0],
          );
        }
        buyStarsLogService(CLICK_EVENT, {
          [EVENT_KEY.PAGE_NAME_KEY]: 'Ludo Gameplay Screen',
          diceRollStatus: diceRollStatus,
          tokensOnBoard: myTokenNumbersRef.current?.length,
          [CL_EVENT_KEY.LUDO_CLICK_EVENT]: CL_EVENT_KEY.TOKEN_CLICK_KEY,
          [CL_EVENT_KEY.TOKEN_NAME_KEY]: cellName,
          [CL_EVENT_KEY.LUDO_TURN_KEY]: myTurn,
          [CL_EVENT_KEY.GAME_ID]: gameId,
          [CL_EVENT_KEY.TIME_LEFT]: timeAvailableInSeconds,
          [CL_EVENT_KEY.PRESS_ACCEPTED]: (myTurn && myTokenNumbersRef.current?.length > 0 && diceRollStatus === 'DICE_ROLLED'),
          [EVENT_KEY.STATE]: currenToken ? currenToken?.state : "",
          currentRound: currentRound,
        });
      }
    }
    catch (err) {
      buyStarsLogService(CLICK_EVENT, {
        [EVENT_KEY.PAGE_NAME_KEY]: 'Ludo Gameplay Screen',
        reason: 'Error Occured',
        error: JSON.stringify(err),
        diceRollStatus: diceRollStatus,
        tokensOnBoard: myTokenNumbersRef.current?.length,
        [CL_EVENT_KEY.LUDO_CLICK_EVENT]: CL_EVENT_KEY.TOKEN_CLICK_KEY,
        [CL_EVENT_KEY.TOKEN_NAME_KEY]: cellName,
        [CL_EVENT_KEY.LUDO_TURN_KEY]: myTurn,
        [CL_EVENT_KEY.GAME_ID]: gameId,
        [CL_EVENT_KEY.TIME_LEFT]: timeAvailableInSeconds,
        [CL_EVENT_KEY.PRESS_ACCEPTED]: (myTurn && myTokenNumbersRef.current?.length > 0 && diceRollStatus === 'DICE_ROLLED'),
        currentRound: currentRound,
      });
      // Bugsnag.notify(err)
    }
  };

  useEffect(() => () => {
    delete CellsManager.getInstance().cellRefsManger[cellName]
  }, []);

  const [tokens, updateTokens] = useState<string | undefined>('');
  const [tokensWithScore, updateTokensWithScore] = useState<string | undefined>('');
  const cellRef = useRef<View>(null);
  useImperativeHandle(ref, () => ({
    getCellName: () => cellName,
    add: (color: TokenColours, tokenNumber: number, isLast = false, tokenScore: number) => {
      if (myTokenColor === color) {
        myTokenNumbersRef.current?.push(tokenNumber);
      }
      updateTokens(prev => {
        const currentTokens =
          prev && prev.trim() !== '' ? prev.split(TokenNameSeparator) : [];
        const updatedTokens = [...currentTokens, color].join(
          TokenNameSeparator,
        );
        return updatedTokens;
      });
      if(isEmpty(tokensWithScore)){
        updateTokensWithScore(prev => {
          const currentTokensScore =
          color !== TokenColours.YELLOW &&  tokenScore && tokenScore >= 0 && prev && prev.trim() !== '' ? prev.split(TokenNameSeparator) : [];
          const updatedTokensScore = [...currentTokensScore, tokenScore].join(
            TokenNameSeparator,
          );
          return updatedTokensScore;
        })
      }
      if(contest?.isTournament && 
        color !== TokenColours.YELLOW && 
        cellName.startsWith('Main_') &&
        parseInt(cellName.split('_')[1]) >= 23 &&
        parseInt(cellName.split('_')[1]) <= 31 &&
        tokenScore > 0
      ){
          setShowPointerAnimation(true)
        }
      if (isLast && cellValue === 6) {
        SoundManager.getInstance().playSound(CricLudoSounds.six)
      }
    },
    remove: (color: TokenColours, tokenNumber: number, isLast = false) => {
      if (myTokenColor === color) {
        const myTokenNumbersPresent: Array<number> = myTokenNumbersRef.current;
        myTokenNumbersPresent.splice(
          myTokenNumbersPresent.indexOf(tokenNumber),
          1,
        );
      }
      updateTokens(prev => {
        const currentTokens =
          prev && prev.trim() !== '' ? prev.split(TokenNameSeparator) : [];
        let tokenRemoved = false;

        const updatedTokens = currentTokens.filter(token => {
          if (!tokenRemoved && token === color) {
            tokenRemoved = true;
            return false;
          } else {
            return true;
          }
        });
        return updatedTokens.length
          ? updatedTokens.join(TokenNameSeparator)
          : undefined;
      });
    },
  }));


  useEffect(() => {
    const task = InteractionManager.runAfterInteractions(() => {
      setTimeout(() => {
        if (cellRef.current) {
          cellRef.current.measureInWindow((x, y, width, height) => {
            if (!isNaN(x) && !isNaN(y)) {
              const cellName = getCellName(boardType, cellType, index, positionNumber);
              CellsManager.getInstance().setCellPosition(cellName, {
                x: x + ((width / 2) - 10),
                y: y + ((height / 2) - 10),
              });
            }
          });
        }
      }, 500);
    })

    return () => task.cancel();
  }, []);

  const tallCellAspectRatio = useRef(1)
  const cellOnLayout = ({ nativeEvent: { layout } }: any) => {
    const { width, height } = layout || {}
    tallCellAspectRatio.current = height / width
  }

  const homeArrow = !!showArrow
    ? <Image source={ImageConstants[HOME_ARROW[showArrow]]} style={[styles.arrowStyle, myTokenColor === showArrow ? styles.bottomArrow : styles.topArrow]} />
    : null

  const tokenAvatars = tokens?.split(TokenNameSeparator).filter(t => t)
  const tokenWithScores = tokensWithScore?.split(TokenNameSeparator).filter(t => t)
  const hasTokens = tokenAvatars && tokenAvatars.length > 0
  const myTurn = myAuthId === currentTurn

  const containerStyle = useMemo(() => {
    return [
      isSmallCells ? styles.rectangleView : styles.bigRectangleView,
      showHomeCellColor !== false ? { backgroundColor: HOME_CELL_COLOR[showHomeCellColor], borderRadius: 4 } : {},
      hasTokens ? styles.smallCellsTokenGroupContainer : styles.smallCellsWithoutTokenContainer,
    ];
  }, [isSmallCells, showHomeCellColor, hasTokens]);

  const touchableStyle = useMemo(() => {
    return [
      isSmallCells ? styles.tokenContainer : styles.tokenContainerBig,
      !cellValue ? styles.tokenContainerFullHeight : {},
    ];
  }, [isSmallCells, cellValue]);

  const specialContainerStyle = useMemo(() => {
    if (isStar && !showHomeCellColor) {
      return [styles.specialContainer, { backgroundColor: '#B7B7B7', zIndex: -1000, borderRadius: 5 }];
    }
    return [styles.specialContainer, { zIndex: -1000 }];
  }, [isStar, showHomeCellColor]);

  const textStyle = useMemo(() => {
    return [
      hasTokens ? styles.smallCellText : styles.bigCellText,
      tokenAvatars?.length > 1 ? styles.textAdjust : null,
    ];
  }, [hasTokens, tokenAvatars]);

  const getImageUri = useMemo(() => {
    return (isStar
      ? ImageConstants.CL_STAR_ICON
      : ImageConstants.CL_CELL_WICKET_ICON)
  }, [isStar])

  return (
    <View
      ref={cellRef}
      onLayout={cellOnLayout}
      style={containerStyle}>
      {hasTokens
        ? (
          <TouchableOpacity
            hitSlop={myTokenNumbersRef.current?.length ? 5 : 0}
            style={touchableStyle}
            onPress={onCellPressed}
          >
            {isClassicLudo ?
              <ClassicTokenCellGroup
                widespread={true}
                aspectRatio={tallCellAspectRatio.current}
                tokens={tokenAvatars}
              />
              :
              <TokenCellGroup
                widespread={!cellValue}
                aspectRatio={tallCellAspectRatio.current}
                tokens={tokenAvatars}
                showPointerAnimation={showPointerAnimation}
                tokenScore={tokenWithScores}
                showTokenScore={showTokenScore}
                setShowTokenScore={setShowTokenScore}
              />
            }
          </TouchableOpacity>
        )
        : null
      }
      {isSpecialCell ? (
        isWicket || isStar ? (
          <View
            style={specialContainerStyle}>
            <FastImage
              resizeMode="contain"
              source={getImageUri}
              style={isStar ? styles.starIconStyle : styles.trophyIconStyle}
            />
          </View>
        )
          : (
            <Text
              style={textStyle}>
              {cellValue}
            </Text>
          )
      )
        : null
      }
      {homeArrow}
    </View>
  )
});

function getCellDetails(
  boardType: LudoBoardType,
  cellType: CellType,
  index: number,
  lowerUserStartPositionNumber: number,
  positionColor: string,
  specialCells: SpecialCells,
  myTokenColor: string) {
  const cellName = getCellName(boardType, cellType, index, lowerUserStartPositionNumber);

  const { isSpecialCell, isWicket, isStar, specialType } = checkSpecialCell(cellName, specialCells);
  const showHomeCellColor = myTokenColor && (cellName.includes('Home') ||
    cellName === 'Main_2' ||
    cellName === 'Main_18')
    ? myTokenColor
    : false;

  const showArrow =
    cellName === 'Home_1_1' || cellName === 'Home_2_1'
      ? positionColor
      : false;

  return {
    cellName,
    isSpecialCell,
    isWicket,
    isStar,
    specialType,
    showArrow,
    showHomeCellColor
  };
}


const styles = StyleSheet.create({
  rectangleView: {
    borderRadius: 5,
    backgroundColor: '#fff',
    width: '31%',
    height: '15%',
    margin: '1%'
  },
  bigRectangleView: {
    backgroundColor: '#fff',
    width: '99%',
    height: '31%',
    borderRadius: 5,
    margin: '1%'
  },
  arrowStyle: { position: 'absolute', height: 20, width: 7 },
  bottomArrow: {
    top: '50%',
    right: '10%',
    transform: [{ rotateZ: '180deg' }],
  },
  topArrow: {
    top: '-50%',
    right: '10%',
  },
  cellText: {
    fontSize: 10,
    fontFamily: 'Anton-Regular',
    color: '#1a314d',
  },
  absolutCellText: {
    fontSize: 8,
    fontFamily: 'Anton-Regular',
    color: '#1a314d',
    paddingRight: 1.5,
  },
  bigCellText: {
    fontSize: 12,
    fontFamily: 'Anton-Regular',

    color: '#1a314d',
  },
  smallCellText: {
    fontSize: 10,
    fontFamily: 'Anton-Regular',
    color: '#1a314d',
    paddingRight: 1.5
  },
  textAdjust: {
    marginBottom: -2,
  },
  smallCellsWithoutTokenContainer: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  smallCellsTokenGroupContainer: {
    justifyContent: 'flex-end',
    alignItems: 'flex-end',
  },
  specialContainer: {
    width: '100%',
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: -1
  },
  trophyIconStyle: {
    height: '70%',
    width: '40%',
  },
  starIconStyle: {
    height: '90%',
    aspectRatio: 1
    // zIndex: -2000
  },
  tokenContainer: {
    position: 'absolute',
    width: '100%',
    height: '80%',
    top: 0,
    zIndex: 1
  },
  tokenContainerBig: {
    position: 'absolute',
    width: '100%',
    height: '60%',
    top: 0,
    zIndex: 1
  },
  tokenContainerFullHeight: {
    height: '100%',
  }
});

export default TourneyCell;

export enum TokenColours {
  RED = 'RED',
  BLUE = 'BLUE',
  GREEN = 'GREEN',
  YELLOW = 'YELLOW',
}