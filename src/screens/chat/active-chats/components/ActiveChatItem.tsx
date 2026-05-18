import React, { memo, useCallback, useMemo } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { palette } from '../../../../theme/palette';
import { ROUTE_NAMES } from '../../../../navigation/constants';
import FastImage from '@d11/react-native-fast-image';
import { buyStarsLogService, CLICK_EVENT, EVENT_KEY } from '../../../../services/analyticsService';
import { ACTIVE_CHAT_WIDGETS } from '../../../../services/analyticsService/event-constants';
import { fonts } from '../../../../utils/fonts';
import { RootState, useAppSelector } from '../../../../store';

interface Props {
  name: string;
  lastMessage: string;
  time: string;
  image_url: string;
  unread?: number;
  conversationId: string;
  agent_id: string;
  isExpert?: boolean;
  tagging?: string;
}

export const ActiveChatItem = memo(function ActiveChatItem({ name, lastMessage, time, image_url, unread, conversationId, agent_id, isExpert, tagging }: Props) {
  const navigation = useNavigation() as any;
  const isHindiEnabled = useAppSelector((state: RootState) => state.developerOptions.isHindiEnabled);
  const styles = useMemo(() => createStyles(), [isHindiEnabled]);
  const onActiveChatPress = useCallback(() => {
    buyStarsLogService(CLICK_EVENT, {
      [EVENT_KEY.PAGE_NAME_KEY]: ROUTE_NAMES.ACTIVE_CHATS_SCREEN,
      [EVENT_KEY.WIDGET_NAME_KEY]: ACTIVE_CHAT_WIDGETS.ACTIVE_CHAT_ITEM,
    });
    navigation.navigate(ROUTE_NAMES.CHAT_SCREEN, { conversation_id: conversationId, agentData: { name, image_url, isExpert, tagging }, agent_id, isExpertAstro: isExpert });
  }, [navigation, conversationId, name, image_url, isExpert, tagging, agent_id]);
  const timeStyle = useMemo(() => {
      return (unread && unread > 0) ? [styles.time,{color: palette.unreadGreen}] : styles.time

  }, [unread])
  return (
    <TouchableOpacity onPress={onActiveChatPress}>
      <View style={[styles.container]}>
        <FastImage source={{ uri: image_url }} style={styles.avatar} />
        <View style={styles.center}>
          <View style={styles.nameContainer}>
            <Text style={styles.name}>{name}</Text>
            {isExpert &&<Text style={styles.expertBadge}>{tagging}</Text>}
          </View>
          <Text style={styles.message} numberOfLines={1}>{lastMessage}</Text>
        </View>
        <View style={styles.right}>
          <Text style={timeStyle}>{time}</Text>
          { (unread != undefined && unread > 0)  && (
            <View style={styles.badge}>
              <Text style={styles.badgeText}>{unread}</Text>
            </View>
          )}
        </View>
      </View>
    </TouchableOpacity>
  );
});

const createStyles = () => StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    backgroundColor: palette.whiteColor,
    borderRadius: 12,
    marginBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#D9D9D94D',
  },
  avatar: {
    width: 52,
    height: 52,
    borderWidth: 2.5,
    borderColor: palette.whiteColor,
    elevation: 5,
    shadowColor: palette.blackColor,
    borderRadius: 26,
    marginRight: 12,
    backgroundColor: palette.whiteColor
  },
  center: {
    flex: 1,
  },
  name: {
    color: palette.brownDarkColor,
    fontSize: 16,
    fontFamily: fonts.semibold(),
  },
  message: {
    color: palette.brownDarkColor,
    fontSize: 10,
    marginTop: 2,
    fontFamily: fonts.regular(),
    maxWidth: '95%'
  },
  right: {
    alignItems: 'flex-end',
  },
  time: {
    color: palette.blackColor,
    fontSize: 10,
  },
  badge: {
    height: 20,
    aspectRatio: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: palette.unreadGreen,
    borderRadius: 50,
    marginTop: 6,
  },
  badgeText: {
    color: palette.whiteColor,
    fontSize: 10,
    fontFamily: 'Inter-SemiBold',
  },
  nameContainer:{
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5
  },
  expertBadge:{
    paddingHorizontal: 5,
    paddingVertical: 2,
    backgroundColor: palette.lightPurpleColor,
    color: palette.purpleColor,
    fontSize: 8,
    marginLeft: 6,
    borderRadius: 6,
    fontFamily: fonts.semibold(),
  }
});



