import isEmpty from "lodash/isEmpty";
import React, { useEffect, useMemo, useState } from 'react';
import { Text, TouchableOpacity } from "react-native";
import { useDispatch, useSelector } from "react-redux";
// import { RootState } from '../../redux/reducers';
import { ROUND_STATE } from "../normal-tc-redux/actions/type-definitions/normal-tc-game-state";
import { RealtimeDataAccessorService } from "../service/dataAccessorService";
import { styles } from './styles/normal-tc-player-stat-card-styles';
// import { getSound } from '../utility/sound-utility';
import database from '@react-native-firebase/database';
import { useTranslation } from "react-i18next";
import LinearGradient from 'react-native-linear-gradient';
import { isMenaApp } from '../../components/constants/Constants';
import { buyStarsLogService } from '../../services/analyticsService';
import { TC_V4_EVENT_KEY } from '../../services/analyticsService/trump-event-constants';
import { RootState } from "../../store";
import { palette } from '../../theme/palette';
import { getArabicNumber } from "../../utils/arabicNumbersConverter";
import { scale360Width } from '../../utils/normalize-styles';
import { playAssetSound } from '../../utils/sound-utility';
import { updateRoundState } from '../normal-tc-redux/actions';
import { statSize } from './normal-tc-user-card';

interface INormalTCPlayerStat {
  stat: any,
  type: string,
  userId?: string,
  setSelectedStat?: any,
  selectedStats: { statId: string, isWinner: string, score: number, isMyUser: boolean }[];
  isStatSelectionAllowed?: boolean;
  size?: statSize
}

export const NormalTCPlayerStat: React.FC<INormalTCPlayerStat> = (props: INormalTCPlayerStat) => {
  const { t } = useTranslation();
  const { setSelectedStat, selectedStats, stat, type, userId, isStatSelectionAllowed = true, size } = props;
  const { name, value, statId } = stat;
  let myID = useSelector((state: RootState) => state.user.authUid);
  const { tableId } = useSelector((state: RootState) => state.nTCStaticDataReducer);
  const { currentRound } = useSelector((state: RootState) => state.nTCLiveGameReducer);
  const currentRoundState = useSelector((state: RootState) => state.nTCLiveGameReducer.currentRoundState);

  const playGameSound: boolean = useSelector((state: RootState) => state.commonConfig.playGameSound);

  const [isMyUserStat, setIsMyUserStat] = useState<undefined | boolean>(undefined)
  const [selected, isSelected] = useState(false);
  const [winnerText, setWinnerText] = useState<string>("undefined");
  const [score, setScore] = useState<number>(-1);
  const [hideOpacity, setHideOpacity] = useState<boolean>(false)

  const dispatch = useDispatch()
  const isMyId = myID === userId
  const borderColor = isMyUserStat == undefined ? '#635c43' : isMyUserStat ?
    isMenaApp ? '#33B04C' : '#F95E5E' :
    isMenaApp ? '#A068EA' : '#56A4EF'

  const borderWidth: number = useMemo(() => {
    if (winnerText === "true") {
      return scale360Width(2);
    }
    if (winnerText === "false") {
      return scale360Width(2);
    }
    return 0;
  }, [winnerText]);

  const handleStateSelection = () => {
    if (!isEmpty(selectedStats) || !isStatSelectionAllowed) {
      buyStarsLogService(TC_V4_EVENT_KEY.STAT_SELECTED, {
        timeLeft: database().getServerTime().getTime(),
        isSelectionAllowed: isStatSelectionAllowed,
        isAlreadySelectedStats: !isEmpty(selectedStats),
        currentRoundState: currentRoundState,
        currentRound: currentRound,
        tableId: tableId
      })
      return;
    }
    buyStarsLogService(TC_V4_EVENT_KEY.STAT_SELECTED, {
      statId: statId,
      tableId: tableId,
      statName: name
    })
    setSelectedStat(statId);
    RealtimeDataAccessorService.setUserStateSelection(tableId, userId || "", currentRound, statId);
    dispatch(updateRoundState(ROUND_STATE.SUBMISSION_MADE));
  }

  useEffect(() => {
    if (currentRoundState === ROUND_STATE.WINNER_DECLARED_LEFT || currentRoundState === ROUND_STATE.WINNER_DECLARED_RIGHT || currentRoundState === ROUND_STATE.WINNER_DECLARED || currentRoundState === ROUND_STATE.SUBMISSION_MADE) {
      setHideOpacity(true)
    }
    if (!isEmpty(selectedStats)) {
      let isStatSelected = false;
      selectedStats.map(selectedStat => {
        if (selectedStat.statId.toString() === statId.toString()) {
          isStatSelected = true;
          setIsMyUserStat(selectedStat.isMyUser)
          setWinnerText(selectedStat.isWinner);
          setScore(selectedStat.score);
        }
        return;
      });
      isSelected(isStatSelected);
    } else {
      isSelected(false);
      setWinnerText("undefined");
      setScore(-1);
    }
  }, [stat, type, userId, currentRound, selectedStats, currentRoundState]);

  useEffect(() => {
    if (selectedStats.length === 1) {
      if (selectedStats[0]?.isWinner === "true" && isMyId && selectedStats[0]?.statId !== "NA") {
        playAssetSound('round_correct');
      }
      else if (selectedStats[0]?.isWinner === "false" && isMyId && selectedStats[0]?.statId !== "NA") {
        playAssetSound('round_wrong');
      }
    }
    if (selectedStats.length === 2) {
      if (selectedStats[1]?.statId.toString() === selectedStats[0]?.statId.toString()) {
        return
      }
      else if (selectedStats[1]?.isWinner === "true" && isMyId && selectedStats[1]?.statId !== "NA") {
        playAssetSound('round_correct');
      }
      else if (selectedStats[1]?.isWinner === "false" && isMyId && selectedStats[1]?.statId !== "NA") {
        playAssetSound('round_wrong');
      }
    }
  }, [selectedStats, isMyId]);

  const dimensions = size === statSize.BIG ? styles.bigStyle : size === statSize.SMALL ? styles.smallStyle : styles.mediumStyle

  return (
    <TouchableOpacity
      style={[{ ...styles.statContainer, borderColor: borderColor, borderWidth: borderWidth }, isStatSelectionAllowed || hideOpacity ? styles.emptyStyle : styles.opacityStyle, dimensions]}
      onPress={handleStateSelection}
      disabled={!isMyId || !isEmpty(selectedStats)}
    >
      <LinearGradient colors={selected ? [palette.whiteColor, palette.whiteColor] : ['rgba(26,26,26,0.5)', 'rgba(26,26,26,1)']} locations={[0, 1]} useAngle={true} angle={180} style={[{ ...styles.statContainerInner, borderColor: borderColor, borderWidth: borderWidth }, dimensions]}
      >
        <Text style={selected ? styles.statSelectedStyles : styles.statStyles} numberOfLines={1}>{t(name)}</Text>
        <Text style={selected ? styles.valueSelectedStyles : styles.valueStyles}>{value ? getArabicNumber(value + '') : '-'}</Text>
        {score > 0 ? <Text style={[styles.scoreTextStyle, { backgroundColor: borderColor }]}>+{score}</Text> : null}
      </LinearGradient>

    </TouchableOpacity>
  );
}
