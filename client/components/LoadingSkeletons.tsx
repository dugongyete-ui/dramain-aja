import React, { useEffect } from "react";
import { StyleSheet, View, Dimensions } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withTiming,
  interpolate,
} from "react-native-reanimated";

import { Colors, Spacing, BorderRadius } from "@/constants/theme";

const { width: SCREEN_WIDTH } = Dimensions.get("window");
const CARD_WIDTH = (SCREEN_WIDTH - Spacing.lg * 2 - Spacing.md) / 2.3;
const CARD_HEIGHT = CARD_WIDTH * 1.45;

function SkeletonItem({ 
  width, 
  height, 
  style, 
  rounded = false 
}: { 
  width: number | string; 
  height: number; 
  style?: object;
  rounded?: boolean;
}) {
  const shimmer = useSharedValue(0);

  useEffect(() => {
    shimmer.value = withRepeat(
      withTiming(1, { duration: 1200 }),
      -1,
      false
    );
  }, []);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: interpolate(shimmer.value, [0, 0.5, 1], [0.4, 0.7, 0.4]),
  }));

  return (
    <Animated.View
      style={[
        styles.skeleton,
        { 
          width, 
          height,
          borderRadius: rounded ? height / 2 : BorderRadius.md,
        },
        style,
        animatedStyle,
      ]}
    />
  );
}

export function DramaCardSkeleton() {
  return (
    <View style={styles.cardSkeleton}>
      <SkeletonItem width={CARD_WIDTH} height={CARD_HEIGHT} style={{ borderRadius: BorderRadius.md }} />
    </View>
  );
}

export function DramaSectionSkeleton() {
  return (
    <View style={styles.sectionSkeleton}>
      <View style={styles.sectionHeader}>
        <View style={styles.titleRow}>
          <View style={styles.titleAccent} />
          <SkeletonItem width={120} height={22} style={{ borderRadius: BorderRadius.sm }} />
        </View>
        <SkeletonItem width={80} height={18} style={{ borderRadius: BorderRadius.sm }} />
      </View>
      <View style={styles.cardRow}>
        <DramaCardSkeleton />
        <DramaCardSkeleton />
        <DramaCardSkeleton />
      </View>
    </View>
  );
}

export function HeroSkeleton() {
  return (
    <View style={styles.heroSkeleton}>
      <SkeletonItem 
        width={SCREEN_WIDTH} 
        height={SCREEN_WIDTH * 0.75} 
        style={{ borderRadius: 0 }} 
      />
      <LinearGradient
        colors={["transparent", Colors.dark.backgroundRoot]}
        style={styles.heroGradient}
      />
      <View style={styles.heroContent}>
        <View style={styles.heroBadgeRow}>
          <SkeletonItem width={60} height={22} style={{ borderRadius: BorderRadius.xs }} />
          <SkeletonItem width={70} height={22} style={{ borderRadius: BorderRadius.xs }} />
        </View>
        <SkeletonItem width={240} height={30} style={{ borderRadius: BorderRadius.sm }} />
        <SkeletonItem width={SCREEN_WIDTH - 80} height={40} style={{ borderRadius: BorderRadius.sm }} />
        <View style={styles.heroButtonRow}>
          <SkeletonItem width={180} height={52} style={{ borderRadius: BorderRadius.lg }} />
          <SkeletonItem width={52} height={52} style={{ borderRadius: BorderRadius.lg }} />
        </View>
      </View>
    </View>
  );
}

export function EpisodeCardSkeleton() {
  return (
    <View style={styles.episodeSkeleton}>
      <SkeletonItem width={110} height={70} style={{ borderRadius: BorderRadius.md }} />
      <View style={styles.episodeInfo}>
        <SkeletonItem width={90} height={16} style={{ borderRadius: BorderRadius.xs }} />
        <SkeletonItem width={160} height={18} style={{ borderRadius: BorderRadius.xs }} />
      </View>
      <SkeletonItem width={32} height={32} rounded />
    </View>
  );
}

