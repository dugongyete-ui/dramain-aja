import React from "react";
import { StyleSheet, View, ScrollView, Pressable, Dimensions } from "react-native";
import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import Animated, { FadeInDown } from "react-native-reanimated";

import { ThemedText } from "@/components/ThemedText";
import { EmptyState } from "@/components/EmptyState";
import { Colors, Spacing, BorderRadius, Shadows } from "@/constants/theme";
import { MeloshortDrama } from "@/constants/meloshort-api";

const { width: SCREEN_WIDTH } = Dimensions.get("window");
const CARD_WIDTH = (SCREEN_WIDTH - Spacing.lg * 3) / 2.3;
const CARD_HEIGHT = CARD_WIDTH * 1.4;

interface MeloshortSectionProps {
  title: string;
  dramas: MeloshortDrama[];
  onDramaPress: (drama: MeloshortDrama) => void;
  hasMore?: boolean;
  onSeeAll?: () => void;
  showEmptyState?: boolean;
  showRank?: boolean;
  delay?: number;
}

function MeloshortMiniCard({ 
  drama, 
  onPress, 
  rank 
}: { 
  drama: MeloshortDrama; 
  onPress: () => void; 
  rank?: number;
}) {
  const handlePress = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    onPress();
  };

  const isCompleted = drama.is_completed === 1;

  return (
    <Pressable onPress={handlePress} style={styles.card}>
      <View style={styles.imageContainer}>
        <Image
          source={{ uri: drama.drama_cover }}
          style={styles.image}
          contentFit="cover"
          transition={200}
        />
        <LinearGradient
          colors={["transparent", "rgba(0,0,0,0.85)"]}
          style={styles.gradient}
        />
        
        {rank !== undefined ? (
          <View style={styles.rankBadge}>
            <ThemedText style={styles.rankText}>{rank}</ThemedText>
          </View>
        ) : null}
        
        {isCompleted ? (
          <View style={styles.completedBadge}>
            <ThemedText style={styles.completedText}>Tamat</ThemedText>
          </View>
        ) : null}
        
        <View style={styles.episodeBadge}>
          <ThemedText style={styles.episodeText}>{drama.chapters} Ep</ThemedText>
        </View>
      </View>
      <View style={styles.cardInfo}>
        <ThemedText style={styles.cardTitle} numberOfLines={2}>
          {drama.drama_title}
        </ThemedText>
      </View>
    </Pressable>
  );
}

export function MeloshortSection({ 
  title, 
  dramas, 
  onDramaPress,
  hasMore = false,
  onSeeAll,
  showEmptyState = false,
  showRank = false,
  delay = 0 
}: MeloshortSectionProps) {
  const handleViewAll = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    if (onSeeAll) {
      onSeeAll();
    }
  };

  const safedramas = Array.isArray(dramas) ? dramas : [];

  if (safedramas.length === 0) {
    if (showEmptyState) {
      return (
        <Animated.View entering={FadeInDown.duration(400).delay(delay)} style={styles.container}>
          <View style={styles.header}>
            <ThemedText style={styles.title}>{title}</ThemedText>
          </View>
          <EmptyState
            type="default"
            title="Belum Ada Drama"
            message="Konten belum tersedia untuk kategori ini"
          />
        </Animated.View>
      );
    }
    return null;
  }

  return (
    <Animated.View 
      entering={FadeInDown.duration(400).delay(delay)}
      style={styles.container}
    >
      <View style={styles.header}>
        <ThemedText style={styles.title}>{title}</ThemedText>
        {onSeeAll ? (
          <Pressable onPress={handleViewAll} style={styles.viewAllButton}>
            <ThemedText style={styles.viewAllText}>
              {hasMore ? "Lihat Semua" : "Selengkapnya"}
            </ThemedText>
            <Feather name="chevron-right" size={16} color={Colors.dark.primary} />
          </Pressable>
        ) : null}
      </View>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {safedramas.slice(0, 10).map((drama, index) => (
          <MeloshortMiniCard
            key={drama.drama_id}
            drama={drama}
            onPress={() => onDramaPress(drama)}
            rank={showRank ? index + 1 : undefined}
          />
        ))}
      </ScrollView>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: Spacing.xl,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: Spacing.lg,
    marginBottom: Spacing.md,
  },
  title: {
    color: "#FFFFFF",
    fontSize: 18,
    fontWeight: "700",
    letterSpacing: -0.3,
  },
  viewAllButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.xs,
  },
  viewAllText: {
    color: Colors.dark.primary,
    fontSize: 13,
    fontWeight: "600",
  },
  scrollContent: {
    paddingHorizontal: Spacing.lg,
    gap: Spacing.md,
  },
  card: {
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
    height: 50,
  },
  rankBadge: {
    position: "absolute",
    top: Spacing.sm,
    left: Spacing.sm,
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: Colors.dark.primary,
    justifyContent: "center",
    alignItems: "center",
  },
  rankText: {
    color: "#FFFFFF",
    fontSize: 12,
    fontWeight: "800",
  },
  completedBadge: {
    position: "absolute",
    top: Spacing.sm,
    right: Spacing.sm,
    backgroundColor: "#22C55E",
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
    borderRadius: BorderRadius.sm,
  },
  completedText: {
    color: "#FFFFFF",
    fontSize: 8,
    fontWeight: "700",
  },
  episodeBadge: {
    position: "absolute",
    bottom: Spacing.sm,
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
  cardInfo: {
    padding: Spacing.sm,
  },
  cardTitle: {
    color: "#FFFFFF",
    fontSize: 12,
    fontWeight: "600",
    lineHeight: 16,
  },
});
