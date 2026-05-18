import { useNavigation } from '@react-navigation/core';
import React, { useEffect } from 'react';
import { Image, StyleSheet, Text, TouchableOpacity, View, ViewStyle } from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { useDispatch, useSelector } from 'react-redux';
import { ImageConstants } from '../../../constants/image-constants';
import { palette } from '../../../theme/palette';

import { TextStyle } from 'react-native';
import { buyStarsLogService } from '../../../services/analyticsService';
import { COMMON_EVENT_KEY } from '../../../services/analyticsService/event-constants';
import LudoSubscriptionManager from '../ludo-firebase-subscribers-manger';
import { classicLudoDisconnectedPopupVisible, cricLudoDisconnectedPopupVisible } from '../../events/cric-ludo-events';
import { RootState } from '../../../store';
import { fetchWalletBalance } from '../../../store/slices/walletSlice';
import TournamentLudoSubscriptionManager from '../tournament-ludo-firebase-subscribers-manager';
import { FONT_WEIGHT } from '../../../theme/typography';

export enum ISSUE_TYPE {
  DISCONNECTED,
  RECONNECTED,
  ABANDONED_TIME,
  ABANDONED_ERROR,
  EXIT,
  JOIN_FAILED,
  WINNINGS_DELAYED,
  GAME_UNDER_MAINTENANCE,
  DECK_REFRESHED,
  STREAM_OVER,
  RECORDED_STREAM_OVER,
}

interface IGameplayIssuePopUp {
  issueType: ISSUE_TYPE;
  closePopup?: () => void;
  getExitPopUpEventParams?: () => {};
  onRefreshDeck?: () => void;
  gradientStart?: string;
  gradientEnd?: string;
  incomingTitleStyle?: TextStyle;
  incomingMessageStyle?: TextStyle;
  incomingIconStyle?: ViewStyle;
  style?: ViewStyle;
  onJoinAnotherGame?: Function;
}

