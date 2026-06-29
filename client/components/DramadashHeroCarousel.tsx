import React, { useRef, useEffect, useState } from "react";
import {
  StyleSheet,
  View,
  Dimensions,
  Pressable,
  FlatList,
  ViewToken,
} from "react-native";
import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import Animated, { 
  useAnimatedStyle, 
  useSharedValue, 
  withSpring,
  FadeIn,
} from "react-native-reanimated";

import { ThemedText } from "@/components/ThemedText";
import { Colors, BorderRadius, Spacing, Shadows } from "@/constants/theme";
import { DramadashDrama } from "@/constants/dramadash-api";

const { width: SCREEN_WIDTH } = Dimensions.get("window");
const HERO_HEIGHT = SCREEN_WIDTH * 0.75;

interface DramadashHeroCarouselProps {
  dramas: DramadashDrama[];
  onDramaPress: (drama: DramadashDrama) => void;
}

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export function DramadashHeroCarousel({ dramas, onDramaPress }: DramadashHeroCarouselProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const flatListRef = useRef<FlatList>(null);

  const heroData = dramas.slice(0, 5);

  useEffect(() => {
    if (heroData.length <= 1) return;

    const interval = setInterval(() => {
      const nextIndex = (activeIndex + 1) % heroData.length;
      flatListRef.current?.scrollToIndex({
        index: nextIndex,
        animated: true,
      });
    }, 6000);

    return () => clearInterval(interval);
  }, [activeIndex, heroData.length]);

  const onViewableItemsChanged = useRef(
    ({ viewableItems }: { viewableItems: ViewToken[] }) => {
      if (viewableItems.length > 0 && viewableItems[0].index !== null) {
        setActiveIndex(viewableItems[0].index);
      }
    }
  ).current;

  const viewabilityConfig = useRef({
    itemVisiblePercentThreshold: 50,
  }).current;

  const handlePress = (drama: DramadashDrama) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    onDramaPress(drama);
  };

  const renderItem = ({ item, index }: { item: DramadashDrama; index: number }) => {
    return <HeroItem item={item} onPress={() => handlePress(item)} isActive={index === activeIndex} />;
  };

  if (heroData.length === 0) return null;

  return (
    <View style={styles.container}>
      <FlatList
        ref={flatListRef}
        data={heroData}
        renderItem={renderItem}
        keyExtractor={(item) => `dramadash-hero-${item.id}`}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onViewableItemsChanged={onViewableItemsChanged}
        viewabilityConfig={viewabilityConfig}
        getItemLayout={(_, index) => ({
          length: SCREEN_WIDTH,
          offset: SCREEN_WIDTH * index,
          index,
        })}
      />
      
      <View style={styles.pagination}>
        {heroData.map((_, index) => (
          <PaginationDot key={index} index={index} activeIndex={activeIndex} />
        ))}
      </View>
    </View>
  );
}

