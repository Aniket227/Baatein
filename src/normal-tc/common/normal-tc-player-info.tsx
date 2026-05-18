import React from 'react';
import { Text, View } from "react-native";
import FastImage from '@d11/react-native-fast-image';
import { styles } from './styles/normal-tc-player-stat-card-styles';
import isEmpty from 'lodash/isEmpty';
import { statSize } from './normal-tc-user-card';
import { scale360Width } from '../../utils/normalize-styles';
interface INormalTCPlayerInfo {
  name: string,
  image: string,
  size?: statSize
}
export const NormalTCPlayerInfo: React.FC<INormalTCPlayerInfo> = (props: INormalTCPlayerInfo) => {
  const { name, image, size } = props
  const formatName = (name: string) => {
    if (size == statSize.MEDIUM) return name;      // only BIG case
    if (name.length <= 14) return name;          // no need to split

    const words = name.split(" ");

    let firstLine = "";
    let secondLine = "";

    for (const word of words) {
      // If adding this word to first line stays within 10 chars — keep adding
      if ((firstLine + " " + word).trim().length <= 10) {
        firstLine = (firstLine + " " + word).trim();
      } else {
        // Otherwise push remainder to second line
        secondLine = (secondLine + " " + word).trim();
      }
    }

    return secondLine ? `${firstLine}\n${secondLine}` : firstLine;
  };

  const dimensions = size === statSize.BIG ? styles.playerIconStyleBig : statSize.SMALL ? styles.playerIconStyleSmall : styles.playerIconStyleMedium
  const fontSize = size === statSize.BIG ? 16 : statSize.SMALL ? 14 : 28
  const nameWidth = size === statSize.BIG ? scale360Width(225) : statSize.SMALL ? scale360Width(165) : scale360Width(180)
  return (
    !isEmpty(name) ? (
      <View style={[styles.containerStyle, { width: nameWidth }]}>
        <FastImage resizeMode="contain" style={dimensions} source={{ uri: image }} />
        <Text allowFontScaling={false} style={[styles.nameTextStyle, { fontSize: fontSize, lineHeight: fontSize * 1.2, height: fontSize * 1.2 * 2 }]} adjustsFontSizeToFit numberOfLines={2}>{formatName(name?.toUpperCase())}</Text>
      </View>
    ) : null
  );
}