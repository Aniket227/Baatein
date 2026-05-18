import React, { useEffect, useRef, useState } from 'react';
import { View, StyleSheet, ViewStyle, Image, DeviceEventEmitter, Text } from 'react-native';
import { ImageConstants } from '../../constants/image-constants';
import { firebase } from '@react-native-firebase/auth';
import BackgroundTimer from 'react-native-background-timer';
import { useNetworkInfo } from '../../hooks/useNetworkInfo';
import KeepAwake from "../../native-modules/keep-awake";
import { CL_EVENT_KEY as CL_EVENT_KEY_CONSTANTS } from '../../services/analyticsService/cric-ludo-event-constants';
import { buyStarsLogService, CL_EVENT_KEY } from '../../services/analyticsService';

type NetworkStrengthProps = {
  positionStyle?: ViewStyle;
  gameId?: string | null
  warnUser?: boolean;
};

const PingWatingTime = 2000
const NetworkStrengthIndicator: React.FC<NetworkStrengthProps> = ({ positionStyle, gameId, warnUser = false }) => {
  const { isConnected, isInternetReachable } = useNetworkInfo();
  const [isFirebaseConnected, setFirebaseConnected] = useState<boolean>(false);
  const [ping, setPing] = useState<number>(0);


  const networkStrengthRef = useRef<NetworkStrength>(NetworkStrength.Good);

  const pingDelayTimerRef = useRef(null)
  useEffect(() => {
    const pingListener = DeviceEventEmitter.addListener('PingerValue', ({ ping, error }: { ping: number; error: string }) => {
      BackgroundTimer.clearTimeout(pingDelayTimerRef.current)
      setPing(ping);
      pingDelayTimerRef.current = BackgroundTimer.setTimeout(() => {
        setPing(PingWatingTime);
      }, PingWatingTime);
    });
    const connectedRef = firebase.database().ref('.info/connected');
    const cb = connectedRef.on('value', (snap) => {
      setFirebaseConnected(snap.val() === true);
    });
    return () => {
      pingListener.remove();
      connectedRef.off('value', cb);
      KeepAwake?.stopPinging();
    };
  }, []);

  useEffect(() => {
    if (isConnected && isFirebaseConnected) {
      KeepAwake?.startPinging(1000);
      buyStarsLogService(CL_EVENT_KEY_CONSTANTS.CONNECTIVITY_CHANGE, {
        isConnected: true,
        isFirebaseConnected,
        isInternetReachable,
        [CL_EVENT_KEY.GAME_ID]: gameId
      });
    } else {
      KeepAwake?.stopPinging();
      buyStarsLogService(CL_EVENT_KEY_CONSTANTS.CONNECTIVITY_CHANGE, {
        isConnected: false,
        isFirebaseConnected,
        isInternetReachable,
        [CL_EVENT_KEY.GAME_ID]: gameId
      });
    }
  }, [isConnected, isFirebaseConnected, isInternetReachable]);

  const pushNetworkLog = (strength: NetworkStrength) => {
    buyStarsLogService(CL_EVENT_KEY_CONSTANTS.CONNECTIVITY_CHANGE, {
      isConnected,
      isFirebaseConnected,
      currentNetworkStrength: strength,
      ping,
      [CL_EVENT_KEY.GAME_ID]: gameId
    });
  };

  let currentNetworkStrength = NetworkStrength.Good
  let needNetworkLogPush = false;

  if (!isConnected || !isFirebaseConnected) {
    currentNetworkStrength = NetworkStrength.Disconnected;
    needNetworkLogPush = networkStrengthRef.current !== NetworkStrength.Disconnected;
  } else if (ping < 75) {
    currentNetworkStrength = NetworkStrength.Excellent;
    needNetworkLogPush = networkStrengthRef.current !== NetworkStrength.Excellent && networkStrengthRef.current !== NetworkStrength.Good;
  } else if (ping < 250) {
    currentNetworkStrength = NetworkStrength.Good;
    needNetworkLogPush = networkStrengthRef.current !== NetworkStrength.Good && networkStrengthRef.current !== NetworkStrength.Excellent;
  } else if (ping < 750) {
    currentNetworkStrength = NetworkStrength.Weak;
    needNetworkLogPush = networkStrengthRef.current !== NetworkStrength.Weak;
  } else {
    currentNetworkStrength = NetworkStrength.VeryWeak;
    needNetworkLogPush = networkStrengthRef.current !== NetworkStrength.VeryWeak;
  }

  networkStrengthRef.current = currentNetworkStrength;
  if (needNetworkLogPush) {
    pushNetworkLog(currentNetworkStrength);
  }

  const src = signalIconSource(currentNetworkStrength);
  return (
    <View style={[styles.container, positionStyle]}>
      {src && <Image resizeMode="contain" source={src} style={styles.icon} />}
      {
        warnUser && (currentNetworkStrength === NetworkStrength.Weak || currentNetworkStrength === NetworkStrength.VeryWeak)
          ? <Text style={styles.warnText}>{NetworkStrength.Weak.toString()}</Text>
          : null
      }
    </View>
  );
};

export enum NetworkStrength {
  Excellent = 'Excellent',
  Good = 'Good',
  Weak = 'Weak',
  VeryWeak = 'VeryWeak',
  Disconnected = 'Disconnected',
}

const signalIconSource = (nS: any) => {
  switch (nS) {
    case NetworkStrength.Excellent:
      return ImageConstants.EXCELLENT_NETWORK;
    case NetworkStrength.Good:
      return ImageConstants.GOOD_NETWORK;
    case NetworkStrength.Weak:
      return ImageConstants.WEAK_NETWORK;
    case NetworkStrength.VeryWeak:
      return ImageConstants.VERY_WEAK_NETWORK;
    case NetworkStrength.Disconnected:
      return ImageConstants.VERY_WEAK_NETWORK;
    default:
      return ImageConstants.VERY_WEAK_NETWORK;
  }
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    position: 'absolute',
    top: 0,
  },
  warnText: {
    color: "#FF3030",
    fontFamily: "Inter-Bold",
    fontWeight: "700",
    textAlign: "center",
    fontSize: 11,
  },
  icon: {
    width: 22,
    height: 18,
  },
});

export default NetworkStrengthIndicator;