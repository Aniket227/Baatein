import dayjs, { Dayjs } from 'dayjs';
import { useEffect, useRef } from 'react';
import { AppState, NativeEventSubscription } from 'react-native';
import RNRestart from 'react-native-restart-newarch';
import { useSelector } from 'react-redux';
import { APP_RESTARTED, APP_STATE_CHANGED, buyStarsLogService, EVENT_KEY } from '../services/analyticsService';
import { RootState } from '../store';

interface IAppState {
  state: string;
  time: Dayjs;
}

export default function AppRestartTimer() {

  const idleAppRestartTime = useSelector((state: RootState) => state.remoteConfig.idleAppRestartTime);
  const appState = useRef<IAppState>({
    state: AppState.currentState,
    time: dayjs(),
  });
  const subscription = useRef<NativeEventSubscription | undefined>(undefined);

  const manageSubsciption = () => {
    const limit = idleAppRestartTime ? idleAppRestartTime : 15;
    if (subscription.current) subscription.current.remove();

    subscription.current = AppState.addEventListener('change', nextAppState => {
      if (
        appState.current.state === 'background' &&
        nextAppState === 'active'
      ) {
        if (dayjs().diff(dayjs(appState.current.time), 'minutes') >= limit) {
          buyStarsLogService(APP_RESTARTED);
          RNRestart.restart();
          return;
        }
      } else if (
        appState.current.state === 'active' &&
        nextAppState === 'background'
      ) {
        appState.current.time = dayjs();
      }
      appState.current.state = nextAppState;
      buyStarsLogService(
        APP_STATE_CHANGED,
        {
          [EVENT_KEY.STATUS]: appState.current.state,
        },
        true,
      );
    });
  };
  useEffect(() => {
    manageSubsciption();
    return () => {
      if (subscription.current) subscription.current.remove();
    };
  }, [idleAppRestartTime]);

  return null;
}
