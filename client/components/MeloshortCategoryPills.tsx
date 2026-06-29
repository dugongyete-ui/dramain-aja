import React from "react";
import { StyleSheet, View, ScrollView, Pressable } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import * as Haptics from "expo-haptics";

import { ThemedText } from "@/components/ThemedText";
import { Colors, Spacing, BorderRadius } from "@/constants/theme";
import { MELOSHORT_CATEGORIES } from "@/constants/meloshort-api";

export { MELOSHORT_CATEGORIES };

interface MeloshortCategoryPillsProps {
  selectedCategory: string;
  onCategoryChange: (category: string) => void;
}

export function MeloshortCategoryPills({
  selectedCategory,
  onCategoryChange,
}: MeloshortCategoryPillsProps) {
  const handlePress = (categoryKey: string) => {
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
        {MELOSHORT_CATEGORIES.map((category) => {
          const isSelected = selectedCategory === category.key;
          return (
            <Pressable
              key={category.key}
              onPress={() => handlePress(category.key)}
              style={[styles.pill, isSelected && styles.pillActive]}
            >
              {isSelected ? (
                <LinearGradient
                  colors={[Colors.dark.primary, "#B91C1C"]}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  style={styles.pillGradient}
                >
                  <ThemedText style={[styles.pillText, styles.pillTextActive]}>
                    {category.label}
                  </ThemedText>
                </LinearGradient>
              ) : (
                <ThemedText style={styles.pillText}>{category.label}</ThemedText>
              )}
            </Pressable>
          );
        })}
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
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.dark.backgroundSecondary,
    borderWidth: 1,
    borderColor: Colors.dark.border,
    overflow: "hidden",
  },
  pillActive: {
    borderColor: Colors.dark.primary,
  },
  pillGradient: {
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.sm,
  },
  pillText: {
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.sm,
    color: Colors.dark.textSecondary,
    fontSize: 13,
    fontWeight: "600",
  },
  pillTextActive: {
    paddingHorizontal: 0,
    paddingVertical: 0,
    color: "#FFFFFF",
  },
});