export const LudoGameplayIssuePopUp: React.FC<IGameplayIssuePopUp> = (props: IGameplayIssuePopUp) => {
  const {
    issueType,
    closePopup,
    getExitPopUpEventParams,
    gradientStart,
    gradientEnd,
    incomingIconStyle,
    incomingMessageStyle,
    incomingTitleStyle,
  } = props;
  const contestMetaData = useSelector((state: RootState) => state.ludo.contest);
  const gameId = useSelector((state: RootState) => state.ludo.gameId);
  const navigation = useNavigation();
  const isClassicLudo = useSelector((state: RootState) => state.ludo.isClassicLudo);
  const dispatch = useDispatch();

  useEffect(() => {
    if (gameId) {
      if (isClassicLudo) {
        classicLudoDisconnectedPopupVisible(gameId)
      } else {
        cricLudoDisconnectedPopupVisible(gameId)
      }
    }
  }, [gameId])


  const quitGame = () => {
    dispatch(fetchWalletBalance(false));
    navigation.goBack();
  };


  const joinAnotherGame = () => {
    if (props.onJoinAnotherGame) {
      dispatch(fetchWalletBalance(false));
      props.onJoinAnotherGame();
      return;
    }
    if (contestMetaData?.isTournament) {
      TournamentLudoSubscriptionManager.getInstance().handleJoin(contestMetaData, true)
    } else {
      LudoSubscriptionManager.getInstance().handleJoin(contestMetaData, true)
    }
  };

  const getIssue = () => {
    switch (issueType) {
      case ISSUE_TYPE.DISCONNECTED:
        return {
          icon: ImageConstants.TRUMP_DISCONNECTED,
          title: 'Reconnecting...',
          message: 'You are disconnected. Please try reconnecting to a network to resume the game.',
          eventKey: COMMON_EVENT_KEY.DISCONNECTED_POP_UP,
        };
      case ISSUE_TYPE.RECONNECTED:
        return {
          icon: ImageConstants.TRUMP_RECONNECTED,
          title: 'Connected',
          message: 'Please wait. The game is resuming.',
          eventKey: COMMON_EVENT_KEY.RECONNECTED_POP_UP,
        };
      case ISSUE_TYPE.ABANDONED_ERROR:
        return {
          icon: ImageConstants.TRUMP_ABANDONED_ERROR,
          title: 'Something Went Wrong',
          message: 'The game ran into an error. We will refund your money. Please start a new game.',
          topCta: { title: 'EXIT TO LOBBY', action: quitGame },
          eventKey: COMMON_EVENT_KEY.ABANDONED_ERROR_POP_UP,
        };
      case ISSUE_TYPE.RECONNECTED:
        return {
          icon: ImageConstants.TRUMP_RECONNECTED,
          title: 'Connected',
          message: 'Looks like your connection is back. Resume the game now!',
          eventKey: COMMON_EVENT_KEY.RECONNECTED_POP_UP,
        };
      case ISSUE_TYPE.ABANDONED_TIME:
        return {
          icon: ImageConstants.TRUMP_ABANDONED_TIME,
          title: 'Waiting for players...',
          message: 'We could not find other players yet. You can wait more or try another contest.',
          topCta: { title: 'KEEP WAITING', action: joinAnotherGame },
          bottomCta: { title: 'Exit to lobby', action: quitGame },
          eventKey: COMMON_EVENT_KEY.ABANDONED_TIME_POP_UP,
        };
      case ISSUE_TYPE.EXIT:
        return {
          icon: ImageConstants.TRUMP_EXIT_POPUP,
          title: 'Exit Game?',
          message:
            'If you choose to leave now, you will forfeit your joining fee and you will NOT be able to join this game back.',
          leftCta: {
            title: 'LEAVE',
            action: () => {
              quitGame();
              getExitPopUpEventParams && buyStarsLogService(COMMON_EVENT_KEY.QUIT_CLICK, getExitPopUpEventParams());
            },
          },
          rightCta: { title: 'STAY', action: closePopup },
        };
      case ISSUE_TYPE.JOIN_FAILED:
        return {
          icon: ImageConstants.TRUMP_ABANDONED_ERROR,
          title: 'Table Join Failed',
          message: 'Sorry, we could not join you in this contest. Please try joining other contests.',
          topCta: { title: 'EXIT TO LOBBY', action: quitGame },
          eventKey: COMMON_EVENT_KEY.ABANDONED_TIME_POP_UP,
        };
      case ISSUE_TYPE.WINNINGS_DELAYED:
        return {
          icon: ImageConstants.TRUMP_WINNINGS_DELAYED_ICON,
          title: 'Oh oh! Looks like we are experiencing some issues',
          message:
            'We were unable to process the results. Please check your “My Contests” section for winnings or refund of the contest in 1 hour.',
          topCta: { title: 'EXIT TO LOBBY', action: quitGame },
          eventKey: COMMON_EVENT_KEY.WINNINGS_DELAYED_POP_UP,
        };
      case ISSUE_TYPE.GAME_UNDER_MAINTENANCE:
        return {
          icon: ImageConstants.TRUMP_GAME_MAINTENANCE_ICON,
          title: 'We are making your experience better',
          message: 'We are currently upgrading your game experience. We will be back soon.',
          topCta: { title: 'PLAY FANTASY', action: quitGame },
          eventKey: COMMON_EVENT_KEY.GAME_UNDER_MAINTENANCE_POP_UP,
        };
      case ISSUE_TYPE.DECK_REFRESHED:
        return {
          icon: ImageConstants.TRUMP_DECK_REFRESHED_ICON,
          title: 'Deck Refreshed',
          message: 'Current players deck has been changed to new one. Keep playing keep winning.',
          topCta: { title: 'CLOSE', action: closePopup },
          eventKey: COMMON_EVENT_KEY.DECK_REFRESHED,
        };
    }
  };

  const issue = getIssue();

  const getCtas = () => {
    return issue?.topCta ? (
      <View style={styles.verticalCta}>
        <TouchableOpacity onPress={issue.topCta.action} style={styles.topCta}>
          <Text style={styles.topCtaText}>{issue.topCta.title}</Text>
        </TouchableOpacity>
        {issue.bottomCta ? (
          <Text style={styles.bottomCta} onPress={issue.bottomCta.action}>
            {issue.bottomCta.title}
          </Text>
        ) : null}
      </View>
    ) : issue?.leftCta && issue.rightCta ? (
      <View style={styles.horizontalCta}>
        <TouchableOpacity onPress={issue.leftCta.action} style={styles.leftCta}>
          <Text style={styles.leftCtaText}>{issue.leftCta.title}</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={issue.rightCta.action} style={styles.rightCta}>
          <Text style={styles.rightCtaText}>{issue.rightCta.title}</Text>
        </TouchableOpacity>
      </View>
    ) : null;
  };

  useEffect(() => {
    issue.eventKey && buyStarsLogService(issue.eventKey, issue.eventProps ? issue.eventProps : {});
  }, [issue]);

  return (
    <LinearGradient
      locations={[0, 1]}
      colors={[gradientStart || palette.whiteColor, gradientEnd || palette.gameplayIssuePopupGradientEnd]}
      start={{ x: 0, y: 0 }}
      end={{ x: 0, y: 1 }}
      style={[styles.containerStyle, props.style || {}]}
    >
      <Text style={[styles.titleStyle, incomingTitleStyle]}>{issue?.title}</Text>
      <Image source={issue?.icon || ImageConstants.TRUMP_DISCONNECTED} style={[styles.iconStyle, styles.noMarginTop]} resizeMode="contain" />
      <Text style={[styles.messageStyle, incomingMessageStyle]}>{issue?.message}</Text>
      {getCtas()}
    </LinearGradient>
  );
};

