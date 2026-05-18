import React, { useMemo, useState } from "react";
import { View, StyleSheet, Text, TouchableOpacity, FlatList } from "react-native";
import emojiDataset from "emoji-datasource/emoji.json";
import { palette } from "../../../theme/palette";

interface Props {
  onSelect: (emoji: string) => void,
  visible: boolean,
  height?: number
}

type EmojiRecord = {
  unified: string,
  short_name: string,
  short_names?: string[],
  category: string
};

const CATEGORY_ORDER = [
  "Smileys & Emotion",
  "People & Body",
  "Animals & Nature",
  "Food & Drink",
  "Travel & Places",
  "Activities",
  "Objects",
  "Symbols",
  "Flags"
];

const unifiedToEmoji = (unified: string): string => {
  try {
    const codePoints = unified.split("-").map(u => parseInt(u, 16));
    return String.fromCodePoint(...codePoints);
  } catch {
    return "";
  }
};

export const ChatEmojiPicker = ({ onSelect, visible, height }: Props) => {
  const records: EmojiRecord[] = (emojiDataset as unknown) as EmojiRecord[];

  const categorized = useMemo(() => {
    const map = new Map<string, string[]>();
    for (const e of records) {
      if (!e?.unified || !e?.category) continue;
      if (e.category === "Component") continue; // hide component category (skin tones, etc.)
      const emoji = unifiedToEmoji(e.unified);
      if (!emoji) continue;
      if (!map.has(e.category)) map.set(e.category, []);
      map.get(e.category)!.push(emoji);
    }
    const keys = Array.from(map.keys())
      .filter(k => k !== "Component")
      .sort((a, b) => CATEGORY_ORDER.indexOf(a) - CATEGORY_ORDER.indexOf(b));
    return keys.map(k => ({ key: k, title: k, data: map.get(k) || [] }));
  }, [records]);

  const [activeIndex, setActiveIndex] = useState<number>(0);
  const current = categorized[activeIndex] || { key: "", title: "", data: [] };

  if (!visible) return null;

  return (
    <View style={[styles.container, height ? { height } : null]}>
      <View style={styles.tabBar}>
        <FlatList
          horizontal
          showsHorizontalScrollIndicator={false}
          data={categorized}
          keyExtractor={(item) => item.key}
          renderItem={({ item, index }) => (
            <TouchableOpacity key={item.key} style={[styles.tab, index === activeIndex ? styles.activeTab : null]} onPress={() => setActiveIndex(index)}>
              <Text style={[styles.tabText, index === activeIndex ? styles.activeTabText : null]} numberOfLines={1}>{item.title}</Text>
            </TouchableOpacity>
          )}
        />
      </View>
      <FlatList
        keyboardShouldPersistTaps="handled"
        data={current.data}
        keyExtractor={(item, index) => item + index}
        numColumns={8}
        contentContainerStyle={styles.listContent}
        renderItem={({ item }) => (
          <TouchableOpacity style={styles.emojiCell} onPress={() => onSelect(item)}>
            <Text style={styles.emoji}>{item}</Text>
          </TouchableOpacity>
        )}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    borderTopWidth: 1,
    borderColor: palette.ludoGray,
    backgroundColor: palette.whiteColor,
  },
  tabBar: {
    paddingHorizontal: 8,
    paddingVertical: 6,
  },
  tab: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 16,
    marginRight: 6,
    backgroundColor: palette.offGreyColor
  },
  activeTab: {
    backgroundColor: "#e7dbff"
  },
  tabText: {
    fontSize: 12,
    color: palette.mineShaftColor
  },
  activeTabText: {
    color: palette.purpleColor,
    fontWeight: "600"
  },
  listContent: {
    paddingHorizontal: 6,
    paddingVertical: 8
  },
  emojiCell: {
    width: `${100 / 8}%`,
    alignItems: "center",
    paddingVertical: 10
  },
  emoji: {
    fontSize: 28
  }
});

export default ChatEmojiPicker;