export function SearchResultSkeleton() {
  return (
    <View style={styles.searchResultContainer}>
      {[1, 2, 3, 4, 5, 6].map((i) => (
        <DramaCardSkeleton key={i} />
      ))}
    </View>
  );
}

export function DetailScreenSkeleton() {
  return (
    <View style={styles.detailContainer}>
      <SkeletonItem 
        width={SCREEN_WIDTH} 
        height={300} 
        style={{ borderRadius: 0 }} 
      />
      <View style={styles.detailContent}>
        <View style={styles.detailPosterRow}>
          <SkeletonItem width={120} height={170} style={{ borderRadius: BorderRadius.md }} />
          <View style={styles.detailInfo}>
            <SkeletonItem width={180} height={24} style={{ borderRadius: BorderRadius.sm }} />
            <SkeletonItem width={100} height={18} style={{ borderRadius: BorderRadius.sm, marginTop: Spacing.sm }} />
          </View>
        </View>
        <SkeletonItem 
          width={SCREEN_WIDTH - Spacing.lg * 2} 
          height={48} 
          style={{ borderRadius: BorderRadius.lg, marginTop: Spacing.lg }} 
        />
        <View style={styles.detailEpisodes}>
          <SkeletonItem width={120} height={20} style={{ borderRadius: BorderRadius.sm }} />
          <View style={styles.detailEpisodeRow}>
            <SkeletonItem width={140} height={80} style={{ borderRadius: BorderRadius.md }} />
            <SkeletonItem width={140} height={80} style={{ borderRadius: BorderRadius.md }} />
          </View>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  skeleton: {
    backgroundColor: Colors.dark.backgroundSecondary,
  },
  cardSkeleton: {
    marginRight: Spacing.md,
  },
  sectionSkeleton: {
    marginBottom: Spacing["2xl"],
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: Spacing.lg,
    marginBottom: Spacing.lg,
  },
  titleRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  titleAccent: {
    width: 3,
    height: 18,
    backgroundColor: Colors.dark.backgroundTertiary,
    borderRadius: 2,
    marginRight: Spacing.sm,
  },
  cardRow: {
    flexDirection: "row",
    paddingHorizontal: Spacing.lg,
  },
  heroSkeleton: {
    height: SCREEN_WIDTH * 0.75 + 80,
    position: "relative",
  },
  heroGradient: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    height: "60%",
  },
  heroContent: {
    position: "absolute",
    bottom: Spacing["2xl"],
    left: Spacing.xl,
    right: Spacing.xl,
    gap: Spacing.md,
  },
  heroBadgeRow: {
    flexDirection: "row",
    gap: Spacing.sm,
  },
  heroButtonRow: {
    flexDirection: "row",
    gap: Spacing.md,
    marginTop: Spacing.sm,
  },
  episodeSkeleton: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.dark.backgroundSecondary,
    borderRadius: BorderRadius.lg,
    padding: Spacing.md,
    gap: Spacing.md,
    marginBottom: Spacing.sm,
    borderWidth: 1,
    borderColor: Colors.dark.border,
  },
  episodeInfo: {
    flex: 1,
    gap: Spacing.sm,
  },
  searchResultContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    paddingHorizontal: Spacing.lg,
    gap: Spacing.md,
  },
  detailContainer: {
    flex: 1,
    backgroundColor: Colors.dark.backgroundRoot,
  },
  detailContent: {
    paddingHorizontal: Spacing.lg,
    marginTop: -100,
  },
  detailPosterRow: {
    flexDirection: "row",
    marginBottom: Spacing.lg,
  },
  detailInfo: {
    flex: 1,
    justifyContent: "flex-end",
    marginLeft: Spacing.lg,
  },
  detailEpisodes: {
    marginTop: Spacing.xl,
    gap: Spacing.md,
  },
  detailEpisodeRow: {
    flexDirection: "row",
    gap: Spacing.md,
  },
});
