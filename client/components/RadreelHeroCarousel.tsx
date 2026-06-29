import React, { useState, useRef, useEffect } from "react";
import { StyleSheet, View, Pressable, Dimensions, FlatList } from "react-native";
import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import Animated, { FadeIn } from "react-native-reanimated";

import { ThemedText } from "@/components/ThemedText";
import { Colors, Spacing, BorderRadius } from "@/constants/theme";
import { RadreelDrama } from "@/constants/radreel-api";

const { width: SCREEN_WIDTH } = Dimensions.get("window");
const HERO_HEIGHT = SCREEN_WIDTH * 0.6;

interface RadreelHeroCarouselProps {
  dramas: RadreelDrama[];
  onDramaPress: (drama: RadreelDrama) => void;
}

export function RadreelHeroCarousel({ dramas, onDramaPress }: RadreelHeroCarouselProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const flatListRef = useRef<FlatList>(null);
  const autoPlayRef = useRef<NodeJS.Timeout | null>(null);

  const heroItems = dramas.slice(0, 5);

  useEffect(() => {
    if (heroItems.length <= 1) return;

    const startAutoPlay = () => {
      autoPlayRef.current = setInterval(() => {
        setActiveIndex((prev) => {
          const nextIndex = (prev + 1) % heroItems.length;
          flatListRef.current?.scrollToIndex({ index: nextIndex, animated: true });
          return nextIndex;
        });
      }, 5000);
    };

    startAutoPlay();

    return () => {
      if (autoPlayRef.current) {
        clearInterval(autoPlayRef.current);
      }
    };
  }, [heroItems.length]);

  const handlePress = (drama: RadreelDrama) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    onDramaPress(drama);
  };

  const renderItem = ({ item, index }: { item: RadreelDrama; index: number }) => (
    <Pressable onPress={() => handlePress(item)} style={styles.heroItem}>
      <Image
        source={{ uri: item.cover }}
        style={styles.heroImage}
        contentFit="cover"
        transition={300}
      />
      <LinearGradient
        colors={["transparent", "rgba(0,0,0,0.8)", Colors.dark.backgroundRoot]}
        style={styles.heroGradient}
      />
      <View style={styles.heroContent}>
        <View style={styles.heroInfo}>
          {item.rank ? (
            <View style={styles.rankBadge}>
              <ThemedText style={styles.rankText}>#{item.rank} Trending</ThemedText>
            </View>
          ) : null}
          <ThemedText style={styles.heroTitle} numberOfLines={2}>
            {item.title}
          </ThemedText>
          <View style={styles.heroMeta}>
            {item.totalEpisodes ? (
              <View style={styles.metaItem}>
                <Feather name="film" size={14} color={Colors.dark.textSecondary} />
                <ThemedText style={styles.metaText}>{item.totalEpisodes} Episode</ThemedText>
              </View>
            ) : null}
            {item.rating ? (
              <View style={styles.metaItem}>
                <Feather name="star" size={14} color="#FFD700" />
                <ThemedText style={styles.metaText}>{item.rating.toFixed(1)}</ThemedText>
              </View>
            ) : null}
          </View>
        </View>
        <Pressable style={styles.playButton} onPress={() => handlePress(item)}>
          <LinearGradient
            colors={[Colors.dark.gradientStart, Colors.dark.gradientEnd]}
            style={styles.playButtonGradient}
          >
            <Feather name="play" size={20} color="#FFFFFF" />
            <ThemedText style={styles.playButtonText}>Tonton</ThemedText>
          </LinearGradient>
        </Pressable>
      </View>
    </Pressable>
  );

  const onScroll = (event: any) => {
    const contentOffset = event.nativeEvent.contentOffset.x;
    const index = Math.round(contentOffset / SCREEN_WIDTH);
    if (index !== activeIndex) {
      setActiveIndex(index);
    }
  };

  if (heroItems.length === 0) return null;

  return (
    <Animated.View entering={FadeIn.duration(500)} style={styles.container}>
      <FlatList
        ref={flatListRef}
        data={heroItems}
        renderItem={renderItem}
        keyExtractor={(item) => item.id}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onScroll={onScroll}
        scrollEventThrottle={16}
        getItemLayout={(_, index) => ({
          length: SCREEN_WIDTH,
          offset: SCREEN_WIDTH * index,
          index,
        })}
      />
      {heroItems.length > 1 ? (
        <View style={styles.pagination}>
          {heroItems.map((_, index) => (
            <View
              key={index}
              style={[
                styles.paginationDot,
                index === activeIndex && styles.paginationDotActive,
              ]}
            />
          ))}
        </View>
      ) : null}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginTop: Spacing.md,
  },
  heroItem: {
    width: SCREEN_WIDTH,
    height: HERO_HEIGHT,
    position: "relative",
  },
  heroImage: {
    width: "100%",
    height: "100%",
  },
  heroGradient: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    height: HERO_HEIGHT * 0.7,
  },
  heroContent: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    padding: Spacing.lg,
    flexDirection: "row",
    alignItems: "flex-end",
    justifyContent: "space-between",
  },
  heroInfo: {
    flex: 1,
    marginRight: Spacing.md,
  },
  rankBadge: {
    backgroundColor: Colors.dark.primary,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
    borderRadius: BorderRadius.sm,
    alignSelf: "flex-start",
    marginBottom: Spacing.sm,
  },
  rankText: {
    fontSize: 11,
    fontWeight: "700",
    color: "#FFFFFF",
  },
  heroTitle: {
    fontSize: 22,
    fontWeight: "700",
    color: "#FFFFFF",
    marginBottom: Spacing.sm,
  },
  heroMeta: {
    flexDirection: "row",
    gap: Spacing.lg,
  },
  metaItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.xs,
  },
  metaText: {
    fontSize: 13,
    color: Colors.dark.textSecondary,
  },
  playButton: {
    borderRadius: BorderRadius.lg,
    overflow: "hidden",
  },
  playButtonGradient: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.lg,
    gap: Spacing.sm,
  },
  playButtonText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#FFFFFF",
  },
  pagination: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: Spacing.sm,
    marginTop: Spacing.md,
  },
  paginationDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: Colors.dark.textMuted,
  },
  paginationDotActive: {
    backgroundColor: Colors.dark.primary,
    width: 24,
  },
});
