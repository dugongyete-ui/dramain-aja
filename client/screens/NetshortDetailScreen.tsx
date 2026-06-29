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

import { ThemedText } from "@/components/ThemedText";
import { EpisodeCard } from "@/components/EpisodeCard";
import { EpisodeCardSkeleton } from "@/components/LoadingSkeletons";
import { ErrorState } from "@/components/ErrorState";
import { Colors, Spacing, BorderRadius, Shadows } from "@/constants/theme";
import { fetchNetshortDetail } from "@/lib/netshort-api";
import { RootStackParamList } from "@/navigation/RootStackNavigator";

const { width: SCREEN_WIDTH } = Dimensions.get("window");
const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

type RoutePropType = RouteProp<RootStackParamList, "NetshortDetail">;
type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

function formatDuration(seconds?: number): string {
  if (!seconds) return "";
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins}:${secs.toString().padStart(2, "0")}`;
}

export default function NetshortDetailScreen() {
  const insets = useSafeAreaInsets();
  const route = useRoute<RoutePropType>();
  const navigation = useNavigation<NavigationProp>();
  const { dramaId, title: routeTitle, cover: routeCover } = route.params;
  const [isFavorite, setIsFavorite] = useState(false);
  const [showFullDescription, setShowFullDescription] = useState(false);

  const {
    data: detailData,
    isLoading: detailLoading,
    error: detailError,
    refetch: refetchDetail,
  } = useQuery({
    queryKey: ["netshort", "detail", dramaId],
    queryFn: () => fetchNetshortDetail(dramaId),
    staleTime: 5 * 60 * 1000,
  });

  React.useEffect(() => {
    const checkFavoriteStatus = async () => {
      const result = await checkIsFavorite(dramaId, "netshort");
      setIsFavorite(result);
    };
    checkFavoriteStatus();
  }, [dramaId]);

  const toggleFavorite = async () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    if (isFavorite) {
      await removeFavorite(dramaId, "netshort");
      setIsFavorite(false);
    } else {
      await addFavorite({
        id: dramaId,
        title: detailData?.name || routeTitle || "",
        cover: detailData?.cover || routeCover || "",
        platform: "netshort",
      });
      setIsFavorite(true);
    }
  };

  const handleWatchEpisode = (episodeNumber: number) => {
    navigation.navigate("NetshortWatch", {
      dramaId,
      episodeNumber,
      title: detailData?.name || routeTitle,
      totalEpisodes: detailData?.totalEpisode || detailData?.total_episode,
    });
  };

  const handleBack = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    navigation.goBack();
  };

  const drama = detailData;
  const episodes = detailData?.episodes || [];

  if (detailError) {
    return (
      <View style={[styles.container, { paddingTop: insets.top }]}>
        <Pressable onPress={handleBack} style={[styles.backButton, { top: insets.top + Spacing.md }]}>
          <Feather name="arrow-left" size={24} color="#FFFFFF" />
        </Pressable>
        <ErrorState
          message="Drama tidak ditemukan"
          onRetry={() => refetchDetail()}
        />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="transparent" translucent />
      
      <Pressable onPress={handleBack} style={[styles.backButton, { top: insets.top + Spacing.md }]}>
        <View style={styles.backButtonBg}>
          <Feather name="arrow-left" size={24} color="#FFFFFF" />
        </View>
      </Pressable>
      
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={{ paddingBottom: insets.bottom + Spacing["3xl"] }}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.heroContainer}>
          <Image
            source={{ uri: drama?.cover || routeCover }}
            style={styles.heroImage}
            contentFit="cover"
            blurRadius={25}
          />
          <View style={styles.heroOverlay} />
          <LinearGradient
            colors={[
              "transparent",
              "rgba(10,10,10,0.4)",
              "rgba(10,10,10,0.8)",
              Colors.dark.backgroundRoot,
            ]}
            locations={[0, 0.4, 0.7, 1]}
            style={styles.heroGradient}
          />
          
          <Animated.View 
            entering={FadeIn.duration(500)}
            style={[styles.heroContent, { paddingTop: insets.top + 70 }]}
          >
            <View style={styles.posterContainer}>
              <Image
                source={{ uri: drama?.cover || routeCover }}
                style={styles.poster}
                contentFit="cover"
                placeholder={require("../../assets/images/placeholder-drama.png")}
                transition={300}
              />
              <LinearGradient
                colors={[Colors.dark.primary, Colors.dark.primaryDark]}
                style={styles.posterGlow}
              />
            </View>
          </Animated.View>
        </View>

        <Animated.View 
          entering={FadeInDown.duration(400).delay(100)}
          style={styles.infoContainer}
        >
          {detailLoading ? (
            <View style={styles.loadingInfo}>
              <View style={styles.skeletonTitle} />
              <View style={styles.skeletonBadges} />
            </View>
          ) : drama ? (
            <>
              <ThemedText style={styles.title}>
                {drama.name}
              </ThemedText>

              <View style={styles.badges}>
                <View style={styles.freeBadge}>
                  <Feather name="zap" size={10} color="#000" />
                  <ThemedText style={styles.freeBadgeText}>GRATIS</ThemedText>
                </View>
                {drama.tags?.slice(0, 3).map((tag, idx) => (
                  <View key={idx} style={styles.tagBadge}>
                    <ThemedText style={styles.tagBadgeText}>{tag}</ThemedText>
                  </View>
                ))}
              </View>

              <View style={styles.stats}>
                <View style={styles.stat}>
                  <View style={styles.statIconWrapper}>
                    <Feather name="film" size={14} color={Colors.dark.primary} />
                  </View>
                  <ThemedText style={styles.statText}>
                    {drama.totalEpisode || drama.total_episode || episodes.length} Episode
                  </ThemedText>
                </View>
                <View style={styles.statDivider} />
                <View style={styles.stat}>
                  <View style={styles.statIconWrapper}>
                    <Feather name="play-circle" size={14} color={Colors.dark.primary} />
                  </View>
                  <ThemedText style={styles.statText}>
                    {(drama.play_count || 0).toLocaleString()} Plays
                  </ThemedText>
                </View>
              </View>

              <View style={styles.actions}>
                <Pressable
                  style={styles.watchButton}
                  onPress={() => handleWatchEpisode(1)}
                >
                  <LinearGradient
                    colors={[Colors.dark.primary, Colors.dark.primaryDark]}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                    style={styles.watchButtonGradient}
                  >
                    <Feather name="play" size={20} color="#FFFFFF" style={{ marginLeft: -2 }} />
                    <ThemedText style={styles.watchButtonText}>
                      Tonton Episode 1
                    </ThemedText>
                  </LinearGradient>
                </Pressable>

                <FavoriteButton isFavorite={isFavorite} onPress={toggleFavorite} />
              </View>

              {drama.introduction ? (
                <Pressable
                  onPress={() => setShowFullDescription(!showFullDescription)}
                  style={styles.descriptionContainer}
                >
                  <ThemedText
                    style={styles.description}
                    numberOfLines={showFullDescription ? undefined : 3}
                  >
                    {drama.introduction}
                  </ThemedText>
                  <ThemedText style={styles.showMore}>
                    {showFullDescription ? "Sembunyikan" : "Selengkapnya"}
                  </ThemedText>
                </Pressable>
              ) : (
                <View style={styles.descriptionContainer}>
                  <ThemedText style={styles.descriptionPlaceholder}>
                    Deskripsi tidak tersedia untuk drama ini.
                  </ThemedText>
                </View>
              )}
              
            </>
          ) : null}
        </Animated.View>

        <Animated.View 
          entering={FadeInDown.duration(400).delay(200)}
          style={styles.episodesContainer}
        >
          <View style={styles.episodesHeader}>
            <View style={styles.titleAccent} />
            <ThemedText style={styles.episodesTitle}>
              Episode
            </ThemedText>
          </View>

          {detailLoading ? (
            <>
              <EpisodeCardSkeleton />
              <EpisodeCardSkeleton />
              <EpisodeCardSkeleton />
            </>
          ) : episodes.length > 0 ? (
            episodes.map((episode, index) => {
              const episodeNum = episode.ep || index + 1;
              return (
                <EpisodeCard
                  key={episode.id || index}
                  episodeNumber={episodeNum}
                  title={episode.name || `Episode ${episodeNum}`}
                  thumbnail={episode.cover || drama?.cover}
                  duration={formatDuration(episode.duration)}
                  onPress={() => handleWatchEpisode(episodeNum)}
                />
              );
            })
          ) : (
            <View style={styles.noEpisodesContainer}>
              <Feather name="film" size={40} color={Colors.dark.textMuted} />
              <ThemedText style={styles.noEpisodes}>
                Belum ada episode tersedia
              </ThemedText>
            </View>
          )}
        </Animated.View>
      </ScrollView>
    </View>
  );
}

function FavoriteButton({ isFavorite, onPress }: { isFavorite: boolean; onPress: () => void }) {
  const scale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const handlePressIn = () => {
    scale.value = withSpring(0.9, { damping: 15, stiffness: 200 });
  };

  const handlePressOut = () => {
    scale.value = withSpring(1, { damping: 15, stiffness: 200 });
  };

  return (
    <AnimatedPressable
      onPress={onPress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      style={[
        styles.favoriteButton,
        isFavorite && styles.favoriteButtonActive,
        animatedStyle,
      ]}
    >
      <Ionicons
        name={isFavorite ? "heart" : "heart-outline"}
        size={24}
        color={isFavorite ? Colors.dark.primary : "#FFFFFF"}
      />
    </AnimatedPressable>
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
  backButton: {
    position: "absolute",
    left: Spacing.lg,
    zIndex: 100,
  },
  backButtonBg: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "center",
    alignItems: "center",
  },
  heroContainer: {
    height: SCREEN_WIDTH * 0.85,
    position: "relative",
  },
  heroImage: {
    width: "100%",
    height: "100%",
  },
  heroOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(0,0,0,0.3)",
  },
  heroGradient: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    height: "70%",
  },
  heroContent: {
    position: "absolute",
    bottom: -60,
    left: 0,
    right: 0,
    alignItems: "center",
  },
  posterContainer: {
    position: "relative",
  },
  poster: {
    width: SCREEN_WIDTH * 0.38,
    height: SCREEN_WIDTH * 0.57,
    borderRadius: BorderRadius.lg,
    borderWidth: 3,
    borderColor: Colors.dark.backgroundRoot,
    ...Shadows.lg,
  },
  posterGlow: {
    position: "absolute",
    bottom: -8,
    left: "15%",
    right: "15%",
    height: 20,
    borderRadius: BorderRadius.full,
    opacity: 0.4,
  },
  infoContainer: {
    paddingHorizontal: Spacing.xl,
    paddingTop: 70,
    alignItems: "center",
  },
  loadingInfo: {
    alignItems: "center",
    gap: Spacing.md,
  },
  skeletonTitle: {
    width: 200,
    height: 28,
    backgroundColor: Colors.dark.backgroundSecondary,
    borderRadius: BorderRadius.sm,
  },
  skeletonBadges: {
    width: 150,
    height: 24,
    backgroundColor: Colors.dark.backgroundSecondary,
    borderRadius: BorderRadius.sm,
  },
  title: {
    color: "#FFFFFF",
    fontSize: 24,
    fontWeight: "800",
    textAlign: "center",
    marginBottom: Spacing.lg,
    letterSpacing: -0.3,
  },
  badges: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "center",
    gap: Spacing.sm,
    marginBottom: Spacing.xl,
  },
  freeBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: Colors.dark.success,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs + 2,
    borderRadius: BorderRadius.xs,
  },
  freeBadgeText: {
    fontSize: 11,
    fontWeight: "800",
    color: "#000",
    letterSpacing: 0.5,
  },
  tagBadge: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs + 2,
    borderRadius: BorderRadius.xs,
    backgroundColor: Colors.dark.backgroundTertiary,
    borderWidth: 1,
    borderColor: Colors.dark.borderLight,
  },
  tagBadgeText: {
    fontSize: 11,
    fontWeight: "600",
    color: Colors.dark.textSecondary,
  },
  stats: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.lg,
    marginBottom: Spacing.xl,
    backgroundColor: Colors.dark.backgroundSecondary,
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.xl,
    borderRadius: BorderRadius.full,
    borderWidth: 1,
    borderColor: Colors.dark.border,
  },
  stat: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.sm,
  },
  statIconWrapper: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: "rgba(229, 9, 20, 0.15)",
    justifyContent: "center",
    alignItems: "center",
  },
  statText: {
    color: Colors.dark.textSecondary,
    fontSize: 13,
    fontWeight: "500",
  },
  statDivider: {
    width: 1,
    height: 20,
    backgroundColor: Colors.dark.border,
  },
  actions: {
    flexDirection: "row",
    gap: Spacing.md,
    marginBottom: Spacing.xl,
    width: "100%",
  },
  watchButton: {
    flex: 1,
    borderRadius: BorderRadius.lg,
    overflow: "hidden",
    ...Shadows.glow,
  },
  watchButtonGradient: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: Spacing.sm,
    paddingVertical: Spacing.lg + 2,
    borderRadius: BorderRadius.lg,
  },
  watchButtonText: {
    color: "#FFFFFF",
    fontWeight: "700",
    fontSize: 15,
    letterSpacing: 0.3,
  },
  favoriteButton: {
    width: 56,
    height: 56,
    borderRadius: BorderRadius.lg,
    borderWidth: 1.5,
    borderColor: Colors.dark.borderLight,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: Colors.dark.backgroundSecondary,
  },
  favoriteButtonActive: {
    borderColor: Colors.dark.primary,
    backgroundColor: "rgba(229, 9, 20, 0.15)",
  },
  descriptionContainer: {
    width: "100%",
  },
  description: {
    color: Colors.dark.textSecondary,
    fontSize: 14,
    lineHeight: 22,
  },
  descriptionPlaceholder: {
    color: Colors.dark.textMuted,
    fontSize: 14,
    fontStyle: "italic",
    lineHeight: 22,
    textAlign: "center",
  },
  showMore: {
    color: Colors.dark.primary,
    fontSize: 14,
    fontWeight: "600",
    textAlign: "center",
    marginTop: Spacing.sm,
  },
  episodesContainer: {
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing["3xl"],
    gap: Spacing.md,
  },
  episodesHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: Spacing.md,
  },
  titleAccent: {
    width: 3,
    height: 20,
    backgroundColor: Colors.dark.primary,
    borderRadius: 2,
    marginRight: Spacing.sm,
  },
  episodesTitle: {
    color: "#FFFFFF",
    fontSize: 18,
    fontWeight: "700",
    letterSpacing: -0.2,
  },
  noEpisodesContainer: {
    alignItems: "center",
    paddingVertical: Spacing["3xl"],
    gap: Spacing.md,
  },
  noEpisodes: {
    color: Colors.dark.textMuted,
    textAlign: "center",
  },
});