export const styles = StyleSheet.create({
  containerStyle: {
    height: 350,
    width: 300,
    justifyContent: 'space-around',
    alignItems: 'center',
    borderRadius: 15,
    elevation: 10,
    padding: 10
  },
  iconStyle: {
    height: 150,
    width: 150,
    marginTop: 20,
  },
  titleStyle: {
    fontSize: 20,
    fontWeight: FONT_WEIGHT.SEMI_BOLD,
    color: palette.dodgerBlue,
    textAlign: 'center',
  },
  messageStyle: {
    fontSize: 12,
    fontWeight: FONT_WEIGHT.SEMI_BOLD,
    color: palette.blackColor,
    textAlign: 'center',
    marginBottom: 4,
  },
  verticalCta: {
    justifyContent: 'center',
    alignItems: 'center',
    width: '100%',
    marginVertical: 10,
    padding: 5
  },
  horizontalCta: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    width: '100%',
  },
  topCta: {
    width: '90%',
    height: 32,
    marginVertical: 5,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: palette.azureRadianceColor,
    borderRadius: 4
  },
  topCtaText: {
    fontSize: 14,
    fontWeight: FONT_WEIGHT.SEMI_BOLD,
    color: palette.whiteColor,
  },
  bottomCta: {
    fontSize: 13,
    fontWeight: FONT_WEIGHT.MEDIUM,
    color: palette.trumpModalCancel,
    borderBottomColor: palette.trumpModalCancel,
    borderBottomWidth: 1,
    textAlign: 'center',
  },
  leftCta: {
    width: '40%',
    height: 40,
    borderWidth: 1,
    borderColor: palette.dodgerBlue,
    borderRadius: 4,
    alignItems: 'center',
    justifyContent: 'center'
  },
  leftCtaText: {
    fontSize: 14,
    fontWeight: FONT_WEIGHT.SEMI_BOLD,
    color: palette.dodgerBlue,
    textAlign: 'center',
    textAlignVertical: 'center',
  },
  rightCta: {
    width: '40%',
    height: 40,
    backgroundColor: palette.azureRadianceColor,
    borderRadius: 4,
    alignItems: 'center',
    justifyContent: 'center'
  },
  rightCtaText: {
    fontSize: 14,
    fontWeight: FONT_WEIGHT.SEMI_BOLD,
    color: palette.whiteColor,
  },
});

