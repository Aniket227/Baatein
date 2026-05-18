import database from '@react-native-firebase/database';
import React, { forwardRef, useEffect, useImperativeHandle, useRef, useState } from 'react';
import { Alert, Dimensions, Image, InteractionManager, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import FastImage from '@d11/react-native-fast-image';
import { useDispatch, useSelector } from 'react-redux';
import { ImageConstants } from '../../../../constants/image-constants';
import { SpecialCells, Token_Game_State } from '../../../../ludo/redux/actions/ludo-game/ludo-actions-types';
import { RootState } from '../../../../store';
import { buyStarsLogService, CL_EVENT_KEY, CLICK_EVENT, EVENT_KEY } from '../../../../services/analyticsService';
import { palette } from '../../../../theme/palette';
import { CellType, HOME_ARROW, HOME_CELL_COLOR, PlayersPosition } from '../../constants/constants';
import { LudoBoardType } from '../../cric-ludo-gameplay-scene/cric-ludo-matchmaking-screen';
import { CellsManager } from '../../cric-ludo-gameplay-scene/ludo-cells-manager';
import LudoSubscriptionManager from '../../ludo-firebase-subscribers-manger';
import SoundManager, { CricLudoSounds } from '../../ludo-sound-manager';
import { checkSpecialCell, getCellName } from '../../utility';
import ClassicTokenCellGroup from './classic-token-cell-group';
import TokenCellGroup from './token-cell-group';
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

const Cell: React.FC<ICricLudoUserHome> = forwardRef((props, ref) => {
  const {
    cellType,
    boardType,
    index,
    positionNumber,
    positionColor = false,
    isSmallCells,
    myTokenColor
  } = props;

  const myTokenNumbersRef = useRef<Array<number>>([]);
  const specialCells = useSelector((state: RootState) => state.ludo.specialCells);
  const isClassicLudo: boolean = useSelector((state: RootState) => state.ludo.isClassicLudo);
  const currentTurn = useSelector((state: RootState) => state.ludo.currentTurn)
  const currentRound = useSelector((state: RootState) => state.ludo.currentRound)
  const gameId = useSelector((state: RootState) => state.ludo.gameId)
  const diceValue = useSelector((state: RootState) => state.ludo.diceValue)
  const move = useSelector((state: RootState) => state.ludo[PlayersPosition.bottom]?.move)
  const turnEpochTimeLimit = useSelector((state: RootState) => state.ludo[PlayersPosition.bottom]?.turnEpochTimeLimit || 0)
  const lowerUsertokens = useSelector((state: RootState) => state.ludo[PlayersPosition.bottom]?.tokens)

  const myAuthId = useSelector((state: RootState) => state.user?.authUid)

  const contest = useSelector((state: RootState) => state.ludo.contest)
  const cellRef = useRef<View>(null);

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
    try {
      let currenToken = lowerUsertokens?.[myTokenNumbersRef.current[0] - 1] || null
      if (currenToken && currenToken?.state === Token_Game_State.OUT) {
        CellsManager.getInstance().removeTokenFromBoard(myAuthId, (myTokenNumbersRef.current[0] - 1).toString(), cellName, myTokenColor)
      } else if (myTokenNumbersRef.current?.length) {
        LudoSubscriptionManager.getInstance().moveToken(
          myTokenNumbersRef.current[0],
        );
      }
      const timeAvailableInSeconds = Math.floor((turnEpochTimeLimit - database().getServerTime().getTime()) / 1000)
      buyStarsLogService(CLICK_EVENT, {
        [EVENT_KEY.PAGE_NAME_KEY]: 'Ludo Gameplay Screen',
        [CL_EVENT_KEY.LUDO_CLICK_EVENT]: CL_EVENT_KEY.TOKEN_CLICK_KEY,
        [CL_EVENT_KEY.TOKEN_NAME_KEY]: cellName,
        [CL_EVENT_KEY.LUDO_TURN_KEY]: myTurn,
        [CL_EVENT_KEY.LUDO_MOVE_KEY]: move,
        [CL_EVENT_KEY.GAME_ID]: gameId,
        [CL_EVENT_KEY.TIME_LEFT]: timeAvailableInSeconds,
        [CL_EVENT_KEY.PRESS_ACCEPTED]: true,
        [EVENT_KEY.STATE]: currenToken ? currenToken?.state : "",
        currentRound: currentRound
      });
    }
    catch (err) {

    }
  };

  useEffect(() => () => {
    delete CellsManager.getInstance().cellRefsManger[cellName]
  }, []);

  const [tokens, updateTokens] = useState<string | undefined>('');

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

  const tallCellAspectRatio = useRef(1)
  const cellOnLayout = ({ nativeEvent: { layout } }: any) => {
    const { width, height } = layout || {}
    tallCellAspectRatio.current = height / width
  }

  useEffect(() => {
    const task = InteractionManager.runAfterInteractions(() => {
      setTimeout(() => {
        if (cellRef.current) {
          cellRef.current.measureInWindow((x, y, width, height ) => {
            if (!isNaN(x) && !isNaN(y)) {
              const cellName = getCellName(boardType, cellType, index, positionNumber);
              const tokenHalfWidth = (isClassicLudo ? 11 : styles.tokenHalfWidth.width)
              const tokenHalfHeight = (isClassicLudo ? 25 : styles.tokenHalfWidth.width)
              CellsManager.getInstance().setCellPosition(cellName, {
                x: x + ((width / 2) - tokenHalfWidth),
                y: y + ((height / 2) - tokenHalfHeight),
              });
            }
          });
        }
      }, 500);
    })

    return () => task.cancel();
  }, [isClassicLudo]);

  const homeArrow = !!showArrow
    ? <Image source={ImageConstants[HOME_ARROW[showArrow]]} style={[styles.arrowStyle, myTokenColor === showArrow ? styles.bottomArrow : styles.topArrow]} />
    : null

  const tokenAvatars = tokens?.split(TokenNameSeparator).filter(t => t)
  const hasTokens = tokenAvatars && tokenAvatars.length > 0
  const myTurn = myAuthId === currentTurn

  const logTokenPress = () => {
    try {
      const timeAvailableInSeconds = Math.floor((turnEpochTimeLimit - database().getServerTime().getTime()) / 1000)
      buyStarsLogService(CLICK_EVENT, {
        [EVENT_KEY.PAGE_NAME_KEY]: 'Ludo Gameplay Screen',
        [CL_EVENT_KEY.LUDO_CLICK_EVENT]: CL_EVENT_KEY.TOKEN_CLICK_KEY,
        [CL_EVENT_KEY.TOKEN_NAME_KEY]: cellName,
        [CL_EVENT_KEY.LUDO_TURN_KEY]: myTurn,
        [CL_EVENT_KEY.LUDO_MOVE_KEY]: move,
        [CL_EVENT_KEY.GAME_ID]: gameId,
        [CL_EVENT_KEY.TIME_LEFT]: timeAvailableInSeconds,
        currentRound: currentRound
      });
    }
    catch (err) {

    }
  }
  return (
    <View
      ref={cellRef}
      onLayout={cellOnLayout}
      style={[
        isSmallCells ? styles.rectangleView : styles.bigRectangleView,
        (typeof showHomeCellColor === 'string' && showHomeCellColor in HOME_CELL_COLOR) ? [styles.homeCellColor, { backgroundColor: HOME_CELL_COLOR[showHomeCellColor as keyof typeof HOME_CELL_COLOR] }] : null,
        hasTokens ? styles.smallCellsTokenGroupContainer : styles.smallCellsWithoutTokenContainer
      ]}>
      {hasTokens
        ? (
          <TouchableOpacity
            onPressIn={logTokenPress}
            hitSlop={myTokenNumbersRef.current?.length ? 5 : 0}
            disabled={(!contest?.isTournament && !!myTokenNumbersRef.current?.length && (!myTurn || move !== "DICE_ROLL" || !diceValue))}
            style={[
              isSmallCells ? styles.tokenContainer : styles.tokenContainerBig,
              !cellValue ? styles.tokenContainerFullHeight : {}
            ]}
            onPress={onCellPressed}
          >
            {isClassicLudo ?
              <ClassicTokenCellGroup
                widespread={true}
                aspectRatio={tallCellAspectRatio.current}
                tokens={tokenAvatars as TokenColours[]}
              />
              :
              <TokenCellGroup
                widespread={!cellValue}
                aspectRatio={tallCellAspectRatio.current}
                tokens={tokenAvatars as TokenColours[]}
              />
            }
          </TouchableOpacity>
        )
        : null
      }
      {isSpecialCell ? (
        isWicket || isStar ? (
          <View
            style={[
              styles.specialContainer,
              isStar && !showHomeCellColor ? [styles.specialStar, styles.specialZIndex] : styles.specialZIndex,
            ]}>
            <FastImage
              resizeMode="contain"
              source={
                isStar
                  ? ImageConstants.CL_STAR_ICON
                  : ImageConstants.CL_CELL_WICKET_ICON
              }
              style={isStar ? styles.starIconStyle : styles.trophyIconStyle}
            />
          </View>
        )
          : (
            <Text
              style={
                [
                  hasTokens
                    ? styles.smallCellText
                    : styles.bigCellText,
                  tokenAvatars?.length && tokenAvatars.length > 1
                    ? styles.textAdjust
                    : null
                ]
              }>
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
    backgroundColor: palette.whiteColor,
    width: '100%',
    height: '100%',
    margin: '1%'
  },
  bigRectangleView: {
    backgroundColor: palette.whiteColor,
    width: '99%',
    height: '31%',
    borderRadius: 5,
    margin: '1%'
  },
  homeCellColor: {
    borderRadius: 4,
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
    color: palette.ludoDarkBlueText,
  },
  absolutCellText: {
    fontSize: 8,
    fontFamily: 'Anton-Regular',
    color: palette.ludoDarkBlueText,
    paddingRight: 1.5,
  },
  bigCellText: {
    fontSize: 12,
    fontFamily: 'Anton-Regular',
    color: palette.ludoDarkBlueText,
  },
  smallCellText: {
    fontSize: 10,
    fontFamily: 'Anton-Regular',
    color: palette.ludoDarkBlueText,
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
  },
  specialStar: {
    backgroundColor: palette.lsDfaultPipName,
    borderRadius: 5,
  },
  specialZIndex: {
    // zIndex: -1000,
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
  },
  tokenHalfWidth: {
    width: Dimensions.get('window').width * 0.065 / 2
  }
});

export default React.memo(Cell);

export enum TokenColours {
  RED = 'RED',
  BLUE = 'BLUE',
  GREEN = 'GREEN',
  YELLOW = 'YELLOW',
}