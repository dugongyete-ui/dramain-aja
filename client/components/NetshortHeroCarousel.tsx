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
import { NetshortDrama } from "@/constants/netshort-api";

const { width: SCREEN_WIDTH } = Dimensions.get("window");
const HERO_HEIGHT = SCREEN_WIDTH * 0.75;

interface NetshortHeroCarouselProps {
  dramas: NetshortDrama[];
  onDramaPress: (drama: NetshortDrama) => void;
}

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export function NetshortHeroCarousel({ dramas, onDramaPress }: NetshortHeroCarouselProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const flatListRef = useRef<FlatList>(null);
  const theme = Colors.dark;

  const heroData = dramas.slice(0, 5);

  useEffect(() => {
    if (heroData.length <= 1) return;

    const interval = setInterval(() => {
      const nextIndex = (activeIndex + 1) % heroData.length;
      flatListRef.current?.scrollToIndex({
        index: nextIndex,
        animated: true,
      });
    }, 5000);

    return () => clearInterval(interval);
  }, [activeIndex, heroData.length]);

  const onViewableItemsChanged = useRef(({ viewableItems }: { viewableItems: ViewToken[] }) => {
    if (viewableItems.length > 0 && viewableItems[0].index !== null) {
      setActiveIndex(viewableItems[0].index);
    }
  }).current;

  const viewabilityConfig = useRef({
    itemVisiblePercentThreshold: 50,
  }).current;

  const handlePress = (drama: NetshortDrama) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    onDramaPress(drama);
  };

  if (heroData.length === 0) return null;

  const renderItem = ({ item }: { item: NetshortDrama }) => (
    <HeroSlide drama={item} onPress={() => handlePress(item)} />
  );

  return (
    <Animated.View entering={FadeIn.duration(500)} style={styles.container}>
      <FlatList
        ref={flatListRef}
        data={heroData}
        renderItem={renderItem}
        keyExtractor={(item) => item.id}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onViewableItemsChanged={onViewableItemsChanged}
        viewabilityConfig={viewabilityConfig}
        snapToInterval={SCREEN_WIDTH}
        decelerationRate="fast"
        getItemLayout={(_, index) => ({
          length: SCREEN_WIDTH,
          offset: SCREEN_WIDTH * index,
          index,
        })}
      />
      <View style={styles.pagination}>
        {heroData.map((_, index) => (
          <View
            key={index}
            style={[
              styles.dot,
              index === activeIndex ? styles.dotActive : styles.dotInactive,
            ]}
          />
        ))}
      </View>
    </Animated.View>
  );
}

interface HeroSlideProps {
  drama: NetshortDrama;
  onPress: () => void;
}

function HeroSlide({ drama, onPress }: HeroSlideProps) {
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

  return (
    <AnimatedPressable
      onPress={onPress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      style={[styles.slide, animatedStyle]}
    >
      <Image
        source={{ uri: drama.cover }}
        style={styles.image}
        contentFit="cover"
        transition={300}
      />
      <LinearGradient
        colors={[
          "transparent",
          "rgba(10,10,10,0.3)",
          "rgba(10,10,10,0.7)",
          Colors.dark.backgroundRoot,
        ]}
        locations={[0, 0.4, 0.7, 1]}
        style={styles.gradient}
      />
      <View style={styles.content}>
        <View style={styles.textContent}>
          <ThemedText style={styles.title} numberOfLines={2}>
            {drama.name}
          </ThemedText>
          {drama.introduction ? (
            <ThemedText style={styles.description} numberOfLines={2}>
              {drama.introduction}
            </ThemedText>
          ) : null}
          <View style={styles.metaRow}>
            {drama.totalEpisode || drama.total_episode ? (
              <View style={styles.badge}>
                <ThemedText style={styles.badgeText}>
                  {drama.totalEpisode || drama.total_episode} Episode
                </ThemedText>
              </View>
            ) : null}
            {drama.tags && drama.tags.length > 0 ? (
              <View style={styles.tagBadge}>
                <ThemedText style={styles.tagText}>{drama.tags[0]}</ThemedText>
              </View>
            ) : null}
          </View>
        </View>
        <View style={styles.playButton}>
          <LinearGradient
            colors={[Colors.dark.primary, Colors.dark.primaryDark]}
            style={styles.playButtonGradient}
          >
            <Feather name="play" size={20} color="#FFFFFF" />
          </LinearGradient>
        </View>
      </View>
    </AnimatedPressable>
  );
}

const styles = StyleSheet.create({
  container: {
    height: HERO_HEIGHT + 30,
  },
  slide: {
    width: SCREEN_WIDTH,
    height: HERO_HEIGHT,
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
    height: "70%",
  },
  content: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    padding: Spacing.xl,
    flexDirection: "row",
    alignItems: "flex-end",
    justifyContent: "space-between",
  },
  textContent: {
    flex: 1,
    marginRight: Spacing.lg,
  },
  title: {
    color: "#FFFFFF",
    fontSize: 22,
    fontWeight: "800",
    marginBottom: Spacing.xs,
    letterSpacing: -0.3,
  },
  description: {
    color: Colors.dark.textSecondary,
    fontSize: 13,
    lineHeight: 18,
    marginBottom: Spacing.md,
  },
  metaRow: {
    flexDirection: "row",
    gap: Spacing.sm,
  },
  badge: {
    backgroundColor: Colors.dark.primary,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.xs,
  },
  badgeText: {
    color: "#FFFFFF",
    fontSize: 11,
    fontWeight: "700",
  },
  tagBadge: {
    backgroundColor: Colors.dark.backgroundTertiary,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.xs,
    borderWidth: 1,
    borderColor: Colors.dark.borderLight,
  },
  tagText: {
    color: Colors.dark.textSecondary,
    fontSize: 11,
    fontWeight: "600",
  },
  playButton: {
    borderRadius: BorderRadius.full,
    overflow: "hidden",
    ...Shadows.glow,
  },
  playButtonGradient: {
    width: 50,
    height: 50,
    borderRadius: 25,
    justifyContent: "center",
    alignItems: "center",
  },
  pagination: {
    flexDirection: "row",
    justifyContent: "center",
    gap: Spacing.xs,
    marginTop: Spacing.md,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  dotActive: {
    backgroundColor: Colors.dark.primary,
    width: 20,
  },
  dotInactive: {
    backgroundColor: Colors.dark.textMuted,
    opacity: 0.4,
  },
});
