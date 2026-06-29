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
import { ReelshortDrama } from "@/constants/reelshort-api";

const { width: SCREEN_WIDTH } = Dimensions.get("window");
const CARD_WIDTH = (SCREEN_WIDTH - Spacing.lg * 3) / 2.3;
const CARD_HEIGHT = CARD_WIDTH * 1.4;

interface ReelshortSectionProps {
  title: string;
  dramas: ReelshortDrama[];
  onDramaPress: (drama: ReelshortDrama) => void;
  hasMore?: boolean;
  onSeeAll?: () => void;
  showEmptyState?: boolean;
  showRank?: boolean;
  delay?: number;
}

function ReelshortMiniCard({ 
  drama, 
  onPress, 
  rank 
}: { 
  drama: ReelshortDrama; 
  onPress: () => void; 
  rank?: number;
}) {
  const handlePress = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    onPress();
  };

  return (
    <Pressable onPress={handlePress} style={styles.card}>
      <View style={styles.imageContainer}>
        <Image
          source={{ uri: drama.pic }}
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
        
        <View style={styles.episodeBadge}>
          <ThemedText style={styles.episodeText}>{drama.chapters} Ep</ThemedText>
        </View>
      </View>
      <View style={styles.cardInfo}>
        <ThemedText style={styles.cardTitle} numberOfLines={2}>
          {drama.title}
        </ThemedText>
      </View>
    </Pressable>
  );
}

export function ReelshortSection({ 
  title, 
  dramas, 
  onDramaPress,
  hasMore = false,
  onSeeAll,
  showEmptyState = false,
  showRank = false,
  delay = 0 
}: ReelshortSectionProps) {
  const handleViewAll = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    if (onSeeAll) {
      onSeeAll();
    }
  };

  if (!Array.isArray(dramas) || dramas.length === 0) {
    if (showEmptyState) {
      return (
        <View style={styles.container}>
          <View style={styles.header}>
            <ThemedText style={styles.title}>{title}</ThemedText>
          </View>
          <EmptyState 
            title="Tidak ada drama"
            message="Tidak ada drama dalam kategori ini"
            type="default"
          />
        </View>
      );
    }
    return null;
  }

  return (
    <Animated.View 
      entering={FadeInDown.delay(delay).duration(400)}
      style={styles.container}
    >
      <View style={styles.header}>
        <ThemedText style={styles.title}>{title}</ThemedText>
        {(hasMore || onSeeAll) ? (
          <Pressable onPress={handleViewAll} style={styles.seeAllButton}>
            <ThemedText style={styles.seeAllText}>Lihat Semua</ThemedText>
            <Feather name="chevron-right" size={16} color={Colors.dark.primary} />
          </Pressable>
        ) : null}
      </View>
      
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {dramas.map((drama, index) => (
          <ReelshortMiniCard
            key={drama.book_id}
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
    fontSize: 18,
    fontWeight: "700",
    color: Colors.dark.text,
  },
  seeAllButton: {
    flexDirection: "row",
    alignItems: "center",
  },
  seeAllText: {
    fontSize: 14,
    color: Colors.dark.primary,
    marginRight: 2,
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
    height: 60,
  },
  rankBadge: {
    position: "absolute",
    top: Spacing.sm,
    left: Spacing.sm,
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: Colors.dark.primary,
    justifyContent: "center",
    alignItems: "center",
  },
  rankText: {
    fontSize: 12,
    fontWeight: "700",
    color: "#FFFFFF",
  },
  episodeBadge: {
    position: "absolute",
    top: Spacing.sm,
    right: Spacing.sm,
    backgroundColor: "rgba(229, 9, 20, 0.9)",
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
    borderRadius: BorderRadius.sm,
  },
  episodeText: {
    fontSize: 10,
    fontWeight: "600",
    color: "#FFFFFF",
  },
  cardInfo: {
    padding: Spacing.sm,
  },
  cardTitle: {
    fontSize: 12,
    fontWeight: "600",
    color: Colors.dark.text,
    lineHeight: 16,
  },
});
