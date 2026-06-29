import React from "react";
import { StyleSheet, View, Pressable, Dimensions } from "react-native";
import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import * as Haptics from "expo-haptics";
import Animated, { FadeInDown } from "react-native-reanimated";

import { ThemedText } from "@/components/ThemedText";
import { Colors, Spacing, BorderRadius } from "@/constants/theme";
import { DotdramaDrama } from "@/constants/dotdrama-api";

const { width: SCREEN_WIDTH } = Dimensions.get("window");
const CARD_WIDTH = (SCREEN_WIDTH - Spacing.lg * 2 - Spacing.md) / 2;
const CARD_HEIGHT = CARD_WIDTH * 1.5;

const formatRating = (rating: string): string => {
  switch (rating) {
    case "S_PLUS": return "S+";
    case "S": return "S";
    case "A": return "A";
    case "B": return "B";
    case "C": return "C";
    default: return "";
  }
};

const getRatingStyle = (rating: string): object => {
  switch (rating) {
    case "S_PLUS": return { backgroundColor: "#FFD700" };
    case "S": return { backgroundColor: "#FF6B35" };
    case "A": return { backgroundColor: "#E50914" };
    case "B": return { backgroundColor: "#7B68EE" };
    case "C": return { backgroundColor: "#4A90A4" };
    default: return { backgroundColor: "#666" };
  }
};

interface DotdramaCardProps {
  drama: DotdramaDrama;
  onPress: (drama: DotdramaDrama) => void;
  index?: number;
  showRank?: boolean;
}

export function DotdramaCard({ drama, onPress, index = 0, showRank = false }: DotdramaCardProps) {
  const handlePress = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    onPress(drama);
  };

  return (
    <Animated.View entering={FadeInDown.duration(400).delay(index * 50)}>
      <Pressable
        onPress={handlePress}
        style={({ pressed }) => [
          styles.container,
          pressed && styles.pressed,
        ]}
      >
        <View style={styles.imageContainer}>
          <Image
            source={{ uri: drama.cover }}
            style={styles.image}
            contentFit="cover"
            transition={200}
          />
          <LinearGradient
            colors={["transparent", "rgba(0,0,0,0.8)"]}
            style={styles.gradient}
          />
          
          {showRank && drama.rank ? (
            <View style={styles.rankBadge}>
              <ThemedText style={styles.rankText}>#{drama.rank}</ThemedText>
            </View>
          ) : null}

          {drama.rating && drama.rating !== "NULL" ? (
            <View style={[
              styles.ratingBadge, 
              getRatingStyle(drama.rating),
              showRank && drama.rank ? { left: Spacing.sm + 45 } : null
            ]}>
              <ThemedText style={styles.ratingText}>{formatRating(drama.rating)}</ThemedText>
            </View>
          ) : null}

          {drama.episodeCount > 0 ? (
            <View style={styles.episodeBadge}>
              <ThemedText style={styles.episodeText}>{drama.episodeCount} Ep</ThemedText>
            </View>
          ) : null}
          
          <View style={styles.infoContainer}>
            <ThemedText style={styles.title} numberOfLines={2}>
              {drama.title}
            </ThemedText>
          </View>
        </View>
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: CARD_WIDTH,
    marginBottom: Spacing.md,
    borderRadius: BorderRadius.lg,
    overflow: "hidden",
    backgroundColor: Colors.dark.backgroundSecondary,
  },
  pressed: {
    opacity: 0.9,
    transform: [{ scale: 0.98 }],
  },
  imageContainer: {
    width: "100%",
    height: CARD_HEIGHT,
    position: "relative",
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
    height: "50%",
  },
  rankBadge: {
    position: "absolute",
    top: Spacing.sm,
    left: Spacing.sm,
    backgroundColor: "#E50914",
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
    borderRadius: BorderRadius.sm,
  },
  rankText: {
    fontSize: 11,
    fontWeight: "700",
    color: "#FFFFFF",
  },
  ratingBadge: {
    position: "absolute",
    top: Spacing.sm,
    left: Spacing.sm,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
    borderRadius: BorderRadius.sm,
  },
  ratingText: {
    fontSize: 11,
    fontWeight: "700",
    color: "#FFFFFF",
  },
  episodeBadge: {
    position: "absolute",
    top: Spacing.sm,
    right: Spacing.sm,
    backgroundColor: "rgba(0,0,0,0.7)",
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
    borderRadius: BorderRadius.sm,
  },
  episodeText: {
    fontSize: 10,
    fontWeight: "600",
    color: "#FFFFFF",
  },
  infoContainer: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    padding: Spacing.sm,
  },
  title: {
    fontSize: 13,
    fontWeight: "600",
    color: "#FFFFFF",
    lineHeight: 18,
  },
});
