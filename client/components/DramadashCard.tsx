import React from "react";
import { StyleSheet, View, Pressable, ImageBackground } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Feather } from "@expo/vector-icons";
import { Image } from "expo-image";

import { ThemedText } from "@/components/ThemedText";
import { Colors, Spacing, BorderRadius } from "@/constants/theme";
import { DramadashDrama } from "@/constants/dramadash-api";

interface DramadashCardProps {
  drama: DramadashDrama;
  onPress: () => void;
  size?: "small" | "medium" | "large";
  showRank?: boolean;
}

export function DramadashCard({ drama, onPress, size = "medium", showRank = false }: DramadashCardProps) {
  const cardStyle = size === "small" ? styles.cardSmall : size === "large" ? styles.cardLarge : styles.cardMedium;
  const imageStyle = size === "small" ? styles.imageSmall : size === "large" ? styles.imageLarge : styles.imageMedium;

  const genres = drama.genres || drama.gendres || [];
  const firstTag = drama.tags && drama.tags.length > 0 ? drama.tags[0] : null;

  return (
    <Pressable onPress={onPress} style={cardStyle}>
      <View style={styles.imageContainer}>
        <Image
          source={{ uri: drama.poster || "https://via.placeholder.com/300x400?text=No+Image" }}
          style={imageStyle}
          contentFit="cover"
          transition={200}
        />
        <LinearGradient
          colors={["transparent", "rgba(0,0,0,0.8)"]}
          style={styles.gradient}
        />
        
        {showRank && drama.rank ? (
          <View style={styles.rankBadge}>
            <ThemedText style={styles.rankText}>{drama.rank}</ThemedText>
          </View>
        ) : null}

        {firstTag ? (
          <View style={[styles.tagBadge, firstTag === "Eksklusif" ? styles.tagExclusive : styles.tagNew]}>
            <ThemedText style={styles.tagText}>{firstTag}</ThemedText>
          </View>
        ) : null}

        {drama.viewCount ? (
          <View style={styles.viewCountBadge}>
            <Feather name="eye" size={10} color="#FFFFFF" />
            <ThemedText style={styles.viewCountText}>
              {typeof drama.viewCount === "string" ? drama.viewCount : `${(drama.viewCount / 1000).toFixed(1)}k`}
            </ThemedText>
          </View>
        ) : null}
      </View>

      <View style={styles.infoContainer}>
        <ThemedText style={styles.title} numberOfLines={2}>
          {drama.name}
        </ThemedText>
        {genres.length > 0 ? (
          <ThemedText style={styles.genres} numberOfLines={1}>
            {genres.slice(0, 2).join(" • ")}
          </ThemedText>
        ) : null}
      </View>
    </Pressable>
  );
}

interface DramadashHeroCardProps {
  drama: DramadashDrama;
  onPress: () => void;
}

