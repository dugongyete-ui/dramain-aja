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
} from "react-native-reanimated";

import { ThemedText } from "@/components/ThemedText";
import { EpisodeCard } from "@/components/EpisodeCard";
import { EpisodeCardSkeleton } from "@/components/LoadingSkeletons";
import { ErrorState } from "@/components/ErrorState";
import { Colors, Spacing, BorderRadius, Shadows } from "@/constants/theme";
import { fetchMeloshortDetail, fetchMeloshortPlay } from "@/lib/meloshort-api";
import { RootStackParamList } from "@/navigation/RootStackNavigator";

const { width: SCREEN_WIDTH } = Dimensions.get("window");

type RoutePropType = RouteProp<RootStackParamList, "MeloshortDetail">;
type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

export default function MeloshortDetailScreen() {
  const insets = useSafeAreaInsets();
  const route = useRoute<RoutePropType>();
  const navigation = useNavigation<NavigationProp>();
  const { dramaId, title: routeTitle, cover: routeCover, description: routeDescription } = route.params;
  const [isFavorite, setIsFavorite] = useState(false);
  const [showFullDescription, setShowFullDescription] = useState(false);

  const {
    data: detailData,
    isLoading: detailLoading,
    error: detailError,
    refetch: refetchDetail,
  } = useQuery({
    queryKey: ["meloshort", "detail", dramaId],
    queryFn: () => fetchMeloshortDetail(dramaId),
    staleTime: 5 * 60 * 1000,
  });

  const {
    data: playInfoData,
    isLoading: playInfoLoading,
  } = useQuery({
    queryKey: ["meloshort", "playinfo", dramaId, 1],
    queryFn: () => fetchMeloshortPlay(dramaId, 1),
    staleTime: 5 * 60 * 1000,
  });

  React.useEffect(() => {
    const checkFavoriteStatus = async () => {
      const result = await checkIsFavorite(dramaId, "meloshort");
      setIsFavorite(result);
    };
    checkFavoriteStatus();
  }, [dramaId]);

  const toggleFavorite = async () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    if (isFavorite) {
      await removeFavorite(dramaId, "meloshort");
      setIsFavorite(false);
    } else {
      await addFavorite({
        id: dramaId,
        title: playInfoData?.drama_title || routeTitle || "",
        cover: playInfoData?.drama_cover || routeCover || "",
        platform: "meloshort",
      });
      setIsFavorite(true);
    }
  };

  const handleWatchEpisode = (episodeNumber: number) => {
    navigation.navigate("MeloshortWatch", {
      dramaId,
      episodeNumber,
      title: playInfoData?.drama_title || routeTitle || "",
      totalEpisodes: detailData?.totalEpisodes || 0,
    });
  };

  const handleBack = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    navigation.goBack();
  };

  const drama = playInfoData;
  const episodes = detailData?.episodes || [];
  const description = drama?.drama_description || detailData?.description || routeDescription || "";
  const tags = drama?.drama_tags || [];

  if (detailError) {
    return (
      <View style={[styles.container, { paddingTop: insets.top }]}>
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
      
      <Pressable 
        onPress={handleBack} 
        style={[styles.backButton, { top: insets.top + Spacing.sm }]}
      >
        <View style={styles.backButtonBg}>
          <Feather name="arrow-left" size={22} color="#FFFFFF" />
        </View>
      </Pressable>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={{ paddingBottom: insets.bottom + Spacing["3xl"] }}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.heroContainer}>
          <Image
            source={{ uri: drama?.drama_cover || routeCover }}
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
                source={{ uri: drama?.drama_cover || routeCover }}
                style={styles.poster}
                contentFit="cover"
                transition={300}
              />
              <LinearGradient
                colors={["transparent", "rgba(0,0,0,0.6)"]}
                style={styles.posterGradient}
              />
            </View>

            <View style={styles.titleContainer}>
              <ThemedText style={styles.title} numberOfLines={3}>
                {drama?.drama_title || routeTitle}
              </ThemedText>
              
              <View style={styles.metaRow}>
                <View style={styles.metaItem}>
                  <Feather name="film" size={14} color={Colors.dark.textSecondary} />
                  <ThemedText style={styles.metaText}>
                    {drama?.chapters || detailData?.totalEpisodes || 0} Episode
                  </ThemedText>
                </View>
                {drama?.is_completed === 1 ? (
                  <View style={styles.completedBadge}>
                    <ThemedText style={styles.completedText}>Tamat</ThemedText>
                  </View>
                ) : null}
              </View>

              {tags.length > 0 ? (
                <View style={styles.tagsContainer}>
                  {tags.slice(0, 3).map((tag, idx) => (
                    <View key={idx} style={styles.tag}>
                      <ThemedText style={styles.tagText}>{tag}</ThemedText>
                    </View>
                  ))}
                </View>
              ) : null}
            </View>
          </Animated.View>
        </View>

        <Animated.View 
          entering={FadeInDown.duration(400).delay(200)}
          style={styles.actionsContainer}
        >
          <Pressable 
            onPress={() => handleWatchEpisode(1)} 
            style={styles.watchButton}
          >
            <Feather name="play" size={20} color="#FFFFFF" />
            <ThemedText style={styles.watchButtonText}>Tonton</ThemedText>
          </Pressable>
          
          <Pressable onPress={toggleFavorite} style={styles.actionButton}>
            <Ionicons 
              name={isFavorite ? "heart" : "heart-outline"} 
              size={24} 
              color={isFavorite ? Colors.dark.primary : "#FFFFFF"} 
            />
            <ThemedText style={styles.actionText}>
              {isFavorite ? "Favorit" : "Tambah"}
            </ThemedText>
          </Pressable>
        </Animated.View>

        <View style={styles.adContainer}>
        </View>

        <Animated.View 
          entering={FadeInDown.duration(400).delay(300)}
          style={styles.descriptionContainer}
        >
          <ThemedText style={styles.sectionTitle}>Sinopsis</ThemedText>
          {description ? (
            <>
              <ThemedText 
                style={styles.description}
                numberOfLines={showFullDescription ? undefined : 3}
              >
                {description}
              </ThemedText>
              {description.length > 120 ? (
                <Pressable onPress={() => setShowFullDescription(!showFullDescription)}>
                  <ThemedText style={styles.readMore}>
                    {showFullDescription ? "Lebih sedikit" : "Selengkapnya"}
                  </ThemedText>
                </Pressable>
              ) : null}
            </>
          ) : (
            <ThemedText style={styles.descriptionPlaceholder}>
              Sinopsis tidak tersedia untuk drama ini. Tonton untuk menikmati ceritanya!
            </ThemedText>
          )}
        </Animated.View>

        <Animated.View 
          entering={FadeInDown.duration(400).delay(400)}
          style={styles.episodesContainer}
        >
          <ThemedText style={styles.sectionTitle}>
            Daftar Episode ({detailData?.totalEpisodes || 0})
          </ThemedText>
          
          {detailLoading ? (
            <View style={styles.episodesList}>
              {[1, 2, 3, 4].map((i) => (
                <EpisodeCardSkeleton key={i} />
              ))}
            </View>
          ) : (
            <View style={styles.episodesList}>
              {episodes.map((episode) => (
                <EpisodeCard
                  key={episode.chapter_id}
                  episodeNumber={episode.chapter_index}
                  title={episode.chapter_name}
                  thumbnail={episode.first_frame || routeCover || ""}
                  onPress={() => handleWatchEpisode(episode.chapter_index)}
                />
              ))}
            </View>
          )}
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
  backButton: {
    position: "absolute",
    left: Spacing.md,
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
    height: 380,
    position: "relative",
  },
  heroImage: {
    ...StyleSheet.absoluteFillObject,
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
    height: 200,
  },
  heroContent: {
    flexDirection: "row",
    paddingHorizontal: Spacing.lg,
    gap: Spacing.lg,
  },
  posterContainer: {
    width: 130,
    height: 190,
    borderRadius: BorderRadius.lg,
    overflow: "hidden",
    ...Shadows.card,
  },
  poster: {
    width: "100%",
    height: "100%",
  },
  posterGradient: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    height: 40,
  },
  titleContainer: {
    flex: 1,
    justifyContent: "flex-end",
    paddingBottom: Spacing.md,
  },
  title: {
    color: "#FFFFFF",
    fontSize: 22,
    fontWeight: "800",
    letterSpacing: -0.5,
    marginBottom: Spacing.sm,
    textShadowColor: "rgba(0,0,0,0.5)",
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 4,
  },
  metaRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.md,
    marginBottom: Spacing.sm,
  },
  metaItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.xs,
  },
  metaText: {
    color: Colors.dark.textSecondary,
    fontSize: 13,
  },
  completedBadge: {
    backgroundColor: Colors.dark.primary,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
    borderRadius: BorderRadius.sm,
  },
  completedText: {
    color: "#FFFFFF",
    fontSize: 10,
    fontWeight: "700",
  },
  tagsContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: Spacing.xs,
  },
  tag: {
    backgroundColor: "rgba(255,255,255,0.15)",
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.sm,
  },
  tagText: {
    color: Colors.dark.textSecondary,
    fontSize: 11,
  },
  actionsContainer: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: Spacing.lg,
    gap: Spacing.md,
    marginTop: -Spacing.md,
    marginBottom: Spacing.lg,
  },
  watchButton: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: Spacing.sm,
    backgroundColor: Colors.dark.primary,
    paddingVertical: Spacing.md,
    borderRadius: BorderRadius.lg,
    ...Shadows.button,
  },
  watchButtonText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "700",
  },
  actionButton: {
    alignItems: "center",
    gap: Spacing.xs,
  },
  actionText: {
    color: Colors.dark.textSecondary,
    fontSize: 12,
  },
  adContainer: {
    paddingHorizontal: Spacing.lg,
    marginBottom: Spacing.lg,
  },
  descriptionContainer: {
    paddingHorizontal: Spacing.lg,
    marginBottom: Spacing.xl,
  },
  sectionTitle: {
    color: "#FFFFFF",
    fontSize: 18,
    fontWeight: "700",
    marginBottom: Spacing.md,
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
  },
  readMore: {
    color: Colors.dark.primary,
    fontSize: 14,
    fontWeight: "600",
    marginTop: Spacing.xs,
  },
  episodesContainer: {
    paddingHorizontal: Spacing.lg,
  },
  episodesList: {
    gap: Spacing.md,
  },
});
