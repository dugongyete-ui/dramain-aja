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

import { fetchDotdramaDetail } from "@/lib/dotdrama-api";
import { RootStackParamList } from "@/navigation/RootStackNavigator";

type RoutePropType = RouteProp<RootStackParamList, "DotdramaDetail">;
type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

const { width: SCREEN_WIDTH } = Dimensions.get("window");
const COVER_HEIGHT = SCREEN_WIDTH * 0.6;
const EPISODES_PER_PAGE = 30;

export default function DotdramaDetailScreen() {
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
    queryKey: ["dotdrama", "detail", dramaId],
    queryFn: () => fetchDotdramaDetail(dramaId),
    staleTime: 5 * 60 * 1000,
  });

  React.useEffect(() => {
    const checkFavoriteStatus = async () => {
      const result = await checkIsFavorite(String(dramaId), "dotdrama");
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
      await removeFavorite(String(dramaId), "dotdrama");
      setIsFavorite(false);
    } else {
      await addFavorite({
        id: String(dramaId),
        title: dramaData?.title || title,
        cover: dramaData?.cover || paramCover || "",
        platform: "dotdrama",
      });
      setIsFavorite(true);
    }
  };

  const handleWatchEpisode = (episodeNumber: number) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    navigation.navigate("DotdramaWatch", {
      dramaId,
      episodeNumber,
      title: dramaData?.title || title,
      totalEpisodes: dramaData?.episodeCount || 0,
    });
  };

  const episodes = dramaData?.episodes || [];
  const totalEpisodes = dramaData?.episodeCount || episodes.length || 0;
  const totalPages = Math.ceil(totalEpisodes / EPISODES_PER_PAGE);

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
            {dramaLoading ? (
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
          </View>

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
              onPress={() => {
                const firstEpNum = dramaData?.episodes?.[0]?.episodeNumber || 1;
                handleWatchEpisode(firstEpNum);
              }}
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
              {dramaLoading ? "Memuat..." : `${totalEpisodes} Episode`}
            </ThemedText>
          </View>

          {dramaLoading ? (
            <View style={styles.loadingEpisodes}>
              <ThemedText style={styles.loadingText}>Memuat daftar episode...</ThemedText>
            </View>
          ) : null}

          {!dramaLoading && totalPages > 1 ? (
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

          {!dramaLoading && totalEpisodes > 0 ? (
            <View style={styles.episodesGrid}>
              {currentPageEpisodes.length > 0 ? (
                currentPageEpisodes.map((episode) => (
                  <Pressable
                    key={episode.episodeNumber}
                    style={styles.episodeBox}
                    onPress={() => handleWatchEpisode(episode.episodeNumber)}
                  >
                    <ThemedText style={styles.episodeNumber}>{episode.episodeNumber}</ThemedText>
                  </Pressable>
                ))
              ) : (
                Array.from({ length: Math.min(totalEpisodes, EPISODES_PER_PAGE) }, (_, i) => i + 1 + (currentPage - 1) * EPISODES_PER_PAGE)
                  .filter(ep => ep <= totalEpisodes)
                  .map((epNum) => (
                    <Pressable
                      key={epNum}
                      style={styles.episodeBox}
                      onPress={() => handleWatchEpisode(epNum)}
                    >
                      <ThemedText style={styles.episodeNumber}>{epNum}</ThemedText>
                    </Pressable>
                  ))
              )}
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
  loadingEpisodes: {
    paddingVertical: Spacing.xl,
    alignItems: "center",
  },
  loadingText: {
    fontSize: 14,
    color: Colors.dark.textSecondary,
  },
});
