import * as React from "react";
import { Image, ImageBackground, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { useDispatch } from "react-redux";
import { ImageConstants } from "../../constants/image-constants";
import { CLICK_EVENT, EVENT_KEY, TC_CONTENT_NAME, buyStarsLogService } from "../../services/analyticsService";
import Body from "../components/Body";
import { useTranslation } from "react-i18next";
import { isMenaApp } from "../../components/constants/Constants";
import { NormalTCPlayerStat } from "../common/normal-tc-player-stat";
import { statSize } from "../common/normal-tc-user-card";
import { useNavigation } from "@react-navigation/core";
export interface SCGameWinnerScreenV2Props {

}

export const SCGameWinnerScreenV2 = () => {
  const { t } = useTranslation();
  const dispatch = useDispatch()
  const bodyref = React.useRef<any>(null)
  const navigation = useNavigation()

  const onExit = () => {
    if (bodyref.current)
      bodyref.current?.exit()
  }

  const onHelpPress = () => {
    buyStarsLogService(CLICK_EVENT, {
      [TC_CONTENT_NAME.FORMAT_PAGE_NAME]: "SC How To Play Clicked",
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

  const backgroundImage = ImageConstants.MATCHMAKING

  return (
    <>
      <ImageBackground
        style={styles.matchMakingIcon}
        resizeMode="cover"
        source={backgroundImage}
      >
        <Body ref={bodyref} />
        <View style={styles.footer}>
          <TouchableOpacity onPress={onExit} style={[styles.exitToLobby, styles.howToPlayFlexBox]}>
            <Image
              style={styles.exitToLobbyChild}
              resizeMode="cover"
              source={ImageConstants.GROUP_5779}
            />
            <Text style={[styles.exitToLobby1, styles.howToPlay1Typo]}>
              {t('exit_to_lobby')}
            </Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={onHelpPress} style={[styles.howToPlay, styles.howToPlayFlexBox]}>
            <Image
              style={styles.exitToLobbyChild}
              resizeMode="cover"
              source={ImageConstants.GROUP_4395}
            />
            <Text style={[styles.howToPlay1, styles.howToPlay1Typo]}>
              {t('how_to_play')}
            </Text>
          </TouchableOpacity>
          {/* <NormalTCPlayerStat stat={{}} selectedStats={[]} key={"YO"} size={statSize.BIG}/> */}

        </View>
      </ImageBackground>
    </>
  );
};

const styles = StyleSheet.create({
  howToPlayFlexBox: {
    height: 17,
    alignItems: "center",
    justifyContent: 'center',
    flexDirection: "row",
  },
  howToPlay1Typo: {
    marginLeft: 3,
    color: "#fff",
    fontFamily: "Inter-SemiBold",
    fontWeight: "600",
    fontSize: 14,
    lineHeight: 15
  },
  exitToLobbyChild: {
    width: 9,
    height: 9,
    alignSelf: 'center',
    marginTop: 0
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

