import React from "react";
import { StyleSheet, View, Pressable } from "react-native";
import { ThemedText } from "@/components/ThemedText";
import { Colors, Spacing, BorderRadius } from "@/constants/theme";
import { usePlatform } from "@/context/PlatformContext";

const VISIBLE_PLATFORMS = [
  { key: "goodshort" as const, label: "GoodShort" },
  { key: "flickreels" as const, label: "Flickreels" },
];

export function PlatformSwitcher() {
  const { platform, setPlatform } = usePlatform();

  return (
    <View style={styles.container}>
      <View style={styles.tabRow}>
        {VISIBLE_PLATFORMS.map((p) => {
          const isActive = platform === p.key;
          return (
            <Pressable
              key={p.key}
              onPress={() => setPlatform(p.key)}
              style={[styles.tab, isActive && styles.activeTab]}
            >
              <ThemedText style={[styles.tabText, isActive && styles.activeTabText]}>
                {p.label}
              </ThemedText>
            </Pressable>
          );
        })}
        <View style={styles.freeBadge}>
          <ThemedText style={styles.freeBadgeText}>GRATIS</ThemedText>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.sm,
    marginBottom: Spacing.sm,
  },
  tabRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.sm,
  },
  tab: {
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.sm + 2,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.dark.backgroundSecondary,
  },
  activeTab: {
    backgroundColor: Colors.dark.primary,
  },
  tabText: {
    fontSize: 14,
    fontWeight: "700",
    color: Colors.dark.textSecondary,
    letterSpacing: 0.3,
  },
  activeTabText: {
    color: "#FFFFFF",
  },
  freeBadge: {
    backgroundColor: Colors.dark.success,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm + 2,
    borderRadius: BorderRadius.full,
  },
  freeBadgeText: {
    fontSize: 12,
    fontWeight: "800",
    color: "#000000",
    letterSpacing: 0.5,
  },
});
