import React, { useCallback } from "react";
import {
  StyleSheet,
  View,
  ScrollView,
  RefreshControl,
  Pressable,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { useQuery } from "@tanstack/react-query";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";

import { ThemedText } from "@/components/ThemedText";
import { ThemedView } from "@/components/ThemedView";
import { DramadashHeroSection, DramadashSection } from "@/components/DramadashSection";
import { PlatformSwitcher } from "@/components/PlatformSwitcher";
import { ErrorState } from "@/components/ErrorState";
import { Colors, Spacing, BorderRadius } from "@/constants/theme";
import { DramadashDrama } from "@/constants/dramadash-api";
import {
  fetchDramadashBanner,
  fetchDramadashTrending,
  fetchDramadashNew,
  fetchDramadashTrendingSearches,
  fetchDramadashExclusive,
} from "@/lib/dramadash-api";
import { RootStackParamList } from "@/navigation/RootStackNavigator";

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

export default function DramadashHomeScreen() {
  const insets = useSafeAreaInsets();
  const navigation = useNavigation<NavigationProp>();

  const {
    data: bannerData,
    isLoading: bannerLoading,
    error: bannerError,
    refetch: refetchBanner,
  } = useQuery({
    queryKey: ["dramadash", "banner"],
    queryFn: fetchDramadashBanner,
    staleTime: 5 * 60 * 1000,
  });

  const {
    data: trendingData,
    isLoading: trendingLoading,
    refetch: refetchTrending,
  } = useQuery({
    queryKey: ["dramadash", "trending"],
    queryFn: fetchDramadashTrending,
    staleTime: 5 * 60 * 1000,
  });

  const {
    data: newData,
    isLoading: newLoading,
    refetch: refetchNew,
  } = useQuery({
    queryKey: ["dramadash", "new"],
    queryFn: fetchDramadashNew,
    staleTime: 5 * 60 * 1000,
  });

  const {
    data: exclusiveData,
    isLoading: exclusiveLoading,
    refetch: refetchExclusive,
  } = useQuery({
    queryKey: ["dramadash", "exclusive"],
    queryFn: fetchDramadashExclusive,
    staleTime: 5 * 60 * 1000,
  });

  const {
    data: trendingSearchData,
    isLoading: trendingSearchLoading,
    refetch: refetchTrendingSearch,
  } = useQuery({
    queryKey: ["dramadash", "trendingSearches"],
    queryFn: fetchDramadashTrendingSearches,
    staleTime: 5 * 60 * 1000,
  });

  const isLoading = bannerLoading && trendingLoading;
  const [refreshing, setRefreshing] = React.useState(false);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    await Promise.all([
      refetchBanner(),
      refetchTrending(),
      refetchNew(),
      refetchExclusive(),
      refetchTrendingSearch(),
    ]);
    setRefreshing(false);
  }, [refetchBanner, refetchTrending, refetchNew, refetchExclusive, refetchTrendingSearch]);

  const handleDramaPress = useCallback((drama: DramadashDrama) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    navigation.navigate("DramadashDetail", {
      dramaId: drama.id,
      title: drama.name,
      poster: drama.poster || undefined,
    });
  }, [navigation]);

  const handleSearchPress = useCallback(() => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    navigation.navigate("DramadashSearch");
  }, [navigation]);

  if (bannerError && !bannerData) {
    return (
      <ThemedView style={[styles.container, { paddingTop: insets.top }]}>
        <View style={styles.header}>
          <PlatformSwitcher />
          <Pressable onPress={handleSearchPress} style={styles.searchButton}>
            <Feather name="search" size={22} color="#FFFFFF" />
          </Pressable>
        </View>
        <ErrorState
          message="Gagal memuat konten. Coba lagi nanti."
          onRetry={onRefresh}
        />
      </ThemedView>
    );
  }

  return (
    <ThemedView style={styles.container}>
      <View style={[styles.header, { paddingTop: insets.top + Spacing.sm }]}>
        <PlatformSwitcher />
        <Pressable onPress={handleSearchPress} style={styles.searchButton}>
          <Feather name="search" size={22} color="#FFFFFF" />
        </Pressable>
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={[styles.scrollContent, { paddingBottom: insets.bottom + 100 }]}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={Colors.dark.primary}
            colors={[Colors.dark.primary]}
          />
        }
      >
        <DramadashHeroSection
          items={bannerData?.items || []}
          onDramaPress={handleDramaPress}
          isLoading={bannerLoading}
        />

        <DramadashSection
          title="Sedang Trending"
          items={trendingData?.items || []}
          onDramaPress={handleDramaPress}
          isLoading={trendingLoading}
          size="medium"
          showRank
        />

        <DramadashSection
          title="Drama Baru"
          items={newData?.items || []}
          onDramaPress={handleDramaPress}
          isLoading={newLoading}
          size="medium"
        />

        <DramadashSection
          title="Eksklusif"
          items={exclusiveData?.items || []}
          onDramaPress={handleDramaPress}
          isLoading={exclusiveLoading}
          size="large"
        />

        <DramadashSection
          title="Pencarian Populer"
          items={trendingSearchData?.items || []}
          onDramaPress={handleDramaPress}
          isLoading={trendingSearchLoading}
          size="small"
        />
      </ScrollView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.dark.backgroundRoot,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: Spacing.lg,
    paddingBottom: Spacing.md,
    backgroundColor: Colors.dark.backgroundRoot,
  },
  searchButton: {
    width: 44,
    height: 44,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.dark.backgroundSecondary,
    justifyContent: "center",
    alignItems: "center",
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingTop: Spacing.md,
  },
});
