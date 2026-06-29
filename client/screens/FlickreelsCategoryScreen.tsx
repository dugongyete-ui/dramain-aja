import React, { useState, useCallback } from "react";
import { StyleSheet, View, FlatList, RefreshControl, Dimensions } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useHeaderHeight } from "@react-navigation/elements";
import { useRoute, useNavigation, RouteProp } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { useQuery } from "@tanstack/react-query";
import * as Haptics from "expo-haptics";

import { FlickreelsCard } from "@/components/FlickreelsCard";
import { DramaCardSkeleton } from "@/components/LoadingSkeletons";
import { EmptyState } from "@/components/EmptyState";
import { ErrorState } from "@/components/ErrorState";
import { Button } from "@/components/Button";
import { ThemedText } from "@/components/ThemedText";
import { Colors, Spacing } from "@/constants/theme";
import { fetchFlickreelsByCategory } from "@/lib/flickreels-api";
import { FlickreelsDrama } from "@/constants/flickreels-api";
import { RootStackParamList } from "@/navigation/RootStackNavigator";

const { width: SCREEN_WIDTH } = Dimensions.get("window");
const CARD_WIDTH = (SCREEN_WIDTH - Spacing.lg * 2 - Spacing.md) / 2;
const PAGE_SIZE = 10;

type RoutePropType = RouteProp<RootStackParamList, "FlickreelsCategory">;
type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

export default function FlickreelsCategoryScreen() {
  const insets = useSafeAreaInsets();
  const headerHeight = useHeaderHeight();
  const route = useRoute<RoutePropType>();
  const navigation = useNavigation<NavigationProp>();

  const { categoryKey, title } = route.params;
  const [page, setPage] = useState(1);
  const [allDramas, setAllDramas] = useState<FlickreelsDrama[]>([]);
  const [hasMore, setHasMore] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const { data, isLoading, error, refetch, isFetching } = useQuery({
    queryKey: ["flickreels", "category", categoryKey, page],
    queryFn: () => fetchFlickreelsByCategory(categoryKey, page, PAGE_SIZE),
    staleTime: 5 * 60 * 1000,
  });

  React.useEffect(() => {
    if (data?.items) {
      if (page === 1) {
        setAllDramas(data.items);
      } else {
        setAllDramas((prev) => {
          const existingIds = new Set(prev.map(d => d.playlet_id));
          const newItems = data.items.filter(d => !existingIds.has(d.playlet_id));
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

  const handleDramaPress = (drama: FlickreelsDrama) => {
    navigation.navigate("FlickreelsDetail", {
      dramaId: drama.playlet_id,
      title: drama.title,
      poster: drama.cover,
    });
  };

  const renderItem = ({ item, index }: { item: FlickreelsDrama; index: number }) => (
    <View style={[styles.cardWrapper, index % 2 === 0 ? styles.cardLeft : styles.cardRight]}>
      <FlickreelsCard
        drama={item}
        onPress={() => handleDramaPress(item)}
        size="large"
        showRank={categoryKey === "trending" || categoryKey === "populer"}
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
        data={allDramas}
        renderItem={renderItem}
        keyExtractor={(item, index) => `${item.playlet_id}-${index}`}
        numColumns={2}
        contentContainerStyle={[
          styles.listContent,
          {
            paddingTop: headerHeight + Spacing.md,
            paddingBottom: insets.bottom + Spacing.xl,
          },
        ]}
        columnWrapperStyle={styles.row}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={Colors.dark.primary}
            progressBackgroundColor={Colors.dark.backgroundSecondary}
          />
        }
        ListEmptyComponent={renderEmpty}
        ListFooterComponent={renderFooter}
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
  },
  cardWrapper: {
    width: CARD_WIDTH,
    marginBottom: Spacing.lg,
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
    justifyContent: "space-between",
  },
  loadMoreContainer: {
    marginTop: Spacing.lg,
    marginBottom: Spacing.xl,
    paddingHorizontal: Spacing.lg,
  },
  loadMoreButton: {
    backgroundColor: "transparent",
    borderWidth: 1,
    borderColor: Colors.dark.primary,
  },
  endOfContentContainer: {
    marginTop: Spacing.lg,
    marginBottom: Spacing.xl,
    paddingHorizontal: Spacing.lg,
    alignItems: "center",
    paddingVertical: Spacing.md,
  },
  endOfContentText: {
    color: Colors.dark.textSecondary,
    fontSize: 14,
    fontWeight: "500",
  },
});
