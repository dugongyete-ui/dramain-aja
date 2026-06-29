import React from "react";
import { StyleSheet, View, Pressable, Dimensions } from "react-native";
import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import * as Haptics from "expo-haptics";

import { ThemedText } from "@/components/ThemedText";
import { Colors, Spacing, BorderRadius, Shadows } from "@/constants/theme";
import { MeloshortDrama, MeloshortSearchItem } from "@/constants/meloshort-api";

const { width: SCREEN_WIDTH } = Dimensions.get("window");
const CARD_WIDTH = (SCREEN_WIDTH - Spacing.lg * 2 - Spacing.md) / 2;
const CARD_HEIGHT = CARD_WIDTH * 1.4;

interface MeloshortCardProps {
  drama: MeloshortDrama | MeloshortSearchItem;
  onPress: () => void;
}

export function MeloshortCard({ drama, onPress }: MeloshortCardProps) {
  const handlePress = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    onPress();
  };

  const title = 'drama_title' in drama ? drama.drama_title : drama.title;
  const cover = 'drama_cover' in drama ? drama.drama_cover : drama.cover;
  const episodes = 'chapters' in drama ? drama.chapters : drama.chapterTotal;

  return (
    <Pressable onPress={handlePress} style={styles.container}>
      <View style={styles.imageContainer}>
        <Image
          source={{ uri: cover }}
          style={styles.image}
          contentFit="cover"
          transition={200}
        />
        <LinearGradient
          colors={["transparent", "rgba(0,0,0,0.85)"]}
          style={styles.gradient}
        />
        <View style={styles.episodeBadge}>
          <ThemedText style={styles.episodeText}>{episodes} Ep</ThemedText>
        </View>
      </View>
      <View style={styles.info}>
        <ThemedText style={styles.title} numberOfLines={2}>
          {title}
        </ThemedText>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    width: CARD_WIDTH,
    borderRadius: BorderRadius.lg,
    backgroundColor: Colors.dark.backgroundSecondary,
    overflow: "hidden",
    ...Shadows.card,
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
    height: 60,
  },
  episodeBadge: {
    position: "absolute",
    top: Spacing.sm,
    right: Spacing.sm,
    backgroundColor: "rgba(229, 9, 20, 0.9)",
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.sm,
  },
  episodeText: {
    color: "#FFFFFF",
    fontSize: 10,
    fontWeight: "700",
  },
  info: {
    padding: Spacing.md,
  },
  title: {
    color: "#FFFFFF",
    fontSize: 13,
    fontWeight: "600",
    lineHeight: 18,
  },
});
