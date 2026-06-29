import React, { useState, useRef, useEffect } from "react";
import { StyleSheet, View, Dimensions, FlatList, Pressable, Image } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { ThemedText } from "@/components/ThemedText";
import { Colors, Spacing, BorderRadius } from "@/constants/theme";
import { FlickreelsDrama } from "@/constants/flickreels-api";

interface FlickreelsHeroCarouselProps {
  dramas: FlickreelsDrama[];
  onDramaPress: (drama: FlickreelsDrama) => void;
}

const { width: SCREEN_WIDTH } = Dimensions.get("window");
const CAROUSEL_HEIGHT = 420;
const ITEM_WIDTH = SCREEN_WIDTH;

const MAX_CAROUSEL_ITEMS = 5;

export function FlickreelsHeroCarousel({ dramas, onDramaPress }: FlickreelsHeroCarouselProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const flatListRef = useRef<FlatList>(null);

  const displayedDramas = dramas.slice(0, MAX_CAROUSEL_ITEMS);
  const itemCount = displayedDramas.length;

  useEffect(() => {
    if (itemCount <= 1) return;

    const interval = setInterval(() => {
      const nextIndex = (activeIndex + 1) % itemCount;
      flatListRef.current?.scrollToIndex({ index: nextIndex, animated: true });
      setActiveIndex(nextIndex);
    }, 5000);

    return () => clearInterval(interval);
  }, [activeIndex, itemCount]);

  const handleScroll = (event: any) => {
    const contentOffsetX = event.nativeEvent.contentOffset.x;
    const index = Math.round(contentOffsetX / ITEM_WIDTH);
    if (index !== activeIndex && index >= 0 && index < itemCount) {
      setActiveIndex(index);
    }
  };

  const renderItem = ({ item }: { item: FlickreelsDrama }) => {
    const backgroundImage = item.background || item.cover;
    const episodeCount = typeof item.upload_num === 'string' ? parseInt(item.upload_num) : item.upload_num;

    return (
      <Pressable
        style={styles.slide}
        onPress={() => onDramaPress(item)}
      >
        <Image
          source={{ uri: backgroundImage }}
          style={styles.backgroundImage}
          resizeMode="cover"
        />
        <LinearGradient
          colors={["transparent", "rgba(15,15,15,0.7)", Colors.dark.backgroundRoot]}
          locations={[0, 0.6, 1]}
          style={styles.gradient}
        />

        <View style={styles.content}>
          <View style={styles.posterContainer}>
            <Image
              source={{ uri: item.cover }}
              style={styles.poster}
              resizeMode="cover"
            />
          </View>
          <View style={styles.info}>
            <ThemedText style={styles.title} numberOfLines={2}>
              {item.title}
            </ThemedText>
            {item.introduce && (
              <ThemedText style={styles.description} numberOfLines={2}>
                {item.introduce}
              </ThemedText>
            )}
            <View style={styles.meta}>
              <ThemedText style={styles.episodes}>{episodeCount} Episode</ThemedText>
              {item.hot_num && (
                <ThemedText style={styles.hot}>{item.hot_num} views</ThemedText>
              )}
            </View>
            {item.playlet_tag_name && item.playlet_tag_name.length > 0 && (
              <View style={styles.tags}>
                {item.playlet_tag_name.slice(0, 3).map((tag, idx) => (
                  <View key={idx} style={styles.tag}>
                    <ThemedText style={styles.tagText}>{tag}</ThemedText>
                  </View>
                ))}
              </View>
            )}
          </View>
        </View>
      </Pressable>
    );
  };

  if (itemCount === 0) return null;

  return (
    <View style={styles.container}>
      <FlatList
        ref={flatListRef}
        data={displayedDramas}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onScroll={handleScroll}
        scrollEventThrottle={16}
        keyExtractor={(item, index) => `hero-${item.playlet_id}-${index}`}
        renderItem={renderItem}
        getItemLayout={(_, index) => ({
          length: ITEM_WIDTH,
          offset: ITEM_WIDTH * index,
          index,
        })}
      />

      <View style={styles.pagination}>
        {displayedDramas.map((_, index) => (
          <View
            key={index}
            style={[
              styles.dot,
              index === activeIndex && styles.activeDot,
            ]}
          />
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    height: CAROUSEL_HEIGHT,
    marginBottom: Spacing.lg,
  },
  slide: {
    width: ITEM_WIDTH,
    height: CAROUSEL_HEIGHT,
  },
  backgroundImage: {
    ...StyleSheet.absoluteFillObject,
    width: ITEM_WIDTH,
    height: CAROUSEL_HEIGHT,
  },
  gradient: {
    ...StyleSheet.absoluteFillObject,
  },
  content: {
    position: "absolute",
    bottom: 40,
    left: Spacing.lg,
    right: Spacing.lg,
    flexDirection: "row",
  },
  posterContainer: {
    width: 100,
    height: 140,
    borderRadius: BorderRadius.md,
    overflow: "hidden",
    marginRight: Spacing.md,
    elevation: 5,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
  },
  poster: {
    width: "100%",
    height: "100%",
  },
  info: {
    flex: 1,
    justifyContent: "flex-end",
  },
  title: {
    fontSize: 20,
    fontWeight: "bold",
    color: Colors.dark.textPrimary,
    marginBottom: Spacing.xs,
  },
  description: {
    fontSize: 12,
    color: Colors.dark.textSecondary,
    marginBottom: Spacing.sm,
    lineHeight: 16,
  },
  meta: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: Spacing.sm,
  },
  episodes: {
    fontSize: 12,
    color: Colors.dark.primary,
    marginRight: Spacing.md,
  },
  hot: {
    fontSize: 11,
    color: Colors.dark.textSecondary,
  },
  tags: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: Spacing.xs,
  },
  tag: {
    backgroundColor: "rgba(229,9,20,0.3)",
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
    borderRadius: BorderRadius.sm,
  },
  tagText: {
    fontSize: 10,
    color: Colors.dark.primary,
  },
  pagination: {
    position: "absolute",
    bottom: 15,
    left: 0,
    right: 0,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: "rgba(255,255,255,0.4)",
    marginHorizontal: 3,
  },
  activeDot: {
    width: 20,
    backgroundColor: Colors.dark.primary,
  },
});
