import React, { useState, useCallback } from "react";
import {
  StyleSheet,
  View,
  FlatList,
  Pressable,
  Dimensions,
  StatusBar,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { Feather } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import * as Haptics from "expo-haptics";
import Animated, { FadeIn, FadeInDown } from "react-native-reanimated";

import { ThemedText } from "@/components/ThemedText";
import { SearchBar } from "@/components/SearchBar";
import { MeloloCard } from "@/components/MeloloCard";
import { SearchResultSkeleton } from "@/components/LoadingSkeletons";
import { EmptyState } from "@/components/EmptyState";
import { ErrorState } from "@/components/ErrorState";
import { Colors, Spacing, BorderRadius, Shadows } from "@/constants/theme";
import { fetchMeloloSearch } from "@/lib/melolo-api";
import { MeloloDrama } from "@/constants/melolo-api";
import { RootStackParamList } from "@/navigation/RootStackNavigator";

const { width: SCREEN_WIDTH } = Dimensions.get("window");

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

export default function MeloloSearchScreen() {
  const insets = useSafeAreaInsets();
  const navigation = useNavigation<NavigationProp>();

  const [query, setQuery] = useState("");
  const [results, setResults] = useState<MeloloDrama[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [hasMore, setHasMore] = useState(false);
  const [offset, setOffset] = useState(0);

  const handleSearch = useCallback(async (searchQuery?: string, loadMore = false) => {
    const q = searchQuery || query;
    if (q.length < 2) return;

    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setIsLoading(true);
    setHasSearched(true);
    setError(null);

    try {
      const newOffset = loadMore ? offset : 0;
      const response = await fetchMeloloSearch(q, newOffset, 10);
      
      if (loadMore) {
        setResults(prev => [...prev, ...response.items]);
      } else {
        setResults(response.items || []);
      }
      setHasMore(response.hasMore);
      setOffset(newOffset + 10);
    } catch (e) {
      setError("Gagal mencari drama. Coba lagi nanti.");
      if (!loadMore) setResults([]);
    } finally {
      setIsLoading(false);
    }
  }, [query, offset]);

  const handleClear = () => {
    setQuery("");
    setResults([]);
    setHasSearched(false);
    setError(null);
    setOffset(0);
    setHasMore(false);
  };

  const handleDramaPress = (drama: MeloloDrama) => {
    navigation.navigate("MeloloDetail", {
      dramaId: drama.id,
      title: drama.name,
      cover: drama.cover,
    });
  };

  const handleLoadMore = () => {
    if (!isLoading && hasMore) {
      handleSearch(query, true);
    }
  };

  const renderItem = ({ item, index }: { item: MeloloDrama; index: number }) => (
    <View
      style={[
        styles.cardWrapper,
        index % 2 === 0 ? styles.cardLeft : styles.cardRight,
      ]}
    >
      <MeloloCard drama={item} onPress={() => handleDramaPress(item)} />
    </View>
  );

  const renderFooter = () => {
    if (!hasMore || results.length === 0) return null;
    return (
      <View style={styles.loadMoreContainer}>
        <Pressable
          onPress={handleLoadMore}
          disabled={isLoading}
          style={[styles.loadMoreButton, isLoading && styles.loadMoreButtonDisabled]}
        >
          <ThemedText style={styles.loadMoreText}>
            {isLoading ? "Memuat..." : "Muat Lebih Banyak"}
          </ThemedText>
        </Pressable>
      </View>
    );
  };

  const renderEmpty = () => {
    if (isLoading && !hasSearched) {
      return <SearchResultSkeleton />;
    }

    if (error) {
      return <ErrorState message={error} onRetry={() => handleSearch()} />;
    }

    if (hasSearched && results.length === 0 && !isLoading) {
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

  const handleBack = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    navigation.goBack();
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
      
      <View style={[styles.header, { paddingTop: insets.top + Spacing.sm }]}>
        <Pressable onPress={handleBack} style={styles.backButton}>
          <Feather name="arrow-left" size={24} color="#FFFFFF" />
        </Pressable>
        <ThemedText style={styles.headerTitle}>Pencarian Melolo</ThemedText>
        <View style={styles.headerSpacer} />
      </View>
      
      <Animated.View
        entering={FadeInDown.duration(300)}
        style={styles.searchContainer}
      >
        <SearchBar
          value={query}
          onChangeText={setQuery}
          onSubmit={() => handleSearch()}
          onClear={handleClear}
          autoFocus
        />
      </Animated.View>

      <View style={{ paddingHorizontal: Spacing.lg }}>
      </View>

      <FlatList
        data={results}
        renderItem={renderItem}
        keyExtractor={(item) => item.id}
        numColumns={2}
        contentContainerStyle={[
          styles.list,
          { paddingBottom: insets.bottom + Spacing["3xl"] },
        ]}
        ListHeaderComponent={
          hasSearched && results.length > 0 ? (
            <View style={styles.resultsHeader}>
              <ThemedText style={styles.resultsCount}>
                {results.length} hasil ditemukan
              </ThemedText>
            </View>
          ) : null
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
  loadMoreContainer: {
    marginTop: Spacing.lg,
    marginBottom: Spacing.xl,
  },
  loadMoreButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: Spacing.sm,
    borderWidth: 1.5,
    borderColor: Colors.dark.primary,
    borderRadius: BorderRadius.lg,
    paddingVertical: Spacing.md,
    backgroundColor: "rgba(229, 9, 20, 0.08)",
  },
  loadMoreButtonDisabled: {
    opacity: 0.6,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: Spacing.md,
    paddingBottom: Spacing.md,
    backgroundColor: Colors.dark.backgroundRoot,
    zIndex: 20,
  },
  backButton: {
    width: 44,
    height: 44,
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
  headerSpacer: {
    width: 44,
  },
  loadMoreText: {
    color: Colors.dark.primary,
    fontWeight: "600",
    fontSize: 14,
  },
});
