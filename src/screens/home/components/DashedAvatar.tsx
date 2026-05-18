import React, { memo, useMemo } from "react";
import { View, Image, Text, StyleSheet, Pressable, TouchableOpacity } from "react-native";
import Svg, { Circle } from "react-native-svg";
import { palette } from "../../../theme/palette";
import { fonts } from "../../../utils/fonts";
import { RootState, useAppSelector } from "../../../store";

interface Props {
  name: string;
  image: string;
  size?: number;
  strokeWidth?: number;
  dashCount?: number;
  gap?: number;
  color?: string;
  onPressStory?: (selectedAgentIndex: number) => void;
  onMyStoryPress?: ()=>void;
  index: number
}

const DashedAvatar: React.FC<Props> = ({
  name,
  image,
  size = 72,
  strokeWidth = 3,
  dashCount = 1,
  gap = 6,
  color = palette.purpleColor,
  onPressStory,
  onMyStoryPress,
  index
}) => {
  const isHindiEnabled = useAppSelector((state: RootState) => state.developerOptions.isHindiEnabled);
  const styles = useMemo(() => createStyles(), [isHindiEnabled]);
  const { radius, dashArray, imageSize, showCircle } = useMemo(() => {
    const r = (size - strokeWidth) / 2;
    const circumference = 2 * Math.PI * r;
    let shouldShowCircle = true;

    let strokeDasharray: number[] = [];
    if(dashCount < 1){
      shouldShowCircle = false
    } else if (dashCount == 1) {
      strokeDasharray = [circumference, 0];
    } else if (dashCount === 2) {
      const dash = circumference / 2 - gap;
      strokeDasharray = [
        dash,
        gap,
        dash,
        gap,
      ];
    } else {
      const dash = circumference / dashCount - gap;
      for (let i = 0; i < dashCount; i++) {
        strokeDasharray.push(dash, gap);
      }
    }

    const imgSize = size - strokeWidth * 2 - gap * 2;

    return {
      radius: r,
      dashArray: strokeDasharray.join(" "),
      imageSize: imgSize,
      showCircle: shouldShowCircle,
    };
  }, [size, strokeWidth, dashCount, gap]);

  return (
    <Pressable style={[styles.container, index === -1 ? styles.paddingLeft : null]} onPress={()=>onPressStory?.(index)}>
      <View style={{ width: size, height: size }}>
       {showCircle &&  <Svg width={size} height={size}>
          <Circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            stroke={color}
            strokeWidth={strokeWidth}
            fill="none"
            strokeDasharray={dashArray}
            strokeLinecap="round"
            rotation="-90"
            originX={size / 2}
            originY={size / 2}
          />
        </Svg>}

        <Image
          source={{ uri: image }}
          resizeMode="cover"
          style={{
            position: "absolute",
            top: (showCircle ? (strokeWidth + gap) : 0),
            left: (showCircle ? (strokeWidth + gap) : 0),
            width: (showCircle ? imageSize : 72),
            height: (showCircle ? imageSize : 72),
            borderRadius: (showCircle ? imageSize : 72) / 2,
          }}
        />
        {index == -1 && <TouchableOpacity onPress={onMyStoryPress} style={[styles.addIconContainer, !showCircle ? { bottom: -10, right: -10 } : null]}>
          <View style={styles?.addCircle}>
          <Text allowFontScaling={false} style={styles.addIcon}>+</Text>
          </View>
          </TouchableOpacity>}
      </View>

      <Text allowFontScaling={false} style={styles.text}>
        {(index == -1) ? name : name?.split(" ")[0]}
      </Text>
    </Pressable>
  );
};

export default memo(DashedAvatar);

const createStyles = () => StyleSheet.create({
  container: {
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
  },
  paddingLeft: {
    paddingLeft: 15
  },
  text: {
    fontSize: 13,
    color: palette.blackColor,
    fontFamily: fonts.medium(),
  },
  addIconContainer: {
    position: "absolute",
    bottom: -4,
    right: -5,
    alignItems: "center",
    justifyContent: "center",
    width: 40,
    height: 40
  },
  addIcon: {
    fontSize: 16,
    color: palette.whiteColor,
    fontFamily: fonts.medium(),
    lineHeight: 16
  },
  addCircle: {
    backgroundColor: palette.blackColor,
    width: 25,
    height: 25,
    borderRadius: 50,
    borderWidth: 2,
    borderColor: palette.whiteColor,
    alignItems: "center",
    justifyContent: "center"
  }
});
