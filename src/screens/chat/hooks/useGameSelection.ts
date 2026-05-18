import { useRef } from "react";
import { useNavigation } from "@react-navigation/native";
import { useAppDispatch, useSelector } from "../../../store";
import { RootState } from "../../../store";
import { hcJoinContest } from "../../../hand-cricket/action/hc-contest-action";
import { setAgentData } from "../../../hand-cricket/action/hc-game-action";
import { HCGameSubscriber } from "../../../hand-cricket/subscriber/game-subscriber";
import LudoSubscriptionManager from "../../../ludo/cric_ludo/ludo-firebase-subscribers-manger";
import { ROUTE_NAMES } from "../../../navigation/constants";
import { buyStarsLogService, CHAT_SCREEN_WIDGETS, CLICK_EVENT, EVENT_KEY } from "../../../services/analyticsService";
import { joinContestNormalTC } from "../../../store/slices";
import { GAME_TYPES } from "../../../types/gameTypes";
import { AgentV2 } from "../../../types/aiTypes";

export const useGameSelection = (
  conversationId: string | undefined,
  agentId: string | undefined,
  agentData: AgentV2 | undefined,
  userId: string | undefined,
  resetAudioState: () => Promise<void>
) => {
  const dispatch = useAppDispatch();
  const navigation = useNavigation<any>();
  const isProcessingJoin = useRef(false);

  const handleGameSelection = async (gameType: string) => {
    resetAudioState();
    buyStarsLogService(CLICK_EVENT, {
      [EVENT_KEY.PAGE_NAME_KEY]: ROUTE_NAMES.CHAT_SCREEN,
      [EVENT_KEY.WIDGET_NAME_KEY]: CHAT_SCREEN_WIDGETS.START_GAME_BUTTON,
      [EVENT_KEY.GAME_TYPE]: gameType,
      [EVENT_KEY.USER_ID]: userId,
    });
    if (isProcessingJoin.current) return;
    isProcessingJoin.current = true;

    const resetProcessingFlag = () => {
      setTimeout(() => {
        isProcessingJoin.current = false;
      }, 500);
    };

    try {
      dispatch(setAgentData(agentData));
      const propsData = { conversationId, agentData, agentId };

      if (gameType === GAME_TYPES.HAND_CRICKET) {
        const joinData = await dispatch(hcJoinContest({
          contestId: null,
          agentId: agentId || '',
          userId: userId || '',
          conversation_id: conversationId,
          gameType: gameType,
          tcVersion: GAME_TYPES.HAND_CRICKET
        }));
        HCGameSubscriber.subscribeChatSummary(joinData?.data.contestInstanceId || '', conversationId);
        navigation.navigate(ROUTE_NAMES.CHAT_GAMEPLAY_SCREEN, {
          conversationId: conversationId,
          agentData: agentData,
          agentId: agentId,
          contestInstanceId: joinData?.data?.contestInstanceId,
          gameType: GAME_TYPES.HAND_CRICKET
        });
        resetProcessingFlag();
      } else if (gameType === GAME_TYPES.CLASSIC_LUDO || gameType === GAME_TYPES.CRIC_LUDO) {
        const isClassicLudo = gameType === GAME_TYPES.CLASSIC_LUDO;
        LudoSubscriptionManager.getInstance().handleJoinChatLudo(
          isClassicLudo ? GAME_TYPES.CLASSIC_LUDO : GAME_TYPES.CRIC_LUDO,
          false,
          propsData,
          null,
          `${userId}`,
          { agentId: agentId, version: gameType === GAME_TYPES.CLASSIC_LUDO ? "LUDO_V2" : "LUDO_V1" },
          false,
          () => {
            resetProcessingFlag();
          }
        );
      } else if (gameType === "TRUMP_CARD") {
        const joinData = await dispatch(joinContestNormalTC({
          contestId: null,
          agentId: agentId || '',
          userId: userId || '',
          conversation_id: conversationId,
          gameType: gameType,
          tcVersion: "HAND_CRICKET",
          conversationId: conversationId
        }));
        navigation.navigate(ROUTE_NAMES.CHAT_GAMEPLAY_SCREEN, {
          conversationId: conversationId,
          agentData: agentData,
          agentId: agentId,
          contestInstanceId: joinData?.payload?.data?.contestInstanceId,
          gameType: GAME_TYPES.STAT_CLASH
        });
        resetProcessingFlag();
      }
    } catch (error) {
      console.error("Error joining game:", error);
      resetProcessingFlag();
    }
  };

  return {
    handleGameSelection,
    isProcessingJoin,
  };
};

