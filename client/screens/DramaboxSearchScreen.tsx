import React, { useState, useCallback } from "react";
import {
  StyleSheet,
  View,
  TextInput,
  Pressable,
  FlatList,
  Keyboard,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { useQuery } from "@tanstack/react-query";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import Animated, { FadeIn } from "react-native-reanimated";

import { ThemedText } from "@/components/ThemedText";
import { DramaboxCard } from "@/components/DramaboxCard";
import { DramaSectionSkeleton } from "@/components/LoadingSkeletons";
import { EmptyState } from "@/components/EmptyState";
import { Colors, Spacing, BorderRadius } from "@/constants/theme";
import { searchDramabox, fetchDramaboxSuggest } from "@/lib/dramabox-api";
import { DramaboxBook } from "@/constants/dramabox-api";
import { RootStackParamList } from "@/navigation/RootStackNavigator";

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

export default function DramaboxSearchScreen() {
  const insets = useSafeAreaInsets();
  const navigation = useNavigation<NavigationProp>();
  const [query, setQuery] = useState("");
  const [searchQuery, setSearchQuery] = useState("");

  const { data: suggestionsData, isLoading: suggestLoading } = useQuery({
    queryKey: ["dramabox", "suggest", query],
    queryFn: () => fetchDramaboxSuggest(query),
    enabled: query.length >= 2 && !searchQuery,
    staleTime: 30 * 1000,
  });

  const { data: searchData, isLoading: searchLoading } = useQuery({
    queryKey: ["dramabox", "search", searchQuery],
    queryFn: () => searchDramabox(searchQuery),
    enabled: searchQuery.length >= 2,
    staleTime: 60 * 1000,
  });

  const handleBack = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    navigation.goBack();
  };

  const handleSearch = () => {
    if (query.trim().length >= 2) {
      Keyboard.dismiss();
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      setSearchQuery(query.trim());
    }
  };

  const handleSuggestionPress = (suggestion: string) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setQuery(suggestion);
    setSearchQuery(suggestion);
    Keyboard.dismiss();
  };

  const handleDramaPress = (drama: DramaboxBook) => {
    navigation.navigate("DramaboxDetail", { 
      bookId: drama.bookId, 
      title: drama.name,
      cover: drama.cover,
      introduction: drama.introduction,
    });
  };

  const handleClear = () => {
    setQuery("");
    setSearchQuery("");
  };

  const suggestions = suggestionsData || [];
  const searchResults = searchData?.items || [];

  const renderDrama = useCallback(
    ({ item, index }: { item: DramaboxBook; index: number }) => (
      <View style={styles.cardWrapper}>
        <DramaboxCard drama={item} onPress={handleDramaPress} index={index} />
      </View>
    ),
    []
  );

  return (
    <View style={styles.container}>
      <View style={[styles.header, { paddingTop: insets.top + Spacing.md }]}>
        <Pressable onPress={handleBack} style={styles.backButton}>
          <Feather name="chevron-left" size={28} color="#FFFFFF" />
        </Pressable>
        <View style={styles.searchContainer}>
          <Feather name="search" size={20} color={Colors.dark.textSecondary} />
          <TextInput
            style={styles.searchInput}
            placeholder="Cari drama..."
            placeholderTextColor={Colors.dark.textMuted}
            value={query}
            onChangeText={setQuery}
            onSubmitEditing={handleSearch}
            returnKeyType="search"
            autoFocus
          />
          {query.length > 0 ? (
            <Pressable onPress={handleClear}>
              <Feather name="x" size={20} color={Colors.dark.textSecondary} />
            </Pressable>
          ) : null}
        </View>
      </View>

      {searchQuery && searchLoading ? (
        <DramaSectionSkeleton />
      ) : searchQuery && searchResults.length > 0 ? (
        <FlatList
          data={searchResults}
          renderItem={renderDrama}
          keyExtractor={(item) => item.bookId}
          numColumns={2}
          contentContainerStyle={[
            styles.resultsContainer,
            { paddingBottom: insets.bottom + Spacing.xl },
          ]}
          columnWrapperStyle={styles.columnWrapper}
          showsVerticalScrollIndicator={false}
        />
      ) : searchQuery && searchResults.length === 0 ? (
        <EmptyState
          title="Tidak Ditemukan"
          message={`Tidak ada hasil untuk "${searchQuery}". Server Dramabox mungkin sedang tidak tersedia. Coba gunakan platform FreeReels.`}
        />
      ) : query.length >= 2 && suggestions.length > 0 ? (
        <Animated.View entering={FadeIn.duration(200)} style={styles.suggestionsContainer}>
          <ThemedText style={styles.suggestionsTitle}>Saran Pencarian</ThemedText>
          {suggestions.map((suggestion, index) => (
            <Pressable
              key={index}
              style={styles.suggestionItem}
              onPress={() => handleSuggestionPress(suggestion.keyword)}
            >
              <Feather name="search" size={16} color={Colors.dark.textSecondary} />
              <ThemedText style={styles.suggestionText}>{suggestion.keyword}</ThemedText>
            </Pressable>
          ))}
        </Animated.View>
      ) : (
        <View style={styles.placeholderContainer}>
          <Feather name="search" size={48} color={Colors.dark.textMuted} />
          <ThemedText style={styles.placeholderText}>
            Cari drama favoritmu
          </ThemedText>
        </View>
      )}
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
    paddingHorizontal: Spacing.md,
    paddingBottom: Spacing.md,
    gap: Spacing.sm,
  },
  backButton: {
    width: 44,
    height: 44,
    justifyContent: "center",
    alignItems: "center",
  },
  searchContainer: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.dark.backgroundSecondary,
    borderRadius: BorderRadius.lg,
    paddingHorizontal: Spacing.md,
    height: 48,
    gap: Spacing.sm,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    color: "#FFFFFF",
  },
  suggestionsContainer: {
    padding: Spacing.lg,
  },
  suggestionsTitle: {
    fontSize: 14,
    fontWeight: "600",
    color: Colors.dark.textSecondary,
    marginBottom: Spacing.md,
  },
  suggestionItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: Spacing.md,
    gap: Spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: Colors.dark.border,
  },
  suggestionText: {
    fontSize: 16,
    color: "#FFFFFF",
  },
  resultsContainer: {
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.md,
  },
  columnWrapper: {
    justifyContent: "space-between",
  },
  cardWrapper: {
    width: "48%",
  },
  placeholderContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    gap: Spacing.md,
  },
  placeholderText: {
    fontSize: 16,
    color: Colors.dark.textMuted,
  },
});
