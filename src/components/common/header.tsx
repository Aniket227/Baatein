import React, { useEffect, useMemo, useRef } from 'react';
import {
  Animated,
  Image,
  Text,
  TouchableOpacity,
  View,
  ViewStyle,
  TextStyle,
  ImageStyle,
} from 'react-native';
import styles from './header-styles';
import { HIT_SLOP } from '../constants/Constants';
import { ImageConstants } from '../../constants/image-constants';
import { AddCoin } from './baatein-header';
import { useNavigation } from '@react-navigation/native';
import { useSelector } from 'react-redux';
import { RootState } from '../../store';

interface IHeader {
  title: string;

  // functional props
  onGoBack?: () => void;

  // toggles
  showBackButton?: boolean;
  headerAnimation?: boolean;

  // style overrides
  containerStyle?: ViewStyle;
  titleTextStyle?: TextStyle;
  backButtonStyle?: ImageStyle;
  backButtonContainerStyle?: ViewStyle;
  showAddCoin?: boolean;
  availableBalance?: number;
  disableAddCashNavigation?: boolean
}

export const Header: React.FC<IHeader> = (props) => {
  const {
    title,
    onGoBack,
    showBackButton,
    headerAnimation,
    containerStyle,
    titleTextStyle,
    backButtonStyle,
    backButtonContainerStyle,
    showAddCoin,
    availableBalance,
    disableAddCashNavigation = true
  } = props;

  const playerPriceVisibility = useRef(new Animated.Value(0)).current;
  const addCashExp = useSelector((state: RootState) => state.abExp?.addCashExp)
  const voiceModeExp = useSelector((state: RootState) => state.abExp?.voiceModeExp)
  const { FANTASY_BACK_ICON } = ImageConstants;
  const navigation = useNavigation()
  const { hitSlopFifteen } = HIT_SLOP;

  useEffect(() => {
    const anim = Animated.timing(playerPriceVisibility, {
      toValue: headerAnimation ? 1 : 0,
      duration: 500,
      useNativeDriver: true,
    });
    anim.start();
    return () => anim.stop();
  }, [headerAnimation]);
  
  const disableAddCashNav = useMemo(() => {
    if (addCashExp?.enabled) {
      return false
    } else {
      return true
    }
  }, [addCashExp])

  const showAddCash = useMemo(() => {
    if (addCashExp?.enabled || voiceModeExp?.enabled) {
      return true
    } else {
      return false
    }
  }, [voiceModeExp, addCashExp])

  return (
    <>
      <View style={[styles.containerStyle, styles.shadowEffectStyle, containerStyle]}>
        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
          {showBackButton && (
            <TouchableOpacity
              hitSlop={hitSlopFifteen}
              onPress={onGoBack}
              style={[styles.backButtonContainerStyle, backButtonContainerStyle]}>
              <Image source={FANTASY_BACK_ICON} resizeMode='contain' style={[styles.backButtonStyle, backButtonStyle]} />
            </TouchableOpacity>
          )}
          <Text style={[styles.titleTextStyle, titleTextStyle]}>{title}</Text>
          {(showAddCoin && showAddCash) && <View style={{ flex: 1, alignItems: "flex-end" }}>
            <AddCoin disable={(disableAddCashNavigation || disableAddCashNav)} navigation={navigation} coins={availableBalance || 0} />
          </View>}
        </View>

      </View>
    </>
  );
};

Header.defaultProps = {
  headerAnimation: false,
  onGoBack: () => { },
  onAddCoins: () => { },
  showBackButton: false,
  showDrawer: false,
};
