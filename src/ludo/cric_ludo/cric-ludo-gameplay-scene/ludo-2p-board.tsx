import React, { useEffect } from 'react';

import { StyleSheet, View } from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { AppColors } from '../../../theme/colors';
import { palette } from '../../../theme/palette';
import { FONT_WEIGHT } from '../../../theme/typography';
import { resetLudoGameState } from '../../redux/actions/ludo-game/ludoGameStore';
import {
    CellCountsPerPlayers,
    CellType,
    PlayersPosition,
} from '../constants/constants';
import LudoSubscriptionManager from '../ludo-firebase-subscribers-manger';
// import { getImagesForContest } from '../../../redux/actions';
import { RootState } from '../../../store';
import TournamentLudoSubscriptionManager from '../tournament-ludo-firebase-subscribers-manager';
import { buyStarsLogService } from '../../../services/analyticsService';
import { CL_EVENT, CL_EVENT_KEY } from '../../../services/analyticsService/cric-ludo-event-constants';
import { TallCellsRow } from '../components/board/TallCellsRow';
import UserHome from '../components/board/UserHome';
import ShortCellsRow from '../components/board/ShortCellsRow';
import { useContest } from '../../ludo_live/context/ContestContext';
import { DiceIndicator } from '../../ludo-with-chat/components/DiceIndicator';
/**
 * Screen Width 360 units
 * Screen Height 780 units
 * Board Height 445 units
 * Board Width 344.45
 */

// const cellRefs = userRef({})
/**
 flow to add or remove token in UI
ref: = cellRefsManger['userA_1'] // returns 'Main_21'
cellRefs[ref].remove('userA_1')
cellRefs['Main_23'].add('userA_1')
cellRefsManger['userA_1'] = cellRefs['Main_23']

 */
interface CricLudo2PGameBoardProps { 
  isChatWithLudo?: boolean 
 }

const CricLudo2PGameBoard: React.FC<CricLudo2PGameBoardProps> = React.memo((props) => {

  const dispatch = useDispatch()

  const gameId = useSelector((state: RootState) => state.ludo.gameId)
  const clContest = useSelector((state: RootState) => state.ludo.contest) || useContest()?.contest;
  const sessionId = useSelector((state: RootState) => state.ludoLiveGame?.sessionId)
  const agoraEngine = useSelector((state: RootState) => state.ludoLiveGame?.voiceChat?.agoraEngine)
  const isLiveLudoGame = !!sessionId

  useEffect(() => {
    buyStarsLogService(
      CL_EVENT_KEY.CAPTAIN_PAGE_LOADED,
      {
        [CL_EVENT_KEY.TYPE]: CL_EVENT.GAMEPLAY_SCREEN_LOADED,
        [CL_EVENT_KEY.GAME_ID]: gameId
      });

    return () => {
      dispatch(resetLudoGameState({ rejoin: false }))
      isTournament ? TournamentLudoSubscriptionManager.getInstance().reset() : LudoSubscriptionManager.getInstance().reset()
    }
  }, [])


  useEffect(() => {
    if (clContest?.contestId) {
      // dispatch(getImagesForContest(clContest.contestId));
    }
  }, [clContest]);

  const numberOfPlayers: 2 | 3 | 4 = 2;

  const tallCells = Array.from(
    { length: CellCountsPerPlayers[numberOfPlayers].smallCells },
    (_, index) => index,
  );
  const shortCells = Array.from(
    { length: CellCountsPerPlayers[numberOfPlayers].bigCells },
    (_, index) => index,
  );

  const isClassicLudo: boolean = useSelector((state: RootState) => state.ludo?.isClassicLudo);
  const upperUserId = useSelector((state: RootState) => state.ludo[PlayersPosition.top]?.userId);
  const lowerUserId = useSelector((state: RootState) => state.ludo[PlayersPosition.bottom]?.userId);
  const lowerUserStartPositionNumber = useSelector((state: RootState) => state.ludo[PlayersPosition.bottom]?.startMainLinePoistion);
  const lowerUserStartPositionColor = useSelector((state: RootState) => state.ludo[PlayersPosition.bottom]?.colour);
  const upperUserStartPositionColor = useSelector((state: RootState) => state.ludo[PlayersPosition.top]?.colour);

  const isTournament = clContest?.isTournament || false
  return (
    <View style={styles.container}>
      <View style={styles.boardContainer}>
        <View style={[styles.tallHorizontalContainer, styles.contentAtEnd]}>
          <TallCellsRow UserStartPositionNumber={lowerUserStartPositionNumber} UserStartPositionColor={upperUserStartPositionColor} MyUserStartPositionColor={lowerUserStartPositionColor || ''} cellType={CellType.upperTallCell} tallCells={tallCells} isTournament={isTournament} />
          <UserHome UserId={upperUserId} isTournament={isTournament} isClassicLudo={isClassicLudo} position={PlayersPosition.top} />
        </View>
        <ShortCellsRow isTournament={isTournament} shortCells={shortCells} lowerUserStartPositionColor={lowerUserStartPositionColor} lowerUserStartPositionNumber={lowerUserStartPositionNumber} />
        <View style={styles.tallHorizontalContainer}>
          <UserHome UserId={lowerUserId} isTournament={isTournament} isClassicLudo={isClassicLudo} position={PlayersPosition.bottom} />
          <TallCellsRow cellType={CellType.lowerTallCell} UserStartPositionColor={lowerUserStartPositionColor} UserStartPositionNumber={lowerUserStartPositionNumber} MyUserStartPositionColor={lowerUserStartPositionColor || ''} tallCells={tallCells} isTournament={isTournament} />
          {(lowerUserId && props.isChatWithLudo) ? <DiceIndicator /> : null}
        </View>
      </View>
    </View>
  );
});

export const styles = StyleSheet.create({
  container: {
    width: "100%",
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center'
  },
  boardContainer: {
    width: "100%",
    flex: .9,
    alignItems: 'center',
    justifyContent: 'center'
  },
  tallHorizontalContainer: {
    flexDirection: 'row',
    height: '39%',
    width: '100%',
  },
  contentAtEnd: {
    justifyContent: 'flex-end',
  },
  rectangleView: {
    borderRadius: 5,
    backgroundColor: palette.ludoBoardBackground,
    width: '90%',
    marginVertical: 1.5,
    justifyContent: 'center',
    alignItems: 'center',
  },
  cellText: {
    fontSize: 10,
    textTransform: 'uppercase',
    fontFamily: 'Anton-Regular',
    color: palette.ludoBoardText,
    textAlign: 'center',
  },
  text: {
    fontSize: 11,
    color: AppColors.palette.whiteColor,
    fontWeight: FONT_WEIGHT.NORMAL,
    marginHorizontal: 6
  }
});

export default React.memo(CricLudo2PGameBoard);
