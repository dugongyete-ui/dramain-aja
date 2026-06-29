import React, { useState, useCallback } from "react";
import { StyleSheet, View, FlatList, RefreshControl, Dimensions, Pressable } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useRoute, useNavigation, RouteProp } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { useQuery } from "@tanstack/react-query";
import { LinearGradient } from "expo-linear-gradient";
import { Image } from "expo-image";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";

import { ThemedText } from "@/components/ThemedText";
import { DramaCardSkeleton } from "@/components/LoadingSkeletons";
import { EmptyState } from "@/components/EmptyState";
import { ErrorState } from "@/components/ErrorState";
import { Button } from "@/components/Button";
import { Colors, Spacing, BorderRadius, Shadows } from "@/constants/theme";
import { fetchNetshortByCategory, NETSHORT_CATEGORY_FETCHERS } from "@/lib/netshort-api";
import { NetshortDrama, NETSHORT_CATEGORIES } from "@/constants/netshort-api";
import { RootStackParamList } from "@/navigation/RootStackNavigator";

const { width: SCREEN_WIDTH } = Dimensions.get("window");
const CARD_WIDTH = (SCREEN_WIDTH - Spacing.lg * 2 - Spacing.md) / 2;

type RoutePropType = RouteProp<RootStackParamList, "NetshortCategory">;
type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

interface DramaCardProps {
  drama: NetshortDrama;
  onPress: () => void;
}

function NetshortDramaCard({ drama, onPress }: DramaCardProps) {
  return (
    <Pressable onPress={onPress} style={styles.card}>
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
      </View>
    </Pressable>
  );
}

export default function NetshortCategoryScreen() {
  const insets = useSafeAreaInsets();
  const route = useRoute<RoutePropType>();
  const navigation = useNavigation<NavigationProp>();

  const { categoryKey, title } = route.params;
  const [offset, setOffset] = useState(0);
  const [allDramas, setAllDramas] = useState<NetshortDrama[]>([]);
  const [hasMore, setHasMore] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const limit = 10;

  const fetcher = NETSHORT_CATEGORY_FETCHERS[categoryKey] || ((o: number, l: number) => fetchNetshortByCategory(categoryKey, o, l));

  const { data, isLoading, error, refetch, isFetching } = useQuery({
    queryKey: ["netshort", "category", categoryKey, offset],
    queryFn: () => fetcher(offset, limit),
    staleTime: 5 * 60 * 1000,
  });

  React.useEffect(() => {
    if (data?.items) {
      if (offset === 0) {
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
  }, [data, offset]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setOffset(0);
    setAllDramas([]);
    await refetch();
    setRefreshing(false);
  }, [refetch]);

  const handleLoadMore = () => {
    if (!isFetching && hasMore) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      setOffset((prev) => prev + limit);
    }
  };

  const handleDramaPress = (drama: NetshortDrama) => {
    navigation.navigate("NetshortDetail", { 
      dramaId: drama.id, 
      title: drama.name,
      cover: drama.cover,
    });
  };

  const handleBack = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    navigation.goBack();
  };

  const renderItem = ({ item, index }: { item: NetshortDrama; index: number }) => (
    <View style={[styles.cardWrapper, index % 2 === 0 ? styles.cardLeft : styles.cardRight]}>
      <NetshortDramaCard drama={item} onPress={() => handleDramaPress(item)} />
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
      <View style={[styles.container, { paddingTop: insets.top }]}>
        <View style={styles.header}>
          <Pressable onPress={handleBack} style={styles.backButton}>
            <Feather name="arrow-left" size={24} color="#FFFFFF" />
          </Pressable>
          <ThemedText style={styles.headerTitle}>{title}</ThemedText>
          <View style={styles.backButton} />
        </View>
        <ErrorState onRetry={onRefresh} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={[styles.header, { paddingTop: insets.top + Spacing.md }]}>
        <Pressable onPress={handleBack} style={styles.backButton}>
          <Feather name="arrow-left" size={24} color="#FFFFFF" />
        </Pressable>
        <ThemedText style={styles.headerTitle}>{title}</ThemedText>
        <View style={styles.backButton} />
      </View>

      <FlatList
        data={allDramas}
        renderItem={renderItem}
        keyExtractor={(item) => item.id}
        numColumns={2}
        contentContainerStyle={[
          styles.list,
          { paddingBottom: insets.bottom + Spacing.xl },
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
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: Spacing.lg,
    paddingBottom: Spacing.md,
  },
  backButton: {
    width: 40,
    height: 40,
    justifyContent: "center",
    alignItems: "center",
  },
  headerTitle: {
    flex: 1,
    color: "#FFFFFF",
    fontSize: 18,
    fontWeight: "700",
    textAlign: "center",
  },
  list: {
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.lg,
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
  card: {
    width: CARD_WIDTH,
    borderRadius: BorderRadius.lg,
    backgroundColor: Colors.dark.backgroundSecondary,
    overflow: "hidden",
    ...Shadows.md,
  },
  cardImageContainer: {
    width: "100%",
    height: CARD_WIDTH * 1.4,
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
