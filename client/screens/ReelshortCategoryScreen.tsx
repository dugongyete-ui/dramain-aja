import React, { useState, useCallback } from "react";
import {
  StyleSheet,
  View,
  FlatList,
  RefreshControl,
  Dimensions,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useHeaderHeight } from "@react-navigation/elements";
import { useRoute, useNavigation, RouteProp } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { useQuery } from "@tanstack/react-query";
import * as Haptics from "expo-haptics";

import { ReelshortCard } from "@/components/ReelshortCard";
import { DramaCardSkeleton } from "@/components/LoadingSkeletons";
import { EmptyState } from "@/components/EmptyState";
import { ErrorState } from "@/components/ErrorState";
import { Button } from "@/components/Button";
import { ThemedText } from "@/components/ThemedText";
import { Colors, Spacing } from "@/constants/theme";
import { fetchReelshortByCategory, fetchReelshortTrending } from "@/lib/reelshort-api";
import { ReelshortDrama } from "@/constants/reelshort-api";
import { RootStackParamList } from "@/navigation/RootStackNavigator";

const { width: SCREEN_WIDTH } = Dimensions.get("window");
const CARD_WIDTH = (SCREEN_WIDTH - Spacing.lg * 2 - Spacing.md) / 2;

type RoutePropType = RouteProp<RootStackParamList, "ReelshortCategory">;
type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

const CATEGORY_FETCHERS: Record<string, (page: number) => Promise<{ items: ReelshortDrama[]; hasMore: boolean }>> = {
  trending: () => fetchReelshortTrending(),
  "20047701": (page) => fetchReelshortByCategory("20047701", page),
  "20047702": (page) => fetchReelshortByCategory("20047702", page),
  "20047703": (page) => fetchReelshortByCategory("20047703", page),
  "20047704": (page) => fetchReelshortByCategory("20047704", page),
  "20047705": (page) => fetchReelshortByCategory("20047705", page),
  "20047706": (page) => fetchReelshortByCategory("20047706", page),
  "20047707": (page) => fetchReelshortByCategory("20047707", page),
  "20047708": (page) => fetchReelshortByCategory("20047708", page),
};

export default function ReelshortCategoryScreen() {
  const insets = useSafeAreaInsets();
  const headerHeight = useHeaderHeight();
  const route = useRoute<RoutePropType>();
  const navigation = useNavigation<NavigationProp>();

  const { categoryKey, title } = route.params;
  const [page, setPage] = useState(1);
  const [allDramas, setAllDramas] = useState<ReelshortDrama[]>([]);
  const [hasMore, setHasMore] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetcher = CATEGORY_FETCHERS[categoryKey] || ((p: number) => fetchReelshortByCategory(categoryKey, p));

  const { data, isLoading, error, refetch, isFetching } = useQuery({
    queryKey: ["reelshort", "category", categoryKey, page],
    queryFn: () => fetcher(page),
    staleTime: 5 * 60 * 1000,
  });

  React.useEffect(() => {
    if (data?.items) {
      if (page === 1) {
        setAllDramas(data.items);
      } else {
        setAllDramas((prev) => {
          const existingIds = new Set(prev.map(d => d.book_id));
          const newItems = data.items.filter(d => !existingIds.has(d.book_id));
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

  const handleDramaPress = (drama: ReelshortDrama) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    navigation.navigate("ReelshortDetail", {
      bookId: drama.book_id,
      title: drama.title,
      cover: drama.pic,
    });
  };

  const renderItem = ({ item, index }: { item: ReelshortDrama; index: number }) => (
    <View style={[styles.cardWrapper, index % 2 === 0 ? styles.cardLeft : styles.cardRight]}>
      <ReelshortCard drama={item} onPress={() => handleDramaPress(item)} />
    </View>
  );

  const renderFooter = () => {
    if (isLoading && allDramas.length === 0) return null;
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
          title={isFetching ? "Memuat..." : "Muat Lebih Banyak"}
          onPress={handleLoadMore}
          variant="secondary"
          disabled={isFetching}
        />
      </View>
    );
  };

  if (isLoading && allDramas.length === 0) {
    return (
      <View style={[styles.container, { paddingTop: headerHeight }]}>
        <View style={styles.skeletonGrid}>
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <DramaCardSkeleton key={i} />
          ))}
        </View>
      </View>
    );
  }

  if (error && allDramas.length === 0) {
    return (
      <View style={[styles.container, { paddingTop: headerHeight }]}>
        <ErrorState
          title="Terjadi Kesalahan"
          message="Gagal memuat drama. Silakan coba lagi."
          onRetry={() => refetch()}
        />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {allDramas.length === 0 ? (
        <View style={[styles.emptyContainer, { paddingTop: headerHeight }]}>
          <EmptyState
            title="Tidak Ada Drama"
            message="Tidak ada drama dalam kategori ini"
            type="default"
          />
        </View>
      ) : (
        <FlatList
          data={allDramas}
          renderItem={renderItem}
          keyExtractor={(item) => item.book_id}
          numColumns={2}
          contentContainerStyle={[
            styles.listContent, 
            { 
              paddingTop: headerHeight + Spacing.md,
              paddingBottom: insets.bottom + Spacing.xl 
            }
          ]}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              tintColor={Colors.dark.primary}
              progressViewOffset={headerHeight}
            />
          }
          ListFooterComponent={renderFooter}
          onEndReached={handleLoadMore}
          onEndReachedThreshold={0.5}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.dark.backgroundRoot,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  skeletonGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    padding: Spacing.lg,
    gap: Spacing.md,
    justifyContent: "space-between",
  },
  listContent: {
    paddingHorizontal: Spacing.lg,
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
  loadMoreContainer: {
    paddingVertical: Spacing.lg,
    alignItems: "center",
  },
  endOfContentContainer: {
    paddingVertical: Spacing.xl,
    alignItems: "center",
  },
  endOfContentText: {
    fontSize: 14,
    color: Colors.dark.textSecondary,
  },
});
