import { subscribeData, unsubscribeData, getData } from '../cric_ludo/realtimeservice';
import store from '../../store';
import {
  setLiveLudoIncomingRequest,
  setCurrentLiveGameId,
  setLiveGameInfo,
  setSessionId,
  setAudioChatData,
  setLiveLudoIncomingRequestRejected,
  setLiveLudoIncomingRequestFailed
} from '../redux/actions/ludo-game/ludoLiveGameStore';

interface SessionData {
  id: string
  currentGame: {
    id: string;
    gameInfo: string;
  };
  games: string[];
  voiceChatDetails?: {
    channelId: number;
    creatorVoiceAuthToken: string;
    userVoiceAuthToken: string;
  };
}

class LudoLiveSessionManager {
  private static instance: LudoLiveSessionManager | null = null;
  private statusSubscription: ((data: any) => void) | null = null;
  private gamesSubscription: ((data: any) => void) | null = null;
  private currentUserId: string | null = null;
  private currentRequestId: string | null = null;
  private creatorLudoLiveContestId: number | null = null;
  private statusPath: string | null = null;
  private gamesPath: string | null = null;

  private constructor() { }

  public static getInstance(): LudoLiveSessionManager {
    if (!LudoLiveSessionManager.instance) {
      LudoLiveSessionManager.instance = new LudoLiveSessionManager();
    }
    return LudoLiveSessionManager.instance;
  }

  public reset(): void {
    this.unsubscribeFromAll();
    this.currentUserId = null;
    this.currentRequestId = null;
    this.creatorLudoLiveContestId = null;
    this.statusPath = null;
    this.gamesPath = null;
  }

  public getCurrentUserId(): string | null {
    return this.currentUserId;
  }

  public getCurrentRequestId(): string | null {
    return this.currentRequestId;
  }

  public subscribeToCurrentGame(userId: string, requestId: string, contestId: number): void {
    this.currentUserId = userId;
    this.currentRequestId = requestId;
    this.creatorLudoLiveContestId = contestId;
    
    this.statusPath = `/ludo-live/requests/${contestId}/status`;
    this.gamesPath = `/ludo-live/requests/${contestId}/session/currentGame/id`;

    this.subscribeToStatusUpdates();
  }

  private subscribeToStatusUpdates(): void {
    if (!this.statusPath || !this.currentRequestId || !this.creatorLudoLiveContestId) {
      return;
    }

    this.statusSubscription = subscribeData(
      this.statusPath,
      async (gamesRequestStatus: any) => {
        const isCurrentRequest = await this.isCurrentRequest();
        if (!isCurrentRequest) {
          return;
        }

        if (gamesRequestStatus === 'ACCEPTED') {
          // Unsubscribe from status updates and subscribe to game updates
          this.unsubscribeFromStatus();
          this.subscribeToGameUpdates();
        } else if (gamesRequestStatus === 'REJECTED' || gamesRequestStatus === 'EXPIRED') {
          store.dispatch(setLiveLudoIncomingRequestRejected(true));
        } else if (gamesRequestStatus === 'FAILED') {
          store.dispatch(setLiveLudoIncomingRequestFailed(true));
        }
      }
    );
  }

  private subscribeToGameUpdates(): void {
    if (!this.gamesPath || !this.currentRequestId || !this.creatorLudoLiveContestId) {
      return;
    }

    this.gamesSubscription = subscribeData(
      this.gamesPath,
      async (gameId: any) => {
        const isCurrentRequest = await this.isCurrentRequest();
        if (!isCurrentRequest) {
          return;
        }

        const incomingRequest = await getData(
          `/ludo-live/requests/${this.creatorLudoLiveContestId}`
        );

        store.dispatch(
          setLiveLudoIncomingRequest({
            status: incomingRequest?.status,
            userId: incomingRequest?.userId,
            contestRuleId: incomingRequest?.contestRuleId,
            creatorId: incomingRequest?.creatorId,
            id: incomingRequest?.id,
            requestGameCount: incomingRequest?.requestGameCount,
          })
        );

        const session = incomingRequest?.session;
        const games = session?.games;

        if (games && Array.isArray(games) && games.length > 0) {
          const gameId = session?.currentGame?.id;
          const sessionInfo = session?.currentGame?.gameInfo;
          const audioChatData = session?.voiceChatDetails;

          if (session?.id) {
            store.dispatch(setSessionId(session.id));
          }

          if (gameId && sessionInfo) {
            store.dispatch(setCurrentLiveGameId(gameId));
            store.dispatch(setLiveGameInfo(sessionInfo));

            const gameInfoPattern = /^(\d+)\/\1$/;
            // Unsubscribe after the last game
            if (gameInfoPattern.test(sessionInfo || '')) {
              this.unsubscribeFromGames();
            }

            if (audioChatData) {
              store.dispatch(
                setAudioChatData({
                  audioChatData,
                  currentUserId: this.currentUserId,
                  incomingRequest,
                })
              );
            }
          }
        }
      }
    );
  }

  private async isCurrentRequest(): Promise<boolean> {
    if (!this.creatorLudoLiveContestId) {
      return false;
    }

    const liveRequest = await getData(
      `/ludo-live/requests/${this.creatorLudoLiveContestId}`
    );
    
    const id = liveRequest?.id;
    const contestRuleId = liveRequest?.contestRuleId;

    return id == this.currentRequestId && contestRuleId == this.creatorLudoLiveContestId;
  }

  private unsubscribeFromStatus(): void {
    if (this.statusSubscription && this.statusPath) {
      unsubscribeData(this.statusPath, this.statusSubscription);
      this.statusSubscription = null;
    }
  }

  private unsubscribeFromGames(): void {
    if (this.gamesSubscription && this.gamesPath) {
      unsubscribeData(this.gamesPath, this.gamesSubscription);
      this.gamesSubscription = null;
    }
  }

  private unsubscribeFromAll(): void {
    this.unsubscribeFromStatus();
    this.unsubscribeFromGames();
  }
}

export default LudoLiveSessionManager; 