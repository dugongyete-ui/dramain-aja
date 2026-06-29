import React, { useState, useCallback } from "react";
import {
  StyleSheet,
  View,
  FlatList,
  ActivityIndicator,
  StatusBar,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useRoute, useNavigation, RouteProp } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { useQuery } from "@tanstack/react-query";

import { ThemedText } from "@/components/ThemedText";
import { GoodshortCard } from "@/components/GoodshortCard";
import { ErrorState } from "@/components/ErrorState";
import { Colors, Spacing, BorderRadius } from "@/constants/theme";
import { fetchGoodshortByCategory } from "@/lib/goodshort-api";
import { GoodshortDrama } from "@/constants/goodshort-api";
import { RootStackParamList } from "@/navigation/RootStackNavigator";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { Pressable } from "react-native";
import { useHeaderHeight } from "@react-navigation/elements";

type RoutePropType = RouteProp<RootStackParamList, "GoodshortCategory">;
type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

export default function GoodshortCategoryScreen() {
  const insets = useSafeAreaInsets();
  const headerHeight = useHeaderHeight();
  const route = useRoute<RoutePropType>();
  const navigation = useNavigation<NavigationProp>();
  const { categoryKey } = route.params;

  const [page, setPage] = useState(1);
  const [allDramas, setAllDramas] = useState<GoodshortDrama[]>([]);
  const [isLoadingMore, setIsLoadingMore] = useState(false);

  const {
    data,
    isLoading,
    error,
    refetch,
  } = useQuery({
    queryKey: ["goodshort", "category", categoryKey, 1],
    queryFn: () => fetchGoodshortByCategory(categoryKey, 1),
    staleTime: 5 * 60 * 1000,
  });

  React.useEffect(() => {
    if (data?.items) {
      setAllDramas(data.items);
      setPage(1);
    }
  }, [data]);

  const loadMore = useCallback(async () => {
    if (isLoadingMore || !data?.hasMore) return;
    setIsLoadingMore(true);
    try {
      const nextPage = page + 1;
      const result = await fetchGoodshortByCategory(categoryKey, nextPage);
      setAllDramas((prev) => [...prev, ...result.items]);
      setPage(nextPage);
    } catch {}
    finally {
      setIsLoadingMore(false);
    }
  }, [isLoadingMore, data?.hasMore, page, categoryKey]);

  const handleDramaPress = (drama: GoodshortDrama) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    navigation.navigate("GoodshortDetail", {
      bookId: drama.bookId,
      title: drama.bookName,
      cover: drama.cover,
      chapterCount: drama.chapterCount,
    });
  };

  const dramas = allDramas.length > 0 ? allDramas : (data?.items || []);

  if (error) {
    return (
      <View style={[styles.container, { paddingTop: headerHeight }]}>
        <ErrorState onRetry={() => refetch()} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />
      <FlatList
        data={dramas}
        renderItem={({ item, index }) => (
          <GoodshortCard drama={item} onPress={handleDramaPress} index={index} />
        )}
        keyExtractor={(item, index) => `${item.bookId}-${index}`}
        numColumns={2}
        columnWrapperStyle={styles.columnWrapper}
        contentContainerStyle={[
          styles.list,
          { paddingTop: headerHeight + Spacing.lg, paddingBottom: insets.bottom + Spacing.xl },
        ]}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          isLoading ? (
            <View style={styles.loadingContainer}>
              <ActivityIndicator size="large" color={Colors.dark.primary} />
              <ThemedText style={styles.loadingText}>Memuat drama...</ThemedText>
            </View>
          ) : (
            <View style={styles.emptyContainer}>
              <Feather name="film" size={40} color={Colors.dark.textMuted} />
              <ThemedText style={styles.emptyText}>Tidak ada drama ditemukan</ThemedText>
            </View>
          )
        }
        ListFooterComponent={
          dramas.length > 0 ? (
            <Pressable
              onPress={loadMore}
              disabled={isLoadingMore || !data?.hasMore}
              style={[
                styles.loadMoreButton,
                (!data?.hasMore || isLoadingMore) && styles.loadMoreButtonDisabled,
              ]}
            >
              {isLoadingMore ? (
                <ActivityIndicator color={Colors.dark.primary} size="small" />
              ) : !data?.hasMore ? (
                <ThemedText style={styles.loadMoreText}>Semua drama ditampilkan</ThemedText>
              ) : (
                <>
                  <Feather name="plus" size={16} color={Colors.dark.primary} />
                  <ThemedText style={styles.loadMoreText}>Muat Lebih Banyak</ThemedText>
                </>
              )}
            </Pressable>
          ) : null
        }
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
  },
  columnWrapper: {
    justifyContent: "space-between",
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingVertical: Spacing["3xl"],
    gap: Spacing.md,
  },
  loadingText: {
    fontSize: 14,
    color: Colors.dark.textSecondary,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingVertical: Spacing["3xl"],
    gap: Spacing.md,
  },
  emptyText: {
    fontSize: 14,
    color: Colors.dark.textSecondary,
  },
  loadMoreButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: Spacing.sm,
    marginVertical: Spacing.xl,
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
    fontSize: 14,
    fontWeight: "600",
    color: Colors.dark.primary,
  },
});
