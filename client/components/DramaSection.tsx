import React from "react";
import { StyleSheet, View, FlatList, Pressable, ActivityIndicator } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import Animated, { 
  useAnimatedStyle, 
  useSharedValue, 
  withSpring,
} from "react-native-reanimated";

import { ThemedText } from "@/components/ThemedText";
import { DramaCard } from "@/components/DramaCard";
import { Colors, Spacing, BorderRadius } from "@/constants/theme";
import { Drama } from "@/constants/api";

interface DramaSectionProps {
  title: string;
  dramas: Drama[];
  isLoading?: boolean;
  hasMore?: boolean;
  onLoadMore?: () => void;
  onDramaPress: (drama: Drama) => void;
  onSeeAll?: () => void;
  showEmptyState?: boolean;
}

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export function DramaSection({
  title,
  dramas,
  isLoading = false,
  hasMore = false,
  onLoadMore,
  onDramaPress,
  onSeeAll,
  showEmptyState = false,
}: DramaSectionProps) {
  const theme = Colors.dark;

  const handleSeeAll = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    onSeeAll?.();
  };

  const hasDramas = dramas.length > 0;

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.titleContainer}>
          <View style={styles.titleAccent} />
          <ThemedText style={styles.title}>{title}</ThemedText>
        </View>
        {onSeeAll ? (
          <SeeAllButton onPress={handleSeeAll} />
        ) : null}
      </View>
      {hasDramas ? (
        <FlatList
          data={dramas}
          renderItem={({ item }) => (
            <DramaCard drama={item} onPress={() => onDramaPress(item)} />
          )}
          keyExtractor={(item, index) => `${item.key}-${index}`}
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.list}
          ItemSeparatorComponent={() => <View style={{ width: Spacing.md }} />}
        />
      ) : showEmptyState ? (
        <View style={styles.emptyContainer}>
          <Feather name="film" size={40} color={Colors.dark.textMuted} />
          <ThemedText style={styles.emptyText}>Tidak ada drama tersedia</ThemedText>
          <ThemedText style={styles.emptySubtext}>Ketuk "Lihat Semua" untuk melihat lebih banyak</ThemedText>
        </View>
      ) : null}
      {hasMore && onLoadMore && hasDramas ? (
        <Pressable
          onPress={onLoadMore}
          disabled={isLoading}
          style={[styles.loadMoreButton, isLoading && styles.loadMoreButtonDisabled]}
        >
          {isLoading ? (
            <ActivityIndicator color={theme.primary} size="small" />
          ) : (
            <>
              <Feather name="plus" size={16} color={theme.primary} />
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
    >
      <ThemedText style={styles.seeAllText}>Lihat Semua</ThemedText>
      <Feather name="chevron-right" size={16} color={Colors.dark.primary} />
    </AnimatedPressable>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: Spacing["2xl"],
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: Spacing.lg,
    marginBottom: Spacing.lg,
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
    color: "#FFFFFF",
    fontSize: 18,
    fontWeight: "700",
    letterSpacing: -0.2,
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
    color: Colors.dark.primary,
    fontWeight: "600",
    fontSize: 14,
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
  emptySubtext: {
    color: Colors.dark.textMuted,
    fontSize: 12,
    marginTop: Spacing.xs,
    textAlign: "center",
  },
});
