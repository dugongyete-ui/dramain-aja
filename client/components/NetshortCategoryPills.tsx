import React from "react";
import { StyleSheet, View, ScrollView, Pressable } from "react-native";
import * as Haptics from "expo-haptics";

import { ThemedText } from "@/components/ThemedText";
import { Colors, Spacing, BorderRadius } from "@/constants/theme";
import { NETSHORT_CATEGORIES } from "@/constants/netshort-api";

interface NetshortCategoryPillsProps {
  selectedCategory: string;
  onCategoryChange: (category: string) => void;
}

export { NETSHORT_CATEGORIES };

export function NetshortCategoryPills({ selectedCategory, onCategoryChange }: NetshortCategoryPillsProps) {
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
        {NETSHORT_CATEGORIES.map((category) => (
          <Pressable
            key={category.key}
            onPress={() => handlePress(category.key)}
            style={[
              styles.pill,
              selectedCategory === category.key ? styles.pillActive : styles.pillInactive,
            ]}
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
    paddingVertical: Spacing.md,
  },
  scrollContent: {
    paddingHorizontal: Spacing.lg,
    gap: Spacing.sm,
  },
  pill: {
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.sm + 2,
    borderRadius: BorderRadius.full,
    borderWidth: 1,
  },
  pillActive: {
    backgroundColor: Colors.dark.primary,
    borderColor: Colors.dark.primary,
  },
  pillInactive: {
    backgroundColor: Colors.dark.backgroundSecondary,
    borderColor: Colors.dark.border,
  },
  pillText: {
    fontSize: 13,
    fontWeight: "600",
    color: Colors.dark.textSecondary,
  },
  pillTextActive: {
    color: "#FFFFFF",
  },
});
