import React, { useState, useCallback, useEffect, useRef } from "react";
import { StyleSheet, View, FlatList, RefreshControl, Dimensions, ActivityIndicator } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useHeaderHeight } from "@react-navigation/elements";
import { useRoute, useNavigation, RouteProp } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import * as Haptics from "expo-haptics";
import { Pressable } from "react-native";

import { MeloshortCard } from "@/components/MeloshortCard";
import { ThemedText } from "@/components/ThemedText";
import { DramaCardSkeleton } from "@/components/LoadingSkeletons";
import { EmptyState } from "@/components/EmptyState";
import { ErrorState } from "@/components/ErrorState";
import { Colors, Spacing, BorderRadius } from "@/constants/theme";
import { fetchMeloshortByCategory } from "@/lib/meloshort-api";
import { MeloshortDrama } from "@/constants/meloshort-api";
import { RootStackParamList } from "@/navigation/RootStackNavigator";

const { width: SCREEN_WIDTH } = Dimensions.get("window");
const PAGE_SIZE = 20;

type RoutePropType = RouteProp<RootStackParamList, "MeloshortCategory">;
type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

export default function MeloshortCategoryScreen() {
  const insets = useSafeAreaInsets();
  const headerHeight = useHeaderHeight();
  const route = useRoute<RoutePropType>();
  const navigation = useNavigation<NavigationProp>();

  const { categoryKey, title } = route.params;
  const [allDramas, setAllDramas] = useState<MeloshortDrama[]>([]);
  const [hasMore, setHasMore] = useState(true);
  const [isLoading, setIsLoading] = useState(true);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  const pageRef = useRef(1);
  const isLoadingMoreRef = useRef(false);

  const loadInitialData = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);
      pageRef.current = 1;

      const result = await fetchMeloshortByCategory(categoryKey, 1, PAGE_SIZE);
      
      setAllDramas(result.items);
      setHasMore(result.hasMore);
      pageRef.current = 2;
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

      const currentPage = pageRef.current;
      
      const result = await fetchMeloshortByCategory(categoryKey, currentPage, PAGE_SIZE);
      
      setAllDramas((prev) => {
        const existingIds = new Set(prev.map(d => d.drama_id));
        const newItems = result.items.filter(d => !existingIds.has(d.drama_id));
        return [...prev, ...newItems];
      });
      
      setHasMore(result.hasMore);
      pageRef.current = currentPage + 1;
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
      pageRef.current = 1;
      const result = await fetchMeloshortByCategory(categoryKey, 1, PAGE_SIZE);
      setAllDramas(result.items);
      setHasMore(result.hasMore);
      pageRef.current = 2;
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

  const handleDramaPress = (drama: MeloshortDrama) => {
    navigation.navigate("MeloshortDetail", { 
      dramaId: drama.drama_id, 
      title: drama.drama_title,
      cover: drama.drama_cover,
      description: drama.description,
    });
  };

  const renderItem = ({ item, index }: { item: MeloshortDrama; index: number }) => (
    <View style={[styles.cardWrapper, index % 2 === 0 ? styles.cardLeft : styles.cardRight]}>
      <MeloshortCard drama={item} onPress={() => handleDramaPress(item)} />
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
        keyExtractor={(item) => item.drama_id}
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
