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
import { Image } from "expo-image";
import * as Haptics from "expo-haptics";
import Animated, { FadeIn, FadeInDown } from "react-native-reanimated";

import { ThemedText } from "@/components/ThemedText";
import { SearchBar } from "@/components/SearchBar";
import { SearchResultSkeleton } from "@/components/LoadingSkeletons";
import { EmptyState } from "@/components/EmptyState";
import { ErrorState } from "@/components/ErrorState";
import { Colors, Spacing, BorderRadius, Shadows } from "@/constants/theme";
import { fetchNetshortSearch } from "@/lib/netshort-api";
import { NetshortDrama } from "@/constants/netshort-api";
import { RootStackParamList } from "@/navigation/RootStackNavigator";

const { width: SCREEN_WIDTH } = Dimensions.get("window");
const CARD_WIDTH = (SCREEN_WIDTH - Spacing.lg * 2 - Spacing.md) / 2;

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

export default function NetshortSearchScreen() {
  const insets = useSafeAreaInsets();
  const navigation = useNavigation<NavigationProp>();

  const [query, setQuery] = useState("");
  const [results, setResults] = useState<NetshortDrama[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSearch = useCallback(async (searchQuery?: string) => {
    const q = searchQuery || query;
    if (q.length < 2) return;

    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setIsLoading(true);
    setHasSearched(true);
    setError(null);

    try {
      const response = await fetchNetshortSearch(q);
      setResults(response.items || []);
    } catch (e) {
      setError("Gagal mencari drama. Coba lagi nanti.");
      setResults([]);
    } finally {
      setIsLoading(false);
    }
  }, [query]);

  const handleClear = () => {
    setQuery("");
    setResults([]);
    setHasSearched(false);
    setError(null);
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
    <View
      style={[
        styles.cardWrapper,
        index % 2 === 0 ? styles.cardLeft : styles.cardRight,
      ]}
    >
      <NetshortDramaCard drama={item} onPress={() => handleDramaPress(item)} />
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
      
      <View style={[styles.header, { paddingTop: insets.top + Spacing.md }]}>
        <Pressable onPress={handleBack} style={styles.backButton}>
          <Feather name="arrow-left" size={24} color="#FFFFFF" />
        </Pressable>
        <ThemedText style={styles.headerTitle}>Pencarian NetShort</ThemedText>
        <View style={styles.backButton} />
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
});
