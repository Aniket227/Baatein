import React, { useMemo, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image } from 'react-native';
import FastImage from '@d11/react-native-fast-image';
import { palette } from '../../../theme/palette';
import { ImageConstants } from '../../../constants/image-constants';
import { Agent } from '../../../types/aiTypes';
import { fonts } from '../../../utils/fonts';
import { RootState, useAppSelector } from '../../../store';

type Props = {
  expert: Agent | any ;
  onPress?: (id: any) => void;
};

export const ExpertCard = ({ expert, onPress }: Props) => {
  const [imageLoading, setImageLoading] = useState(false);
  const onlineText = '• Online';
  const isHindiEnabled = useAppSelector((state: RootState) => state.developerOptions.isHindiEnabled);
  const styles = useMemo(() => createStyles(), [isHindiEnabled]);

  return (
    <TouchableOpacity
      onPress={() => onPress?.(expert)}
      style={styles.cardWrapper}
    >
      <View>
          <View style={styles.headerRow}>
            <Text allowFontScaling={false} style={styles.onlineText}>{onlineText}</Text>
            {expert.location ? (
              <View style={styles.locationContainer}>
                <Image source={ImageConstants.LOCATION_PIN} style={styles.locationIcon} />
                <Text allowFontScaling={false} style={styles.locationText}>{expert.location}</Text>
              </View>
            ) : null}
          </View>

          <FastImage
            source={{ uri: expert.image_url || 'https://picsum.photos/seed/expert/200/200' }}
            style={styles.image}
            onLoadStart={() => setImageLoading(true)}
            onLoadEnd={() => setImageLoading(false)}
          />

        <View style={styles.content}>
          <Text allowFontScaling={false} style={styles.name} numberOfLines={1}>{expert.name}</Text>
          {!!expert.tagging && <Text allowFontScaling={false} style={styles.pill}>{expert.tagging}</Text>}
          {!!expert.description && <Text allowFontScaling={false} style={styles.subText}>{expert.description}</Text>}

          <View style={styles.footerRow}>
            <View style={styles.priceCol}>
              {(expert.maximum_charge && <Text allowFontScaling={false} style={styles.strikeText}>{expert.maximum_charge}</Text>)}
              {/* {expert.current_charge && ( */}
                <View style={styles.offerTextContainer}>
                  <FastImage source={ImageConstants.ADD_COIN_ICON} style={styles.addCoinIcon} />
                  <Text allowFontScaling={false} style={styles.offerText}>Free</Text>
                </View>
              {/* )} */}
            </View>
            <View style={styles.chatBubble}>
              <Image source={ImageConstants.MESSAGE_ICON} style={styles.chatIcon} />
            </View>
          </View>
        </View>
      </View>
    </TouchableOpacity>
  );
};

const createStyles = () => StyleSheet.create({
  cardWrapper: {
    width: '97%',
    backgroundColor: palette.whiteColor,
    borderRadius: 16,
    padding: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 6,
    elevation: 3,
    marginVertical: 8,
    alignSelf:"center"
  },
  row: {
    flexDirection: 'row',
  },
  imageContainer: {
    width: "30%",
    height: "100%",
    borderRadius: 12,
    overflow: 'hidden',
    marginRight: 12
  },
  image: {
    width: '100%',
    height: 150,
    borderRadius: 12,
  },
  greenDot: {
    position: 'absolute',
    top: 6,
    left: 6,
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#1DB954',
    borderWidth: 2,
    borderColor: palette.whiteColor,
  },
  content: {
    flex: 1,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  onlineText: {
    color: palette.lightGreenTextColor,
    fontFamily: fonts.regular(),
    fontSize: 12,
  },
  locationContainer: {
    flexDirection: 'row',
    gap: 4,
  },
  locationIcon: {
    width: 14,
    height: 14,
    resizeMode: 'contain',
  },
  locationText: {
    fontSize: 12,
    color: palette.brownDarkColor,
    fontFamily: fonts.regular(),
  },
  name: {
    fontSize: 14,
    color: palette.brownDarkColor,
    fontFamily: fonts.semibold(),
  },
  pill: {
    alignSelf: 'flex-start',
    backgroundColor: palette.lightPurpleColor,
    color: palette.purpleColor,
    paddingHorizontal: 5,
    textAlign:"center",
    paddingVertical: 2,
    borderRadius: 6,
    fontFamily: fonts.semibold(),
    fontSize: 10,
  },
  subText: {
    color: palette.blackColor,
    fontFamily: fonts.medium(),
    fontSize: 10,
    marginTop: 4,
  },
  footerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 10,
  },
  priceCol: {
    flexDirection: 'column',
    flex: 1,
  },
  strikeText: {
    textDecorationLine: 'line-through',
    color: palette.quickLightSilverColor,
    fontSize: 10,
    fontFamily: fonts.medium(),
  },
  offerTextContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  offerText: {
    color: palette.purpleColor,
    fontSize: 14,
    lineHeight: 16,
    fontFamily: fonts.semibold(),
  },
  addCoinIcon: {
    width: 20,
    height: 20,
    resizeMode: 'contain',
  },
  chatBubble: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: palette.purpleColor,
    alignItems: 'center',
    justifyContent: 'center',
  },
  chatIcon: {
    width: 18,
    height: 18,
    resizeMode: 'contain',
    tintColor: palette.whiteColor,
  },
});

export default ExpertCard;


