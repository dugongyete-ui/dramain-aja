import React from "react";
import { StyleSheet, View, Pressable } from "react-native";
import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import { Feather } from "@expo/vector-icons";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";
import * as Haptics from "expo-haptics";

import { ThemedText } from "@/components/ThemedText";
import { Colors, Spacing, BorderRadius, Shadows } from "@/constants/theme";

interface EpisodeCardProps {
  episodeNumber: number;
  title?: string;
  thumbnail?: string;
  duration?: string;
  onPress: () => void;
  isPlaying?: boolean;
}

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export function EpisodeCard({
  episodeNumber,
  title,
  thumbnail,
  duration,
  onPress,
  isPlaying = false,
}: EpisodeCardProps) {
  const scale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const handlePressIn = () => {
    scale.value = withSpring(0.98, { damping: 15, stiffness: 200 });
  };

  const handlePressOut = () => {
    scale.value = withSpring(1, { damping: 15, stiffness: 200 });
  };

  const handlePress = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    onPress();
  };

  return (
    <AnimatedPressable
      onPress={handlePress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      style={[
        styles.container,
        isPlaying && styles.containerPlaying,
        animatedStyle,
      ]}
    >
      <View style={styles.thumbnailContainer}>
        <Image
          source={{ uri: thumbnail }}
          style={styles.thumbnail}
          contentFit="cover"
          placeholder={require("../../assets/images/placeholder-drama.png")}
          placeholderContentFit="cover"
          transition={200}
        />
        <LinearGradient
          colors={["transparent", "rgba(0,0,0,0.5)"]}
          style={styles.thumbnailOverlay}
        />
        <View style={styles.playButton}>
          <Feather name="play" size={14} color="#FFFFFF" style={{ marginLeft: 2 }} />
        </View>
        {duration ? (
          <View style={styles.durationBadge}>
            <ThemedText style={styles.durationText}>{duration}</ThemedText>
          </View>
        ) : null}
      </View>

      <View style={styles.info}>
        <View style={styles.episodeHeader}>
          <ThemedText style={styles.episodeNumber}>
            Episode {episodeNumber}
          </ThemedText>
          {isPlaying ? (
            <View style={styles.playingBadge}>
              <ThemedText style={styles.playingText}>Sedang Diputar</ThemedText>
            </View>
          ) : null}
        </View>
        {title ? (
          <ThemedText style={styles.title} numberOfLines={2}>
            {title}
          </ThemedText>
        ) : null}
      </View>

      <View style={styles.chevronContainer}>
        <Feather 
          name={isPlaying ? "pause" : "chevron-right"} 
          size={18} 
          color={isPlaying ? Colors.dark.primary : Colors.dark.textMuted} 
        />
      </View>
    </AnimatedPressable>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.dark.backgroundSecondary,
    borderRadius: BorderRadius.lg,
    padding: Spacing.md,
    gap: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.dark.border,
    marginBottom: Spacing.sm,
  },
  containerPlaying: {
    borderColor: Colors.dark.primary,
    backgroundColor: "rgba(229, 9, 20, 0.08)",
  },
  thumbnailContainer: {
    width: 110,
    height: 70,
    borderRadius: BorderRadius.md,
    overflow: "hidden",
    position: "relative",
  },
  thumbnail: {
    width: "100%",
    height: "100%",
    backgroundColor: Colors.dark.backgroundTertiary,
  },
  thumbnailOverlay: {
    ...StyleSheet.absoluteFillObject,
  },
  playButton: {
    position: "absolute",
    top: "50%",
    left: "50%",
    marginTop: -16,
    marginLeft: -16,
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: "rgba(229, 9, 20, 0.9)",
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 2,
    borderColor: "rgba(255,255,255,0.3)",
  },
  durationBadge: {
    position: "absolute",
    bottom: Spacing.xs,
    right: Spacing.xs,
    backgroundColor: "rgba(0,0,0,0.8)",
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
    borderRadius: BorderRadius.xs,
  },
  durationText: {
    fontSize: 10,
    fontWeight: "600",
    color: "#FFFFFF",
  },
  info: {
    flex: 1,
    gap: Spacing.xs,
  },
  episodeHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.sm,
  },
  episodeNumber: {
    fontSize: 13,
    fontWeight: "700",
    color: Colors.dark.primary,
    letterSpacing: 0.2,
  },
  playingBadge: {
    backgroundColor: Colors.dark.primary,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
    borderRadius: BorderRadius.xs,
  },
  playingText: {
    fontSize: 9,
    fontWeight: "700",
    color: "#FFFFFF",
    letterSpacing: 0.3,
  },
  title: {
    fontSize: 14,
    fontWeight: "500",
    color: Colors.dark.textSecondary,
    lineHeight: 20,
  },
  chevronContainer: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: Colors.dark.backgroundTertiary,
    justifyContent: "center",
    alignItems: "center",
  },
});
