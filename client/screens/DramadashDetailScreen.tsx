import React, { useState, useMemo, useCallback, useEffect } from "react";
import {
  StyleSheet,
  View,
  ScrollView,
  Pressable,
  ActivityIndicator,
  ImageBackground,
  Dimensions,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useRoute, useNavigation, RouteProp } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { useQuery } from "@tanstack/react-query";
import { LinearGradient } from "expo-linear-gradient";
import { Feather, Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { isFavorite as checkIsFavorite, addFavorite, removeFavorite } from "@/lib/storage";
import Animated, { 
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
        backgroundColor: "rgba(255,255,255,0.2)",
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

import { fetchDramadashDramaDetail } from "@/lib/dramadash-api";
import { RootStackParamList } from "@/navigation/RootStackNavigator";

type RoutePropType = RouteProp<RootStackParamList, "DramadashDetail">;
type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

const { width: SCREEN_WIDTH } = Dimensions.get("window");
const EPISODES_PER_PAGE = 30;

export default function DramadashDetailScreen() {
  const insets = useSafeAreaInsets();
  const route = useRoute<RoutePropType>();
  const navigation = useNavigation<NavigationProp>();
  const { dramaId, title, poster } = route.params;

  const [currentPage, setCurrentPage] = useState(1);
  const [showFullDesc, setShowFullDesc] = useState(false);
  const [isFavorite, setIsFavorite] = useState(false);

  const {
    data: dramaData,
    isLoading,
    error,
    refetch,
  } = useQuery({
    queryKey: ["dramadash", "detail", dramaId],
    queryFn: () => fetchDramadashDramaDetail(dramaId),
    staleTime: 5 * 60 * 1000,
  });

  useEffect(() => {
    const checkFavoriteStatus = async () => {
      const result = await checkIsFavorite(String(dramaId), "dramadash");
      setIsFavorite(result);
    };
    checkFavoriteStatus();
  }, [dramaId]);

  const handleToggleFavorite = useCallback(async () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    if (isFavorite) {
      await removeFavorite(String(dramaId), "dramadash");
      setIsFavorite(false);
    } else {
      await addFavorite({
        id: String(dramaId),
        title: dramaData?.name || title,
        cover: dramaData?.poster || poster || "",
        platform: "dramadash",
      });
      setIsFavorite(true);
    }
  }, [dramaId, isFavorite, dramaData, title, poster]);

  const episodes = useMemo(() => dramaData?.episodes || [], [dramaData]);
  const totalEpisodes = episodes.length;
  const totalPages = Math.ceil(totalEpisodes / EPISODES_PER_PAGE);

  const currentPageEpisodes = useMemo(() => {
    const startIndex = (currentPage - 1) * EPISODES_PER_PAGE;
    const endIndex = Math.min(startIndex + EPISODES_PER_PAGE, totalEpisodes);
    return episodes.slice(startIndex, endIndex);
  }, [currentPage, episodes, totalEpisodes]);

  const handleBack = useCallback(() => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    navigation.goBack();
  }, [navigation]);

  const handleWatchEpisode = useCallback((episodeNumber: number) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    navigation.navigate("DramadashWatch", {
      dramaId,
      episodeNumber,
      title: dramaData?.name || title,
      totalEpisodes,
    });
  }, [navigation, dramaId, dramaData, title, totalEpisodes]);

  const handlePlayFirst = useCallback(() => {
    if (episodes.length > 0) {
      handleWatchEpisode(episodes[0].episodeNumber);
    }
  }, [episodes, handleWatchEpisode]);

  const handlePageChange = useCallback((page: number) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setCurrentPage(page);
  }, []);

  if (error && !dramaData) {
    return (
      <View style={[styles.container, { paddingTop: insets.top }]}>
        <Pressable onPress={handleBack} style={styles.backButton}>
          <Feather name="arrow-left" size={24} color="#FFFFFF" />
        </Pressable>
        <ErrorState
          message="Gagal memuat detail drama. Coba lagi."
          onRetry={() => refetch()}
        />
      </View>
    );
  }

  const coverImage = dramaData?.poster || poster || "https://via.placeholder.com/400x600?text=No+Image";

  return (
    <View style={styles.container}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={{ paddingBottom: insets.bottom + Spacing.xl }}
        showsVerticalScrollIndicator={false}
      >
        <ImageBackground
          source={{ uri: coverImage }}
          style={styles.heroImage}
          resizeMode="cover"
        >
          <LinearGradient
            colors={["rgba(0,0,0,0.3)", "rgba(0,0,0,0.6)", Colors.dark.backgroundRoot]}
            locations={[0, 0.5, 1]}
            style={[styles.heroGradient, { paddingTop: insets.top }]}
          >
            <View style={styles.headerButtonsRow}>
              <Pressable onPress={handleBack} style={styles.backButtonHero}>
                <Feather name="chevron-left" size={28} color="#FFFFFF" />
              </Pressable>
            </View>

            <View style={styles.heroContent}>
              <ThemedText style={styles.heroTitle} numberOfLines={2}>
                {dramaData?.name || title}
              </ThemedText>
              
              <View style={styles.statsRow}>
                <View style={styles.statItem}>
                  <Feather name="play-circle" size={16} color={Colors.dark.primary} />
                  <ThemedText style={styles.statText}>{totalEpisodes} Episode</ThemedText>
                </View>
              </View>

              <View style={styles.actions}>
                <Pressable onPress={handlePlayFirst} style={styles.playButton}>
                  <Feather name="play" size={20} color="#FFFFFF" />
                  <ThemedText style={styles.playButtonText}>Tonton Sekarang</ThemedText>
                </Pressable>
                <FavoriteButton isFavorite={isFavorite} onPress={handleToggleFavorite} />
              </View>
            </View>
          </LinearGradient>
        </ImageBackground>

        <View style={styles.content}>
          <View style={{ paddingHorizontal: Spacing.lg, marginBottom: Spacing.md }}>
          </View>

          <View style={styles.section}>
            <ThemedText style={styles.sectionTitle}>Sinopsis</ThemedText>
            {dramaData?.description ? (
              <Pressable onPress={() => setShowFullDesc(!showFullDesc)}>
                <ThemedText 
                  style={styles.description} 
                  numberOfLines={showFullDesc ? undefined : 3}
                >
                  {dramaData.description}
                </ThemedText>
                {dramaData.description.length > 100 ? (
                  <ThemedText style={styles.readMore}>
                    {showFullDesc ? "Sembunyikan" : "Baca Selengkapnya"}
                  </ThemedText>
                ) : null}
              </Pressable>
            ) : (
              <ThemedText style={styles.descriptionPlaceholder}>
                Deskripsi tidak tersedia untuk drama ini. Tonton untuk menikmati ceritanya!
              </ThemedText>
            )}
          </View>

          <View style={styles.section}>
            <View style={styles.episodeHeader}>
              <ThemedText style={styles.sectionTitle}>Daftar Episode</ThemedText>
              <ThemedText style={styles.episodeCount}>{totalEpisodes} Episode</ThemedText>
            </View>

            {isLoading ? (
              <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color={Colors.dark.primary} />
              </View>
            ) : (
              <>
                {totalPages > 1 ? (
                  <View style={styles.paginationContainer}>
                    <Pressable
                      onPress={() => handlePageChange(Math.max(1, currentPage - 1))}
                      disabled={currentPage <= 1}
                      style={styles.pageArrow}
                    >
                      <Feather
                        name="chevron-left"
                        size={20}
                        color={currentPage <= 1 ? "rgba(255,255,255,0.3)" : "#FFFFFF"}
                      />
                    </Pressable>

                    <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                      {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                        <Pressable
                          key={page}
                          onPress={() => handlePageChange(page)}
                          style={[styles.pageButton, page === currentPage && styles.pageButtonActive]}
                        >
                          <ThemedText
                            style={[styles.pageText, page === currentPage && styles.pageTextActive]}
                          >
                            {page}
                          </ThemedText>
                        </Pressable>
                      ))}
                    </ScrollView>

                    <Pressable
                      onPress={() => handlePageChange(Math.min(totalPages, currentPage + 1))}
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

                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={styles.episodeScrollContent}
                >
                  {currentPageEpisodes.map((episode) => (
                    <Pressable
                      key={episode.id}
                      style={[styles.episodeBox, episode.isLocked && styles.episodeBoxLocked]}
                      onPress={() => handleWatchEpisode(episode.episodeNumber)}
                    >
                      <ThemedText style={styles.episodeBoxText}>
                        {episode.episodeNumber}
                      </ThemedText>
                      {episode.isLocked ? (
                        <Feather name="lock" size={12} color={Colors.dark.textSecondary} />
                      ) : null}
                    </Pressable>
                  ))}
                </ScrollView>
              </>
            )}
          </View>
        </View>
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
  heroImage: {
    width: SCREEN_WIDTH,
    height: 450,
  },
  heroGradient: {
    flex: 1,
    justifyContent: "space-between",
  },
  backButton: {
    position: "absolute",
    top: 60,
    left: Spacing.lg,
    width: 44,
    height: 44,
    borderRadius: BorderRadius.full,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "center",
    alignItems: "center",
    zIndex: 10,
  },
  headerButtonsRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingHorizontal: Spacing.lg,
    marginTop: Spacing.md,
  },
  backButtonHero: {
    width: 44,
    height: 44,
    borderRadius: BorderRadius.full,
    backgroundColor: "rgba(0,0,0,0.4)",
    justifyContent: "center",
    alignItems: "center",
  },
  heroContent: {
    padding: Spacing.lg,
    gap: Spacing.md,
  },
  heroTitle: {
    fontSize: 26,
    fontWeight: "700",
    color: "#FFFFFF",
    lineHeight: 32,
  },
  statsRow: {
    flexDirection: "row",
    gap: Spacing.lg,
  },
  statItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.xs,
  },
  statText: {
    fontSize: 14,
    color: "rgba(255,255,255,0.8)",
  },
  actions: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.md,
  },
  favoriteButton: {
    width: 52,
    height: 52,
    borderRadius: BorderRadius.lg,
    backgroundColor: "rgba(255,255,255,0.2)",
    justifyContent: "center",
    alignItems: "center",
  },
  playButton: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: Spacing.sm,
    backgroundColor: Colors.dark.primary,
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.xl,
    borderRadius: BorderRadius.lg,
    alignSelf: "flex-start",
  },
  playButtonText: {
    fontSize: 16,
    fontWeight: "600",
    color: "#FFFFFF",
  },
  content: {
    paddingTop: Spacing.lg,
  },
  section: {
    paddingHorizontal: Spacing.lg,
    marginBottom: Spacing.xl,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#FFFFFF",
    marginBottom: Spacing.sm,
  },
  description: {
    fontSize: 14,
    color: Colors.dark.textSecondary,
    lineHeight: 22,
  },
  descriptionPlaceholder: {
    fontSize: 14,
    color: Colors.dark.textMuted,
    fontStyle: "italic",
    lineHeight: 22,
  },
  readMore: {
    fontSize: 14,
    color: Colors.dark.primary,
    marginTop: Spacing.xs,
    fontWeight: "500",
  },
  episodeHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: Spacing.md,
  },
  episodeCount: {
    fontSize: 14,
    color: Colors.dark.textSecondary,
  },
  loadingContainer: {
    height: 100,
    justifyContent: "center",
    alignItems: "center",
  },
  paginationContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: Spacing.md,
    gap: Spacing.sm,
  },
  pageArrow: {
    width: 36,
    height: 36,
    justifyContent: "center",
    alignItems: "center",
  },
  pageButton: {
    minWidth: 36,
    height: 36,
    paddingHorizontal: Spacing.md,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: Colors.dark.backgroundSecondary,
    borderRadius: BorderRadius.md,
    marginRight: Spacing.xs,
  },
  pageButtonActive: {
    backgroundColor: Colors.dark.primary,
  },
  pageText: {
    fontSize: 14,
    color: Colors.dark.textSecondary,
    fontWeight: "500",
  },
  pageTextActive: {
    color: "#FFFFFF",
  },
  episodeScrollContent: {
    gap: Spacing.sm,
    paddingVertical: Spacing.sm,
  },
  episodeBox: {
    width: 52,
    height: 44,
    backgroundColor: Colors.dark.backgroundSecondary,
    borderRadius: BorderRadius.md,
    justifyContent: "center",
    alignItems: "center",
    gap: 2,
  },
  episodeBoxLocked: {
    opacity: 0.6,
  },
  episodeBoxText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#FFFFFF",
  },
});
