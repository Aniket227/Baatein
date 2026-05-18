import React, { useEffect } from "react";
import { BackHandler, Image, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { useDispatch, useSelector } from "react-redux";
import { ImageConstants } from "../../../constants/image-constants";

import { CLICK_EVENT, EVENT_KEY, TC_CONTENT_NAME, buyStarsLogService } from "../../../services/analyticsService";
import TCBody from "./hc-game-winner-screen-body";
import LinearGradient from "react-native-linear-gradient";
import { RootState, useAppDispatch } from "../../../store";
import { StackActions, useNavigation } from "@react-navigation/core";
import { HC_EVENT, HC_EVENT_KEY } from "../../../services/analyticsService/hc-event-constants";
import { resetGame } from "../../../hand-cricket/action/hc-game-action";

export interface SCGameWinnerScreenV2Props {

}

export const HCGameWinnerScreen = () => {
  const dispatch = useAppDispatch();
  const navigator = useNavigation();
  const bodyref = React.useRef<any>(null)
  const gameId = useSelector((state: RootState) => state.hcGameReducer.gameId);
  const contest = useSelector((state: RootState) => state.hcGameReducer.contest);
  // const ftueVideos = useSelector((state: RootState) => state.trumpFTUE.ftueVideos);
  const ftueVideos = [] 

  const resetHC = () => {
    dispatch(resetGame());
  };

  useEffect(() => {
    const showAlert = function () {
      navigator.dispatch(StackActions.pop(1))
      return true;
    }
   const backHandler = BackHandler.addEventListener('hardwareBackPress', showAlert)
    return () => {
      backHandler.remove();
      resetHC();
    }
  }, []);

  const onHelpPress = () => {
    buyStarsLogService(CLICK_EVENT, {
      [TC_CONTENT_NAME.FORMAT_PAGE_NAME]: "TC How To Play Clicked",
      [EVENT_KEY.PAGE_NAME_KEY]: TC_CONTENT_NAME.GAME_WINNER,
    });
    dispatch({
      type: 'SHOW_FTUE_VIDEO',
      payload: {
        showVideo: true,
        onVideoComplete: undefined,
        screen: 'winner',
      },
    });
  };


  const getExitEventParams = () => {
    return {
      [HC_EVENT_KEY.GAME_ID]: gameId,
      [HC_EVENT_KEY.TABLE_SIZE]: contest?.size,
      [HC_EVENT_KEY.CONTEST_ID]: contest?.contestId,
      [HC_EVENT_KEY.CALCULATED_PRIZE_POOL]:
        contest?.prizePoolPerUser && contest?.prizePoolPerUser * contest.size,
      [HC_EVENT_KEY.PRIZE_POOL]:
        contest?.prizePoolPerUser && contest?.prizePoolPerUser * contest?.size,
      [HC_EVENT_KEY.APPROX_ENTRY_FEES]: contest?.marketingText,
    };
  };

  const onExit = () => {
    buyStarsLogService(HC_EVENT.TC_EXIT_TO_LOBBY_FROM_WINNER_SCREEN, {
      ...getExitEventParams()
    });
    resetHC();
    navigator.dispatch(StackActions.pop(1))
  };


  return (
    <LinearGradient style={styles.containerStyle} locations={[0, 0.5, 1]} colors={['#1A50AB', '#B2D1FF', '#fff']} useAngle={true} angle={180} >
      <TCBody ref={bodyref} />
      <View style={styles.footer}>
        <TouchableOpacity onPress={onExit} style={[styles.exitToLobby, styles.howToPlayFlexBox]}>
          <Image
            style={styles.exitToLobbyChild}
            resizeMode="cover"
            source={ImageConstants.EXIT_ICON}
          />
          <Text style={[styles.exitToLobby1, styles.howToPlay1Typo]}>
            Exit to Lobby
          </Text>
        </TouchableOpacity>
        {ftueVideos?.length
          ? <TouchableOpacity onPress={onHelpPress} style={[styles.howToPlay, styles.howToPlayFlexBox]}>
            <Image
              style={styles.exitToLobbyChild}
              resizeMode="cover"
              source={ImageConstants.PLAY_ICON}
            />
            <Text style={[styles.howToPlay1, styles.howToPlay1Typo]}>
              How to play?
            </Text>
          </TouchableOpacity>
          : null
        }
      </View>
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  containerStyle: {
    flex: 1,
    width: "100%",
    alignItems: "center",
  },
  howToPlayFlexBox: {
    height: 17,
    alignItems: "center",
    justifyContent: 'center',
    flexDirection: "row",
  },
  howToPlay1Typo: {
    marginLeft: 3,
    color: "#1A5391",
    fontFamily: "Inter-SemiBold",
    fontWeight: "600",
    fontSize: 14,
    lineHeight: 15
  },
  exitToLobbyChild: {
    width: 9,
    height: 9,
    alignSelf: 'center',
    marginTop: -1,
    marginRight: 4
  },
  exitToLobby1: {
    textAlign: "left",
  },
  exitToLobby: {
    width: 103,
  },
  howToPlay1: {
    textAlign: "right",
  },
  howToPlay: {
    width: 102,
  },
  footer: {
    justifyContent: "space-between",
    marginTop: 161,
    width: '83.3%',
    alignItems: "center",
    flexDirection: "row",
    position: 'absolute',
    bottom: 30
  },
  matchMakingIcon: {
    flex: 1,
    width: "100%",
    alignItems: "center",
  },
});

