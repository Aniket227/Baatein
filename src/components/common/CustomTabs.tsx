import React, { useMemo } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ViewStyle, ImageStyle, TextStyle } from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import FastImage from '@d11/react-native-fast-image';
import { palette } from '../../theme/palette';
import { SCREEN_WIDTH } from '../constants/Constants';
import { fonts } from '../../utils/fonts';
import { RootState, useAppSelector } from '../../store';

export type CustomTabTag = {
  label: string;
  backgroundColor?: string;
  textColor?: string;
};

export type CustomTabItem = {
  key: string;
  label: string;
  icon: any;
  gradientColors?: string[];
  onPress?: () => void;
  iconStyle?: ImageStyle;
  tag?: CustomTabTag;
};

type Props = {
  items: CustomTabItem[];
  selectedKey?: string;
  onSelect?: (key: string) => void;
  containerStyle?: ViewStyle;
  pillStyle?: ViewStyle;
  iconStyle?: ImageStyle;
  labelStyle?: TextStyle;
};

export const CustomTabs = ({
  items,
  selectedKey,
  onSelect,
  containerStyle,
  pillStyle,
  iconStyle,
  labelStyle,
}: Props) => {
  const selectedColor = useMemo(() => [palette.royalPink, palette.cosmicPurple], []);
  const unselectedColor = useMemo(() => ['#F4CBA6', '#E8A7B5', '#9A85F3'], []);
  const isHindiEnabled = useAppSelector((state: RootState) => state.developerOptions.isHindiEnabled);
  const styles = useMemo(() => createStyles(), [isHindiEnabled]);

  return (
    <View style={[styles.container, containerStyle]}> 
      {items.map((item) => {
        const isSelected = item.key === selectedKey;
        const colors = isSelected ? selectedColor : unselectedColor;
        return (
          <TouchableOpacity
            key={item.key}
            activeOpacity={1}
            onPress={() => {
              onSelect?.(item.key);
              item.onPress?.();
            }}
            style={styles.pillWrapper}
          >
            <LinearGradient colors={colors} style={[styles.pill, isSelected ? styles.pillSelected : null, pillStyle]}> 
              <View style={styles.innerStyle}>
              {item.tag?.label ? (
                    <View style={styles.tagWrapper}>
                      <View style={[styles.tagTriangle, { borderTopColor: item.tag?.backgroundColor ?? palette.orange }]} />
                      <Text allowFontScaling={false} style={[styles.tagText, { color: item.tag?.textColor ?? palette.whiteColor }]}>
                        {item.tag.label?.toUpperCase()}
                      </Text>
                    </View>
                  ) : null}
                <View style={styles.iconContainer}>
                <FastImage source={item.icon} style={[styles.icon]} resizeMode={'cover'} />
                </View>
                <Text allowFontScaling={false} style={[styles.label, labelStyle]} numberOfLines={1}>{item.label}</Text>
              </View>
            </LinearGradient>
          </TouchableOpacity>
        );
      })}
    </View>
  );
};

const createStyles = () => StyleSheet.create({
  container: {
    flexDirection: 'row',
    gap: 12,
    paddingHorizontal: 13,
    paddingTop: 16,
    marginBottom: 10,
    overflow: 'visible',
  },
  pillWrapper: {
    width: SCREEN_WIDTH * .23,
    aspectRatio: 1,
    elevation: 10,
    shadowColor: palette.blackColor,
    overflow: 'visible'
  },
  pill: {
    borderRadius: 10,
  },
  innerStyle: {
    paddingVertical: 10,
    alignItems: 'center',
  },
  pillSelected: {
    elevation:10
  },
  iconContainer:{
    width: 45,
    height: 45,
    position: 'relative',
  },
  icon: {
    width: 48,
    height: 48,
  },
  label: {
    color: palette.whiteColor,
    fontFamily: fonts.semibold(),
    fontSize: 12,
  },
  tagWrapper: {
    position: 'absolute',
    top: 0,
    right: 0,
    width: 35,
    height: 35,
    justifyContent: 'flex-start',
    alignItems: 'flex-end',
  },
  tagTriangle: {
    width: 0,
    height: 0,
    borderTopWidth: 38,
    borderLeftWidth: 38,
    borderTopRightRadius: 10,
    borderLeftColor: palette.transparent,
  },
  tagText: {
    position: 'absolute',
    top: 6,
    fontSize: 9,
    fontFamily: fonts.bold(),
    transform: [{ rotate: '45deg' }],
  },
});

export default CustomTabs;


