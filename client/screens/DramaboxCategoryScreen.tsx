import React, { useState, useCallback } from "react";
import { StyleSheet, View, FlatList, RefreshControl, Dimensions } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useHeaderHeight } from "@react-navigation/elements";
import { useRoute, useNavigation, RouteProp } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { useQuery } from "@tanstack/react-query";
import * as Haptics from "expo-haptics";

import { DramaboxCard } from "@/components/DramaboxCard";
import { DramaCardSkeleton } from "@/components/LoadingSkeletons";
import { EmptyState } from "@/components/EmptyState";
import { ErrorState } from "@/components/ErrorState";
import { Button } from "@/components/Button";
import { ThemedText } from "@/components/ThemedText";
import { Colors, Spacing } from "@/constants/theme";
import { 
  fetchDramaboxForYou, 
  fetchDramaboxNew, 
  fetchDramaboxRank, 
  fetchDramaboxDubindo, 
  fetchDramaboxVip,
  fetchDramaboxLatest,
  fetchDramaboxTrending,
  fetchDramaboxRandom,
  fetchDramaboxPopuler,
} from "@/lib/dramabox-api";
import { DramaboxBook } from "@/constants/dramabox-api";
import { RootStackParamList } from "@/navigation/RootStackNavigator";

const { width: SCREEN_WIDTH } = Dimensions.get("window");
const CARD_WIDTH = (SCREEN_WIDTH - Spacing.lg * 2 - Spacing.md) / 2;

type RoutePropType = RouteProp<RootStackParamList, "DramaboxCategory">;
type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

const CATEGORY_FETCHERS: Record<string, (page: number) => Promise<{ items: DramaboxBook[]; hasMore: boolean }>> = {
  foryou: fetchDramaboxForYou,
  new: fetchDramaboxNew,
  latest: fetchDramaboxLatest,
  rank: fetchDramaboxRank,
  trending: fetchDramaboxTrending,
  random: fetchDramaboxRandom,
  populer: fetchDramaboxPopuler,
  dubindo: (page) => fetchDramaboxDubindo("terbaru", page),
  sulihsuara: (page) => fetchDramaboxDubindo("terbaru", page),
  vip: fetchDramaboxVip,
};

export default function DramaboxCategoryScreen() {
  const insets = useSafeAreaInsets();
  const headerHeight = useHeaderHeight();
  const route = useRoute<RoutePropType>();
  const navigation = useNavigation<NavigationProp>();

  const { categoryKey, title } = route.params;
  const [page, setPage] = useState(1);
  const [allDramas, setAllDramas] = useState<DramaboxBook[]>([]);
  const [hasMore, setHasMore] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetcher = CATEGORY_FETCHERS[categoryKey] || fetchDramaboxForYou;

  const { data, isLoading, error, refetch, isFetching } = useQuery({
    queryKey: ["dramabox", "category", categoryKey, page],
    queryFn: () => fetcher(page),
    staleTime: 5 * 60 * 1000,
  });

  React.useEffect(() => {
    if (data?.items) {
      if (page === 1) {
        setAllDramas(data.items);
      } else {
        setAllDramas((prev) => {
          const existingIds = new Set(prev.map(d => d.bookId));
          const newItems = data.items.filter(d => !existingIds.has(d.bookId));
          return [...prev, ...newItems];
        });
      }
      setHasMore(data.hasMore);
    }
  }, [data, page]);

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

  const handleDramaPress = (drama: DramaboxBook) => {
    navigation.navigate("DramaboxDetail", { 
      bookId: drama.bookId, 
      title: drama.name,
      cover: drama.cover,
      introduction: drama.introduction,
    });
  };

  const renderItem = ({ item, index }: { item: DramaboxBook; index: number }) => (
    <View style={[styles.cardWrapper, index % 2 === 0 ? styles.cardLeft : styles.cardRight]}>
      <DramaboxCard drama={item} onPress={handleDramaPress} index={index} />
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
        data={allDramas}
        renderItem={renderItem}
        keyExtractor={(item, index) => `${item.bookId}-${index}`}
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
    width: CARD_WIDTH,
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
    backgroundColor: "transparent",
    borderWidth: 1,
    borderColor: Colors.dark.primary,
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
