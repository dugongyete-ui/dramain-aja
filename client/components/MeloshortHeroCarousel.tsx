import React, { useState, useRef, useEffect } from "react";
import { StyleSheet, View, Pressable, Dimensions, FlatList } from "react-native";
import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import Animated, { FadeIn } from "react-native-reanimated";

import { ThemedText } from "@/components/ThemedText";
import { Colors, Spacing, BorderRadius } from "@/constants/theme";
import { MeloshortDrama } from "@/constants/meloshort-api";

const { width: SCREEN_WIDTH } = Dimensions.get("window");
const HERO_HEIGHT = 420;

interface MeloshortHeroCarouselProps {
  dramas: MeloshortDrama[];
  onDramaPress: (drama: MeloshortDrama) => void;
}

export function MeloshortHeroCarousel({ dramas, onDramaPress }: MeloshortHeroCarouselProps) {
  const flatListRef = useRef<FlatList>(null);
  const [activeIndex, setActiveIndex] = useState(0);

  const safeDramas = Array.isArray(dramas) ? dramas : [];
  const heroItems = safeDramas.slice(0, 5);

  useEffect(() => {
    if (heroItems.length <= 1) return;
    
    const interval = setInterval(() => {
      setActiveIndex((prev) => {
        const next = (prev + 1) % heroItems.length;
        flatListRef.current?.scrollToIndex({ index: next, animated: true });
        return next;
      });
    }, 5000);

    return () => clearInterval(interval);
  }, [heroItems.length]);

  const handleDramaPress = (drama: MeloshortDrama) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    onDramaPress(drama);
  };

  const renderItem = ({ item }: { item: MeloshortDrama }) => (
    <Pressable 
      onPress={() => handleDramaPress(item)}
      style={styles.heroItem}
    >
      <Image
        source={{ uri: item.drama_cover }}
        style={styles.heroImage}
        contentFit="cover"
        transition={300}
      />
      <LinearGradient
        colors={[
          "transparent",
          "rgba(15,15,15,0.4)",
          "rgba(15,15,15,0.85)",
          Colors.dark.backgroundRoot,
        ]}
        locations={[0, 0.5, 0.75, 1]}
        style={styles.heroGradient}
      />
      <LinearGradient
        colors={["rgba(229,9,20,0.3)", "transparent"]}
        style={styles.accentGlow}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      />
      <View style={styles.heroContent}>
        <View style={styles.tagContainer}>
          {item.tags?.slice(0, 2).map((tag, idx) => (
            <View key={idx} style={styles.tag}>
              <ThemedText style={styles.tagText}>{tag}</ThemedText>
            </View>
          ))}
          {item.is_completed === 1 ? (
            <View style={[styles.tag, styles.completedTag]}>
              <ThemedText style={styles.tagText}>Tamat</ThemedText>
            </View>
          ) : null}
        </View>
        <ThemedText style={styles.heroTitle} numberOfLines={2}>
          {item.drama_title}
        </ThemedText>
        <ThemedText style={styles.heroDescription} numberOfLines={2}>
          {item.description}
        </ThemedText>
        <View style={styles.heroMeta}>
          <View style={styles.metaItem}>
            <Feather name="play-circle" size={14} color={Colors.dark.textSecondary} />
            <ThemedText style={styles.metaText}>{item.chapters} Episode</ThemedText>
          </View>
          {item.fav_count ? (
            <View style={styles.metaItem}>
              <Feather name="heart" size={14} color={Colors.dark.primary} />
              <ThemedText style={styles.metaText}>
                {item.fav_count > 1000 ? `${(item.fav_count / 1000).toFixed(1)}K` : item.fav_count}
              </ThemedText>
            </View>
          ) : null}
        </View>
        <View style={styles.watchButton}>
          <Feather name="play" size={16} color="#FFFFFF" />
          <ThemedText style={styles.watchButtonText}>Tonton Sekarang</ThemedText>
        </View>
      </View>
    </Pressable>
  );

  if (!heroItems.length) return null;

  return (
    <Animated.View entering={FadeIn.duration(600)} style={styles.container}>
      <FlatList
        ref={flatListRef}
        data={heroItems}
        renderItem={renderItem}
        keyExtractor={(item) => item.drama_id}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onMomentumScrollEnd={(e) => {
          const index = Math.round(e.nativeEvent.contentOffset.x / SCREEN_WIDTH);
          setActiveIndex(index);
        }}
        getItemLayout={(_, index) => ({
          length: SCREEN_WIDTH,
          offset: SCREEN_WIDTH * index,
          index,
        })}
      />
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
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    height: HERO_HEIGHT,
    marginBottom: Spacing.lg,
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
  accentGlow: {
    position: "absolute",
    top: 0,
    left: 0,
    width: "50%",
    height: "50%",
    opacity: 0.4,
  },
  heroContent: {
    position: "absolute",
    bottom: 40,
    left: Spacing.lg,
    right: Spacing.lg,
  },
  tagContainer: {
    flexDirection: "row",
    gap: Spacing.xs,
    marginBottom: Spacing.sm,
  },
  tag: {
    backgroundColor: "rgba(255,255,255,0.15)",
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.sm,
  },
  completedTag: {
    backgroundColor: Colors.dark.primary,
  },
  tagText: {
    color: "#FFFFFF",
    fontSize: 10,
    fontWeight: "600",
  },
  heroTitle: {
    color: "#FFFFFF",
    fontSize: 26,
    fontWeight: "800",
    letterSpacing: -0.5,
    marginBottom: Spacing.xs,
    textShadowColor: "rgba(0,0,0,0.5)",
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 4,
  },
  heroDescription: {
    color: Colors.dark.textSecondary,
    fontSize: 13,
    lineHeight: 18,
    marginBottom: Spacing.sm,
  },
  heroMeta: {
    flexDirection: "row",
    gap: Spacing.lg,
    marginBottom: Spacing.md,
  },
  metaItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.xs,
  },
  metaText: {
    color: Colors.dark.textSecondary,
    fontSize: 12,
  },
  watchButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.sm,
    backgroundColor: Colors.dark.primary,
    alignSelf: "flex-start",
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
    borderRadius: BorderRadius.lg,
  },
  watchButtonText: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "700",
  },
  pagination: {
    flexDirection: "row",
    justifyContent: "center",
    gap: Spacing.xs,
    position: "absolute",
    bottom: 15,
    left: 0,
    right: 0,
  },
  paginationDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: "rgba(255,255,255,0.3)",
  },
  paginationDotActive: {
    width: 24,
    backgroundColor: Colors.dark.primary,
  },
});
