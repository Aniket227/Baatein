import React from "react";
import { Text, StyleSheet, TextStyle } from "react-native";
import MaskedView from "@react-native-masked-view/masked-view";
import LinearGradient from "react-native-linear-gradient";

type GradientDirection =
  | "top-bottom"
  | "bottom-top"
  | "left-right"
  | "right-left"
  | "topLeft-bottomRight"
  | "bottomRight-topLeft";

interface GradientTextProps {
  text: string;
  colors: string[];
  direction?: GradientDirection;
  style?: TextStyle;
}

const getGradientPoints = (direction: GradientDirection) => {
  switch (direction) {
    case "bottom-top":
      return { start: { x: 0.5, y: 1 }, end: { x: 0.5, y: 0 } };
    case "left-right":
      return { start: { x: 0, y: 0.5 }, end: { x: 1, y: 0.5 } };
    case "right-left":
      return { start: { x: 1, y: 0.5 }, end: { x: 0, y: 0.5 } };
    case "topLeft-bottomRight":
      return { start: { x: 0, y: 0 }, end: { x: 1, y: 1 } };
    case "bottomRight-topLeft":
      return { start: { x: 1, y: 1 }, end: { x: 0, y: 0 } };
    case "top-bottom":
    default:
      return { start: { x: 0.5, y: 0 }, end: { x: 0.5, y: 1 } };
  }
};

const GradientText = ({
  text,
  colors,
  direction = "top-bottom",
  style,
}: GradientTextProps) => {
  const { start, end } = getGradientPoints(direction);

  return (
    <MaskedView
      maskElement={
        <Text style={[style, styles.maskText]}>
          {text}
        </Text>
      }
    >
      <LinearGradient colors={colors} start={start} end={end}>
        {/* height holder */}
        <Text style={[style, styles.hiddenText]}>
          {text}
        </Text>
      </LinearGradient>
    </MaskedView>
  );
};

export default GradientText;

const styles = StyleSheet.create({
  maskText: {
    backgroundColor: "transparent",
  },
  hiddenText: {
    opacity: 0,
  },
});
