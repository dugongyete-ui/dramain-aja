import React from "react";
import { StyleSheet, View, ScrollView, Pressable } from "react-native";
import { ThemedText } from "@/components/ThemedText";
import { Colors, Spacing, BorderRadius } from "@/constants/theme";
import { FLICKREELS_CATEGORIES, FlickreelsCategoryKey } from "@/constants/flickreels-api";

interface FlickreelsCategoryPillsProps {
  selectedCategory: FlickreelsCategoryKey;
  onCategoryChange: (category: FlickreelsCategoryKey) => void;
}

export function FlickreelsCategoryPills({
  selectedCategory,
  onCategoryChange,
}: FlickreelsCategoryPillsProps) {
  return (
    <View style={styles.container}>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {FLICKREELS_CATEGORIES.map((category) => {
          const isSelected = selectedCategory === category.key;
          return (
            <Pressable
              key={category.key}
              onPress={() => onCategoryChange(category.key)}
              style={[
                styles.pill,
                isSelected && styles.selectedPill,
              ]}
            >
              <ThemedText
                style={[
                  styles.pillText,
                  isSelected && styles.selectedPillText,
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
    borderWidth: 1,
    borderColor: "transparent",
  },
  selectedPill: {
    backgroundColor: Colors.dark.primary,
    borderColor: Colors.dark.primary,
  },
  pillText: {
    fontSize: 14,
    fontWeight: "500",
    color: Colors.dark.textSecondary,
  },
  selectedPillText: {
    color: Colors.dark.textPrimary,
    fontWeight: "600",
  },
});
