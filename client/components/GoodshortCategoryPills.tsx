import React from "react";
import { StyleSheet, View, Pressable, ScrollView } from "react-native";
import * as Haptics from "expo-haptics";

import { ThemedText } from "@/components/ThemedText";
import { Colors, Spacing, BorderRadius } from "@/constants/theme";

export const GOODSHORT_CATEGORIES = [
  { key: "hot", label: "Tren", channelId: -1 },
  { key: "terbaru", label: "Terbaru", channelId: 563 },
  { key: "ranking", label: "Ranking", channelId: -3 },
];

interface GoodshortCategoryPillsProps {
  selectedCategory: string;
  onCategoryChange: (categoryKey: string) => void;
}

export function GoodshortCategoryPills({ selectedCategory, onCategoryChange }: GoodshortCategoryPillsProps) {
  return (
    <View style={styles.container}>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {GOODSHORT_CATEGORIES.map((category) => (
          <Pressable
            key={category.key}
            onPress={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              onCategoryChange(category.key);
            }}
            style={[
              styles.pill,
              selectedCategory === category.key && styles.pillSelected,
            ]}
          >
            <ThemedText
              style={[
                styles.pillText,
                selectedCategory === category.key && styles.pillTextSelected,
              ]}
            >
              {category.label}
            </ThemedText>
          </Pressable>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: Spacing.xl,
  },
  scrollContent: {
    paddingHorizontal: Spacing.lg,
    gap: Spacing.sm,
  },
  pill: {
    paddingVertical: Spacing.sm + 2,
    paddingHorizontal: Spacing.lg,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.dark.backgroundSecondary,
    borderWidth: 1,
    borderColor: Colors.dark.border,
  },
  pillSelected: {
    backgroundColor: Colors.dark.primary,
    borderColor: Colors.dark.primary,
  },
  pillText: {
    fontSize: 13,
    fontWeight: "600",
    color: Colors.dark.textSecondary,
  },
  pillTextSelected: {
    fontSize: 13,
    fontWeight: "700",
    color: "#FFFFFF",
  },
});
