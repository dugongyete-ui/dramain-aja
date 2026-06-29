import React, { useState, useEffect, useMemo, useRef, useCallback } from "react";
import {
  StyleSheet,
  View,
  Pressable,
  ActivityIndicator,
  Platform,
  ScrollView,
  StatusBar,
  Dimensions,
  BackHandler,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useRoute, useNavigation, RouteProp, useFocusEffect } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { useQuery } from "@tanstack/react-query";
import { useVideoPlayer, VideoView } from "expo-video";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import * as ScreenOrientation from "expo-screen-orientation";

import { ThemedText } from "@/components/ThemedText";
import { ErrorState } from "@/components/ErrorState";
import { InterstitialAd } from "@/components/InterstitialAd";
import { Colors, Spacing, BorderRadius } from "@/constants/theme";
import { fetchGoodshortEpisode } from "@/lib/goodshort-api";
import { GOODSHORT_REFERER } from "@/constants/goodshort-api";
import { RootStackParamList } from "@/navigation/RootStackNavigator";
import { addWatchHistory } from "@/lib/storage";

type RoutePropType = RouteProp<RootStackParamList, "GoodshortWatch">;
type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

const EPISODES_PER_PAGE = 30;
const AD_INTERVAL = 6;

export default function GoodshortWatchScreen() {
  const insets = useSafeAreaInsets();
  const route = useRoute<RoutePropType>();
  const navigation = useNavigation<NavigationProp>();
  const { bookId, episodeNumber: initialEpisode, title, totalEpisodes } = route.params;

  const [currentEpisode, setCurrentEpisode] = useState(initialEpisode);
  const [currentPage, setCurrentPage] = useState(Math.ceil(initialEpisode / EPISODES_PER_PAGE));
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showControls, setShowControls] = useState(true);
  const [screenDimensions, setScreenDimensions] = useState(() => Dimensions.get("window"));
  const controlsTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const [showInterstitialAd, setShowInterstitialAd] = useState(false);
  const [hasShownAdForEpisode, setHasShownAdForEpisode] = useState<Set<number>>(new Set());
  const [episodesWatched, setEpisodesWatched] = useState(0);
  const wasPlayingBeforeAdRef = useRef(false);

  const {
    data: episodeData,
    isLoading: episodeLoading,
    error: episodeError,
    refetch: refetchEpisode,
  } = useQuery({
    queryKey: ["goodshort", "episode", bookId, currentEpisode],
    queryFn: () => fetchGoodshortEpisode(bookId, currentEpisode),
    staleTime: 0,
    retry: 2,
  });

  const videoSource = useMemo(() => {
    if (!episodeData?.videoUrl) return null;
    return {
      uri: episodeData.videoUrl,
      headers: { Referer: GOODSHORT_REFERER },
    };
  }, [episodeData?.videoUrl]);

  const player = useVideoPlayer(videoSource, (p) => {
    p.loop = false;
    p.play();
  });

  const totalPages = Math.ceil((totalEpisodes || 1) / EPISODES_PER_PAGE);

  const currentPageEpisodes = useMemo(() => {
    const start = (currentPage - 1) * EPISODES_PER_PAGE;
    const end = Math.min(start + EPISODES_PER_PAGE, totalEpisodes || 0);
    return Array.from({ length: end - start }, (_, i) => start + i + 1);
  }, [currentPage, totalEpisodes]);

  useFocusEffect(
    useCallback(() => {
      const lock = async () => {
        if (Platform.OS !== "web") {
          try {
            await ScreenOrientation.lockAsync(ScreenOrientation.OrientationLock.PORTRAIT_UP);
          } catch {}
        }
      };
      lock();
      return () => {
        if (Platform.OS !== "web") {
          ScreenOrientation.lockAsync(ScreenOrientation.OrientationLock.PORTRAIT_UP).catch(() => {});
        }
      };
    }, [])
  );

  useFocusEffect(
    useCallback(() => {
      const onBackPress = () => {
        if (isFullscreen) {
          exitFullscreen();
          return true;
        }
        if (navigation.canGoBack()) {
          navigation.goBack();
          return true;
        }
        return true;
      };
      const subscription = BackHandler.addEventListener("hardwareBackPress", onBackPress);
      return () => subscription.remove();
    }, [isFullscreen, navigation])
  );

  useEffect(() => {
    if (Platform.OS !== "web") return;
    const pushState = () => {
      window.history.pushState({ watchScreen: true, episode: currentEpisode }, "");
    };
    const handlePopState = () => {
      if (isFullscreen) {
        exitFullscreen();
        pushState();
        return;
      }
      if (navigation.canGoBack()) navigation.goBack();
    };
    pushState();
    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, [isFullscreen, currentEpisode, navigation]);

  useEffect(() => {
    const subscription = Dimensions.addEventListener("change", ({ window }) => {
      setScreenDimensions(window);
    });
    return () => subscription.remove();
  }, []);

  useEffect(() => {
    if (episodeData?.videoUrl && !episodeLoading && !hasShownAdForEpisode.has(currentEpisode)) {
      setHasShownAdForEpisode((prev) => new Set(prev).add(currentEpisode));
      const newCount = episodesWatched + 1;
      setEpisodesWatched(newCount);
      if (newCount === 1 || newCount % AD_INTERVAL === 0) {
        wasPlayingBeforeAdRef.current = player?.playing || false;
        if (player?.playing) player.pause();
        setShowInterstitialAd(true);
      }
    }
  }, [episodeData?.videoUrl, episodeLoading, currentEpisode]);

  const currentEpisodeRef = useRef(currentEpisode);
  useEffect(() => {
    currentEpisodeRef.current = currentEpisode;
  }, [currentEpisode]);

  useEffect(() => {
    if (!player) return;
    const subscription = player.addListener("playToEnd", () => {
      const curr = currentEpisodeRef.current;
      const total = totalEpisodes || 0;
      if (curr < total) {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        setCurrentEpisode(curr + 1);
        setCurrentPage(Math.ceil((curr + 1) / EPISODES_PER_PAGE));
      }
    });
    return () => subscription.remove();
  }, [player, totalEpisodes]);

  useEffect(() => {
    if (player && episodeData?.videoUrl) {
      const timer = setTimeout(() => {
        player.play();
      }, 300);
      return () => clearTimeout(timer);
    }
  }, [player, episodeData?.videoUrl]);

  useEffect(() => {
    addWatchHistory({
      id: bookId,
      title,
      cover: "",
      platform: "goodshort",
      episode: currentEpisode,
    });
  }, [bookId, currentEpisode, title]);

  useEffect(() => {
    if (isFullscreen && showControls) {
      if (controlsTimeoutRef.current) clearTimeout(controlsTimeoutRef.current);
      controlsTimeoutRef.current = setTimeout(() => setShowControls(false), 4000);
    }
    return () => {
      if (controlsTimeoutRef.current) clearTimeout(controlsTimeoutRef.current);
    };
  }, [isFullscreen, showControls]);

  const handleAdClose = useCallback(() => {
    setShowInterstitialAd(false);
    if (player) player.play();
  }, [player]);

  const handleBack = useCallback(() => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    if (isFullscreen) {
      exitFullscreen();
    } else {
      navigation.goBack();
    }
  }, [isFullscreen, navigation]);

  const handlePreviousEpisode = useCallback(() => {
    if (currentEpisode > 1) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      const prev = currentEpisode - 1;
      setCurrentEpisode(prev);
      setCurrentPage(Math.ceil(prev / EPISODES_PER_PAGE));
    }
  }, [currentEpisode]);

  const handleNextEpisode = useCallback(() => {
    if (currentEpisode < (totalEpisodes || 0)) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      const next = currentEpisode + 1;
      setCurrentEpisode(next);
      setCurrentPage(Math.ceil(next / EPISODES_PER_PAGE));
    }
  }, [currentEpisode, totalEpisodes]);

  const handleEpisodePress = useCallback((ep: number) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setCurrentEpisode(ep);
    setCurrentPage(Math.ceil(ep / EPISODES_PER_PAGE));
  }, []);

  const enterFullscreen = useCallback(() => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setIsFullscreen(true);
    setShowControls(true);
    if (Platform.OS !== "web") StatusBar.setHidden(true, "fade");
  }, []);

  const exitFullscreen = useCallback(() => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setIsFullscreen(false);
    if (Platform.OS !== "web") StatusBar.setHidden(false, "fade");
  }, []);

  const toggleFullscreen = useCallback(() => {
    if (isFullscreen) exitFullscreen();
    else enterFullscreen();
  }, [isFullscreen]);

  const handleVideoPress = useCallback(() => {
    if (isFullscreen) setShowControls((prev) => !prev);
  }, [isFullscreen]);

  if (episodeError) {
    return (
      <View style={[styles.container, { paddingTop: insets.top }]}>
        <Pressable onPress={handleBack} style={styles.backButton}>
          <Feather name="arrow-left" size={24} color="#FFFFFF" />
        </Pressable>
        <ErrorState
          message="Gagal memuat video. Coba lagi nanti."
          onRetry={() => refetchEpisode()}
        />
      </View>
    );
  }

  const videoContainerStyle = isFullscreen
    ? [
        styles.videoContainer,
        {
          width: screenDimensions.width,
          height: screenDimensions.height,
          position: "absolute" as const,
          top: 0,
          left: 0,
          zIndex: 1000,
        },
      ]
    : styles.videoContainer;

  const videoStyle = isFullscreen
    ? { width: screenDimensions.width, height: screenDimensions.height }
    : styles.video;

  const hasPrev = currentEpisode > 1;
  const hasNext = currentEpisode < (totalEpisodes || 0);

  return (
    <View style={[styles.container, isFullscreen && styles.fullscreenRoot]}>
      <StatusBar barStyle="light-content" backgroundColor="#000000" hidden={isFullscreen} />

      {!isFullscreen ? (
        <View style={[styles.header, { paddingTop: insets.top }]}>
          <Pressable onPress={handleBack} style={styles.headerButton}>
            <Feather name="chevron-left" size={28} color="#FFFFFF" />
          </Pressable>
          <ThemedText style={styles.headerTitle} numberOfLines={1}>
            Kembali ke Detail
          </ThemedText>
          <View style={styles.headerButton} />
        </View>
      ) : null}

      <View style={videoContainerStyle}>
        {episodeLoading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color={Colors.dark.primary} />
            <ThemedText style={styles.loadingText}>Memuat video...</ThemedText>
          </View>
        ) : episodeData?.videoUrl && player ? (
          <Pressable
            onPress={handleVideoPress}
            style={[
              styles.videoWrapper,
              isFullscreen && { width: screenDimensions.width, height: screenDimensions.height },
            ]}
          >
            <VideoView
              player={player}
              style={videoStyle}
              contentFit="contain"
              nativeControls={true}
            />
          </Pressable>
        ) : (
          <View style={styles.loadingContainer}>
            <ThemedText style={styles.loadingText}>Video tidak tersedia</ThemedText>
          </View>
        )}

        {!isFullscreen && episodeData?.videoUrl && player && !episodeLoading ? (
          <Pressable onPress={toggleFullscreen} style={styles.fullscreenToggle}>
            <Feather name="maximize" size={20} color="#FFFFFF" />
          </Pressable>
        ) : null}

        {isFullscreen ? (
          <>
            <Pressable onPress={exitFullscreen} style={styles.exitButtonFixed}>
              <Feather name="x" size={28} color="#FFFFFF" />
            </Pressable>
            {showControls ? (
              <View style={[styles.fullscreenControls, { paddingTop: insets.top + Spacing.sm }]}>
                <View style={styles.controlsLeft}>
                  <Pressable onPress={exitFullscreen} style={styles.fullscreenButton}>
                    <Feather name="arrow-left" size={24} color="#FFFFFF" />
                  </Pressable>
                </View>
                <ThemedText style={styles.fullscreenTitle} numberOfLines={1}>
                  {title} - EP {currentEpisode}
                </ThemedText>
                <View style={styles.fullscreenRightControls}>
                  <Pressable
                    onPress={handlePreviousEpisode}
                    disabled={!hasPrev}
                    style={styles.fullscreenButton}
                  >
                    <Feather name="skip-back" size={22} color={hasPrev ? "#FFFFFF" : "rgba(255,255,255,0.4)"} />
                  </Pressable>
                  <Pressable
                    onPress={handleNextEpisode}
                    disabled={!hasNext}
                    style={styles.fullscreenButton}
                  >
                    <Feather name="skip-forward" size={22} color={hasNext ? "#FFFFFF" : "rgba(255,255,255,0.4)"} />
                  </Pressable>
                  <Pressable onPress={exitFullscreen} style={styles.fullscreenButton}>
                    <Feather name="minimize" size={22} color="#FFFFFF" />
                  </Pressable>
                </View>
              </View>
            ) : null}
          </>
        ) : null}
      </View>

      {!isFullscreen ? (
        <>
          <View style={styles.infoBar}>
            <View style={styles.titleContainer}>
              <ThemedText style={styles.dramaTitle} numberOfLines={1}>
                {title}
              </ThemedText>
              <ThemedText style={styles.episodeLabel}>EP {currentEpisode}</ThemedText>
            </View>
            <View style={styles.episodeNav}>
              <Pressable
                onPress={handlePreviousEpisode}
                disabled={!hasPrev}
                style={[styles.navArrowButton, !hasPrev && styles.navArrowDisabled]}
              >
                <Feather name="chevron-left" size={20} color="#FFFFFF" />
              </Pressable>
              <ThemedText style={styles.episodeCounter}>
                {currentEpisode} / {totalEpisodes || "?"}
              </ThemedText>
              <Pressable
                onPress={handleNextEpisode}
                disabled={!hasNext}
                style={[styles.navArrowButton, !hasNext && styles.navArrowDisabled]}
              >
                <Feather name="chevron-right" size={20} color="#FFFFFF" />
              </Pressable>
            </View>
          </View>

          <ScrollView
            style={styles.content}
            contentContainerStyle={{ paddingBottom: insets.bottom + Spacing.lg }}
            showsVerticalScrollIndicator={false}
          >
            <View style={styles.episodeSection}>
              <View style={styles.episodeSectionHeader}>
                <ThemedText style={styles.sectionTitle}>Daftar Episode</ThemedText>
                <ThemedText style={styles.totalEpisodes}>{totalEpisodes} Episode</ThemedText>
              </View>

              {totalPages > 1 ? (
                <View style={styles.paginationContainer}>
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
                  <ThemedText style={styles.pageInfo}>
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

              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.episodeScrollContent}
              >
                {currentPageEpisodes.map((ep) => (
                  <Pressable
                    key={ep}
                    style={[
                      styles.episodeBox,
                      ep === currentEpisode && styles.episodeBoxActive,
                    ]}
                    onPress={() => handleEpisodePress(ep)}
                  >
                    <ThemedText
                      style={[
                        styles.episodeBoxText,
                        ep === currentEpisode && styles.episodeBoxTextActive,
                      ]}
                    >
                      {ep}
                    </ThemedText>
                  </Pressable>
                ))}
              </ScrollView>
            </View>
          </ScrollView>
        </>
      ) : null}

      <InterstitialAd
        visible={showInterstitialAd && !episodeLoading && !!episodeData?.videoUrl}
        onClose={handleAdClose}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.dark.backgroundRoot,
  },
  fullscreenRoot: {
    backgroundColor: "#000000",
  },
  backButton: {
    width: 44,
    height: 44,
    justifyContent: "center",
    alignItems: "center",
    marginLeft: Spacing.md,
    marginTop: Spacing.md,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.md,
    backgroundColor: Colors.dark.backgroundRoot,
  },
  headerButton: {
    width: 44,
    height: 44,
    justifyContent: "center",
    alignItems: "center",
  },
  headerTitle: {
    flex: 1,
    fontSize: 16,
    fontWeight: "600",
    color: "#FFFFFF",
    textAlign: "center",
  },
  videoContainer: {
    width: "100%",
    aspectRatio: 16 / 9,
    backgroundColor: "#000000",
    position: "relative",
  },
  videoWrapper: {
    flex: 1,
  },
  video: {
    width: "100%",
    aspectRatio: 16 / 9,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    gap: Spacing.md,
  },
  loadingText: {
    fontSize: 14,
    color: Colors.dark.textSecondary,
  },
  fullscreenToggle: {
    position: "absolute",
    bottom: Spacing.md,
    right: Spacing.md,
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "rgba(0,0,0,0.6)",
    justifyContent: "center",
    alignItems: "center",
  },
  exitButtonFixed: {
    position: "absolute",
    top: 20,
    right: 20,
    width: 44,
    height: 44,
    justifyContent: "center",
    alignItems: "center",
    zIndex: 100,
  },
  fullscreenControls: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: Spacing.lg,
    paddingBottom: Spacing.md,
    backgroundColor: "rgba(0,0,0,0.4)",
  },
  controlsLeft: {
    flex: 1,
    alignItems: "flex-start",
  },
  fullscreenButton: {
    width: 44,
    height: 44,
    justifyContent: "center",
    alignItems: "center",
  },
  fullscreenTitle: {
    flex: 2,
    fontSize: 14,
    fontWeight: "600",
    color: "#FFFFFF",
    textAlign: "center",
  },
  fullscreenRightControls: {
    flex: 1,
    flexDirection: "row",
    justifyContent: "flex-end",
    alignItems: "center",
  },
  infoBar: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
    backgroundColor: Colors.dark.backgroundSecondary,
    borderBottomWidth: 1,
    borderBottomColor: Colors.dark.border,
  },
  titleContainer: {
    flex: 1,
    marginRight: Spacing.md,
  },
  dramaTitle: {
    fontSize: 14,
    fontWeight: "700",
    color: "#FFFFFF",
  },
  episodeLabel: {
    fontSize: 12,
    color: Colors.dark.textSecondary,
    marginTop: 2,
  },
  episodeNav: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.sm,
  },
  navArrowButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: Colors.dark.backgroundTertiary,
    justifyContent: "center",
    alignItems: "center",
  },
  navArrowDisabled: {
    opacity: 0.4,
  },
  episodeCounter: {
    fontSize: 13,
    color: Colors.dark.textSecondary,
    minWidth: 50,
    textAlign: "center",
  },
  content: {
    flex: 1,
  },
  episodeSection: {
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.lg,
  },
  episodeSectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: Spacing.md,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: "#FFFFFF",
  },
  totalEpisodes: {
    fontSize: 13,
    color: Colors.dark.textSecondary,
  },
  paginationContainer: {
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
  pageInfo: {
    fontSize: 13,
    color: Colors.dark.textSecondary,
  },
  episodeScrollContent: {
    gap: Spacing.sm,
    paddingVertical: Spacing.sm,
  },
  episodeBox: {
    width: 52,
    height: 40,
    backgroundColor: Colors.dark.backgroundSecondary,
    borderRadius: BorderRadius.md,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 1,
    borderColor: Colors.dark.border,
  },
  episodeBoxActive: {
    backgroundColor: Colors.dark.primary,
    borderColor: Colors.dark.primary,
  },
  episodeBoxText: {
    fontSize: 13,
    fontWeight: "600",
    color: Colors.dark.textSecondary,
  },
  episodeBoxTextActive: {
    color: "#FFFFFF",
    fontWeight: "700",
  },
});
