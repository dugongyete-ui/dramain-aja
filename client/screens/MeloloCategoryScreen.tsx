import React, { useState, useCallback, useEffect, useRef } from "react";
import { StyleSheet, View, FlatList, RefreshControl, Dimensions, ActivityIndicator } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useHeaderHeight } from "@react-navigation/elements";
import { useRoute, useNavigation, RouteProp } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import * as Haptics from "expo-haptics";
import { Pressable } from "react-native";

import { MeloloCard } from "@/components/MeloloCard";
import { ThemedText } from "@/components/ThemedText";
import { DramaCardSkeleton } from "@/components/LoadingSkeletons";
import { EmptyState } from "@/components/EmptyState";
import { ErrorState } from "@/components/ErrorState";
import { Colors, Spacing, BorderRadius } from "@/constants/theme";
import { fetchMeloloByCategory } from "@/lib/melolo-api";
import { MeloloDrama } from "@/constants/melolo-api";
import { RootStackParamList } from "@/navigation/RootStackNavigator";

const { width: SCREEN_WIDTH } = Dimensions.get("window");
const PAGE_SIZE = 18;

type RoutePropType = RouteProp<RootStackParamList, "MeloloCategory">;
type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

export default function MeloloCategoryScreen() {
  const insets = useSafeAreaInsets();
  const headerHeight = useHeaderHeight();
  const route = useRoute<RoutePropType>();
  const navigation = useNavigation<NavigationProp>();

  const { categoryKey, title } = route.params;
  const [allDramas, setAllDramas] = useState<MeloloDrama[]>([]);
  const [hasMore, setHasMore] = useState(true);
  const [isLoading, setIsLoading] = useState(true);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  const offsetRef = useRef(0);
  const isLoadingMoreRef = useRef(false);

  const loadInitialData = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);
      offsetRef.current = 0;

      const result = await fetchMeloloByCategory(categoryKey, 0, PAGE_SIZE);
      
      setAllDramas(result.items);
      setHasMore(result.hasMore);
      offsetRef.current = PAGE_SIZE;
    } catch (e) {
      console.log("Error loading initial data:", e);
      setError("Gagal memuat data. Coba lagi.");
    } finally {
      setIsLoading(false);
    }
  }, [categoryKey]);

  const loadMoreData = useCallback(async () => {
    if (isLoadingMoreRef.current || !hasMore) return;
    
    try {
      isLoadingMoreRef.current = true;
      setIsLoadingMore(true);

      const currentOffset = offsetRef.current;
      console.log("Loading more from offset:", currentOffset);
      
      const result = await fetchMeloloByCategory(categoryKey, currentOffset, PAGE_SIZE);
      
      console.log("Loaded items:", result.items.length, "hasMore:", result.hasMore);
      
      setAllDramas((prev) => {
        const existingIds = new Set(prev.map(d => d.id));
        const newItems = result.items.filter(d => !existingIds.has(d.id));
        console.log("New unique items:", newItems.length);
        return [...prev, ...newItems];
      });
      
      setHasMore(result.hasMore);
      offsetRef.current = currentOffset + PAGE_SIZE;
    } catch (e) {
      console.log("Error loading more data:", e);
    } finally {
      isLoadingMoreRef.current = false;
      setIsLoadingMore(false);
    }
  }, [categoryKey, hasMore]);

  useEffect(() => {
    loadInitialData();
  }, [loadInitialData]);

  const onRefresh = useCallback(async () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setRefreshing(true);
    try {
      offsetRef.current = 0;
      const result = await fetchMeloloByCategory(categoryKey, 0, PAGE_SIZE);
      setAllDramas(result.items);
      setHasMore(result.hasMore);
      offsetRef.current = PAGE_SIZE;
    } catch (e) {
      console.log("Error refreshing:", e);
    } finally {
      setRefreshing(false);
    }
  }, [categoryKey]);

  const handleLoadMore = useCallback(() => {
    if (!isLoadingMoreRef.current && hasMore && !isLoading) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      loadMoreData();
    }
  }, [hasMore, isLoading, loadMoreData]);

  const handleDramaPress = (drama: MeloloDrama) => {
    navigation.navigate("MeloloDetail", { 
      dramaId: drama.id, 
      title: drama.name,
      cover: drama.cover,
    });
  };

  const renderItem = ({ item, index }: { item: MeloloDrama; index: number }) => (
    <View style={[styles.cardWrapper, index % 2 === 0 ? styles.cardLeft : styles.cardRight]}>
      <MeloloCard drama={item} onPress={() => handleDramaPress(item)} />
    </View>
  );

  const renderFooter = () => {
    if (allDramas.length === 0) return null;
    
    if (!hasMore) {
      return (
        <View style={styles.endOfContentContainer}>
          <ThemedText style={styles.endOfContentText}>
            Semua konten telah dimuat
          </ThemedText>
        </View>
      );
    }
    
    return (
      <View style={styles.loadMoreContainer}>
        <Pressable 
          onPress={handleLoadMore}
          disabled={isLoadingMore}
          style={[styles.loadMoreButton, isLoadingMore && styles.loadMoreButtonDisabled]}
        >
          {isLoadingMore ? (
            <ActivityIndicator size="small" color={Colors.dark.primary} />
          ) : null}
          <ThemedText style={styles.loadMoreText}>
            {isLoadingMore ? "Memuat..." : "Muat Lebih Banyak"}
          </ThemedText>
        </Pressable>
      </View>
    );
  };

  const renderEmpty = () => {
    if (isLoading) {
      return (
        <View style={styles.skeletonGrid}>
          {[1, 2, 3, 4].map((i) => (
            <View key={i} style={styles.cardWrapper}>
              <DramaCardSkeleton />
            </View>
          ))}
        </View>
      );
    }
    return (
      <EmptyState
        title="Tidak Ada Drama"
        message={`Belum ada drama di kategori ${title}`}
      />
    );
  };

  if (error && allDramas.length === 0) {
    return (
      <View style={[styles.container, { paddingTop: headerHeight }]}>
        <ErrorState message={error} onRetry={loadInitialData} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={allDramas}
        renderItem={renderItem}
        keyExtractor={(item) => item.id}
        numColumns={2}
        contentContainerStyle={[
          styles.list,
          { paddingTop: headerHeight + Spacing.lg, paddingBottom: insets.bottom + Spacing.xl },
        ]}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={Colors.dark.primary}
          />
        }
        ListEmptyComponent={renderEmpty}
        ListFooterComponent={renderFooter}
        showsVerticalScrollIndicator={false}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.dark.backgroundRoot,
  },
  list: {
    paddingHorizontal: Spacing.lg,
    gap: Spacing.md,
  },
  cardWrapper: {
    marginBottom: Spacing.md,
  },
  cardLeft: {
    marginRight: Spacing.md / 2,
  },
  cardRight: {
    marginLeft: Spacing.md / 2,
  },
  skeletonGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: Spacing.md,
  },
  loadMoreContainer: {
    marginTop: Spacing.lg,
    marginBottom: Spacing.xl,
  },
  loadMoreButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: Spacing.sm,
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
  endOfContentContainer: {
    marginTop: Spacing.lg,
    marginBottom: Spacing.xl,
    alignItems: "center",
    paddingVertical: Spacing.md,
  },
  endOfContentText: {
    color: Colors.dark.textSecondary,
    fontSize: 14,
    fontWeight: "500",
  },
});
