import React, { useLayoutEffect, useCallback, useState, useEffect } from "react";
import { StyleSheet, View, ScrollView, Image, Pressable, Dimensions, RefreshControl } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useHeaderHeight } from "@react-navigation/elements";
import { useRoute, useNavigation, RouteProp } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { useQuery } from "@tanstack/react-query";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { isFavorite as checkIsFavorite, addFavorite, removeFavorite } from "@/lib/storage";
import Animated, { 
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

import { ThemedText } from "@/components/ThemedText";
import { Button } from "@/components/Button";
import { EpisodeCard } from "@/components/EpisodeCard";
import { Colors, Spacing, BorderRadius } from "@/constants/theme";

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

import { DetailScreenSkeleton } from "@/components/LoadingSkeletons";
import { ErrorState } from "@/components/ErrorState";
import { fetchFlickreelsDramaDetail } from "@/lib/flickreels-api";
import { RootStackParamList } from "@/navigation/RootStackNavigator";

const { width: SCREEN_WIDTH } = Dimensions.get("window");

type RoutePropType = RouteProp<RootStackParamList, "FlickreelsDetail">;
type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

export default function FlickreelsDetailScreen() {
  const insets = useSafeAreaInsets();
  const headerHeight = useHeaderHeight();
  const route = useRoute<RoutePropType>();
  const navigation = useNavigation<NavigationProp>();

  const { dramaId, title, poster } = route.params;
  const [refreshing, setRefreshing] = React.useState(false);
  const [isFavorite, setIsFavorite] = useState(false);

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ["flickreels", "drama", dramaId],
    queryFn: () => fetchFlickreelsDramaDetail(dramaId),
    staleTime: 5 * 60 * 1000,
  });

  useEffect(() => {
    const checkFavoriteStatus = async () => {
      const result = await checkIsFavorite(String(dramaId), "flickreels");
      setIsFavorite(result);
    };
    checkFavoriteStatus();
  }, [dramaId]);

  const handleToggleFavorite = useCallback(async () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    if (isFavorite) {
      await removeFavorite(String(dramaId), "flickreels");
      setIsFavorite(false);
    } else {
      await addFavorite({
        id: String(dramaId),
        title: data?.title || title,
        cover: data?.cover || poster || "",
        platform: "flickreels",
      });
      setIsFavorite(true);
    }
  }, [dramaId, isFavorite, data, title, poster]);

  useLayoutEffect(() => {
    navigation.setOptions({
      headerTitle: title || "Detail Drama",
    });
  }, [navigation, title]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    await refetch();
    setRefreshing(false);
  }, [refetch]);

  const handleWatchEpisode = (episodeNum: number) => {
    if (!data) return;
    navigation.navigate("FlickreelsWatch", {
      dramaId,
      episodeNum,
      title: data.title || title,
    });
  };

  const handleWatchFirst = () => {
    const sortedEpisodes = [...(data?.list || [])].sort((a, b) => a.chapter_num - b.chapter_num);
    const firstEpisode = sortedEpisodes[0]?.chapter_num || 1;
    handleWatchEpisode(firstEpisode);
  };

  if (isLoading) {
    return <DetailScreenSkeleton />;
  }

  if (error || !data) {
    return (
      <View style={[styles.container, { paddingTop: headerHeight }]}>
        <ErrorState onRetry={onRefresh} />
      </View>
    );
  }

  const coverImage = data.cover || poster;
  const episodes = data.list || [];

  return (
    <View style={styles.container}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: insets.bottom + Spacing.xl }}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={Colors.dark.primary}
          />
        }
      >
        <View style={styles.heroContainer}>
          {coverImage && (
            <Image
              source={{ uri: coverImage }}
              style={styles.heroImage}
              resizeMode="cover"
            />
          )}
          <LinearGradient
            colors={["transparent", "rgba(15,15,15,0.8)", Colors.dark.backgroundRoot]}
            locations={[0, 0.5, 1]}
            style={styles.heroGradient}
          />
        </View>

        <View style={[styles.content, { marginTop: -100 }]}>
          <View style={styles.posterRow}>
            {coverImage && (
              <View style={styles.posterContainer}>
                <Image
                  source={{ uri: coverImage }}
                  style={styles.poster}
                  resizeMode="cover"
                />
              </View>
            )}
            <View style={styles.infoContainer}>
              <View style={styles.titleRow}>
                <ThemedText style={styles.title} numberOfLines={2}>{data.title || title}</ThemedText>
              </View>
              <ThemedText style={styles.episodeCount}>
                {episodes.length} Episode
              </ThemedText>
            </View>
          </View>

          <View style={styles.actions}>
            <Button onPress={handleWatchFirst} style={styles.watchButton}>
              <View style={styles.watchButtonContent}>
                <Ionicons name="play" size={20} color={Colors.dark.text} />
                <ThemedText style={styles.watchButtonText}>Tonton Sekarang</ThemedText>
              </View>
            </Button>
            <FavoriteButton isFavorite={isFavorite} onPress={handleToggleFavorite} />
          </View>

          <View style={styles.synopsisSection}>
            <ThemedText style={styles.sectionTitle}>Sinopsis</ThemedText>
            {data.introduce || data.description ? (
              <ThemedText style={styles.description} numberOfLines={3}>
                {data.introduce || data.description}
              </ThemedText>
            ) : (
              <ThemedText style={styles.descriptionPlaceholder}>
                Deskripsi tidak tersedia untuk drama ini. Tonton untuk menikmati ceritanya!
              </ThemedText>
            )}
          </View>

          <View style={styles.episodesSection}>
            <ThemedText style={styles.sectionTitle}>Daftar Episode</ThemedText>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.episodesList}
            >
              {episodes.map((episode, idx) => (
                <Pressable
                  key={episode.chapter_id}
                  onPress={() => handleWatchEpisode(episode.chapter_num)}
                  style={styles.episodeItem}
                >
                  <View style={styles.episodeThumbnail}>
                    {episode.chapter_cover ? (
                      <Image
                        source={{ uri: episode.chapter_cover }}
                        style={styles.episodeImage}
                        resizeMode="cover"
                      />
                    ) : (
                      <View style={styles.episodePlaceholder}>
                        <Ionicons name="play-circle" size={30} color={Colors.dark.primary} />
                      </View>
                    )}
                    <View style={styles.episodeOverlay}>
                      <ThemedText style={styles.episodeNumber}>EP {episode.chapter_num}</ThemedText>
                    </View>
                    {episode.duration > 0 && (
                      <View style={styles.durationBadge}>
                        <ThemedText style={styles.durationText}>
                          {Math.floor(episode.duration / 60)}:{(episode.duration % 60).toString().padStart(2, '0')}
                        </ThemedText>
                      </View>
                    )}
                    {episode.is_lock === 1 && (
                      <View style={styles.lockBadge}>
                        <Ionicons name="lock-closed" size={12} color={Colors.dark.text} />
                      </View>
                    )}
                  </View>
                </Pressable>
              ))}
            </ScrollView>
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
  heroContainer: {
    height: 300,
    width: SCREEN_WIDTH,
  },
  heroImage: {
    width: "100%",
    height: "100%",
  },
  heroGradient: {
    ...StyleSheet.absoluteFillObject,
  },
  content: {
    paddingHorizontal: Spacing.lg,
  },
  posterRow: {
    flexDirection: "row",
    marginBottom: Spacing.lg,
  },
  posterContainer: {
    width: 120,
    height: 170,
    borderRadius: BorderRadius.md,
    overflow: "hidden",
    marginRight: Spacing.lg,
    elevation: 5,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
  },
  poster: {
    width: "100%",
    height: "100%",
  },
  infoContainer: {
    flex: 1,
    justifyContent: "flex-end",
  },
  titleRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    gap: Spacing.sm,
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
  title: {
    flex: 1,
    fontSize: 22,
    fontWeight: "bold",
    color: Colors.dark.text,
    marginBottom: Spacing.sm,
  },
  episodeCount: {
    fontSize: 14,
    color: Colors.dark.primary,
  },
  watchButton: {
    flex: 1,
  },
  watchButtonContent: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
  },
  watchButtonText: {
    fontSize: 16,
    fontWeight: "600",
    color: Colors.dark.text,
    marginLeft: Spacing.sm,
  },
  synopsisSection: {
    marginBottom: Spacing.xl,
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
  episodesSection: {
    marginBottom: Spacing.xl,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: Colors.dark.text,
    marginBottom: Spacing.md,
  },
  episodesList: {
    gap: Spacing.md,
  },
  episodeItem: {
    marginRight: Spacing.md,
  },
  episodeThumbnail: {
    width: 140,
    height: 80,
    borderRadius: BorderRadius.md,
    overflow: "hidden",
    backgroundColor: Colors.dark.backgroundSecondary,
  },
  episodeImage: {
    width: "100%",
    height: "100%",
  },
  episodePlaceholder: {
    width: "100%",
    height: "100%",
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: Colors.dark.backgroundSecondary,
  },
  episodeOverlay: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: "rgba(0,0,0,0.7)",
    paddingVertical: 4,
    paddingHorizontal: Spacing.sm,
  },
  episodeNumber: {
    fontSize: 12,
    fontWeight: "600",
    color: Colors.dark.text,
  },
  durationBadge: {
    position: "absolute",
    top: Spacing.xs,
    right: Spacing.xs,
    backgroundColor: "rgba(0,0,0,0.7)",
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: BorderRadius.sm,
  },
  durationText: {
    fontSize: 10,
    color: Colors.dark.text,
  },
  lockBadge: {
    position: "absolute",
    top: Spacing.xs,
    left: Spacing.xs,
    backgroundColor: "rgba(229,9,20,0.9)",
    padding: 4,
    borderRadius: BorderRadius.sm,
  },
});