function HeroItem({ item, onPress, isActive }: { item: DramadashDrama; onPress: () => void; isActive: boolean }) {
  const scale = useSharedValue(1);
  const theme = Colors.dark;

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const handlePressIn = () => {
    scale.value = withSpring(0.98, { damping: 15, stiffness: 150 });
  };

  const handlePressOut = () => {
    scale.value = withSpring(1, { damping: 15, stiffness: 150 });
  };

  const coverImage = item.poster || "https://via.placeholder.com/400x600?text=No+Image";
  const tags = item.tags || [];

  return (
    <AnimatedPressable
      onPress={onPress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      style={[styles.heroItem, animatedStyle]}
    >
      <Image
        source={{ uri: coverImage }}
        style={styles.heroImage}
        contentFit="cover"
        transition={400}
      />
      
      <LinearGradient
        colors={[
          "transparent",
          "rgba(10,10,10,0.3)",
          "rgba(10,10,10,0.7)",
          "rgba(10,10,10,0.95)",
          Colors.dark.backgroundRoot,
        ]}
        locations={[0, 0.3, 0.5, 0.75, 1]}
        style={styles.heroGradient}
      />

      <View style={styles.heroContent}>
        <View style={styles.heroBadges}>
          <View style={[styles.badge, styles.newBadge]}>
            <Feather name="zap" size={10} color="#000" />
            <ThemedText style={styles.newBadgeText}>GRATIS</ThemedText>
          </View>
          {tags.length > 0 ? (
            <View style={[styles.badge, styles.tagBadge]}>
              <ThemedText style={styles.tagBadgeText}>{tags[0]}</ThemedText>
            </View>
          ) : null}
        </View>

        <ThemedText style={styles.heroTitle} numberOfLines={2}>
          {item.name}
        </ThemedText>

        {item.description ? (
          <ThemedText style={styles.heroDescription} numberOfLines={2}>
            {item.description}
          </ThemedText>
        ) : null}

        <View style={styles.heroActions}>
          <Pressable style={styles.playButton} onPress={onPress}>
            <LinearGradient
              colors={[theme.primary, theme.primaryDark]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.playButtonGradient}
            >
              <Feather name="play" size={18} color="#FFFFFF" style={styles.playIcon} />
              <ThemedText style={styles.playButtonText}>Tonton Sekarang</ThemedText>
            </LinearGradient>
          </Pressable>

          <Pressable style={styles.infoButton} onPress={onPress}>
            <Feather name="info" size={20} color="#FFFFFF" />
          </Pressable>
        </View>
      </View>
    </AnimatedPressable>
  );
}

function PaginationDot({ index, activeIndex }: { index: number; activeIndex: number }) {
  const isActive = index === activeIndex;
  
  return (
    <View style={styles.paginationDotContainer}>
      <Animated.View
        style={[
          styles.paginationDot,
          isActive && styles.paginationDotActive,
        ]}
      />
      {isActive ? (
        <Animated.View 
          entering={FadeIn.duration(300)}
          style={styles.paginationDotGlow} 
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    height: HERO_HEIGHT + 60,
    marginBottom: Spacing.lg,
  },
  heroItem: {
    width: SCREEN_WIDTH,
    height: HERO_HEIGHT + 60,
  },
  heroImage: {
    width: "100%",
    height: HERO_HEIGHT,
  },
  heroGradient: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    height: HERO_HEIGHT * 0.85,
    justifyContent: "flex-end",
    paddingHorizontal: Spacing.xl,
    paddingBottom: Spacing.xl,
  },
  heroContent: {
    position: "absolute",
    bottom: Spacing["2xl"],
    left: Spacing.xl,
    right: Spacing.xl,
    gap: Spacing.md,
  },
  heroBadges: {
    flexDirection: "row",
    gap: Spacing.sm,
  },
  badge: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.xs,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs + 2,
    borderRadius: BorderRadius.xs,
  },
  newBadge: {
    backgroundColor: Colors.dark.success,
  },
  newBadgeText: {
    fontSize: 10,
    fontWeight: "800",
    color: "#000",
    letterSpacing: 0.5,
  },
  tagBadge: {
    backgroundColor: "rgba(255,255,255,0.15)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.3)",
  },
  tagBadgeText: {
    fontSize: 10,
    fontWeight: "700",
    color: "#FFFFFF",
    letterSpacing: 0.5,
  },
  heroTitle: {
    color: "#FFFFFF",
    fontSize: 26,
    fontWeight: "800",
    letterSpacing: -0.3,
    textShadowColor: "rgba(0, 0, 0, 0.5)",
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 4,
  },
  heroDescription: {
    color: Colors.dark.textSecondary,
    fontSize: 14,
    lineHeight: 20,
  },
  heroActions: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.md,
    marginTop: Spacing.sm,
  },
  playButton: {
    flex: 1,
    borderRadius: BorderRadius.lg,
    overflow: "hidden",
    ...Shadows.glow,
  },
  playButtonGradient: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: Spacing.lg,
    paddingHorizontal: Spacing.xl,
    gap: Spacing.sm,
  },
  playIcon: {
    marginLeft: -4,
  },
  playButtonText: {
    color: "#FFFFFF",
    fontWeight: "700",
    fontSize: 15,
    letterSpacing: 0.3,
  },
  infoButton: {
    width: 52,
    height: 52,
    borderRadius: BorderRadius.lg,
    borderWidth: 1.5,
    borderColor: "rgba(255,255,255,0.3)",
    backgroundColor: "rgba(255,255,255,0.08)",
    justifyContent: "center",
    alignItems: "center",
  },
  pagination: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: Spacing.sm,
    marginTop: Spacing.lg,
  },
  paginationDotContainer: {
    position: "relative",
    alignItems: "center",
    justifyContent: "center",
  },
  paginationDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: Colors.dark.backgroundTertiary,
  },
  paginationDotActive: {
    width: 28,
    height: 8,
    borderRadius: 4,
    backgroundColor: Colors.dark.primary,
  },
  paginationDotGlow: {
    position: "absolute",
    width: 32,
    height: 12,
    borderRadius: 6,
    backgroundColor: Colors.dark.primary,
    opacity: 0.3,
  },
});
