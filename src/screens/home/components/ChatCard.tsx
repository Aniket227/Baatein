import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { palette } from '../../../theme/palette';
import { ImageConstants } from '../../../constants/image-constants';
import FastImage from '@d11/react-native-fast-image';
import { useTranslation } from 'react-i18next';
import { useMemo, useState } from 'react';
import { Shimmer } from '../../../components/common/native/shimmer';
import { Tagline } from './Tagline';
import { isSmallWidthScreen } from '../../../utils/common';
import { fonts } from '../../../utils/fonts';
import { RootState, useAppSelector } from '../../../store';

interface Props {
  _id: string,
  index: number;
  openChatModal: (selectedAgentId: string) => void;
  imageUrl: string;
  status: string;
  location?: string;
  name: string;
  age?: string;
  key_traits?: string;
  likes?: string;
  unreadMessages?: number;
  tag_line?: string;
  moveToChatScreen: (_id: string) => void;
  audioUrl?: string | null;
  playSound: (audioUrl: string | null | undefined, agent_id: string) => void;
  pauseSound: ()=>void;
  soundPlayingAgentId?: string;
  isUserTapPlayButton: boolean
}

export const ChatCard = ({ _id, index, location, name, age, tag_line, likes, openChatModal, imageUrl, status, unreadMessages, moveToChatScreen, audioUrl, playSound, pauseSound, soundPlayingAgentId, isUserTapPlayButton }: Props) => {
  const [imageLoading, setImageLoading] = useState(true);
  const { t } = useTranslation();
  const isHindiEnabled = useAppSelector((state: RootState) => state.developerOptions.isHindiEnabled);
  const styles = useMemo(() => createStyles(), [isHindiEnabled]);
  const tabsConfig = useAppSelector((state: RootState) => state.abExp.tabsConfig) || [];
  const displayLocation = location || 'Unknown Location';
  const displayAge = age || 'N/A';
  const displayStatus = status || t('home.Online');
  const cardStyle = useMemo(() => {
    return (unreadMessages && unreadMessages > 0) ? [styles.card, styles.unreadMessagesStyle] : styles.card
  }, [unreadMessages])

  const buttonText = useMemo(()=>{
    const gamesTab = Array.isArray(tabsConfig)
      ? tabsConfig?.find(item => item?.EntityName === 'GAMES')
      : undefined;
    const isGamesTabVisible = !gamesTab || gamesTab?.status !== 'INACTIVE';

    return isGamesTabVisible ? t('home.chat_and_play') : t('home.chat_now')
  },[t, tabsConfig])

  return (
    <TouchableOpacity style={styles.flex} key={index} activeOpacity={.9} onPress={() => moveToChatScreen(_id)}>
      <View style={cardStyle}>
        <View style={styles.cardContent}>
          <View style={styles.imageContainer}>
            {imageLoading && <Shimmer style={styles.imageSkeleton} />}
            <FastImage 
              source={{ uri: imageUrl || "https://picsum.photos/seed/picsum/200/300" }} 
              style={styles.image} 
              onLoadStart={() => setImageLoading(true)} 
              onLoad={() => setImageLoading(false)} 
            />
          </View>
          <View style={styles.contentContainer}>
            <View style={styles.headerContainer}>
              <View style={styles.statusContainer}>
                <View style={styles.greenDot} />
                <Text allowFontScaling={false} style={styles.statusText}>{displayStatus}</Text>
              </View>
              <View style={styles.locationContainer}>
                <FastImage resizeMode='contain' source={ImageConstants.LOCATION_PIN} style={styles.locationPinIcon} />
                <Text allowFontScaling={false} style={styles.locationText}>{displayLocation}</Text>
              </View>
            </View>
            <Text allowFontScaling={false} style={styles.nameText}>{name}{age ? `, ${displayAge}` : ''}</Text>
            <View style={styles.cardContent}>
            <View style={styles.traitsContainer}>
              <Tagline index={index} isUserTapPlayButton={isUserTapPlayButton} agent_id={_id} audioUrl={audioUrl} playSound={playSound} soundPlayingAgentId={soundPlayingAgentId} pauseSound={pauseSound} tagline={tag_line || ''}/>
              <TouchableOpacity style={styles.primaryBtn} onPress={()=>moveToChatScreen(_id)}>
                <FastImage source={ImageConstants.MESSAGE_ICON} style={styles.leftImageStyle}/>
                <Text allowFontScaling={false} style={styles.btnText}>{buttonText}</Text>
              </TouchableOpacity>
              </View>
            </View>
          </View>
        </View>
        {(unreadMessages && unreadMessages > 0) && <View style={styles.unreadMessagesView}><Text allowFontScaling={false} style={styles.unreadTextStyle}>{unreadMessages + ' ' + (unreadMessages > 1 ? t('unread_messages') : t('unread_message'))}</Text></View>}
      </View>
    </TouchableOpacity>
  );
};

