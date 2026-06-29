import React from "react";
import { StyleSheet, View, FlatList, Pressable, ActivityIndicator } from "react-native";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from "react-native-reanimated";

import { ThemedText } from "@/components/ThemedText";
import { GoodshortCard } from "@/components/GoodshortCard";
import { Colors, Spacing, BorderRadius } from "@/constants/theme";
import { GoodshortDrama } from "@/constants/goodshort-api";

interface GoodshortSectionProps {
  title: string;
  dramas: GoodshortDrama[];
  onDramaPress: (drama: GoodshortDrama) => void;
  isLoading?: boolean;
  hasMore?: boolean;
  onLoadMore?: () => void;
  onSeeAll?: () => void;
  showEmptyState?: boolean;
}

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export function GoodshortSection({
  title,
  dramas,
  onDramaPress,
  isLoading = false,
  hasMore = true,
  onLoadMore,
  onSeeAll,
  showEmptyState = false,
}: GoodshortSectionProps) {
  const handleLoadMore = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    onLoadMore?.();
  };

  const handleSeeAll = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    onSeeAll?.();
  };

  const hasDramas = dramas.length > 0;

  if (!hasDramas && !showEmptyState) return null;

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.titleContainer}>
          <View style={styles.titleAccent} />
          <ThemedText style={styles.title}>{title}</ThemedText>
        </View>
        {onSeeAll ? <SeeAllButton onPress={handleSeeAll} /> : null}
      </View>

      {hasDramas ? (
        <FlatList
          data={dramas}
          renderItem={({ item, index }) => (
            <GoodshortCard drama={item} onPress={onDramaPress} index={index} />
          )}
          keyExtractor={(item, index) => `${item.bookId}-${index}`}
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.list}
          ItemSeparatorComponent={() => <View style={{ width: Spacing.md }} />}
        />
      ) : showEmptyState ? (
        <View style={styles.emptyContainer}>
          <Feather name="film" size={40} color={Colors.dark.textMuted} />
          <ThemedText style={styles.emptyText}>Tidak ada drama tersedia</ThemedText>
        </View>
      ) : null}

      {onLoadMore && hasDramas ? (
        <Pressable
          onPress={handleLoadMore}
          disabled={isLoading || !hasMore}
          style={[
            styles.loadMoreButton,
            (isLoading || !hasMore) && styles.loadMoreButtonDisabled,
          ]}
        >
          {isLoading ? (
            <ActivityIndicator color={Colors.dark.primary} size="small" />
          ) : !hasMore ? (
            <ThemedText style={styles.loadMoreText}>Tidak ada lagi</ThemedText>
          ) : (
            <>
              <Feather name="plus" size={16} color={Colors.dark.primary} />
              <ThemedText style={styles.loadMoreText}>Muat Lebih Banyak</ThemedText>
            </>
          )}
        </Pressable>
      ) : null}
    </View>
  );
}

function SeeAllButton({ onPress }: { onPress: () => void }) {
  const scale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const handlePressIn = () => {
    scale.value = withSpring(0.95, { damping: 15, stiffness: 200 });
  };

  const handlePressOut = () => {
    scale.value = withSpring(1, { damping: 15, stiffness: 200 });
  };

  return (
    <AnimatedPressable
      onPress={onPress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      style={[styles.seeAllButton, animatedStyle]}
      hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
    >
      <ThemedText style={styles.seeAllText}>Lihat Semua</ThemedText>
      <Feather name="chevron-right" size={16} color={Colors.dark.primary} />
    </AnimatedPressable>
  );
}

const styles = StyleSheet.create({
  container: {
    marginTop: Spacing.xl,
    marginBottom: Spacing.lg,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: Spacing.lg,
    marginBottom: Spacing.md,
  },
  titleContainer: {
    flexDirection: "row",
    alignItems: "center",
  },
  titleAccent: {
    width: 3,
    height: 18,
    backgroundColor: Colors.dark.primary,
    borderRadius: 2,
    marginRight: Spacing.sm,
  },
  title: {
    fontSize: 20,
    fontWeight: "700",
    color: "#FFFFFF",
  },
  seeAllButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.xs,
    paddingVertical: Spacing.xs,
    paddingHorizontal: Spacing.sm,
  },
  seeAllText: {
    color: Colors.dark.primary,
    fontSize: 13,
    fontWeight: "600",
  },
  list: {
    paddingHorizontal: Spacing.lg,
  },
  loadMoreButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: Spacing.sm,
    marginTop: Spacing.lg,
    marginHorizontal: Spacing.lg,
    borderWidth: 1.5,
    borderColor: Colors.dark.primary,
    borderRadius: BorderRadius.lg,
    paddingVertical: Spacing.md,
    backgroundColor: "rgba(229, 9, 20, 0.08)",
  },
  loadMoreButtonDisabled: {
    opacity: 0.6,
  },
  loadMoreText: {
    fontSize: 14,
    fontWeight: "600",
    color: Colors.dark.primary,
  },
  emptyContainer: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: Spacing["2xl"],
    paddingHorizontal: Spacing.lg,
    backgroundColor: Colors.dark.backgroundSecondary,
    marginHorizontal: Spacing.lg,
    borderRadius: BorderRadius.lg,
  },
  emptyText: {
    color: Colors.dark.textSecondary,
    fontSize: 14,
    fontWeight: "600",
    marginTop: Spacing.md,
    textAlign: "center",
  },
});
