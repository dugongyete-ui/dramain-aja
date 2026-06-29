import React from "react";
import { StyleSheet, View, Pressable, Image, Dimensions } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { ThemedText } from "@/components/ThemedText";
import { Colors, Spacing, BorderRadius } from "@/constants/theme";
import { FlickreelsDrama } from "@/constants/flickreels-api";

interface FlickreelsCardProps {
  drama: FlickreelsDrama;
  onPress: () => void;
  size?: "small" | "medium" | "large";
  showRank?: boolean;
}

const { width: SCREEN_WIDTH } = Dimensions.get("window");

export function FlickreelsCard({ drama, onPress, size = "medium", showRank = false }: FlickreelsCardProps) {
  const cardWidth = size === "small" ? 120 : size === "large" ? (SCREEN_WIDTH - Spacing.lg * 2 - Spacing.md) / 2 : 140;
  const cardHeight = size === "small" ? 160 : size === "large" ? 200 : 180;

  const episodeCount = typeof drama.upload_num === 'string' ? parseInt(drama.upload_num) : drama.upload_num;

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.container,
        { width: cardWidth, opacity: pressed ? 0.9 : 1 },
      ]}
    >
      <View style={[styles.imageContainer, { height: cardHeight }]}>
        <Image
          source={{ uri: drama.cover }}
          style={styles.image}
          resizeMode="cover"
        />
        <LinearGradient
          colors={["transparent", "rgba(0,0,0,0.8)"]}
          style={styles.gradient}
        />
        
        {showRank && drama.rank_sort && (
          <View style={styles.rankBadge}>
            <ThemedText style={styles.rankText}>#{drama.rank_sort}</ThemedText>
          </View>
        )}

        {drama.hot_num && (
          <View style={styles.hotBadge}>
            <ThemedText style={styles.hotText}>{drama.hot_num}</ThemedText>
          </View>
        )}

        <View style={styles.episodeBadge}>
          <ThemedText style={styles.episodeText}>
            {episodeCount} Ep
          </ThemedText>
        </View>
      </View>

      <ThemedText style={styles.title} numberOfLines={2}>
        {drama.title}
      </ThemedText>

      {drama.playlet_tag_name && drama.playlet_tag_name.length > 0 && (
        <ThemedText style={styles.tags} numberOfLines={1}>
          {drama.playlet_tag_name.slice(0, 2).join(" | ")}
        </ThemedText>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    marginRight: Spacing.md,
  },
  imageContainer: {
    borderRadius: BorderRadius.md,
    overflow: "hidden",
    backgroundColor: Colors.dark.backgroundSecondary,
  },
  image: {
    width: "100%",
    height: "100%",
  },
  gradient: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    height: 60,
  },
  rankBadge: {
    position: "absolute",
    top: Spacing.sm,
    left: Spacing.sm,
    backgroundColor: Colors.dark.primary,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
    borderRadius: BorderRadius.sm,
  },
  rankText: {
    fontSize: 10,
    fontWeight: "bold",
    color: Colors.dark.textPrimary,
  },
  hotBadge: {
    position: "absolute",
    top: Spacing.sm,
    right: Spacing.sm,
    backgroundColor: "rgba(255, 87, 34, 0.9)",
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
    borderRadius: BorderRadius.sm,
  },
  hotText: {
    fontSize: 9,
    fontWeight: "600",
    color: Colors.dark.textPrimary,
  },
  episodeBadge: {
    position: "absolute",
    bottom: Spacing.sm,
    right: Spacing.sm,
    backgroundColor: "rgba(0,0,0,0.7)",
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
    borderRadius: BorderRadius.sm,
  },
  episodeText: {
    fontSize: 10,
    color: Colors.dark.textPrimary,
  },
  title: {
    fontSize: 12,
    fontWeight: "600",
    color: Colors.dark.textPrimary,
    marginTop: Spacing.sm,
  },
  tags: {
    fontSize: 10,
    color: Colors.dark.textSecondary,
    marginTop: 2,
  },
});
