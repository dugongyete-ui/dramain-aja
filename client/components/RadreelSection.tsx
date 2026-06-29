import React from "react";
import { StyleSheet, View, ScrollView, Pressable } from "react-native";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";

import { ThemedText } from "@/components/ThemedText";
import { RadreelCard } from "@/components/RadreelCard";
import { EmptyState } from "@/components/EmptyState";
import { Colors, Spacing, BorderRadius } from "@/constants/theme";
import { RadreelDrama } from "@/constants/radreel-api";

interface RadreelSectionProps {
  title: string;
  dramas: RadreelDrama[];
  onDramaPress: (drama: RadreelDrama) => void;
  hasMore?: boolean;
  onSeeAll?: () => void;
  showEmptyState?: boolean;
  showRank?: boolean;
}

export function RadreelSection({
  title,
  dramas,
  onDramaPress,
  hasMore = false,
  onSeeAll,
  showEmptyState = false,
  showRank = false,
}: RadreelSectionProps) {
  const handleSeeAll = () => {
    if (onSeeAll) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      onSeeAll();
    }
  };

  if (showEmptyState && dramas.length === 0) {
    return (
      <View style={styles.container}>
        <View style={styles.header}>
          <View style={styles.titleContainer}>
            <View style={styles.titleAccent} />
            <ThemedText style={styles.title}>{title}</ThemedText>
          </View>
          {onSeeAll ? (
            <Pressable 
              testID={`see-all-${title.toLowerCase().replace(/\s+/g, '-')}`}
              onPress={handleSeeAll} 
              style={styles.seeAllButton}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            >
              <ThemedText style={styles.seeAllText}>Lihat Semua</ThemedText>
              <Feather name="chevron-right" size={16} color={Colors.dark.primary} />
            </Pressable>
          ) : null}
        </View>
        <EmptyState 
          title="Tidak Ada Drama" 
          message="Konten belum tersedia saat ini."
        />
      </View>
    );
  }

  if (dramas.length === 0) {
    return null;
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.titleContainer}>
          <View style={styles.titleAccent} />
          <ThemedText style={styles.title}>{title}</ThemedText>
        </View>
        {onSeeAll ? (
          <Pressable 
            testID={`see-all-${title.toLowerCase().replace(/\s+/g, '-')}`}
            onPress={handleSeeAll} 
            style={styles.seeAllButton}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          >
            <ThemedText style={styles.seeAllText}>Lihat Semua</ThemedText>
            <Feather name="chevron-right" size={16} color={Colors.dark.primary} />
          </Pressable>
        ) : null}
      </View>
      
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {dramas.slice(0, 10).map((drama, index) => (
          <View key={drama.id} style={styles.cardWrapper}>
            <RadreelCard 
              drama={drama} 
              onPress={onDramaPress} 
              index={index}
              showRank={showRank}
            />
          </View>
        ))}
      </ScrollView>
    </View>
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
    fontSize: 13,
    color: Colors.dark.primary,
    fontWeight: "600",
  },
  scrollContent: {
    paddingHorizontal: Spacing.lg,
    gap: Spacing.md,
  },
  cardWrapper: {
    marginRight: Spacing.sm,
  },
});
