import React, { useState, useCallback } from "react";
import { StyleSheet, View, FlatList, RefreshControl, Dimensions } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useHeaderHeight } from "@react-navigation/elements";
import { useRoute, useNavigation, RouteProp } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { useQuery } from "@tanstack/react-query";
import * as Haptics from "expo-haptics";

import { DotdramaCard } from "@/components/DotdramaCard";
import { DramaCardSkeleton } from "@/components/LoadingSkeletons";
import { EmptyState } from "@/components/EmptyState";
import { ErrorState } from "@/components/ErrorState";
import { Button } from "@/components/Button";
import { ThemedText } from "@/components/ThemedText";
import { Colors, Spacing } from "@/constants/theme";
import { fetchDotdramaList, fetchDotdramaTerbaru, fetchDotdramaRanking, fetchDotdramaCollections } from "@/lib/dotdrama-api";
import { DotdramaDrama } from "@/constants/dotdrama-api";
import { RootStackParamList } from "@/navigation/RootStackNavigator";

const { width: SCREEN_WIDTH } = Dimensions.get("window");
const CARD_WIDTH = (SCREEN_WIDTH - Spacing.lg * 2 - Spacing.md) / 2;

type RoutePropType = RouteProp<RootStackParamList, "DotdramaCategory">;
type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

const CATEGORY_FETCHERS: Record<string, (page: number) => Promise<{ items: DotdramaDrama[]; hasMore: boolean }>> = {
  foryou: (page) => fetchDotdramaList(page, 20),
  terbaru: (page) => fetchDotdramaTerbaru(page, 20),
  ranking: (page) => fetchDotdramaRanking(page, 20),
  koleksi: () => fetchDotdramaCollections(),
};

export default function DotdramaCategoryScreen() {
  const insets = useSafeAreaInsets();
  const headerHeight = useHeaderHeight();
  const route = useRoute<RoutePropType>();
  const navigation = useNavigation<NavigationProp>();

  const { categoryKey, title } = route.params;
  const [page, setPage] = useState(1);
  const [allDramas, setAllDramas] = useState<DotdramaDrama[]>([]);
  const [hasMore, setHasMore] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetcher = CATEGORY_FETCHERS[categoryKey] || CATEGORY_FETCHERS.foryou;

  const { data, isLoading, error, refetch, isFetching } = useQuery({
    queryKey: ["dotdrama", "category", categoryKey, page],
    queryFn: () => fetcher(page),
    staleTime: 5 * 60 * 1000,
  });

  React.useEffect(() => {
    if (data?.items) {
      if (page === 1) {
        setAllDramas(data.items);
      } else {
        setAllDramas((prev) => {
          const existingIds = new Set(prev.map(d => d.id));
          const newItems = data.items.filter(d => !existingIds.has(d.id));
          return [...prev, ...newItems];
        });
      }
      setHasMore(data.hasMore);
    }
  }, [data, page]);

  const dramas = allDramas;

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setPage(1);
    setAllDramas([]);
    await refetch();
    setRefreshing(false);
  }, [refetch]);

  const handleLoadMore = () => {
    if (!isFetching && hasMore) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      setPage((prev) => prev + 1);
    }
  };

  const handleDramaPress = (drama: DotdramaDrama) => {
    navigation.navigate("DotdramaDetail", { 
      dramaId: drama.id, 
      title: drama.title,
      cover: drama.cover,
      description: drama.description,
    });
  };

  const renderItem = ({ item, index }: { item: DotdramaDrama; index: number }) => (
    <View style={[styles.cardWrapper, index % 2 === 0 ? styles.cardLeft : styles.cardRight]}>
      <DotdramaCard 
        drama={item} 
        onPress={handleDramaPress} 
        index={index}
        showRank={categoryKey === "ranking"}
      />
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
        <Button
          onPress={handleLoadMore}
          disabled={isFetching}
          style={styles.loadMoreButton}
        >
          {isFetching ? "Memuat..." : "Muat Lebih Banyak"}
        </Button>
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
        <ErrorState onRetry={onRefresh} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={dramas}
        renderItem={renderItem}
        keyExtractor={(item) => String(item.id)}
        numColumns={2}
        contentContainerStyle={[
          styles.listContent,
          { 
            paddingTop: headerHeight + Spacing.md,
            paddingBottom: insets.bottom + Spacing.xl,
          },
        ]}
        columnWrapperStyle={styles.row}
        ListEmptyComponent={renderEmpty}
        ListFooterComponent={renderFooter}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={Colors.dark.primary}
            colors={[Colors.dark.primary]}
          />
        }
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
  listContent: {
    paddingHorizontal: Spacing.lg,
  },
  row: {
    justifyContent: "space-between",
    marginBottom: Spacing.md,
  },
  cardWrapper: {
    width: CARD_WIDTH,
  },
  cardLeft: {
    paddingRight: Spacing.xs,
  },
  cardRight: {
    paddingLeft: Spacing.xs,
  },
  skeletonGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
  },
  loadMoreContainer: {
    paddingVertical: Spacing.lg,
    alignItems: "center",
  },
  loadMoreButton: {
    minWidth: 200,
  },
  endOfContentContainer: {
    paddingVertical: Spacing.lg,
    alignItems: "center",
  },
  endOfContentText: {
    color: Colors.dark.textSecondary,
    fontSize: 14,
    fontWeight: "500",
  },
});
