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
import { fetchReelshortDetail, fetchReelshortChapters } from "@/lib/reelshort-api";
import { RootStackParamList } from "@/navigation/RootStackNavigator";

const { width: SCREEN_WIDTH } = Dimensions.get("window");

type RoutePropType = RouteProp<RootStackParamList, "ReelshortDetail">;
type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

export default function ReelshortDetailScreen() {
  const insets = useSafeAreaInsets();
  const route = useRoute<RoutePropType>();
  const navigation = useNavigation<NavigationProp>();
  const { bookId, title: routeTitle, cover: routeCover } = route.params;
  const [isFavorite, setIsFavorite] = useState(false);
  const [showFullDescription, setShowFullDescription] = useState(false);

  const {
    data: detailData,
    isLoading: detailLoading,
    error: detailError,
    refetch: refetchDetail,
  } = useQuery({
    queryKey: ["reelshort", "detail", bookId],
    queryFn: () => fetchReelshortDetail(bookId),
    staleTime: 5 * 60 * 1000,
  });

  const {
    data: chaptersData,
    isLoading: chaptersLoading,
  } = useQuery({
    queryKey: ["reelshort", "chapters", bookId],
    queryFn: () => fetchReelshortChapters(bookId),
    staleTime: 5 * 60 * 1000,
  });

  React.useEffect(() => {
    const checkFavoriteStatus = async () => {
      const result = await checkIsFavorite(bookId, "reelshort");
      setIsFavorite(result);
    };
    checkFavoriteStatus();
  }, [bookId]);

  const toggleFavorite = async () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    if (isFavorite) {
      await removeFavorite(bookId, "reelshort");
      setIsFavorite(false);
    } else {
      await addFavorite({
        id: bookId,
        title: detailData?.book_title || routeTitle || "",
        cover: detailData?.book_pic || routeCover || "",
        platform: "reelshort",
      });
      setIsFavorite(true);
    }
  };

  const handleWatchEpisode = (episodeNumber: number) => {
    navigation.navigate("ReelshortWatch", {
      bookId,
      episodeNumber,
      title: detailData?.book_title || routeTitle || "",
      totalEpisodes: chaptersData?.total || detailData?.chapter_count || 0,
    });
  };

  const handleBack = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    navigation.goBack();
  };

  const episodes = chaptersData?.chapters || [];
  const totalEpisodes = chaptersData?.total || detailData?.chapter_count || 0;
  const cover = detailData?.book_pic || routeCover || "";
  const title = detailData?.book_title || routeTitle || "";
  const description = detailData?.special_desc || "";

  if (detailError) {
    return (
      <View style={[styles.container, { paddingTop: insets.top }]}>
        <StatusBar barStyle="light-content" backgroundColor="transparent" translucent />
        <ErrorState 
          message="Gagal memuat detail drama" 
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
        <Feather name="arrow-left" size={24} color="#FFFFFF" />
      </Pressable>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: insets.bottom + Spacing.xl }}
      >
        <Animated.View entering={FadeIn.duration(500)}>
          <View style={styles.heroContainer}>
            <Image
              source={{ uri: cover }}
              style={styles.heroImage}
              contentFit="cover"
              transition={300}
            />
            <LinearGradient
              colors={["transparent", "rgba(15,15,15,0.8)", Colors.dark.backgroundRoot]}
              locations={[0, 0.5, 1]}
              style={styles.heroGradient}
            />
          </View>
        </Animated.View>

        <View style={styles.content}>
          <Animated.View entering={FadeInDown.delay(200).duration(400)}>
            <ThemedText style={styles.title}>{title}</ThemedText>
            
            <View style={styles.metaRow}>
              <View style={styles.badge}>
                <ThemedText style={styles.badgeText}>{totalEpisodes} Episode</ThemedText>
              </View>
              {detailData?.read_count ? (
                <View style={styles.statItem}>
                  <Feather name="eye" size={14} color={Colors.dark.textSecondary} />
                  <ThemedText style={styles.statText}>
                    {detailData.read_count.toLocaleString()}
                  </ThemedText>
                </View>
              ) : null}
            </View>

            <View style={styles.actions}>
              <Pressable 
                style={styles.watchButton}
                onPress={() => handleWatchEpisode(1)}
              >
                <Feather name="play" size={20} color="#FFFFFF" />
                <ThemedText style={styles.watchButtonText}>Tonton Sekarang</ThemedText>
              </Pressable>
              <Pressable style={styles.favoriteButton} onPress={toggleFavorite}>
                <Ionicons 
                  name={isFavorite ? "heart" : "heart-outline"} 
                  size={24} 
                  color={isFavorite ? Colors.dark.primary : "#FFFFFF"} 
                />
              </Pressable>
            </View>
          </Animated.View>

          <View style={{ paddingHorizontal: Spacing.lg, marginBottom: Spacing.md }}>
          </View>

          <Animated.View 
            entering={FadeInDown.delay(300).duration(400)}
            style={styles.section}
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
            entering={FadeInDown.delay(400).duration(400)}
            style={styles.section}
          >
            <View style={styles.sectionHeader}>
              <ThemedText style={styles.sectionTitle}>Daftar Episode</ThemedText>
              <ThemedText style={styles.episodeCount}>{totalEpisodes} Episode</ThemedText>
            </View>

            {chaptersLoading ? (
              <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                {[1, 2, 3, 4].map((i) => (
                  <EpisodeCardSkeleton key={i} />
                ))}
              </ScrollView>
            ) : (
              <ScrollView 
                horizontal 
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.episodeList}
              >
                {episodes.map((episode, index) => (
                  <EpisodeCard
                    key={episode.id}
                    episodeNumber={index + 1}
                    title={episode.name}
                    duration={episode.duration ? `${Math.floor(episode.duration / 60)}:${String(episode.duration % 60).padStart(2, '0')}` : undefined}
                    onPress={() => handleWatchEpisode(index + 1)}
                  />
                ))}
              </ScrollView>
            )}
          </Animated.View>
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
  backButton: {
    position: "absolute",
    left: Spacing.lg,
    zIndex: 10,
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "center",
    alignItems: "center",
  },
  heroContainer: {
    width: SCREEN_WIDTH,
    height: SCREEN_WIDTH * 1.2,
  },
  heroImage: {
    width: "100%",
    height: "100%",
  },
  heroGradient: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    height: "70%",
  },
  content: {
    marginTop: -100,
  },
  title: {
    fontSize: 24,
    fontWeight: "800",
    color: Colors.dark.text,
    paddingHorizontal: Spacing.lg,
    marginBottom: Spacing.sm,
  },
  metaRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: Spacing.lg,
    marginBottom: Spacing.md,
    gap: Spacing.md,
  },
  badge: {
    backgroundColor: Colors.dark.primary,
    paddingHorizontal: Spacing.md,
    paddingVertical: 4,
    borderRadius: BorderRadius.sm,
  },
  badgeText: {
    fontSize: 12,
    fontWeight: "600",
    color: "#FFFFFF",
  },
  statItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  statText: {
    fontSize: 12,
    color: Colors.dark.textSecondary,
  },
  actions: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: Spacing.lg,
    marginBottom: Spacing.lg,
    gap: Spacing.md,
  },
  watchButton: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: Colors.dark.primary,
    paddingVertical: Spacing.md,
    borderRadius: BorderRadius.lg,
    gap: Spacing.sm,
  },
  watchButtonText: {
    fontSize: 16,
    fontWeight: "600",
    color: "#FFFFFF",
  },
  favoriteButton: {
    width: 52,
    height: 52,
    borderRadius: BorderRadius.lg,
    backgroundColor: "rgba(255,255,255,0.1)",
    justifyContent: "center",
    alignItems: "center",
  },
  section: {
    paddingHorizontal: Spacing.lg,
    marginBottom: Spacing.xl,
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
    color: Colors.dark.text,
    marginBottom: Spacing.sm,
  },
  episodeCount: {
    fontSize: 14,
    color: Colors.dark.textSecondary,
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
    fontWeight: "600",
    marginTop: Spacing.xs,
  },
  episodeList: {
    gap: Spacing.md,
  },
});