export function DramadashHeroCard({ drama, onPress }: DramadashHeroCardProps) {
  const genres = drama.genres || drama.gendres || [];
  const firstTag = drama.tags && drama.tags.length > 0 ? drama.tags[0] : null;

  return (
    <Pressable onPress={onPress} style={styles.heroCard}>
      <ImageBackground
        source={{ uri: drama.poster || "https://via.placeholder.com/400x500?text=No+Image" }}
        style={styles.heroImage}
        resizeMode="cover"
      >
        <LinearGradient
          colors={["transparent", "rgba(0,0,0,0.3)", "rgba(0,0,0,0.9)"]}
          locations={[0, 0.5, 1]}
          style={styles.heroGradient}
        >
          <View style={styles.heroContent}>
            {firstTag ? (
              <View style={[styles.heroBadge, firstTag === "Eksklusif" ? styles.tagExclusive : styles.tagNew]}>
                <ThemedText style={styles.heroBadgeText}>{firstTag}</ThemedText>
              </View>
            ) : null}
            
            <ThemedText style={styles.heroTitle} numberOfLines={2}>
              {drama.name}
            </ThemedText>
            
            {genres.length > 0 ? (
              <ThemedText style={styles.heroGenres} numberOfLines={1}>
                {genres.slice(0, 3).join(" • ")}
              </ThemedText>
            ) : null}

            {drama.viewCount ? (
              <View style={styles.heroViewCount}>
                <Feather name="play-circle" size={14} color={Colors.dark.primary} />
                <ThemedText style={styles.heroViewCountText}>
                  {typeof drama.viewCount === "string" ? drama.viewCount : `${(drama.viewCount / 1000).toFixed(1)}k`} views
                </ThemedText>
              </View>
            ) : null}
          </View>
        </LinearGradient>
      </ImageBackground>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  cardSmall: {
    width: 110,
    marginRight: Spacing.sm,
  },
  cardMedium: {
    width: 140,
    marginRight: Spacing.md,
  },
  cardLarge: {
    width: 160,
    marginRight: Spacing.md,
  },
  imageContainer: {
    position: "relative",
    borderRadius: BorderRadius.lg,
    overflow: "hidden",
  },
  imageSmall: {
    width: 110,
    height: 155,
    borderRadius: BorderRadius.lg,
  },
  imageMedium: {
    width: 140,
    height: 200,
    borderRadius: BorderRadius.lg,
  },
  imageLarge: {
    width: 160,
    height: 230,
    borderRadius: BorderRadius.lg,
  },
  gradient: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    height: 60,
  },
  rankBadge: {
    position: "absolute",
    top: Spacing.sm,
    left: Spacing.sm,
    width: 28,
    height: 28,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.dark.primary,
    justifyContent: "center",
    alignItems: "center",
  },
  rankText: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "700",
  },
  tagBadge: {
    position: "absolute",
    top: Spacing.sm,
    right: Spacing.sm,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
    borderRadius: BorderRadius.sm,
  },
  tagNew: {
    backgroundColor: Colors.dark.success,
  },
  tagExclusive: {
    backgroundColor: Colors.dark.primary,
  },
  tagText: {
    color: "#FFFFFF",
    fontSize: 10,
    fontWeight: "600",
  },
  viewCountBadge: {
    position: "absolute",
    bottom: Spacing.sm,
    left: Spacing.sm,
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: "rgba(0,0,0,0.6)",
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
    borderRadius: BorderRadius.sm,
  },
  viewCountText: {
    color: "#FFFFFF",
    fontSize: 10,
  },
  infoContainer: {
    paddingTop: Spacing.sm,
  },
  title: {
    fontSize: 13,
    fontWeight: "600",
    color: "#FFFFFF",
    lineHeight: 18,
  },
  genres: {
    fontSize: 11,
    color: Colors.dark.textSecondary,
    marginTop: 2,
  },
  heroCard: {
    width: 280,
    height: 380,
    borderRadius: BorderRadius.xl,
    overflow: "hidden",
    marginRight: Spacing.lg,
  },
  heroImage: {
    width: "100%",
    height: "100%",
  },
  heroGradient: {
    flex: 1,
    justifyContent: "flex-end",
    padding: Spacing.lg,
  },
  heroContent: {
    gap: Spacing.xs,
  },
  heroBadge: {
    alignSelf: "flex-start",
    paddingHorizontal: Spacing.md,
    paddingVertical: 4,
    borderRadius: BorderRadius.md,
    marginBottom: Spacing.xs,
  },
  heroBadgeText: {
    color: "#FFFFFF",
    fontSize: 12,
    fontWeight: "600",
  },
  heroTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: "#FFFFFF",
    lineHeight: 26,
  },
  heroGenres: {
    fontSize: 13,
    color: "rgba(255,255,255,0.8)",
  },
  heroViewCount: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.xs,
    marginTop: Spacing.xs,
  },
  heroViewCountText: {
    fontSize: 13,
    color: Colors.dark.primary,
    fontWeight: "500",
  },
});
