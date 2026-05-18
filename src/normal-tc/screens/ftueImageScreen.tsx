import { useNavigation } from "@react-navigation/core";
import isEmpty from "lodash/isEmpty";
import React, { useCallback, useEffect, useMemo } from "react";
import { StyleSheet, TouchableOpacity } from "react-native";
import FastImage from "@d11/react-native-fast-image";
import { useDispatch, useSelector } from "react-redux";
import { RootState } from "../../store";
import { buyStarsLogService } from "../../services/analyticsService";
import { IS_USER_SHOWN_TCV4_FTUE_BANNER } from "../../types/auth";

export const FtueImageScreen = () => {
  const dispatch = useDispatch();
  const navigation = useNavigation();
  const { showTCV4FTUEBanner } = useSelector((state: RootState) => state.commonConfig);
  const { isUserShownV4FTUEBanner } = useSelector((state: RootState) => state.user);
  const { tcV4FirstImage } = useSelector((state: RootState) => state.trumpFTUE);

  const onFTUEImageClicked = useCallback(() => {
    dispatch({ type: IS_USER_SHOWN_TCV4_FTUE_BANNER, payload: true });
    buyStarsLogService("TC V4 Intro page Clicked");
  },[dispatch])
  
  useEffect(() => {
    if (isUserShownV4FTUEBanner) {
      navigation.goBack();
    }
  }, [isUserShownV4FTUEBanner]);

  useEffect(() => {
    if (showTCV4FTUEBanner && !isEmpty(tcV4FirstImage)) {
      buyStarsLogService("TC V4 Intro page loaded");
    }
  }, [showTCV4FTUEBanner, tcV4FirstImage])

  const memoizedImageUri = useMemo(() => {
    return { uri: tcV4FirstImage }
  }, [tcV4FirstImage])

  return (
    !isUserShownV4FTUEBanner && showTCV4FTUEBanner && !isEmpty(tcV4FirstImage) ? (
      <TouchableOpacity onPress={onFTUEImageClicked} >
        <FastImage source={memoizedImageUri} style={styles.imageStyle} resizeMode='contain' />
      </TouchableOpacity>
    ) : null
  );
}

const styles = StyleSheet.create({
  imageStyle: {
    height: "100%",
    width: "100%"
  }
})