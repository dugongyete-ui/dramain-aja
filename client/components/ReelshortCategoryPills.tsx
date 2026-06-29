import React from "react";
import { StyleSheet, View, ScrollView, Pressable } from "react-native";
import * as Haptics from "expo-haptics";

import { ThemedText } from "@/components/ThemedText";
import { Colors, Spacing, BorderRadius } from "@/constants/theme";
import { REELSHORT_CATEGORIES, ReelshortCategoryKey } from "@/constants/reelshort-api";

interface ReelshortCategoryPillsProps {
  selectedCategory: string;
  onCategoryChange: (category: string) => void;
}

export { REELSHORT_CATEGORIES };

export function ReelshortCategoryPills({
  selectedCategory,
  onCategoryChange,
}: ReelshortCategoryPillsProps) {
  const handlePress = (key: string) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    onCategoryChange(key);
  };

  return (
    <View style={styles.container}>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {REELSHORT_CATEGORIES.map((category) => (
          <Pressable
            key={category.key}
            style={[
              styles.pill,
              selectedCategory === category.key && styles.pillActive,
            ]}
            onPress={() => handlePress(category.key)}
          >
            <ThemedText
              style={[
                styles.pillText,
                selectedCategory === category.key && styles.pillTextActive,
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
    marginBottom: Spacing.lg,
  },
  scrollContent: {
    paddingHorizontal: Spacing.lg,
    gap: Spacing.sm,
  },
  pill: {
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.dark.backgroundSecondary,
    marginRight: Spacing.sm,
  },
  pillActive: {
    backgroundColor: Colors.dark.primary,
  },
  pillText: {
    fontSize: 14,
    fontWeight: "500",
    color: Colors.dark.textSecondary,
  },
  pillTextActive: {
    color: "#FFFFFF",
    fontWeight: "600",
  },
});
