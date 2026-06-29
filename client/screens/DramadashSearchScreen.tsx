import React, { useState, useCallback, useMemo } from "react";
import {
  StyleSheet,
  View,
  TextInput,
  Pressable,
  FlatList,
  ActivityIndicator,
  Keyboard,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { useQuery } from "@tanstack/react-query";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";

import { ThemedText } from "@/components/ThemedText";
import { ThemedView } from "@/components/ThemedView";
import { DramadashCard } from "@/components/DramadashCard";
import { DramadashSection } from "@/components/DramadashSection";
import { EmptyState } from "@/components/EmptyState";
import { Colors, Spacing, BorderRadius } from "@/constants/theme";
import { DramadashDrama } from "@/constants/dramadash-api";
import { searchDramadash, fetchDramadashTrendingSearches, fetchDramadashTrending } from "@/lib/dramadash-api";
import { RootStackParamList } from "@/navigation/RootStackNavigator";

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

export default function DramadashSearchScreen() {
  const insets = useSafeAreaInsets();
  const navigation = useNavigation<NavigationProp>();
  const [searchQuery, setSearchQuery] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");

  const debounceTimerRef = React.useRef<NodeJS.Timeout | null>(null);

  const handleSearchChange = useCallback((text: string) => {
    setSearchQuery(text);

    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current);
    }

    debounceTimerRef.current = setTimeout(() => {
      setDebouncedQuery(text.trim());
    }, 500);
  }, []);

  const {
    data: searchResults,
    isLoading: searchLoading,
    error: searchError,
  } = useQuery({
    queryKey: ["dramadash", "search", debouncedQuery],
    queryFn: () => searchDramadash(debouncedQuery),
    enabled: debouncedQuery.length >= 2,
    staleTime: 2 * 60 * 1000,
  });

  const { data: trendingSearchData, isLoading: trendingLoading } = useQuery({
    queryKey: ["dramadash", "trendingSearches"],
    queryFn: fetchDramadashTrendingSearches,
    staleTime: 5 * 60 * 1000,
  });

  const { data: trendingData, isLoading: trendingDataLoading } = useQuery({
    queryKey: ["dramadash", "trending"],
    queryFn: fetchDramadashTrending,
    staleTime: 5 * 60 * 1000,
  });

  const handleBack = useCallback(() => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    navigation.goBack();
  }, [navigation]);

  const handleDramaPress = useCallback((drama: DramadashDrama) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    Keyboard.dismiss();
    navigation.navigate("DramadashDetail", {
      dramaId: drama.id,
      title: drama.name,
      poster: drama.poster || undefined,
    });
  }, [navigation]);

  const handleClearSearch = useCallback(() => {
    setSearchQuery("");
    setDebouncedQuery("");
  }, []);

  const isSearching = debouncedQuery.length >= 2;
  const hasResults = searchResults && searchResults.items.length > 0;

  const renderSearchResult = useCallback(({ item }: { item: DramadashDrama }) => (
    <Pressable style={styles.searchResultItem} onPress={() => handleDramaPress(item)}>
      <DramadashCard drama={item} onPress={() => handleDramaPress(item)} size="small" />
    </Pressable>
  ), [handleDramaPress]);

  return (
    <ThemedView style={styles.container}>
      <View style={[styles.header, { paddingTop: insets.top + Spacing.sm }]}>
        <Pressable onPress={handleBack} style={styles.backButton}>
          <Feather name="arrow-left" size={24} color="#FFFFFF" />
        </Pressable>

        <View style={styles.searchInputContainer}>
          <Feather name="search" size={18} color={Colors.dark.textSecondary} />
          <TextInput
            style={styles.searchInput}
            placeholder="Cari drama..."
            placeholderTextColor={Colors.dark.textSecondary}
            value={searchQuery}
            onChangeText={handleSearchChange}
            autoFocus
            returnKeyType="search"
          />
          {searchQuery.length > 0 ? (
            <Pressable onPress={handleClearSearch}>
              <Feather name="x" size={18} color={Colors.dark.textSecondary} />
            </Pressable>
          ) : null}
        </View>
      </View>

      {isSearching ? (
        <View style={styles.resultsContainer}>
          {searchLoading ? (
            <View style={styles.loadingContainer}>
              <ActivityIndicator size="large" color={Colors.dark.primary} />
              <ThemedText style={styles.loadingText}>Mencari...</ThemedText>
            </View>
          ) : searchError ? (
            <View style={styles.errorContainer}>
              <ThemedText style={styles.errorText}>Gagal mencari. Coba lagi.</ThemedText>
            </View>
          ) : hasResults ? (
            <FlatList
              data={searchResults.items}
              renderItem={renderSearchResult}
              keyExtractor={(item) => `search-${item.id}`}
              numColumns={3}
              contentContainerStyle={[styles.gridContent, { paddingBottom: insets.bottom + Spacing.xl }]}
              showsVerticalScrollIndicator={false}
              ListHeaderComponent={
                <ThemedText style={styles.resultsTitle}>
                  {searchResults.items.length} hasil untuk "{debouncedQuery}"
                </ThemedText>
              }
            />
          ) : (
            <EmptyState
              icon="search"
              title="Tidak Ditemukan"
              message={`Tidak ada hasil untuk "${debouncedQuery}"`}
            />
          )}
        </View>
      ) : (
        <FlatList
          data={[]}
          renderItem={() => null}
          ListHeaderComponent={
            <>
              <DramadashSection
                title="Pencarian Populer"
                items={trendingSearchData?.items || []}
                onDramaPress={handleDramaPress}
                isLoading={trendingLoading}
                size="small"
              />

              <DramadashSection
                title="Sedang Trending"
                items={trendingData?.items || []}
                onDramaPress={handleDramaPress}
                isLoading={trendingDataLoading}
                size="medium"
                showRank
              />
            </>
          }
          contentContainerStyle={{ paddingBottom: insets.bottom + Spacing.xl }}
          showsVerticalScrollIndicator={false}
        />
      )}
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
    alignItems: "center",
    paddingHorizontal: Spacing.lg,
    paddingBottom: Spacing.md,
    gap: Spacing.md,
  },
  backButton: {
    width: 44,
    height: 44,
    justifyContent: "center",
    alignItems: "center",
  },
  searchInputContainer: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.dark.backgroundSecondary,
    borderRadius: BorderRadius.lg,
    paddingHorizontal: Spacing.md,
    height: 44,
    gap: Spacing.sm,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    color: "#FFFFFF",
  },
  resultsContainer: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    gap: Spacing.md,
  },
  loadingText: {
    fontSize: 14,
    color: Colors.dark.textSecondary,
  },
  errorContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  errorText: {
    fontSize: 14,
    color: Colors.dark.error,
  },
  resultsTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: "#FFFFFF",
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
  },
  gridContent: {
    paddingHorizontal: Spacing.lg,
  },
  searchResultItem: {
    flex: 1,
    maxWidth: "33.33%",
    padding: Spacing.xs,
  },
});
