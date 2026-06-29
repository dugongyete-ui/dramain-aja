import React from "react";
import { StyleSheet, View, ScrollView, Pressable, ActivityIndicator } from "react-native";
import { Feather } from "@expo/vector-icons";

import { ThemedText } from "@/components/ThemedText";
import { DramadashCard, DramadashHeroCard } from "@/components/DramadashCard";
import { Colors, Spacing } from "@/constants/theme";
import { DramadashDrama } from "@/constants/dramadash-api";

interface DramadashSectionProps {
  title: string;
  items: DramadashDrama[];
  onDramaPress: (drama: DramadashDrama) => void;
  onSeeAll?: () => void;
  isLoading?: boolean;
  size?: "small" | "medium" | "large";
  showRank?: boolean;
  horizontal?: boolean;
}

export function DramadashSection({
  title,
  items,
  onDramaPress,
  onSeeAll,
  isLoading = false,
  size = "medium",
  showRank = false,
  horizontal = true,
}: DramadashSectionProps) {
  if (isLoading) {
    return (
      <View style={styles.container}>
        <View style={styles.header}>
          <ThemedText style={styles.title}>{title}</ThemedText>
        </View>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="small" color={Colors.dark.primary} />
        </View>
      </View>
    );
  }

  if (items.length === 0) {
    return null;
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <ThemedText style={styles.title}>{title}</ThemedText>
        {onSeeAll ? (
          <Pressable onPress={onSeeAll} style={styles.seeAllButton}>
            <ThemedText style={styles.seeAllText}>Lihat Semua</ThemedText>
            <Feather name="chevron-right" size={16} color={Colors.dark.primary} />
          </Pressable>
        ) : null}
      </View>

      {horizontal ? (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
        >
          {items.map((drama, index) => (
            <DramadashCard
              key={`${drama.id}-${index}`}
              drama={{ ...drama, rank: showRank ? index + 1 : undefined }}
              onPress={() => onDramaPress(drama)}
              size={size}
              showRank={showRank}
            />
          ))}
        </ScrollView>
      ) : (
        <View style={styles.gridContainer}>
          {items.map((drama, index) => (
            <DramadashCard
              key={`${drama.id}-${index}`}
              drama={{ ...drama, rank: showRank ? index + 1 : undefined }}
              onPress={() => onDramaPress(drama)}
              size={size}
              showRank={showRank}
            />
          ))}
        </View>
      )}
    </View>
  );
}

interface DramadashHeroSectionProps {
  items: DramadashDrama[];
  onDramaPress: (drama: DramadashDrama) => void;
  isLoading?: boolean;
}

export function DramadashHeroSection({ items, onDramaPress, isLoading = false }: DramadashHeroSectionProps) {
  if (isLoading) {
    return (
      <View style={styles.heroContainer}>
        <View style={styles.heroLoadingContainer}>
          <ActivityIndicator size="large" color={Colors.dark.primary} />
        </View>
      </View>
    );
  }

  if (items.length === 0) {
    return null;
  }

  return (
    <View style={styles.heroContainer}>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.heroScrollContent}
        pagingEnabled={false}
        snapToInterval={296}
        decelerationRate="fast"
      >
        {items.slice(0, 5).map((drama, index) => (
          <DramadashHeroCard
            key={`hero-${drama.id}-${index}`}
            drama={drama}
            onPress={() => onDramaPress(drama)}
          />
        ))}
      </ScrollView>
    </View>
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
    color: "#FFFFFF",
  },
  seeAllButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 2,
  },
  seeAllText: {
    fontSize: 14,
    color: Colors.dark.primary,
    fontWeight: "500",
  },
  scrollContent: {
    paddingHorizontal: Spacing.lg,
    paddingBottom: Spacing.sm,
  },
  loadingContainer: {
    height: 200,
    justifyContent: "center",
    alignItems: "center",
  },
  gridContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    paddingHorizontal: Spacing.lg,
    gap: Spacing.md,
  },
  heroContainer: {
    marginBottom: Spacing.xl,
  },
  heroScrollContent: {
    paddingHorizontal: Spacing.lg,
  },
  heroLoadingContainer: {
    height: 380,
    justifyContent: "center",
    alignItems: "center",
  },
});
