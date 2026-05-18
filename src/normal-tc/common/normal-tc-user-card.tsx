import isEmpty from 'lodash/isEmpty';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ImageBackground, StyleSheet, View } from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { isMenaApp } from '../../components/constants/Constants';
import { ImageConstants } from '../../constants/image-constants';
// import { RootState } from '../../redux/reducers';
import { scale360Width } from '../../utils/normalize-styles';
import { updateRoundState } from '../normal-tc-redux/actions/normal-tc-game-live-data/normal-tc-realtime-game-data-action';
import { resetUserReactions } from '../normal-tc-redux/actions/normal-tc-game-live-data/normal-tc-realtime-game-data-action';
import { UpdateStatSelection } from '../normal-tc-redux/actions/normal-tc-static-data/normal-tc-static-data-action';
import { PlayerType, ROUND_STATE } from '../normal-tc-redux/actions/type-definitions/normal-tc-game-state';
import { NormalTCPlayerInfo } from './normal-tc-player-info';
import { NormalTCPlayerStat } from './normal-tc-player-stat';
import { TCV4GameSubscriber } from '../service/normal-tc-realtime-game-data-subscriber';
import { UserReaction } from '../../components/common/user-reactions';
import { UserInteractionButton } from '../../components/common/user-interactions-button';
import { hideEmojiSelector } from '../normal-tc-redux/reducers/emojisReducer/emoji-reducer';
import { TC_V4_EVENT_KEY } from '../../services/analyticsService/trump-event-constants';
import { buyStarsLogService } from '../../services/analyticsService';
import { RootState } from '../../store';

interface NormalTCUserCardProps {
  position: string,
  userId: string,
  isStatSelectionAllowed?: boolean;
  isBig?: boolean;
}

export enum statSize {
  BIG = "BIG",
  SMALL = "SMALL",
  MEDIUM = "MEDIUN"
}

