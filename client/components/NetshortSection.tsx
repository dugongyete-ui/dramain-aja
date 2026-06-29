import React from "react";
import { StyleSheet, View, FlatList, Pressable, Dimensions } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Image } from "expo-image";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";

import { ThemedText } from "@/components/ThemedText";
import { Colors, Spacing, BorderRadius, Shadows } from "@/constants/theme";
import { NetshortDrama } from "@/constants/netshort-api";

const { width: SCREEN_WIDTH } = Dimensions.get("window");
const CARD_WIDTH = (SCREEN_WIDTH - Spacing.lg * 2 - Spacing.md) / 2;
const CARD_HEIGHT = CARD_WIDTH * 1.5;

interface NetshortSectionProps {
  title: string;
  dramas: NetshortDrama[];
  onDramaPress: (drama: NetshortDrama) => void;
  hasMore?: boolean;
  onSeeAll?: () => void;
  showEmptyState?: boolean;
}

interface DramaCardProps {
  drama: NetshortDrama;
  onPress: () => void;
}

function NetshortDramaCard({ drama, onPress }: DramaCardProps) {
  const handlePress = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    onPress();
  };

  return (
    <Pressable onPress={handlePress} style={styles.card}>
      <View style={styles.cardImageContainer}>
        <Image
          source={{ uri: drama.cover }}
          style={styles.cardImage}
          contentFit="cover"
          placeholder={require("../../assets/images/placeholder-drama.png")}
          transition={300}
        />
        <LinearGradient
          colors={["transparent", "rgba(0,0,0,0.8)"]}
          style={styles.cardGradient}
        />
        {(drama.totalEpisode || drama.total_episode) ? (
          <View style={styles.episodeBadge}>
            <ThemedText style={styles.episodeBadgeText}>
              {drama.totalEpisode || drama.total_episode} Ep
            </ThemedText>
          </View>
        ) : null}
      </View>
      <View style={styles.cardContent}>
        <ThemedText style={styles.cardTitle} numberOfLines={2}>
          {drama.name}
        </ThemedText>
        {drama.tags && drama.tags.length > 0 ? (
          <ThemedText style={styles.cardTag} numberOfLines={1}>
            {drama.tags.slice(0, 2).join(" • ")}
          </ThemedText>
        ) : null}
      </View>
    </Pressable>
  );
}

export function NetshortSection({ 
  title, 
  dramas, 
  onDramaPress, 
  hasMore, 
  onSeeAll,
  showEmptyState = false,
}: NetshortSectionProps) {
  if (dramas.length === 0 && !showEmptyState) return null;

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.titleRow}>
          <View style={styles.titleAccent} />
          <ThemedText style={styles.sectionTitle}>{title}</ThemedText>
        </View>
        {hasMore && onSeeAll ? (
          <Pressable 
            onPress={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              onSeeAll();
            }} 
            style={styles.seeAllButton}
          >
            <ThemedText style={styles.seeAllText}>Lihat Semua</ThemedText>
            <Feather name="chevron-right" size={16} color={Colors.dark.primary} />
          </Pressable>
        ) : null}
      </View>

      {dramas.length === 0 && showEmptyState ? (
        <View style={styles.emptyState}>
          <Feather name="film" size={40} color={Colors.dark.textMuted} />
          <ThemedText style={styles.emptyText}>Belum ada drama tersedia</ThemedText>
        </View>
      ) : (
        <FlatList
          horizontal
          data={dramas.slice(0, 10)}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <NetshortDramaCard drama={item} onPress={() => onDramaPress(item)} />
          )}
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.listContent}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginTop: Spacing.xl,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: Spacing.lg,
    marginBottom: Spacing.md,
  },
  titleRow: {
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
  sectionTitle: {
    color: "#FFFFFF",
    fontSize: 17,
    fontWeight: "700",
    letterSpacing: -0.2,
  },
  seeAllButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 2,
  },
  seeAllText: {
    color: Colors.dark.primary,
    fontSize: 13,
    fontWeight: "600",
  },
  listContent: {
    paddingHorizontal: Spacing.lg,
    gap: Spacing.md,
  },
  card: {
    width: CARD_WIDTH * 0.8,
    borderRadius: BorderRadius.lg,
    backgroundColor: Colors.dark.backgroundSecondary,
    overflow: "hidden",
    ...Shadows.md,
  },
  cardImageContainer: {
    width: "100%",
    height: CARD_HEIGHT * 0.65,
    position: "relative",
  },
  cardImage: {
    width: "100%",
    height: "100%",
  },
  cardGradient: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    height: "40%",
  },
  episodeBadge: {
    position: "absolute",
    top: Spacing.sm,
    right: Spacing.sm,
    backgroundColor: Colors.dark.primary,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
    borderRadius: BorderRadius.xs,
  },
  episodeBadgeText: {
    color: "#FFFFFF",
    fontSize: 10,
    fontWeight: "700",
  },
  cardContent: {
    padding: Spacing.md,
  },
  cardTitle: {
    color: "#FFFFFF",
    fontSize: 13,
    fontWeight: "600",
    lineHeight: 18,
    marginBottom: 4,
  },
  cardTag: {
    color: Colors.dark.textMuted,
    fontSize: 11,
  },
  emptyState: {
    alignItems: "center",
    paddingVertical: Spacing["3xl"],
    gap: Spacing.md,
  },
  emptyText: {
    color: Colors.dark.textMuted,
  },
});
