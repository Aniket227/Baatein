import { FirebaseDatabaseTypes } from '@react-native-firebase/database';
import store from '../../store';
import { setHCGameId } from '../action/hc-game-action';
import { HCGameSubscriber } from './game-subscriber';
import { HCRealtimeDataAccessorService } from './real-time-data-service';
class MatchMakingService {
  matchMakingSubscriber: ((a: FirebaseDatabaseTypes.DataSnapshot, b?: string | null | undefined) => void) | undefined = undefined;
  referenceId: number | undefined = undefined;

  gameInitializer = () => {
    HCGameSubscriber.initializeGame();
  };

  matchMakingCallback = (gameId: string) => {
    if (gameId && gameId.length) {
      HCRealtimeDataAccessorService.setGameId(gameId);
      store.dispatch(setHCGameId(gameId));
      this.gameInitializer();
      this.stopMatchMaking(this.referenceId);
    }
  };

  matchMakingInitializer = (referenceId: number) => {
    if (this.matchMakingSubscriber) {
      this.stopMatchMaking(this.referenceId);
    }
    this.referenceId = referenceId;
    const matchMakingCallback = this.matchMakingCallback;
    const matchMakingSubscription = HCRealtimeDataAccessorService.subscribeUserMatchMaking(referenceId, matchMakingCallback);
    this.matchMakingSubscriber = matchMakingSubscription;
  };

  stopMatchMaking = (referenceId: number | undefined) => {
    if (referenceId) {
      this.matchMakingSubscriber &&
        HCRealtimeDataAccessorService.unsubscribeUserMatchMaking(referenceId, this.matchMakingSubscriber);
      this.referenceId = undefined;
      this.matchMakingSubscriber = undefined;
    }
  };
}

export const HCMatchMakingService = new MatchMakingService();
