import React from "react";
import { StyleSheet, View, Pressable, Dimensions } from "react-native";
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
import { Colors, BorderRadius, Spacing, Shadows } from "@/constants/theme";
import { MeloloDrama } from "@/constants/melolo-api";

const { width: SCREEN_WIDTH } = Dimensions.get("window");
const CARD_WIDTH = (SCREEN_WIDTH - Spacing.lg * 2 - Spacing.md) / 2.3;
const CARD_HEIGHT = CARD_WIDTH * 1.45;

interface MeloloCardProps {
  drama: MeloloDrama;
  onPress: () => void;
  size?: "normal" | "large";
}

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export function MeloloCard({ drama, onPress, size = "normal" }: MeloloCardProps) {
  const scale = useSharedValue(1);

  const cardWidth = size === "large" ? SCREEN_WIDTH - Spacing.lg * 2 : CARD_WIDTH;
  const cardHeight = size === "large" ? (SCREEN_WIDTH - Spacing.lg * 2) * 0.56 : CARD_HEIGHT;

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const handlePressIn = () => {
    scale.value = withSpring(0.95, { damping: 15, stiffness: 200 });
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
        { width: cardWidth, height: cardHeight },
        animatedStyle,
      ]}
    >
      <View style={styles.imageWrapper}>
        <Image
          source={{ uri: drama.cover }}
          style={styles.image}
          contentFit="cover"
          placeholder={require("../../assets/images/placeholder-drama.png")}
          placeholderContentFit="cover"
          transition={300}
        />
        
        <LinearGradient
          colors={["transparent", "transparent", "rgba(0,0,0,0.5)", "rgba(0,0,0,0.9)"]}
          locations={[0, 0.4, 0.7, 1]}
          style={styles.gradient}
        />

        <View style={styles.topBadges}>
          <View style={styles.freeBadge}>
            <Feather name="zap" size={8} color="#000" />
            <ThemedText style={styles.freeBadgeText}>FREE</ThemedText>
          </View>
          <View style={styles.episodeBadge}>
            <ThemedText style={styles.episodeText}>{drama.episodes} Ep</ThemedText>
          </View>
        </View>

        <View style={styles.content}>
          <ThemedText style={styles.title} numberOfLines={2}>
            {drama.name}
          </ThemedText>
          {drama.author ? (
            <ThemedText style={styles.author} numberOfLines={1}>
              {drama.author}
            </ThemedText>
          ) : null}
        </View>

        <View style={styles.hoverOverlay}>
          <View style={styles.playCircle}>
            <Feather name="play" size={16} color="#FFFFFF" style={{ marginLeft: 2 }} />
          </View>
        </View>
      </View>
    </AnimatedPressable>
  );
}

const styles = StyleSheet.create({
  container: {
    borderRadius: BorderRadius.md,
    overflow: "hidden",
    ...Shadows.card,
  },
  imageWrapper: {
    flex: 1,
    position: "relative",
  },
  image: {
    width: "100%",
    height: "100%",
    backgroundColor: Colors.dark.backgroundSecondary,
  },
  gradient: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    height: "60%",
  },
  topBadges: {
    position: "absolute",
    top: Spacing.sm,
    left: Spacing.sm,
    right: Spacing.sm,
    flexDirection: "row",
    justifyContent: "space-between",
  },
  freeBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
    backgroundColor: Colors.dark.success,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 3,
    borderRadius: BorderRadius.xs,
  },
  freeBadgeText: {
    fontSize: 9,
    fontWeight: "800",
    color: "#000",
    letterSpacing: 0.5,
  },
  episodeBadge: {
    backgroundColor: "rgba(0,0,0,0.6)",
    paddingHorizontal: Spacing.sm,
    paddingVertical: 3,
    borderRadius: BorderRadius.xs,
  },
  episodeText: {
    fontSize: 9,
    fontWeight: "700",
    color: "#FFFFFF",
  },
  content: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    padding: Spacing.sm,
    gap: 2,
  },
  title: {
    fontSize: 12,
    fontWeight: "600",
    color: "#FFFFFF",
    textShadowColor: "rgba(0, 0, 0, 0.5)",
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },
  author: {
    fontSize: 10,
    color: Colors.dark.textMuted,
  },
  hoverOverlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: "center",
    alignItems: "center",
    opacity: 0,
  },
  playCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: "rgba(229, 9, 20, 0.9)",
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 2,
    borderColor: "rgba(255,255,255,0.3)",
  },
});