const createStyles = () => StyleSheet.create({
  flex: {
    flex: 1
  },
  card: {
    flex: 1,
    backgroundColor: palette.whiteColor,
    borderRadius: 12,
    padding: 12,
    elevation: 5,
    shadowColor: palette.blackColor,
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    marginTop: 5,
    minHeight: 150,
  },
  unreadMessagesStyle: {
    borderWidth: 2,
    borderColor: "#16B168",
  },
  unreadMessagesView: {
    backgroundColor: "#16B168",
    position: "absolute",
    top: -8,
    right: 20,
    borderRadius: 25,
    paddingVertical: 2,
    paddingHorizontal: 8
  },
  unreadTextStyle: {
    color: palette.whiteColor,
    fontSize: 10,
    fontFamily: "Inter-SemiBold",
    padding: 0
  },
  cardContent: {
    flexDirection: 'row',
    flex: 1,
  },
  imageContainer: {
    width: "30%",
    height:"100%",
    borderRadius: 8,
    overflow: 'hidden',
    marginRight: 10,
    backgroundColor: palette.whiteColor,
  },
  imageSkeleton: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: palette.whiteColor,
    borderRadius: 10,
    height: "100%"
  },
  image: {
    width: '100%',
    height: '100%',
    borderRadius: 10,
  },
  contentContainer: {
    flex: 1,
    justifyContent: 'space-between',
  },
  headerContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
    left: -2
  },
  statusContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  greenDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: palette.lightGreenTextColor,
    marginRight: 4,
  },
  statusText: {
    fontSize: 11,
    color: palette.lightGreenTextColor,
    fontFamily: fonts.regular(),
  },
  locationContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
  },
  locationPinIcon: {
    width: 10,
    height: 15,
    resizeMode: 'contain',
    tintColor: palette.redColor,
  },
  locationText: {
    fontSize: 11,
    color: palette.blackColor,
    fontFamily: fonts.regular(),
  },
  nameText: {
    color: palette.brownDarkColor,
    fontSize: 15,
    fontFamily: fonts.semibold(),
    marginBottom: 8,
    left: -2
  },
  textBubble: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 5,
    paddingVertical: 6,
    marginBottom: 6,
  },
  bubbleText: {
    flex: 1,
    fontSize: 10,
    color: palette.blackColor,
    fontFamily: fonts.medium(),
  },
  traitsContainer: {
    gap: 15,
    width: "100%",
  },
  messageButton: {
    position: "absolute",
    bottom: 0,
    right: 0,
    alignSelf:"flex-end",
    width: 36,
    height: 36,
    borderRadius: 22,
    backgroundColor: palette.purpleColor,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 3,
    shadowColor: palette.blackColor,
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.3,
    shadowRadius: 3,
  },
  messageIcon: {
    width: 14,
    height: 14,
    resizeMode: 'contain',
    tintColor: palette.whiteColor,
  },
  userIcon: {
    width: 15,
    height: 15,
    left:-7,
    resizeMode: 'contain'
  },
  leftImageStyle: {
    width: 15,
    height: 15,
    resizeMode: "contain"
  },
  primaryBtn: {
    backgroundColor: palette.purpleColor,
    paddingVertical: 8,
    paddingHorizontal: isSmallWidthScreen ? 15 : 12,
    borderRadius: 30,
    alignItems: "center",
    flexDirection: "row",
    gap: 7,
    justifyContent: "center",
    alignSelf: "flex-start",
  },
  btnText: {
    padding: 0,
    color: palette.whiteColor,
    fontSize: isSmallWidthScreen ? 11 : 12,
    fontFamily: fonts.semibold()
  },
});


