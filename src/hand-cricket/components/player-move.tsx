import database, { firebase } from '@react-native-firebase/database';
import { isEmpty } from 'lodash';
import { useEffect, useMemo, useRef, useState } from "react";
import { Dimensions, ImageBackground, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import FastImage from '@d11/react-native-fast-image';
import { useDispatch, useSelector } from "react-redux";
import { UserInteractionButton } from '../../components/common/user-interactions-button';
import { SCREEN_HEIGHT, SCREEN_WIDTH } from '../../components/constants/Constants';
import { ImageConstants } from "../../constants/image-constants";
import LudoSoundManager from '../../ludo/cric_ludo/ludo-sound-manager';
import TrumpRoundTimer from '../../nativeComponents/common/trump-round-timer';
import { setPlayGameSound } from '../../store/slices/commonConfigSlice';
import { RootState } from "../../store";
import { buyStarsLogService } from '../../services/analyticsService';
import { AppColors } from '../../theme/colors';
import { HandCricketSounds } from '../utility/sound-utility';
import { scale360Width } from '../../utils/normalize-styles';
import { HC_GAME_STATE, HC_ROUND_STATE } from "../action/hc-game-action-types";
import { HCRealtimeDataAccessorService } from '../subscriber/real-time-data-service';
import { getRandomInt } from './match-making';
import { CL_EVENT_KEY } from '../../services/analyticsService/cric-ludo-event-constants';
import { useKeyboard } from '../../hooks/useKeyboard';
import { useTranslation } from 'react-i18next';

interface PlayerMoveProps {
  onNumberSelected: Function;
  disableAll?: boolean;
  isNewVariantEnabled: boolean;
  maxCountPerNumber: number
}

const moveMessaging = [
  ['hand-cricket.move_dot_ball_1', 'hand-cricket.move_dot_ball_2', 'hand-cricket.move_dot_ball_3'],
  ['hand-cricket.move_1_run_1', 'hand-cricket.move_1_run_2'],
  ['hand-cricket.move_2_run_1', 'hand-cricket.move_2_run_2'],
  ['hand-cricket.move_3_run_1', 'hand-cricket.move_3_run_2'],
  ['hand-cricket.move_4_run_1', 'hand-cricket.move_4_run_2'],
  ['hand-cricket.move_5_run_1', 'hand-cricket.move_5_run_2'],
  ['hand-cricket.move_6_run_1', 'hand-cricket.move_6_run_2']
]

const wicketMessaging = ['hand-cricket.wicket_1', 'hand-cricket.wicket_2', 'hand-cricket.wicket_3'];

const lastWicketMessaging = ['hand-cricket.last_wicket_1', 'hand-cricket.last_wicket_2'];
const poweplayMessaging = ['hand-cricket.powerplay_1', 'hand-cricket.powerplay_2'];
const { height } = Dimensions.get("window");
export const PlayerMove = (props: PlayerMoveProps) => {
  const dispatch = useDispatch()
  const myAuthId = useSelector((state: RootState) => state.user.authUid);
  const moveSubmited = useRef<boolean>(false);
  const gameState = useSelector((state: RootState) => state.hcGameReducer.gameState);
  const roundStatus = useSelector((state: RootState) => state.hcGameReducer.roundStatus);
  const gameStatus = useSelector((state: RootState) => state.hcGameReducer.gameState);
  const currentBatsman = useSelector((state: RootState) => state.hcGameReducer.currentBatsman);
  const roundMoves = useSelector((state: RootState) => state.hcGameReducer.roundMoves);
  const roundResult = useSelector((state: RootState) => state.hcGameReducer.roundResult);
  const rules = useSelector((state: RootState) => state.hcGameReducer.rules);
  const scores = useSelector((state: RootState) => state.hcGameReducer.score);
  const currentRound = useSelector((state: RootState) => state.hcGameReducer.currentRound);
  const powerplayData = useSelector((state: RootState) => state.hcGameReducer.powerplayData);
  const timeToAnswerEachQuestion = useSelector((state: RootState) => state.hcGameReducer.timeToAnswer) || 10;
  const roundTimeLimit = useSelector((state: RootState) => state.hcGameReducer.roundTimeLimit) || 0;
  const gameId = useSelector((state: RootState) => state.hcGameReducer.gameId) || 0;
  const currentInnings = useSelector((state: RootState) => state.hcGameReducer.currentInnings);
  const selectedNumberCount = useSelector((state: RootState) => state.hcGameReducer.selectedNumberCount);  // Data of how many time user select the same number
  const keyboardHeight = useKeyboard();
  const isKeyboardVisible = keyboardHeight > 0;
  const playGameSound: boolean = useSelector((state: RootState) => state.commonConfig.playGameSound);
  const { t } = useTranslation()

  const myBatting = currentBatsman === myAuthId

  const [selectedKey, setSelectedKey] = useState<null | number>(null)
  const [onTimerEndRef, setOnTimerEnd] = useState<boolean>(true);
  const [localSelectedNumberCount, setLocalSelectedNumberCount] = useState({});

  const getTimeLeft = useMemo(() => {
    if (roundTimeLimit > 0) {
      const timeLeft = roundTimeLimit - firebase.database().getServerTime().getTime();
      if (roundStatus === HC_ROUND_STATE.new_round.toString()) {
        buyStarsLogService(CL_EVENT_KEY.STAT_SELECTED, {
          timeLeft: Math.floor(timeLeft / 1000),
          innings: currentInnings,
          currentRound: currentRound,
          tableId: HCRealtimeDataAccessorService.gameId
        })
      }
      if (timeLeft > 0) {
        return Math.floor(timeLeft / 1000);
      }
      return 1;
    }
    return Math.floor(timeToAnswerEachQuestion / 1000);
  }, [roundStatus, roundTimeLimit, currentInnings, currentInnings, HCRealtimeDataAccessorService.gameId, roundStatus]);

  const onTimerEnd = () => {
    setOnTimerEnd(true);
    moveSubmited.current = true;
  }

  const showTimer = () => {
    if (Number(currentInnings) <= 0 || Number(currentRound) <= 0) {
      return false;
    }
    if (gameStatus !== HC_GAME_STATE.running.toString()) {
      return false;
    }
    if (onTimerEndRef) {
      return false;
    }
    if (roundStatus === HC_ROUND_STATE.new_round.toString() || roundStatus === HC_ROUND_STATE.opponent_submitted.toString() || HC_ROUND_STATE.user_submitted.toString() || HC_ROUND_STATE.user_submitting.toString()) {
      return true;
    }
    if (roundStatus === HC_ROUND_STATE.results.toString() || roundStatus === HC_ROUND_STATE.waiting_for_results.toString()) {
      return false;
    }
    return false;
  }

  useEffect(() => {
    if (roundStatus === HC_ROUND_STATE.new_round.toString()) {
      setLocalSelectedNumberCount(selectedNumberCount);
    }
  }, [roundStatus, selectedNumberCount])

  useEffect(() => {
    if (selectedKey && selectedKey > 0) {
      LudoSoundManager.getInstance()?.playSound(HandCricketSounds.select)
    }
  }, [selectedKey])

  useEffect(() => {
    if (roundStatus === HC_ROUND_STATE.new_round.toString()) {
      setSelectedKey(null);
      moveSubmited.current = false;
      setOnTimerEnd(false);
    } else if (roundStatus === HC_ROUND_STATE.waiting_for_results.toString() || roundStatus === HC_ROUND_STATE.results.toString()) {
      setOnTimerEnd(true);
    }
  }, [roundStatus]);

  const onPress = (diceNumber: number) => {
    buyStarsLogService(CL_EVENT_KEY.STAT_SELECTED, {
      timeLeft: Math.floor((roundTimeLimit - database().getServerTime().getTime()) / 1000),
      isSelectionAllowed: !(moveSubmited.current || onTimerEndRef || (selectedKey && selectedKey > 0)),
      innings: currentInnings,
      currentRound: currentRound,
      tableId: HCRealtimeDataAccessorService.gameId,
      diceNumber: diceNumber,
    })
    if (moveSubmited.current || onTimerEndRef || (selectedKey && selectedKey > 0)) {
      return;
    }
    moveSubmited.current = true;
    if (props.onNumberSelected) {
      props.onNumberSelected(diceNumber);
    }
  }

  const renderDiceMumber = (diceNumber: number) => {
    let isDisabled = true;
    let currentNumberSelectedCount = 0;
    if (localSelectedNumberCount && typeof localSelectedNumberCount === 'object') {
      currentNumberSelectedCount =
        (localSelectedNumberCount[`n${diceNumber}`] as number | undefined) ?? 0;
    }
    const isMaxNumberCountReached = (currentNumberSelectedCount == props?.maxCountPerNumber);
    const isSelectedNumber = (selectedKey && selectedKey == diceNumber)
    if ((roundStatus === HC_ROUND_STATE.new_round.toString() || roundStatus === HC_ROUND_STATE.opponent_submitted.toString()) && !moveSubmited.current && !onTimerEndRef) {
      isDisabled = false;
    }
    if (currentNumberSelectedCount == props?.maxCountPerNumber) {
      isDisabled = true
    }

    return (
      <TouchableOpacity
        onPress={() => {
          setSelectedKey(diceNumber)
          onPress(diceNumber)
        }}
        activeOpacity={1}
        key={diceNumber}
        disabled={!!selectedKey || isDisabled}
      >
        <View style={styles?.positionRelative}>
          <ImageBackground resizeMode='contain' source={myBatting ? (((isDisabled && !isSelectedNumber) || isMaxNumberCountReached) ? ImageConstants.HC_BAT_BG_DISABLED : ImageConstants.HC_BAT_BG) : (((isDisabled && !isSelectedNumber) || isMaxNumberCountReached) ? ImageConstants.HC_BALL_BG_DISABLED : ImageConstants.HC_BALL_BG)} style={[styles.textContainer]} >
            {(currentNumberSelectedCount == (props?.maxCountPerNumber - 1) || (currentNumberSelectedCount == props?.maxCountPerNumber || props?.maxCountPerNumber == undefined)) && <Text style={[((isDisabled && !isSelectedNumber) || isMaxNumberCountReached) ? styles.textDisabled : styles.text, myBatting ? styles?.marginLeft : styles.bowlingMargin]}>{diceNumber}</Text>}
          </ImageBackground>
          {(props?.isNewVariantEnabled && currentNumberSelectedCount < props?.maxCountPerNumber) &&
            Array((props?.maxCountPerNumber - (currentNumberSelectedCount || 0)) - 1).fill(0).map((_, index) => (
              <ImageBackground
                resizeMode='contain'
                source={myBatting ? (((isDisabled && !isSelectedNumber) || isMaxNumberCountReached) ? ImageConstants.HC_BAT_BG_DISABLED : ImageConstants.HC_BAT_BG) : (((isDisabled && !isSelectedNumber) || isMaxNumberCountReached) ? ImageConstants.HC_BALL_BG_DISABLED : ImageConstants.HC_BALL_BG)}
                key={index}
                style={[styles.textContainer, styles.newVariantBoxStyle, { right: ((index + 1) * (myBatting ? 7 : 11)), bottom: myBatting ? ((index + 1) * 8) : 0 }]}>
                {(((props?.maxCountPerNumber - (currentNumberSelectedCount || 0)) - 1) == index + 1) && <Text style={[((isDisabled && !isSelectedNumber) || isMaxNumberCountReached) ? styles.textDisabled : styles.text, myBatting ? styles.marginLeft : styles?.bowlingMargin]}>
                  {diceNumber}
                </Text>}
              </ImageBackground>
            ))}
        </View>
      </TouchableOpacity>
    )
  };

  const renderDiceNumbers = (min: number, max: number) => {
    const diceNumbers = [];
    for (var i = min; i < max; i++) {
      diceNumbers.push(renderDiceMumber(i));
    }
    return diceNumbers;
  };


  const showPlayerMove = gameState === HC_GAME_STATE.running && Number(currentInnings) > 0 && Number(currentRound) > 0

  const getResultMessage = () => {
    let message = "";
    if (roundResult === "W") {
      const totalWickets = rules?.wickets || 1;
      const totalWicketsTillNow = scores ? scores[currentBatsman]?.outs : 0;
      const wicketsLeft = Number(totalWickets) - Number(totalWicketsTillNow);
      if (wicketsLeft === 0) {
        message = t(
          lastWicketMessaging[getRandomInt(0, lastWicketMessaging.length)]
        );
      } else {
        const randomKey = wicketMessaging[getRandomInt(0, wicketMessaging.length)];
        message = randomKey
          ? t(randomKey, { count: wicketsLeft })
          : '';
      }
    } else {
      const currentOver = Math.ceil(currentRound / 6);
      let isPowerPlayBall = false;
      if (myBatting) {
        isPowerPlayBall = powerplayData && powerplayData[myAuthId] && powerplayData[myAuthId][currentOver] ? Number(powerplayData[myAuthId][currentOver]) === currentRound : false;
      } else {
        isPowerPlayBall = powerplayData && powerplayData[currentBatsman] && powerplayData[currentBatsman][currentOver] ? Number(powerplayData[currentBatsman][currentOver]) === currentRound : false;
      }
      if (isPowerPlayBall) {
        const runs = Number(roundResult) * 2;
        message = t(
          poweplayMessaging[getRandomInt(0, poweplayMessaging.length)],
          { runs });
      } else {
        const msgslength = moveMessaging[Number(roundResult)]?.length;

        message = moveMessaging[Number(roundResult)]
          ? t(moveMessaging[Number(roundResult)][getRandomInt(0, msgslength)])
          : '';
      }
    }
    if (isEmpty(message)) {
      "Waiting...";
    }
    return message;
  }

  const getText = useMemo(() => {
    if (props?.isNewVariantEnabled && roundStatus === HC_ROUND_STATE.new_round.toString() && currentRound == 7) {
      return t('hand-cricket.select_no_twice_over')
    } else if (props?.isNewVariantEnabled && roundStatus === HC_ROUND_STATE.new_round.toString() && currentRound == 1) {
      return t('hand-cricket.select_no_twice_per_over');
    } else if (roundStatus === HC_ROUND_STATE.new_round.toString() || roundStatus === HC_ROUND_STATE.opponent_submitted.toString()) {
      return onTimerEndRef ? '' : t('hand-cricket.tap_number')
    }
    if (roundStatus === HC_ROUND_STATE.user_submitting.toString()) {
      return t('hand-cricket.submitting');
    }
    if (roundStatus === HC_ROUND_STATE.user_submitted.toString()) {
      return t('hand-cricket.waiting_opponent_selection')
    }
    if (roundStatus === HC_ROUND_STATE.results.toString() && !isEmpty(roundMoves)) {
      return getResultMessage();
    }
    if (roundStatus === HC_ROUND_STATE.waiting_for_results.toString()) {
      return t('hand-cricket.waiting_round_result');
    }
    return '';
  }, [roundMoves, roundStatus, currentBatsman, roundResult, scores, onTimerEndRef]);

  const handleSoundPlay = () => {
    if (playGameSound) {
      dispatch(setPlayGameSound(false))
    } else {
      dispatch(setPlayGameSound(true))
    }
  }

  const memoizedContainerStyle = useMemo(() => ([styles.playerMoveContainer, isKeyboardVisible ? { bottom: (height * .08) } : { bottom: 20 }]), [isKeyboardVisible])

  return (
    <View style={memoizedContainerStyle}>
      {
        showPlayerMove
          ?
          <ImageBackground source={ImageConstants.HC_IMAGE_MOVE_BG} style={styles.imageBg}>
            <View style={styles.bottomContainer}>
              {showTimer() && !onTimerEndRef && getTimeLeft > 1 ?
                <View style={styles.outerTimerStyle}>
                  <TrumpRoundTimer
                    duration={getTimeLeft}
                    startTimer={getTimeLeft > 1}
                    nativeStyle={styles.timerStyle}
                    onTimerEnd={onTimerEnd}
                    onTimerRed={() => {
                      if (!moveSubmited.current) {
                        LudoSoundManager.getInstance()?.playSound(HandCricketSounds.timer_red, 5);
                      }
                    }}
                  />
                </View>
                : <View style={styles.emptyStyle} />}
              <TouchableOpacity style={styles.bottomSecondContainer} onPress={handleSoundPlay}>
                {playGameSound ?
                  <FastImage source={ImageConstants.HC_SOUND_ON} resizeMode={FastImage.resizeMode.contain} style={styles.soundStyle} />
                  :
                  <FastImage source={ImageConstants.HS_SOUND_OFF} resizeMode={FastImage.resizeMode.contain} style={styles.soundStyle} />
                }
              </TouchableOpacity>
              {(selectedKey && selectedKey > 0) ?
                <View style={styles.emptyStyle}>
                  <UserInteractionButton
                    visible={selectedKey && selectedKey > 0}
                    otherProps={{
                      tableId: gameId,
                      gameType: 'HC',
                      currentRound,
                      userId: currentBatsman
                    }}
                  />
                </View>
                : null}
            </View>
            <View style={styles.container}>
              <View style={!isEmpty(getText) ? styles.gameStatementsBox : styles.gameStatementsBoxInvisible}>
                {
                  !isEmpty(getText)
                    ? (
                      <Text style={styles.pickANumber} numberOfLines={1} adjustsFontSizeToFit>
                        {getText}
                      </Text>
                    )
                    : null
                }
              </View>
              <View style={styles.firstLineContainer}>
                {renderDiceNumbers(1, 4)}
              </View>
              <View style={styles.secondLineContainer}>
                {renderDiceNumbers(4, 7)}
              </View>
            </View>
          </ImageBackground>
          : null
      }
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    paddingBottom: 10,
    paddingHorizontal: 20
  },
  imageBg: {
    height: "100%",
    width: "100%",
    justifyContent: "center",
    alignItems: "center"
  },
  text: {
    fontSize: 28,
    fontWeight: "900",
    fontFamily: "Inter-Black",
    textAlign: "center"
  },
  textDisabled: {
    fontSize: 28,
    fontWeight: "900",
    fontFamily: "Inter-Black",
    textAlign: "center",
    color: AppColors.palette.partialTransparentColor
  },
  textContainer: {
    width: 100,
    borderRadius: 10,
    height: 55,
    alignItems: "center",
    justifyContent: "center"
  },
  pickANumber: {
    fontSize: 12,
    fontWeight: "700",
    width: "100%",
    fontFamily: "Inter-Bold",
    color: "#f5f5f5",
    textAlign: "center"
  },
  gameStatementsBox: {
    borderRadius: 10,
    // backgroundColor: "#246437",
    backgroundColor: "transparent",
    width: "100%",
    height: 26,
    alignSelf: "center",
    overflow: "hidden",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    top: 15,
  },
  gameStatementsBoxInvisible: {
    borderRadius: 10,
    backgroundColor: AppColors.palette.transparent,
    width: "100%",
    height: 36,
    overflow: "hidden",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 71,
    marginTop: 10
  },
  firstLineContainer: {
    width: "100%",
    justifyContent: "space-between",
    flexDirection: "row",
    marginTop: 15
  },
  secondLineContainer: {
    width: "100%",
    justifyContent: "space-between",
    flexDirection: "row",
    marginTop: 5,
  },
  timerStyle: {
    alignItems: 'center',
    justifyContent: 'center',
    height: 40,
    width: 40,
  },
  outerTimerStyle: {
    alignItems: 'center',
    justifyContent: 'center',
    height: 44,
    width: 44,
    borderRadius: 22,
    borderWidth: 3,
    borderColor: AppColors.palette.whiteColor,
    backgroundColor: "#597DA3",
  },
  emptyStyle: {
    alignItems: 'center',
    justifyContent: 'center',
    height: 40
  },
  bottomContainer: {
    position: 'absolute',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    width: SCREEN_WIDTH * 0.8,
    height: SCREEN_HEIGHT * 0.06,
    top: -SCREEN_HEIGHT * 0.03
  },
  bottomSecondContainer: { position: 'absolute', justifyContent: 'center', alignItems: 'center', left: scale360Width(55) },
  soundStyle: { width: 24, height: 28 },
  playerMoveContainer: {
    position: "absolute",
    bottom: 20,
    left: 0,
    width: "100%",
    height: SCREEN_HEIGHT * 0.18,
    // zIndex: 100
  },
  positionRelative: {
    position: "relative",
  },
  opacity: {
    opacity: .3
  },
  newVariantBoxStyle: {
    position: "absolute"
  },
  marginLeft: {
    marginLeft: 15,
    marginTop: -5
  },
  bowlingMargin: {
    marginLeft: -6,
    marginTop: -6
  }
})