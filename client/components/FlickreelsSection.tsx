import React from "react";
import { StyleSheet, View, FlatList, Pressable } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { ThemedText } from "@/components/ThemedText";
import { FlickreelsCard } from "@/components/FlickreelsCard";
import { EmptyState } from "@/components/EmptyState";
import { Colors, Spacing } from "@/constants/theme";
import { FlickreelsDrama } from "@/constants/flickreels-api";

interface FlickreelsSectionProps {
  title: string;
  dramas: FlickreelsDrama[];
  onDramaPress: (drama: FlickreelsDrama) => void;
  onSeeAll?: () => void;
  hasMore?: boolean;
  showEmptyState?: boolean;
  showRank?: boolean;
}

export function FlickreelsSection({
  title,
  dramas,
  onDramaPress,
  onSeeAll,
  hasMore = false,
  showEmptyState = false,
  showRank = false,
}: FlickreelsSectionProps) {
  if (dramas.length === 0 && !showEmptyState) {
    return null;
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <ThemedText style={styles.title}>{title}</ThemedText>
        {(onSeeAll && dramas.length > 0) && (
          <Pressable onPress={onSeeAll} style={styles.seeAllButton}>
            <ThemedText style={styles.seeAllText}>Lihat Semua</ThemedText>
            <Ionicons name="chevron-forward" size={16} color={Colors.dark.primary} />
          </Pressable>
        )}
      </View>

      {dramas.length === 0 ? (
        <EmptyState
          title="Tidak Ada Drama"
          message="Drama akan segera tersedia"
        />
      ) : (
        <FlatList
          data={dramas}
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.listContent}
          keyExtractor={(item, index) => `${item.playlet_id}-${index}`}
          renderItem={({ item, index }) => (
            <FlickreelsCard
              drama={item}
              onPress={() => onDramaPress(item)}
              showRank={showRank}
            />
          )}
        />
      )}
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
    fontWeight: "bold",
    color: Colors.dark.textPrimary,
  },
  seeAllButton: {
    flexDirection: "row",
    alignItems: "center",
  },
  seeAllText: {
    fontSize: 14,
    color: Colors.dark.primary,
    marginRight: 2,
  },
  listContent: {
    paddingHorizontal: Spacing.lg,
  },
});
