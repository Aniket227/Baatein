import React, { useMemo } from "react";
import { StyleSheet, Text, View } from "react-native";
import { palette } from "../../../theme/palette";
import { Message } from "../../../types/aiTypes";
import { fonts } from "../../../utils/fonts";
import { RootState, useAppSelector } from "../../../store";

interface GameMessageProps {
  message: Message;
}

const splitGameMessage = (text: string) => {
  const [result, score] = text.split(" Score ");
  return {
    result: result || text,
    score: score ? `Score ${score}` : "",
  };
};

export const GameMessage: React.FC<GameMessageProps> = ({ message }) => {
  const { result, score } = splitGameMessage(message?.content || '');
  const isHindiEnabled = useAppSelector((state: RootState) => state.developerOptions.isHindiEnabled);
  const styles = useMemo(() => createStyles(), [isHindiEnabled]);

  return (
    <View style={styles.gameMessage}>
      <Text>
        <Text style={score ? styles.resultTextStyle : styles.scoreTextStyle}>
          {result}
        </Text>
        {' '}
        {score ? (
          <Text style={styles.scoreTextStyle}>
            {score}
          </Text>
        ) : null}
      </Text>
      <Text style={styles.timeTextStyle}>
        {new Date(message.ts).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
      </Text>
    </View>
  );
};

const createStyles = () => StyleSheet.create({
  gameMessage: {
    backgroundColor: palette.offWhiteTextInputColor,
    borderRadius: 7,
    paddingVertical: 3,
    paddingHorizontal: 8,
    alignSelf: "center",
    marginBottom: 20,
    marginTop: 10,
    flexDirection: "row",
    alignItems: "center",
    gap: 10
  },
  resultTextStyle: {
    color: palette.blackColor,
    fontSize: 12,
    fontFamily: fonts.semibold()
  },
  scoreTextStyle: {
    color: palette.blackColor,
    fontSize: 11,
    fontFamily: fonts.regular()
  },
  timeTextStyle: {
    color: palette.blackColor,
    fontSize: 10,
    fontFamily: fonts.regular()
  },
});

