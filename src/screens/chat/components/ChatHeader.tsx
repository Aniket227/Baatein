import React, { useMemo } from "react";
import { View, Text, StyleSheet, TouchableOpacity } from "react-native";
import { palette } from "../../../theme/palette";
import FastImage from "@d11/react-native-fast-image";
import { ImageConstants } from "../../../constants/image-constants";
import { useNavigation } from "@react-navigation/native";
import { ButtonWithImage } from "../../../components/common/button-with-image";
import { useTranslation } from "react-i18next";
import { fonts } from "../../../utils/fonts";
import { RootState, useAppSelector } from "../../../store";
import { AddCoin } from "../../../components/common/baatein-header";
import { useSelector } from "react-redux";

export const ChatHeader = ({ isExpertAstro, name, status, avatar, tagging, isExpert, onPlayGame, isProcessingJoin, isNewUser, showAgentProfile, setShowAgentProfile, setHeaderHeight }: any) => {
  const coins = useSelector((state:RootState)=>state?.addCash?.availableBalance)
  const addCashExp = useSelector((state: RootState) => state.abExp?.addCashExp);
  const voiceModeExp = useSelector((state: RootState) => state.abExp?.voiceModeExp);
  const navigation = useNavigation();
  const { t } = useTranslation()
  const isHindiEnabled = useAppSelector((state: RootState) => state.developerOptions.isHindiEnabled);
  const styles = useMemo(() => createStyles(), [isHindiEnabled]);
  const onBackPress = () => {
    navigation.goBack()
  }

  const disableAddCashNavigation = useMemo(() => {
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
    <View style={styles.header} onLayout={(e)=>setHeaderHeight(e.nativeEvent.layout.height)}>
      <TouchableOpacity onPress={onBackPress}>
        <FastImage resizeMode='contain' source={ImageConstants.LEFT_ARROW_ICON} style={styles.backIcon} />
      </TouchableOpacity>
      {(!isExpertAstro && (isNewUser || showAgentProfile )) ? <Text style={styles.headerText}>{t('chat.you_are_talking_to')}</Text> :<>
      <TouchableOpacity style={styles.headerButton} onPress={()=>setShowAgentProfile(true)}>
      <FastImage source={avatar} style={styles.avatar} />
      <View style={styles.flex}>
        <View style={styles.nameContainer}>
          <Text style={styles.name}>{name}</Text>
          {/* {isExpert && <Text style={styles.tag}>{tagging}</Text>} */}
        </View>
        {isExpertAstro ? <Text allowFontScaling={false} style={styles?.expertAstro}>{tagging}</Text> : <Text style={styles.status}>• {status}</Text>}
      </View>
      </TouchableOpacity>
      {showAddCash && <AddCoin disable={disableAddCashNavigation} coins={coins?.toString() || ""} navigation={navigation}/>}
        {/* {!isExpert && <ButtonWithImage touchEnabled={true} buttonTitle={isProcessingJoin.current ? "Starting Game..." : "Play Game"} containerStyle={styles.primaryBtn} buttonTitleStyle={styles.btnText} onButtonPress={onPlayGame} />} */}
      </>}
    </View>
  );
};

const createStyles = () => StyleSheet.create({
  flex: {
    flex: 1
  },
  headerButton: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    padding: 12,
    backgroundColor: palette.whiteColor,
    elevation: 3,
  },
  nameContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  tag: {
    backgroundColor: palette.lightPurpleColor,
    paddingHorizontal: 5,
    paddingVertical: 2,
    borderRadius: 6,
    color: palette.purpleColor,
    fontFamily: fonts.semibold(),
    fontSize: 8
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    marginHorizontal: 8,
  },
  name: {
    fontSize: 16,
    fontFamily: fonts.semibold(),
    color: palette.blackColor
  },
  headerText:{
    fontSize: 16,
    fontFamily: fonts.semibold(),
    color: palette.blackColor,
    marginLeft: "5%",
  },
  status: {
    fontSize: 12,
    color: palette.lightGreenTextColor,
    fontFamily: fonts.medium()
  },
  backIcon: {
    width: 20,
    height: 20
  },
  primaryBtn: {
    backgroundColor: palette.purpleColor,
    paddingTop: 4,
    paddingBottom: 2,
    paddingHorizontal: 15,
    borderRadius: 30,
    alignItems: "center",
    justifyContent: "center"
  },
  btnText: {
    color: palette.whiteColor,
    fontSize: 13,
    textAlign: "center",
    fontFamily: fonts.bold(),
  },
  expertAstro: {
    fontSize: 10,
    color: "#666464",
    fontFamily: fonts?.regular()
  }
});
