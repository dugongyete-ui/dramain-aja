import React, { useState, useEffect, useCallback } from "react";
import {
  StyleSheet,
  View,
  FlatList,
  Pressable,
  Dimensions,
  StatusBar,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useHeaderHeight } from "@react-navigation/elements";
import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { Feather } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import * as Haptics from "expo-haptics";
import Animated, { FadeIn, FadeInDown } from "react-native-reanimated";

import { ThemedText } from "@/components/ThemedText";
import { SearchBar } from "@/components/SearchBar";
import { DramaCard } from "@/components/DramaCard";
import { SearchResultSkeleton } from "@/components/LoadingSkeletons";
import { EmptyState } from "@/components/EmptyState";
import { ErrorState } from "@/components/ErrorState";
import { Colors, Spacing, BorderRadius, Shadows } from "@/constants/theme";
import { searchDramas, fetchSearchSuggestions } from "@/lib/api";
import { Drama } from "@/constants/api";
import { RootStackParamList } from "@/navigation/RootStackNavigator";

const { width: SCREEN_WIDTH } = Dimensions.get("window");

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

export default function SearchScreen() {
  const insets = useSafeAreaInsets();
  const headerHeight = useHeaderHeight();
  const navigation = useNavigation<NavigationProp>();

  const [query, setQuery] = useState("");
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [results, setResults] = useState<Drama[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [isRecommendation, setIsRecommendation] = useState(false);

  useEffect(() => {
    if (query.length < 2) {
      setSuggestions([]);
      setShowSuggestions(false);
      return;
    }

    const debounce = setTimeout(async () => {
      try {
        const response = await fetchSearchSuggestions(query);
        const items = response.data?.items || [];
        setSuggestions(items.map(item => item.keyword));
        setShowSuggestions(true);
      } catch (e) {
        setSuggestions([]);
      }
    }, 300);

    return () => clearTimeout(debounce);
  }, [query]);

  const handleSearch = useCallback(async (searchQuery?: string) => {
    const q = searchQuery || query;
    if (q.length < 2) return;

    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setIsLoading(true);
    setHasSearched(true);
    setShowSuggestions(false);
    setError(null);
    setIsRecommendation(false);

    try {
      const response = await searchDramas(q);
      setResults(response.items || []);
      setIsRecommendation(response.isRecommendation || false);
    } catch (e) {
      setError("Gagal mencari drama. Coba lagi nanti.");
      setResults([]);
    } finally {
      setIsLoading(false);
    }
  }, [query]);

  const handleSuggestionPress = (suggestion: string) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setQuery(suggestion);
    setShowSuggestions(false);
    handleSearch(suggestion);
  };

  const handleClear = () => {
    setQuery("");
    setSuggestions([]);
    setResults([]);
    setHasSearched(false);
    setShowSuggestions(false);
    setError(null);
    setIsRecommendation(false);
  };

  const handleDramaPress = (drama: Drama) => {
    navigation.navigate("DramaDetail", {
      dramaKey: drama.key,
      title: drama.title,
    });
  };

  const renderItem = ({ item, index }: { item: Drama; index: number }) => (
    <View
      style={[
        styles.cardWrapper,
        index % 2 === 0 ? styles.cardLeft : styles.cardRight,
      ]}
    >
      <DramaCard drama={item} onPress={() => handleDramaPress(item)} />
    </View>
  );

  const renderEmpty = () => {
    if (isLoading) {
      return <SearchResultSkeleton />;
    }

    if (error) {
      return <ErrorState message={error} onRetry={() => handleSearch()} />;
    }

    if (hasSearched && results.length === 0) {
      return (
        <EmptyState
          type="search"
          title="Tidak Ditemukan"
          message={`Tidak ditemukan drama dengan kata kunci "${query}"`}
        />
      );
    }

    return (
      <Animated.View entering={FadeIn.duration(400)} style={styles.initialState}>
        <View style={styles.searchIconContainer}>
          <LinearGradient
            colors={[Colors.dark.backgroundTertiary, Colors.dark.backgroundSecondary]}
            style={styles.searchIconBg}
          >
            <Feather name="search" size={36} color={Colors.dark.textMuted} />
          </LinearGradient>
        </View>
        <ThemedText style={styles.initialTitle}>
          Cari Drama Favorit
        </ThemedText>
        <ThemedText style={styles.initialText}>
          Ketik minimal 2 karakter untuk mencari
        </ThemedText>
      </Animated.View>
    );
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="transparent" translucent />
      
      <LinearGradient
        colors={["rgba(229, 9, 20, 0.06)", "transparent"]}
        style={styles.topGlow}
        start={{ x: 0.5, y: 0 }}
        end={{ x: 0.5, y: 1 }}
      />
      
      <Animated.View
        entering={FadeInDown.duration(300)}
        style={[
          styles.searchContainer,
          { paddingTop: headerHeight + Spacing.md },
        ]}
      >
        <SearchBar
          value={query}
          onChangeText={setQuery}
          onSubmit={() => handleSearch()}
          onClear={handleClear}
          autoFocus
        />
      </Animated.View>

      {showSuggestions && suggestions.length > 0 ? (
        <Animated.View entering={FadeIn.duration(200)} style={styles.suggestionsContainer}>
          {suggestions.slice(0, 5).map((suggestion, index) => (
            <Pressable
              key={index}
              style={({ pressed }) => [
                styles.suggestionItem,
                pressed && styles.suggestionItemPressed,
              ]}
              onPress={() => handleSuggestionPress(suggestion)}
            >
              <View style={styles.suggestionIcon}>
                <Feather name="search" size={14} color={Colors.dark.textMuted} />
              </View>
              <ThemedText style={styles.suggestionText}>{suggestion}</ThemedText>
              <Feather name="arrow-up-left" size={16} color={Colors.dark.textMuted} />
            </Pressable>
          ))}
        </Animated.View>
      ) : null}

      <View style={{ paddingHorizontal: Spacing.lg }}>
      </View>

      <FlatList
        data={results}
        renderItem={renderItem}
        keyExtractor={(item) => item.key}
        numColumns={2}
        contentContainerStyle={[
          styles.list,
          { paddingBottom: insets.bottom + Spacing["3xl"] },
        ]}
        ListHeaderComponent={
          hasSearched && results.length > 0 && isRecommendation ? (
            <View style={styles.recommendationHeader}>
              <View style={styles.recommendationIconBg}>
                <Feather name="info" size={14} color={Colors.dark.warning} />
              </View>
              <ThemedText style={styles.recommendationText}>
                Tidak ditemukan hasil untuk "{query}". Berikut rekomendasi untuk Anda:
              </ThemedText>
            </View>
          ) : hasSearched && results.length > 0 ? (
            <View style={styles.resultsHeader}>
              <ThemedText style={styles.resultsCount}>
                {results.length} hasil ditemukan
              </ThemedText>
            </View>
          ) : null
        }
        ListEmptyComponent={renderEmpty}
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
  topGlow: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    height: 150,
    zIndex: 0,
  },
  searchContainer: {
    paddingHorizontal: Spacing.lg,
    paddingBottom: Spacing.lg,
    backgroundColor: "transparent",
    zIndex: 10,
  },
  suggestionsContainer: {
    backgroundColor: Colors.dark.backgroundSecondary,
    marginHorizontal: Spacing.lg,
    borderRadius: BorderRadius.lg,
    marginTop: -Spacing.sm,
    marginBottom: Spacing.md,
    overflow: "hidden",
    zIndex: 5,
    borderWidth: 1,
    borderColor: Colors.dark.border,
    ...Shadows.md,
  },
  suggestionItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md + 2,
    gap: Spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: Colors.dark.border,
  },
  suggestionItemPressed: {
    backgroundColor: Colors.dark.backgroundTertiary,
  },
  suggestionIcon: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: Colors.dark.backgroundTertiary,
    justifyContent: "center",
    alignItems: "center",
  },
  suggestionText: {
    flex: 1,
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "500",
  },
  list: {
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.md,
    flexGrow: 1,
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
  initialState: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingTop: Spacing["5xl"],
    gap: Spacing.md,
  },
  searchIconContainer: {
    marginBottom: Spacing.md,
  },
  searchIconBg: {
    width: 80,
    height: 80,
    borderRadius: 40,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 1,
    borderColor: Colors.dark.border,
  },
  initialTitle: {
    color: "#FFFFFF",
    fontSize: 18,
    fontWeight: "700",
    letterSpacing: -0.2,
  },
  initialText: {
    color: Colors.dark.textMuted,
    fontSize: 14,
  },
  resultsHeader: {
    marginBottom: Spacing.lg,
  },
  resultsCount: {
    color: Colors.dark.textSecondary,
    fontSize: 13,
    fontWeight: "500",
  },
  recommendationHeader: {
    flexDirection: "row",
    alignItems: "flex-start",
    backgroundColor: "rgba(245, 166, 35, 0.1)",
    padding: Spacing.md,
    borderRadius: BorderRadius.lg,
    marginBottom: Spacing.lg,
    gap: Spacing.md,
    borderWidth: 1,
    borderColor: "rgba(245, 166, 35, 0.2)",
  },
  recommendationIconBg: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: "rgba(245, 166, 35, 0.15)",
    justifyContent: "center",
    alignItems: "center",
  },
  recommendationText: {
    flex: 1,
    color: Colors.dark.textSecondary,
    fontSize: 13,
    lineHeight: 18,
  },
});