const NormalTCUserCard: React.FC<NormalTCUserCardProps> = (props) => {
  const dispatch = useDispatch();
  const contestPlayers = useSelector((state: RootState) => state.normalTCPlayerCardsData.contestPlayers);
  const nextCardType = useSelector((state: RootState) => state.nTCLiveGameReducer.nextCardType);
  const userReaction = useSelector((state: RootState) => state.nTCLiveGameReducer.reactions[props.userId]);
  const roundState = useSelector((state: RootState) => state.nTCLiveGameReducer.currentRoundState);
  const tableId = useSelector((state: RootState) => state.nTCStaticDataReducer.tableId);
  const users = useSelector((state: RootState) => state.nTCLiveGameReducer.users);
  const currentRound = useSelector((state: RootState) => state.nTCLiveGameReducer.currentRound);
  const currentRoundState = useSelector((state: RootState) => state.nTCLiveGameReducer.currentRoundState);
  const leftUserRoundMoveScore = useSelector((state: RootState) => state.nTCLiveGameReducer.leftUserRoundMoveScore);
  const rightUserRoundMoveScore = useSelector((state: RootState) => state.nTCLiveGameReducer.rightUserRoundMoveScore);



  const [selectedStats, updateSelectedStats] = useState<{ statId: string, isWinner: string, score: number, isMyUser: boolean }[]>([]);

  const { position, userId, isStatSelectionAllowed = true, isBig = false } = props;

  const { t } = useTranslation();
  const user = users[position];

  const setSelectedStat = (statId: string) => {
    if (currentRoundState === ROUND_STATE.NEW_ROUND
      || currentRoundState === ROUND_STATE.PLAYERS_REVEALED) {
      updateSelectedStats([{ statId: statId, isWinner: "undefined", score: -1 }]);
    }
  }

  useEffect(() => {
    if (currentRoundState === ROUND_STATE.EMPTY || currentRoundState === ROUND_STATE.NEW_ROUND
      || currentRoundState === ROUND_STATE.PLAYERS_REVEALED) {
      updateSelectedStats([]);
    }
    if (currentRoundState === ROUND_STATE.WINNER_DECLARED_RIGHT && !isEmpty(rightUserRoundMoveScore)) {
      updateSelectedStats([{
        statId: rightUserRoundMoveScore?.statSelected || "",
        isWinner: (position === "right" ? rightUserRoundMoveScore?.rightUserMoveWinner.toString() : leftUserRoundMoveScore?.rightUserMoveWinner.toString()) || "undefined",
        score: (position === "right" ? rightUserRoundMoveScore?.rightUserMoveScore : leftUserRoundMoveScore?.rightUserMoveScore) || -1,
        isMyUser: true
      }]);
      setTimeout(() => {
        buyStarsLogService(TC_V4_EVENT_KEY.GAME_STATE_UPDATED, {
          currentRoundState: currentRoundState,
          currentRound: currentRound,
          rightUserRoundMoveScore: JSON.stringify(rightUserRoundMoveScore),
          gameId: tableId || ''
        })
        dispatch(updateRoundState(ROUND_STATE.WINNER_DECLARED_LEFT));
      }, 3000);
    }
    if (currentRoundState === ROUND_STATE.WINNER_DECLARED_LEFT && !isEmpty(leftUserRoundMoveScore)) {
      updateSelectedStats([
        ...selectedStats,
        {
          statId: leftUserRoundMoveScore?.statSelected || "",
          isWinner: (position === "right" ? rightUserRoundMoveScore?.leftUserMoveWinner.toString() : leftUserRoundMoveScore?.leftUserMoveWinner.toString()) || "undefined",
          score: (position === "right" ? rightUserRoundMoveScore?.leftMoveScore : leftUserRoundMoveScore?.leftMoveScore) || -1,
          isMyUser: false
        }
      ]);
      setTimeout(() => {
        dispatch(updateRoundState(ROUND_STATE.WINNER_DECLARED));
      }, 3000);
    }
  }, [currentRoundState, leftUserRoundMoveScore, rightUserRoundMoveScore]);

  const playerInfo = useMemo(() => {
    return contestPlayers[user.playerID]
  }, [user, position, userId, users, currentRound])

  const playerCardType = useMemo(() => {
    if (currentRoundState === ROUND_STATE.EMPTY) {
      return [ImageConstants.NORMAL_TC_BRONZE_CARD, isMenaApp ? ImageConstants.NORMAL_TC_BRONZE_CARD_CLOSED : ImageConstants.NORMAL_TC_BRONZE_CARD_CLOSED_INDIA]
    }
    if (currentRoundState === ROUND_STATE.NEW_ROUND || isEmpty(playerInfo)) {
      if (nextCardType === PlayerType.gold) {
        return [ImageConstants.NORMAL_TC_GOLD_CARD, isMenaApp ? ImageConstants.NORMAL_TC_GOLD_CARD_CLOSED : ImageConstants.NORMAL_TC_GOLD_CARD_CLOSED_INDIA]
      } else if (nextCardType === PlayerType.silver) {
        return [ImageConstants.NORMAL_TC_SILVER_CARD, isMenaApp ? ImageConstants.NORMAL_TC_SILVER_CARD_CLOSED : ImageConstants.NORMAL_TC_SILVER_CARD_CLOSED_INDIA]
      } else {
        return [ImageConstants.NORMAL_TC_BRONZE_CARD, isMenaApp ? ImageConstants.NORMAL_TC_BRONZE_CARD_CLOSED : ImageConstants.NORMAL_TC_BRONZE_CARD_CLOSED_INDIA]
      }
    }
    else {
      if (playerInfo?.tier === PlayerType.gold) {
        return [ImageConstants.NORMAL_TC_GOLD_CARD, isMenaApp ? ImageConstants.NORMAL_TC_GOLD_CARD_CLOSED : ImageConstants.NORMAL_TC_GOLD_CARD_CLOSED_INDIA]
      } else if (playerInfo?.tier === PlayerType.silver) {
        return [ImageConstants.NORMAL_TC_SILVER_CARD, isMenaApp ? ImageConstants.NORMAL_TC_SILVER_CARD_CLOSED : ImageConstants.NORMAL_TC_SILVER_CARD_CLOSED_INDIA]
      } else {
        return [ImageConstants.NORMAL_TC_BRONZE_CARD, isMenaApp ? ImageConstants.NORMAL_TC_BRONZE_CARD_CLOSED : ImageConstants.NORMAL_TC_BRONZE_CARD_CLOSED_INDIA]
      }
    }
  }, [currentRoundState, nextCardType, playerInfo])

  useEffect(() => {
    dispatch(UpdateStatSelection(false))
  }, [currentRound])

  useEffect(() => {
    if (userId) {
      TCV4GameSubscriber.subscribeUserReactions(userId)
    }
  }, [userId])

  const reactionComponent = useCallback(() => {
    return userReaction && roundState === ROUND_STATE.WINNER_DECLARED
      ? <UserReaction
        key={userReaction}
        reaction={userReaction}
        onFinish={() => dispatch(resetUserReactions(userId))}
        otherProps={{
          tableId,
          gameType: 'SC',
          currentRound,
          emojiId: userReaction,
          userId
        }}
      />
      : null
  }, [userReaction, roundState])

  useEffect(() => {
    if (roundState === ROUND_STATE.WINNER_DECLARED) {
      dispatch(hideEmojiSelector())
    }
  }, [roundState])

  return (
    (user?.playerID && position === "right"
      && (currentRoundState === ROUND_STATE.PLAYERS_REVEALED || currentRoundState === ROUND_STATE.SUBMISSION_MADE || currentRoundState === ROUND_STATE.WINNER_DECLARED_LEFT || currentRoundState === ROUND_STATE.WINNER_DECLARED_RIGHT || currentRoundState === ROUND_STATE.WINNER_DECLARED))
      || (user?.playerID && position === "left"
        && (currentRoundState === ROUND_STATE.WINNER_DECLARED || currentRoundState === ROUND_STATE.WINNER_DECLARED_LEFT || currentRoundState === ROUND_STATE.WINNER_DECLARED_RIGHT)) ?
      <ImageBackground
        source={playerCardType[0]}
        resizeMode="contain"
        style={isBig ? styles.bigContainer : styles.container}
      >
        {reactionComponent()}
        {playerInfo && currentRoundState !== ROUND_STATE.EMPTY && currentRoundState !== ROUND_STATE.NEW_ROUND ? <NormalTCPlayerInfo name={t(playerInfo?.playerName)} image={playerInfo?.image} size={isBig ? statSize.BIG : statSize.SMALL} /> : null}
        <View style={styles.boxContainer}>
          {playerInfo ? playerInfo.stats.map((stat: any) => {
            return <NormalTCPlayerStat stat={stat} type={playerInfo?.tier} userId={userId} setSelectedStat={setSelectedStat} selectedStats={selectedStats} key={stat.statId} isStatSelectionAllowed={isStatSelectionAllowed} size={isBig ? statSize.BIG : statSize.SMALL} />
          }) : null}
        </View>
        <UserInteractionButton
          visible={position === "right" && !isEmpty(selectedStats) && roundState !== ROUND_STATE.WINNER_DECLARED}
          otherProps={{
            tableId,
            gameType: 'SC',
            currentRound,
            userId
          }}
        />
      </ImageBackground>
      :
      <ImageBackground
        source={playerCardType[1]}
        resizeMode="contain"
        style={isBig ? styles.bigContainer : styles.container}
      >
      </ImageBackground>
  );
};

const styles = StyleSheet.create({
  container: {
    // height: scale360Width(264),
    width: scale360Width(165),
    borderRadius: scale360Width(13),
    marginHorizontal: scale360Width(4),
    justifyContent: 'space-around',
    paddingVertical: scale360Width(5)
  },
  bigContainer: {
    // height: scale360Width(360),
    width: scale360Width(225),
    borderRadius: scale360Width(20),
    marginHorizontal: scale360Width(4),
    justifyContent: 'space-around',
    paddingVertical: scale360Width(5)
  },
  boxContainer: {
    flexWrap: 'wrap',
    flexDirection: 'row',
    justifyContent: 'center',
    marginBottom: scale360Width(10)
  },
});

export default NormalTCUserCard;
