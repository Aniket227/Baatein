import { useEffect, useState } from "react";
import NetInfo, { NetInfoCellularGeneration, NetInfoCellularState, NetInfoState, NetInfoStateType, NetInfoWifiState } from '@react-native-community/netinfo';
import { isNumber } from "lodash";

export function useNetworkInfo() {
  const [isConnected, setConnected] = useState<boolean>(true);
  const [isInternetReachable, setInternetReachable] = useState<boolean>(true);
  const [networkStrength, setNetworkStrength] = useState<number | null>(null);

  useEffect(() => {
    const unsubscribe = NetInfo.addEventListener((state: NetInfoState) => {
      if (!state.isConnected) {
        setConnected(false);
        setInternetReachable(false);
        setNetworkStrength(null);
      } else if (state.isConnected) {
        setConnected(true);
        let canReachInternet = true;
        if (state.isInternetReachable === false) {
          canReachInternet = false;
        }
        setInternetReachable(canReachInternet);
        setNetworkStrength(state?.details?.strength)
      }
    });
    return () => {
      unsubscribe();    
    }
  }, []);

  return {isConnected, isInternetReachable, networkStrength}
}

const isCellularNetworkGood = (netInfo: NetInfoCellularState) => {
  if (netInfo.details.cellularGeneration === null) {
    return true;
  }
  switch(netInfo.details.cellularGeneration) {
    case NetInfoCellularGeneration["2g"]:
    case NetInfoCellularGeneration["3g"]:
      // do something  
      return false;
    case NetInfoCellularGeneration["4g"]:
    case NetInfoCellularGeneration["5g"]:
      return true;  
  }
}

const isWifiNetWorkGood = (netInfo: NetInfoWifiState) => {
  if (isNumber(netInfo.details.strength)) {
    if (netInfo.details.strength < 10) {
      return false;
    }
  }
  return true;
}
