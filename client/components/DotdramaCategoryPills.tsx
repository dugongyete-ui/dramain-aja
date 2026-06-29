import React from "react";
import { StyleSheet, View, Pressable, ScrollView } from "react-native";
import * as Haptics from "expo-haptics";

import { ThemedText } from "@/components/ThemedText";
import { Colors, Spacing, BorderRadius } from "@/constants/theme";

export const DOTDRAMA_CATEGORIES = [
  { key: "foryou", label: "For You" },
  { key: "terbaru", label: "Terbaru" },
  { key: "ranking", label: "Ranking" },
  { key: "koleksi", label: "Koleksi" },
];

interface DotdramaCategoryPillsProps {
  selectedCategory: string;
  onCategoryChange: (category: string) => void;
}

export function DotdramaCategoryPills({ selectedCategory, onCategoryChange }: DotdramaCategoryPillsProps) {
  const handleCategoryPress = (categoryKey: string) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    onCategoryChange(categoryKey);
  };

  return (
    <View style={styles.container}>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {DOTDRAMA_CATEGORIES.map((category) => {
          const isActive = selectedCategory === category.key;
          return (
            <Pressable
              key={category.key}
              onPress={() => handleCategoryPress(category.key)}
              style={[
                styles.pill,
                isActive ? styles.pillActive : styles.pillInactive,
              ]}
            >
              <ThemedText
                style={[
                  styles.pillText,
                  isActive && styles.pillTextActive,
                ]}
              >
                {category.label}
              </ThemedText>
            </Pressable>
          );
        })}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginTop: Spacing.lg,
    marginBottom: Spacing.md,
  },
  scrollContent: {
    paddingHorizontal: Spacing.lg,
    gap: Spacing.sm,
  },
  pill: {
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.full,
    borderWidth: 1,
  },
  pillActive: {
    backgroundColor: Colors.dark.primary,
    borderColor: Colors.dark.primary,
  },
  pillInactive: {
    backgroundColor: "transparent",
    borderColor: Colors.dark.border,
  },
  pillText: {
    fontSize: 14,
    fontWeight: "600",
    color: Colors.dark.textSecondary,
  },
  pillTextActive: {
    color: "#FFFFFF",
  },
});
