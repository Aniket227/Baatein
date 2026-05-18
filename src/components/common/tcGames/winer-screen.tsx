import React from "react";
import { Image, ImageBackground, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { useSelector } from "react-redux";
import { ImageConstants } from "../../../constants/image-constants";

import { StackActions, useNavigation } from "@react-navigation/core";
import LinearGradient from "react-native-linear-gradient";
import { useCLRulesPopup } from "../../../ludo/cric_ludo/cric-ludo-gameplay-scene/cric-ludo-gameplay-lobby";
import { RootState } from "../../../store";
import {
  CLICK_EVENT,
  EVENT_KEY,
  TC_CONTENT_NAME,
  buyStarsLogService,
} from "../../../services/analyticsService";
import { TcWinnerScreenBody } from "./winner-screen-body";
import { SCREEN_HEIGHT } from "../../constants/Constants";
import { CL_EVENT, CL_EVENT_KEY } from "../../../services/analyticsService/cric-ludo-event-constants";

const gameIdSelectorCallback = (state: RootState) => state.ludo.gameId;
const contestSelectorCallback = (state: RootState) => state.ludo.contest;

export interface ITcWinnerScreen {
  isTournament?: boolean;
  gamesUsed?: number;
  totalGames?: number;
  gameIdSelectorCallback?: (state: RootState) => any;
  contestSelectorCallback?: (state: RootState) => any;
  ftueVideosSelectorCallback?: (state: RootState) => any;
}

export const TcWinnerScreen = (props: ITcWinnerScreen) => {
  const navigation = useNavigation();
  const bodyref = React.useRef<any>(null);
  const gameId = useSelector(
    props.gameIdSelectorCallback || gameIdSelectorCallback,
  );
  const contest = useSelector(
    props.contestSelectorCallback || contestSelectorCallback,
  );
  const { setShowGamesCarousel } = useCLRulesPopup();

  const onHelpPress = () => {
    buyStarsLogService(CLICK_EVENT, {
      [TC_CONTENT_NAME.FORMAT_PAGE_NAME]: "CL How To Play Clicked",
      [EVENT_KEY.PAGE_NAME_KEY]: TC_CONTENT_NAME.GAME_WINNER,
    });
    setShowGamesCarousel(true);
  };

  const getExitEventParams = () => {
    return {
      [CL_EVENT_KEY.GAME_ID]: gameId,
      [CL_EVENT_KEY.TABLE_SIZE]: contest?.size,
      [CL_EVENT_KEY.CONTEST_ID]: contest?.contestId,
      [CL_EVENT_KEY.CALCULATED_PRIZE_POOL]:
        contest?.prizePoolPerUser && contest?.prizePoolPerUser * contest.size,
      [CL_EVENT_KEY.PRIZE_POOL]:
        contest?.prizePoolPerUser && contest?.prizePoolPerUser * contest?.size,
      [CL_EVENT_KEY.APPROX_ENTRY_FEES]: contest?.marketingText,
    };
  };

  const onExit = () => {
    buyStarsLogService(CL_EVENT.TC_EXIT_TO_LOBBY_FROM_WINNER_SCREEN, {
      ...getExitEventParams(),
    });
    // resetHC();
    navigation.dispatch(StackActions.pop(1))
  };

  return contest?.isTournament ? (
    <ImageBackground
              source={ImageConstants.CL_GAME_PLAY_BG}
              style={styles.container}>
      <TcWinnerScreenBody ref={bodyref} />
    </ImageBackground>
  )
  :
  (
    <LinearGradient
      style={styles.containerStyle}
      locations={[0, 0.5, 1]}
      colors={['#1A50AB', '#B2D1FF', '#fff']}
      useAngle={true}
      angle={180}>
      <TcWinnerScreenBody ref={bodyref} />
      <View style={styles.footer}>
        <TouchableOpacity
          onPress={onExit}
          style={[styles.exitToLobby, styles.howToPlayFlexBox]}>
          <Image
            style={styles.exitToLobbyChild}
            resizeMode="cover"
            source={ImageConstants.EXIT_ICON}
          />
          <Text style={[styles.exitToLobby1, styles.howToPlay1Typo]}>
            Exit to Lobby now
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          onPress={onHelpPress}
          style={[styles.howToPlay, styles.howToPlayFlexBox]}>
          <Image
            style={styles.exitToLobbyChild}
            resizeMode="cover"
            source={ImageConstants.ROUNDED_QUESTION_MARK}
          />
          <Text style={[styles.howToPlay1, styles.howToPlay1Typo]}>
            How to play?
          </Text>
        </TouchableOpacity>
      </View>
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  container: {
    height: "100%",
    width: "100%",
    maxWidth: SCREEN_HEIGHT * 0.5,
    alignItems: 'center',
  },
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
    lineHeight: 15,
  },
  exitToLobbyChild: {
    width: 9,
    height: 9,
    alignSelf: 'center',
    marginTop: -1,
    marginRight: 4,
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
    bottom: 30,
  },
  matchMakingIcon: {
    flex: 1,
    width: "100%",
    alignItems: "center",
  },
});
