import React, { useState } from "react";
import {
  StyleSheet,
  View,
  ScrollView,
  Pressable,
  Dimensions,
  StatusBar,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useRoute, useNavigation, RouteProp } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { useQuery } from "@tanstack/react-query";
import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import { Feather, Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { isFavorite as checkIsFavorite, addFavorite, removeFavorite } from "@/lib/storage";
import Animated, { 
  FadeIn, 
  FadeInDown,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

import { ThemedText } from "@/components/ThemedText";
import { ErrorState } from "@/components/ErrorState";
import { Colors, Spacing, BorderRadius, Shadows } from "@/constants/theme";

function FavoriteButton({ isFavorite, onPress }: { isFavorite: boolean; onPress: () => void }) {
  const scale = useSharedValue(1);
  
  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const handlePress = () => {
    scale.value = withSpring(1.2, { damping: 10 }, () => {
      scale.value = withSpring(1);
    });
    onPress();
  };

  return (
    <AnimatedPressable 
      style={[{
        width: 52,
        height: 52,
        borderRadius: BorderRadius.lg,
        backgroundColor: "rgba(255,255,255,0.1)",
        justifyContent: "center",
        alignItems: "center",
      }, animatedStyle]} 
      onPress={handlePress}
    >
      <Ionicons
        name={isFavorite ? "heart" : "heart-outline"}
        size={28}
        color={isFavorite ? Colors.dark.primary : "#FFFFFF"}
      />
    </AnimatedPressable>
  );
}

import { fetchRadreelDramaDetail, fetchRadreelEpisodes } from "@/lib/radreel-api";
import { RadreelEpisode } from "@/constants/radreel-api";
import { RootStackParamList } from "@/navigation/RootStackNavigator";

type RoutePropType = RouteProp<RootStackParamList, "RadreelDetail">;
type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

const { width: SCREEN_WIDTH } = Dimensions.get("window");
const COVER_HEIGHT = SCREEN_WIDTH * 0.6;
const EPISODES_PER_PAGE = 30;

export default function RadreelDetailScreen() {
  const insets = useSafeAreaInsets();
  const route = useRoute<RoutePropType>();
  const navigation = useNavigation<NavigationProp>();
  const { dramaId, title, cover: paramCover, description: paramDescription } = route.params;

  const [isFavorite, setIsFavorite] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);

  const {
    data: dramaData,
    isLoading: dramaLoading,
    error: dramaError,
    refetch: refetchDrama,
  } = useQuery({
    queryKey: ["radreel", "drama", dramaId],
    queryFn: () => fetchRadreelDramaDetail(dramaId),
    staleTime: 5 * 60 * 1000,
  });

  const {
    data: episodesData,
    isLoading: episodesLoading,
  } = useQuery({
    queryKey: ["radreel", "episodes", dramaId],
    queryFn: () => fetchRadreelEpisodes(dramaId),
    staleTime: 5 * 60 * 1000,
  });

  React.useEffect(() => {
    const checkFavoriteStatus = async () => {
      const result = await checkIsFavorite(dramaId, "radreel");
      setIsFavorite(result);
    };
    checkFavoriteStatus();
  }, [dramaId]);

  const handleBack = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    navigation.goBack();
  };

  const handleToggleFavorite = async () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    if (isFavorite) {
      await removeFavorite(dramaId, "radreel");
      setIsFavorite(false);
    } else {
      await addFavorite({
        id: dramaId,
        title: dramaData?.title || title,
        cover: dramaData?.cover || paramCover || "",
        platform: "radreel",
      });
      setIsFavorite(true);
    }
  };

  const handleWatchEpisode = (seq: number) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    navigation.navigate("RadreelWatch", {
      dramaId,
      episodeSeq: seq,
      title: dramaData?.title || title,
    });
  };

  const episodes = episodesData?.episodes || [];
  const totalEpisodes = episodesData?.total || episodes.length || dramaData?.totalEpisodes || 0;
  const totalPages = Math.ceil((episodes.length || 1) / EPISODES_PER_PAGE);

  const currentPageEpisodes = episodes.slice(
    (currentPage - 1) * EPISODES_PER_PAGE,
    currentPage * EPISODES_PER_PAGE
  );

  if (dramaError) {
    return (
      <View style={[styles.container, { paddingTop: insets.top }]}>
        <ErrorState onRetry={() => refetchDrama()} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="transparent" translucent />

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={{ paddingBottom: insets.bottom + Spacing["3xl"] }}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.coverContainer}>
          <Image
            source={{ uri: dramaData?.cover || paramCover }}
            style={styles.coverImage}
            contentFit="cover"
            transition={300}
          />
          <LinearGradient
            colors={["transparent", "rgba(0,0,0,0.7)", Colors.dark.backgroundRoot]}
            style={styles.coverGradient}
          />

          <View style={[styles.headerButtons, { top: insets.top + Spacing.md }]}>
            <Pressable onPress={handleBack} style={styles.headerButton}>
              <Feather name="chevron-left" size={28} color="#FFFFFF" />
            </Pressable>
          </View>
        </View>

        <Animated.View entering={FadeInDown.duration(400)} style={styles.infoSection}>
          <ThemedText style={styles.title}>{dramaData?.title || title}</ThemedText>

          <View style={styles.statsRow}>
            {episodesLoading ? (
              <View style={styles.stat}>
                <Feather name="film" size={16} color={Colors.dark.textSecondary} />
                <ThemedText style={styles.statText}>Memuat...</ThemedText>
              </View>
            ) : totalEpisodes > 0 ? (
              <View style={styles.stat}>
                <Feather name="film" size={16} color={Colors.dark.textSecondary} />
                <ThemedText style={styles.statText}>
                  {totalEpisodes} Episode
                </ThemedText>
              </View>
            ) : null}
            {dramaData?.rating ? (
              <View style={styles.stat}>
                <Feather name="star" size={16} color="#FFD700" />
                <ThemedText style={styles.statText}>{dramaData.rating.toFixed(1)}</ThemedText>
              </View>
            ) : null}
            {dramaData?.year ? (
              <View style={styles.stat}>
                <Feather name="calendar" size={16} color={Colors.dark.textSecondary} />
                <ThemedText style={styles.statText}>{dramaData.year}</ThemedText>
              </View>
            ) : null}
          </View>

          {dramaData?.genres && dramaData.genres.length > 0 ? (
            <View style={styles.tagsContainer}>
              {dramaData.genres.slice(0, 5).map((genre, index) => (
                <View key={index} style={styles.tag}>
                  <ThemedText style={styles.tagText}>{genre}</ThemedText>
                </View>
              ))}
            </View>
          ) : null}

          {(dramaData?.description || paramDescription) ? (
            <ThemedText style={styles.description} numberOfLines={4}>
              {dramaData?.description || paramDescription}
            </ThemedText>
          ) : (
            <ThemedText style={styles.descriptionPlaceholder}>
              Deskripsi tidak tersedia untuk drama ini.
            </ThemedText>
          )}

          <View style={styles.actions}>
            <Pressable
              style={styles.watchButton}
              onPress={() => handleWatchEpisode(0)}
            >
              <LinearGradient
                colors={[Colors.dark.gradientStart, Colors.dark.gradientEnd]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={styles.watchButtonGradient}
              >
                <Feather name="play" size={20} color="#FFFFFF" />
                <ThemedText style={styles.watchButtonText}>Tonton Sekarang</ThemedText>
              </LinearGradient>
            </Pressable>

            <FavoriteButton isFavorite={isFavorite} onPress={handleToggleFavorite} />
          </View>

        </Animated.View>

        <Animated.View entering={FadeInDown.duration(400).delay(200)} style={styles.episodesSection}>
          <View style={styles.sectionHeader}>
            <ThemedText style={styles.sectionTitle}>Daftar Episode</ThemedText>
            <ThemedText style={styles.episodeCount}>
              {episodesLoading ? "Memuat..." : `${totalEpisodes} Episode`}
            </ThemedText>
          </View>

          {episodesLoading ? (
            <View style={styles.loadingEpisodes}>
              <ThemedText style={styles.loadingText}>Memuat daftar episode...</ThemedText>
            </View>
          ) : null}

          {!episodesLoading && totalPages > 1 ? (
            <View style={styles.pagination}>
              <Pressable
                onPress={() => setCurrentPage(Math.max(1, currentPage - 1))}
                disabled={currentPage <= 1}
                style={styles.pageArrow}
              >
                <Feather
                  name="chevron-left"
                  size={20}
                  color={currentPage <= 1 ? "rgba(255,255,255,0.3)" : "#FFFFFF"}
                />
              </Pressable>
              <ThemedText style={styles.pageText}>
                Halaman {currentPage} / {totalPages}
              </ThemedText>
              <Pressable
                onPress={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
                disabled={currentPage >= totalPages}
                style={styles.pageArrow}
              >
                <Feather
                  name="chevron-right"
                  size={20}
                  color={currentPage >= totalPages ? "rgba(255,255,255,0.3)" : "#FFFFFF"}
                />
              </Pressable>
            </View>
          ) : null}

          {!episodesLoading && episodes.length > 0 ? (
            <View style={styles.episodesGrid}>
              {currentPageEpisodes.map((episode: RadreelEpisode) => (
                <Pressable
                  key={episode.seq}
                  style={styles.episodeBox}
                  onPress={() => handleWatchEpisode(episode.seq)}
                >
                  <ThemedText style={styles.episodeNumber}>{episode.seq + 1}</ThemedText>
                  {episode.isFree === false ? (
                    <View style={styles.vipBadge}>
                      <ThemedText style={styles.vipText}>VIP</ThemedText>
                    </View>
                  ) : null}
                </Pressable>
              ))}
            </View>
          ) : null}
        </Animated.View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.dark.backgroundRoot,
  },
  scrollView: {
    flex: 1,
  },
  coverContainer: {
    width: SCREEN_WIDTH,
    height: COVER_HEIGHT,
    position: "relative",
  },
  coverImage: {
    width: "100%",
    height: "100%",
  },
  coverGradient: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    height: COVER_HEIGHT * 0.6,
  },
  headerButtons: {
    position: "absolute",
    left: Spacing.md,
    right: Spacing.md,
    flexDirection: "row",
    justifyContent: "space-between",
  },
  headerButton: {
    width: 44,
    height: 44,
    borderRadius: BorderRadius.full,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "center",
    alignItems: "center",
  },
  infoSection: {
    paddingHorizontal: Spacing.lg,
    marginTop: -Spacing["2xl"],
  },
  title: {
    fontSize: 26,
    fontWeight: "700",
    color: "#FFFFFF",
    marginBottom: Spacing.md,
  },
  statsRow: {
    flexDirection: "row",
    gap: Spacing.xl,
    marginBottom: Spacing.md,
  },
  stat: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.xs,
  },
  statText: {
    fontSize: 14,
    color: Colors.dark.textSecondary,
  },
  tagsContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: Spacing.sm,
    marginBottom: Spacing.md,
  },
  tag: {
    backgroundColor: Colors.dark.backgroundTertiary,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.full,
  },
  tagText: {
    fontSize: 12,
    color: Colors.dark.textSecondary,
  },
  description: {
    fontSize: 14,
    color: Colors.dark.textSecondary,
    lineHeight: 22,
    marginBottom: Spacing.xl,
  },
  descriptionPlaceholder: {
    fontSize: 14,
    color: Colors.dark.textMuted,
    fontStyle: "italic",
    marginBottom: Spacing.xl,
  },
  actions: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.md,
    marginBottom: Spacing.xl,
  },
  favoriteButton: {
    width: 52,
    height: 52,
    borderRadius: BorderRadius.lg,
    backgroundColor: "rgba(255,255,255,0.1)",
    justifyContent: "center",
    alignItems: "center",
  },
  watchButton: {
    flex: 1,
    borderRadius: BorderRadius.lg,
    overflow: "hidden",
  },
  watchButtonGradient: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: Spacing.lg,
    gap: Spacing.sm,
  },
  watchButtonText: {
    fontSize: 16,
    fontWeight: "700",
    color: "#FFFFFF",
  },
  episodesSection: {
    paddingHorizontal: Spacing.lg,
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: Spacing.md,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#FFFFFF",
  },
  episodeCount: {
    fontSize: 14,
    color: Colors.dark.textSecondary,
  },
  pagination: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: Spacing.md,
    gap: Spacing.md,
  },
  pageArrow: {
    width: 36,
    height: 36,
    justifyContent: "center",
    alignItems: "center",
  },
  pageText: {
    fontSize: 14,
    color: Colors.dark.textSecondary,
  },
  episodesGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: Spacing.sm,
  },
  episodeBox: {
    width: 60,
    height: 44,
    backgroundColor: Colors.dark.backgroundSecondary,
    borderRadius: BorderRadius.md,
    justifyContent: "center",
    alignItems: "center",
    position: "relative",
  },
  episodeNumber: {
    fontSize: 14,
    fontWeight: "600",
    color: "#FFFFFF",
  },
  vipBadge: {
    position: "absolute",
    top: 2,
    right: 2,
    backgroundColor: Colors.dark.accent,
    paddingHorizontal: 4,
    paddingVertical: 1,
    borderRadius: 4,
  },
  vipText: {
    fontSize: 8,
    fontWeight: "700",
    color: "#000000",
  },
  loadingEpisodes: {
    paddingVertical: Spacing.xl,
    alignItems: "center",
  },
  loadingText: {
    fontSize: 14,
    color: Colors.dark.textSecondary,
  },
});
