import React, { useState, useRef, useEffect } from "react";
import { StyleSheet, View, Pressable, Dimensions, FlatList } from "react-native";
import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import Animated, { FadeIn } from "react-native-reanimated";

import { ThemedText } from "@/components/ThemedText";
import { Colors, Spacing, BorderRadius } from "@/constants/theme";
import { ReelshortDrama } from "@/constants/reelshort-api";

const { width: SCREEN_WIDTH } = Dimensions.get("window");
const HERO_HEIGHT = 420;

interface ReelshortHeroCarouselProps {
  dramas: ReelshortDrama[];
  onDramaPress: (drama: ReelshortDrama) => void;
}

export function ReelshortHeroCarousel({ dramas, onDramaPress }: ReelshortHeroCarouselProps) {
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

  const handleDramaPress = (drama: ReelshortDrama) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    onDramaPress(drama);
  };

  const renderItem = ({ item }: { item: ReelshortDrama }) => (
    <Pressable 
      onPress={() => handleDramaPress(item)}
      style={styles.heroItem}
    >
      <Image
        source={{ uri: item.pic }}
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
        colors={["rgba(255,107,53,0.3)", "transparent"]}
        style={styles.accentGlow}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      />
      <View style={styles.heroContent}>
        <View style={styles.tagContainer}>
          <View style={styles.tag}>
            <ThemedText style={styles.tagText}>{item.chapters} Episode</ThemedText>
          </View>
        </View>
        <ThemedText style={styles.heroTitle} numberOfLines={2}>
          {item.title}
        </ThemedText>
        <View style={styles.ctaContainer}>
          <Pressable 
            style={styles.watchButton}
            onPress={() => handleDramaPress(item)}
          >
            <Feather name="play" size={16} color="#FFFFFF" />
            <ThemedText style={styles.watchButtonText}>Tonton</ThemedText>
          </Pressable>
          <Pressable 
            style={styles.infoButton}
            onPress={() => handleDramaPress(item)}
          >
            <Feather name="info" size={16} color="#FFFFFF" />
            <ThemedText style={styles.infoButtonText}>Info</ThemedText>
          </Pressable>
        </View>
      </View>
    </Pressable>
  );

  if (heroItems.length === 0) {
    return null;
  }

  return (
    <Animated.View entering={FadeIn.duration(500)} style={styles.container}>
      <FlatList
        ref={flatListRef}
        data={heroItems}
        renderItem={renderItem}
        keyExtractor={(item) => item.book_id}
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
        decelerationRate="fast"
        snapToInterval={SCREEN_WIDTH}
        snapToAlignment="start"
      />
      
      {heroItems.length > 1 ? (
        <View style={styles.pagination}>
          {heroItems.map((_, index) => (
            <View
              key={index}
              style={[
                styles.dot,
                index === activeIndex && styles.dotActive,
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
    marginBottom: Spacing.md,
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
    height: "70%",
  },
  accentGlow: {
    position: "absolute",
    top: 0,
    left: 0,
    width: "50%",
    height: "30%",
    opacity: 0.6,
  },
  heroContent: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    paddingHorizontal: Spacing.lg,
    paddingBottom: Spacing.xl + 30,
  },
  tagContainer: {
    flexDirection: "row",
    gap: Spacing.xs,
    marginBottom: Spacing.sm,
  },
  tag: {
    backgroundColor: "rgba(255, 107, 53, 0.9)",
    paddingHorizontal: Spacing.sm,
    paddingVertical: 4,
    borderRadius: BorderRadius.sm,
  },
  tagText: {
    fontSize: 11,
    fontWeight: "600",
    color: "#FFFFFF",
    textTransform: "uppercase",
  },
  heroTitle: {
    fontSize: 24,
    fontWeight: "800",
    color: "#FFFFFF",
    marginBottom: Spacing.md,
    lineHeight: 30,
    textShadowColor: "rgba(0,0,0,0.5)",
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 4,
  },
  ctaContainer: {
    flexDirection: "row",
    gap: Spacing.md,
  },
  watchButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.xs,
    backgroundColor: Colors.dark.primary,
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.lg,
  },
  watchButtonText: {
    fontSize: 14,
    fontWeight: "700",
    color: "#FFFFFF",
  },
  infoButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.xs,
    backgroundColor: "rgba(255, 255, 255, 0.2)",
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.lg,
  },
  infoButtonText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#FFFFFF",
  },
  pagination: {
    position: "absolute",
    bottom: Spacing.md,
    left: 0,
    right: 0,
    flexDirection: "row",
    justifyContent: "center",
    gap: 6,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: "rgba(255, 255, 255, 0.4)",
  },
  dotActive: {
    width: 24,
    backgroundColor: "#FF6B35",
  },
});
