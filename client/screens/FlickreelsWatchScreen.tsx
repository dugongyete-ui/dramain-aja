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
import { fetchFlickreelsDramaDetail } from "@/lib/flickreels-api";
import { FlickreelsEpisode } from "@/constants/flickreels-api";
import { RootStackParamList } from "@/navigation/RootStackNavigator";
import { addWatchHistory } from "@/lib/storage";

type RoutePropType = RouteProp<RootStackParamList, "FlickreelsWatch">;
type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

const EPISODES_PER_PAGE = 30;

export default function FlickreelsWatchScreen() {
  const insets = useSafeAreaInsets();
  const route = useRoute<RoutePropType>();
  const navigation = useNavigation<NavigationProp>();
  const { dramaId, episodeNum, title } = route.params;
  const videoRef = useRef<any>(null);

  const [currentEpisode, setCurrentEpisode] = useState(episodeNum);
  const [currentPage, setCurrentPage] = useState(1);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showControls, setShowControls] = useState(true);
  const [screenDimensions, setScreenDimensions] = useState(() => Dimensions.get("window"));
  const controlsTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const [showInterstitialAd, setShowInterstitialAd] = useState(false);
  const [hasShownAdForEpisode, setHasShownAdForEpisode] = useState<Set<number>>(new Set());
  const [episodesWatched, setEpisodesWatched] = useState(0);
  const wasPlayingBeforeAdRef = useRef(false);
  const AD_INTERVAL = 6; // Tampilkan iklan setiap 6 episode

  const {
    data: dramaData,
    isLoading: dramaLoading,
    error: dramaError,
    refetch: refetchDrama,
  } = useQuery({
    queryKey: ["flickreels", "drama", dramaId],
    queryFn: () => fetchFlickreelsDramaDetail(dramaId),
    staleTime: 5 * 60 * 1000,
  });

  const episodes = dramaData?.list || [];
  const totalEpisodes = episodes.length;
  const totalPages = Math.ceil(totalEpisodes / EPISODES_PER_PAGE);

  const sortedEpisodes = useMemo(() => {
    return [...episodes].sort((a, b) => a.chapter_num - b.chapter_num);
  }, [episodes]);

  const episodeNumbers = useMemo(() => {
    return sortedEpisodes.map(ep => ep.chapter_num);
  }, [sortedEpisodes]);

  const currentEpisodePosition = useMemo(() => {
    const pos = episodeNumbers.indexOf(currentEpisode);
    // If episode not found by number, try to find closest episode
    if (pos === -1 && sortedEpisodes.length > 0) {
      // Try to find episode by chapter_num matching
      const directMatch = sortedEpisodes.findIndex(ep => ep.chapter_num === currentEpisode);
      if (directMatch !== -1) return directMatch;
      // Default to first episode if not found
      return 0;
    }
    return pos;
  }, [episodeNumbers, currentEpisode, sortedEpisodes]);

  const currentEpisodeData = sortedEpisodes[Math.max(0, currentEpisodePosition)];
  
  // Handle missing play_url - try to get from alternative sources or show error
  const videoUrl = useMemo(() => {
    if (!currentEpisodeData) return null;
    
    // Try play_url first
    if (currentEpisodeData.play_url && currentEpisodeData.play_url.trim() !== '') {
      return currentEpisodeData.play_url;
    }
    
    // Log warning for debugging
    console.warn(`Episode ${currentEpisode} has no play_url:`, currentEpisodeData);
    return null;
  }, [currentEpisodeData, currentEpisode]);

  const player = useVideoPlayer(videoUrl, (p) => {
    p.loop = false;
    p.play();
  });

  useFocusEffect(
    useCallback(() => {
      const lockOrientation = async () => {
        if (Platform.OS !== "web") {
          try {
            await ScreenOrientation.lockAsync(ScreenOrientation.OrientationLock.PORTRAIT_UP);
          } catch (error) {
            console.log("Failed to lock orientation:", error);
          }
        }
      };

      lockOrientation();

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
        // Jika tidak fullscreen, navigasi kembali ke halaman sebelumnya
        if (navigation.canGoBack()) {
          navigation.goBack();
          return true;
        }
        return true; // Tetap return true untuk mencegah keluar dari app
      };

      const subscription = BackHandler.addEventListener("hardwareBackPress", onBackPress);
      return () => subscription.remove();
    }, [isFullscreen, navigation])
  );

  // Handle browser back button/gesture for web - PERBAIKAN untuk gesture swipe back
  useEffect(() => {
    if (Platform.OS !== "web") return;
    
    const pushState = () => {
      window.history.pushState({ watchScreen: true, episode: currentEpisode }, "");
    };
    
    const handlePopState = (event: PopStateEvent) => {
      if (isFullscreen) {
        exitFullscreen();
        pushState();
        return;
      }
      if (navigation.canGoBack()) {
        navigation.goBack();
      }
    };
    
    pushState();
    window.addEventListener("popstate", handlePopState);
    
    return () => {
      window.removeEventListener("popstate", handlePopState);
    };
  }, [isFullscreen, currentEpisode, navigation]);

  useEffect(() => {
    const subscription = Dimensions.addEventListener("change", ({ window }) => {
      setScreenDimensions(window);
    });
    return () => subscription.remove();
  }, []);

  useEffect(() => {
    if (videoUrl && !dramaLoading && !hasShownAdForEpisode.has(currentEpisode)) {
      setHasShownAdForEpisode(prev => new Set(prev).add(currentEpisode));
      const newCount = episodesWatched + 1;
      setEpisodesWatched(newCount);
      
      // Tampilkan iklan di episode pertama dan setiap 6 episode setelahnya
      if (newCount === 1 || newCount % AD_INTERVAL === 0) {
        wasPlayingBeforeAdRef.current = player?.playing || false;
        if (player?.playing) {
          player.pause();
        }
        setShowInterstitialAd(true);
      }
    }
  }, [videoUrl, dramaLoading, currentEpisode]);

  // Gunakan ref untuk track episode terkini (lebih stabil di native)
  const currentEpisodeRef = useRef(currentEpisode);
  const episodeNumbersRef = useRef(episodeNumbers);
  
  useEffect(() => {
    currentEpisodeRef.current = currentEpisode;
  }, [currentEpisode]);
  
  useEffect(() => {
    episodeNumbersRef.current = episodeNumbers;
  }, [episodeNumbers]);

  useEffect(() => {
    if (!player) return;

    const subscription = player.addListener("playToEnd", () => {
      const epNumbers = episodeNumbersRef.current;
      const currentEp = currentEpisodeRef.current;
      
      // Guard: pastikan data tersedia
      if (!epNumbers || epNumbers.length === 0) {
        console.log("Auto-next: Episode data belum ready");
        return;
      }
      
      const currentPos = epNumbers.indexOf(currentEp);
      
      // Guard: pastikan posisi valid
      if (currentPos < 0) {
        console.log("Auto-next: Posisi episode tidak ditemukan, current:", currentEp);
        return;
      }
      
      // Guard: pastikan bukan episode terakhir
      if (currentPos >= epNumbers.length - 1) {
        console.log("Auto-next: Sudah episode terakhir");
        return;
      }
      
      const nextEpisode = epNumbers[currentPos + 1];
      console.log("Auto-next: Pindah dari EP", currentEp, "ke EP", nextEpisode);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      setCurrentEpisode(nextEpisode);
    });

    return () => subscription.remove();
  }, [player]);

  useEffect(() => {
    if (player && videoUrl) {
      const timer = setTimeout(() => {
        player.play();
      }, 300);
      return () => clearTimeout(timer);
    }
  }, [player, videoUrl]);

  useEffect(() => {
    if (dramaData) {
      addWatchHistory({
        id: String(dramaId),
        title: dramaData.title || title,
        cover: dramaData.cover || "",
        platform: "flickreels",
        episode: currentEpisode,
      });
    }
  }, [dramaId, currentEpisode, dramaData, title]);

  useEffect(() => {
    if (currentEpisodePosition >= 0) {
      const pageForEpisode = Math.ceil((currentEpisodePosition + 1) / EPISODES_PER_PAGE);
      setCurrentPage(pageForEpisode);
    }
  }, [currentEpisodePosition]);

  useEffect(() => {
    if (isFullscreen && showControls) {
      if (controlsTimeoutRef.current) {
        clearTimeout(controlsTimeoutRef.current);
      }
      controlsTimeoutRef.current = setTimeout(() => {
        setShowControls(false);
      }, 4000);
    }
    return () => {
      if (controlsTimeoutRef.current) {
        clearTimeout(controlsTimeoutRef.current);
      }
    };
  }, [isFullscreen, showControls]);

  const currentPageEpisodes = useMemo(() => {
    const startIndex = (currentPage - 1) * EPISODES_PER_PAGE;
    const endIndex = Math.min(startIndex + EPISODES_PER_PAGE, totalEpisodes);
    return sortedEpisodes.slice(startIndex, endIndex);
  }, [currentPage, totalEpisodes, sortedEpisodes]);

  const handleBack = useCallback(() => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    if (isFullscreen) {
      exitFullscreen();
    } else {
      navigation.goBack();
    }
  }, [isFullscreen, navigation]);

  const handlePreviousEpisode = useCallback(() => {
    if (currentEpisodePosition > 0) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      const prevEpisode = episodeNumbers[currentEpisodePosition - 1];
      setCurrentEpisode(prevEpisode);
    }
  }, [currentEpisodePosition, episodeNumbers]);

  const handleNextEpisode = useCallback(() => {
    if (currentEpisodePosition < episodeNumbers.length - 1) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      const nextEpisode = episodeNumbers[currentEpisodePosition + 1];
      setCurrentEpisode(nextEpisode);
    }
  }, [currentEpisodePosition, episodeNumbers]);

  const handleEpisodePress = useCallback((epNumber: number) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setCurrentEpisode(epNumber);
  }, []);

  const enterFullscreen = useCallback(async () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setIsFullscreen(true);
    setShowControls(true);

    if (Platform.OS !== "web") {
      StatusBar.setHidden(true, "fade");
    }
  }, []);

  const exitFullscreen = useCallback(async () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setIsFullscreen(false);

    if (Platform.OS !== "web") {
      StatusBar.setHidden(false, "fade");
    }
  }, []);

  const toggleFullscreen = useCallback(() => {
    if (isFullscreen) {
      exitFullscreen();
    } else {
      enterFullscreen();
    }
  }, [isFullscreen, enterFullscreen, exitFullscreen]);

  const handleVideoPress = useCallback(() => {
    if (isFullscreen) {
      setShowControls((prev) => !prev);
    }
  }, [isFullscreen]);

  const handleAdClose = useCallback(() => {
    setShowInterstitialAd(false);
    if (player && wasPlayingBeforeAdRef.current) {
      player.play();
    } else if (player) {
      player.play();
    }
  }, [player]);

  if (dramaError) {
    const errorMessage = dramaError instanceof Error
      ? dramaError.message
      : "Gagal memuat video. Coba lagi nanti.";

    return (
      <View style={[styles.container, { paddingTop: insets.top }]}>
        <Pressable onPress={handleBack} style={styles.backButton}>
          <Feather name="arrow-left" size={24} color="#FFFFFF" />
        </Pressable>
        <ErrorState
          message={errorMessage}
          onRetry={() => refetchDrama()}
        />
      </View>
    );
  }

  const videoContainerStyle = isFullscreen
    ? [
        styles.videoContainer,
        styles.fullscreenVideoContainer,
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
        {dramaLoading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color={Colors.dark.primary} />
            <ThemedText style={styles.loadingText}>Memuat video...</ThemedText>
          </View>
        ) : videoUrl && player ? (
          <Pressable
            onPress={handleVideoPress}
            style={[
              styles.videoWrapper,
              isFullscreen && {
                width: screenDimensions.width,
                height: screenDimensions.height,
              },
            ]}
          >
            <VideoView
              ref={videoRef}
              player={player}
              style={videoStyle}
              contentFit="contain"
              nativeControls={true}
            />
          </Pressable>
        ) : (
          <View style={styles.loadingContainer}>
            <Feather name="alert-circle" size={40} color={Colors.dark.textSecondary} />
            <ThemedText style={styles.loadingText}>
              {currentEpisodeData ? `Video Episode ${currentEpisode} tidak tersedia` : "Video tidak tersedia"}
            </ThemedText>
            {currentEpisodePosition < episodeNumbers.length - 1 ? (
              <Pressable onPress={handleNextEpisode} style={styles.tryNextButton}>
                <ThemedText style={styles.tryNextText}>Coba Episode Berikutnya</ThemedText>
              </Pressable>
            ) : null}
          </View>
        )}

        {!isFullscreen && videoUrl && player && !dramaLoading ? (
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
                    disabled={currentEpisodePosition <= 0}
                    style={styles.fullscreenButton}
                  >
                    <Feather
                      name="skip-back"
                      size={22}
                      color={currentEpisodePosition <= 0 ? "rgba(255,255,255,0.4)" : "#FFFFFF"}
                    />
                  </Pressable>
                  <Pressable
                    onPress={handleNextEpisode}
                    disabled={currentEpisodePosition >= episodeNumbers.length - 1}
                    style={styles.fullscreenButton}
                  >
                    <Feather
                      name="skip-forward"
                      size={22}
                      color={currentEpisodePosition >= episodeNumbers.length - 1 ? "rgba(255,255,255,0.4)" : "#FFFFFF"}
                    />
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
          <View style={{ paddingHorizontal: Spacing.lg, paddingTop: Spacing.sm }}>
          </View>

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
                disabled={currentEpisodePosition <= 0}
                style={[styles.navArrowButton, currentEpisodePosition <= 0 && styles.navArrowDisabled]}
              >
                <Feather name="chevron-left" size={20} color="#FFFFFF" />
              </Pressable>
              <ThemedText style={styles.episodeCounter}>
                {currentEpisodePosition + 1} / {totalEpisodes || "?"}
              </ThemedText>
              <Pressable
                onPress={handleNextEpisode}
                disabled={currentEpisodePosition >= episodeNumbers.length - 1}
                style={[styles.navArrowButton, currentEpisodePosition >= episodeNumbers.length - 1 && styles.navArrowDisabled]}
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
                {currentPageEpisodes.map((episode) => (
                  <Pressable
                    key={episode.chapter_id}
                    style={[
                      styles.episodeBox,
                      episode.chapter_num === currentEpisode && styles.episodeBoxActive,
                    ]}
                    onPress={() => handleEpisodePress(episode.chapter_num)}
                  >
                    <ThemedText
                      style={[
                        styles.episodeBoxText,
                        episode.chapter_num === currentEpisode && styles.episodeBoxTextActive,
                      ]}
                    >
                      {episode.chapter_num}
                    </ThemedText>
                  </Pressable>
                ))}
              </ScrollView>
            </View>
          </ScrollView>
        </>
      ) : null}

      <InterstitialAd
        visible={showInterstitialAd && !dramaLoading && !!videoUrl}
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
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: Spacing.sm,
    paddingBottom: Spacing.sm,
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
    color: Colors.dark.text,
    textAlign: "center",
  },
  backButton: {
    position: "absolute",
    top: 16,
    left: 16,
    zIndex: 10,
    padding: Spacing.sm,
    borderRadius: BorderRadius.full,
    backgroundColor: "rgba(0,0,0,0.5)",
  },
  videoContainer: {
    width: "100%",
    aspectRatio: 16 / 9,
    backgroundColor: "#000000",
    justifyContent: "center",
    alignItems: "center",
  },
  fullscreenVideoContainer: {
    aspectRatio: undefined,
  },
  videoWrapper: {
    width: "100%",
    height: "100%",
  },
  video: {
    width: "100%",
    height: "100%",
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#000000",
  },
  loadingText: {
    marginTop: Spacing.md,
    fontSize: 14,
    color: Colors.dark.textSecondary,
    textAlign: "center",
  },
  tryNextButton: {
    marginTop: Spacing.lg,
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.sm,
    backgroundColor: Colors.dark.primary,
    borderRadius: BorderRadius.md,
  },
  tryNextText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#FFFFFF",
  },
  fullscreenToggle: {
    position: "absolute",
    bottom: Spacing.md,
    right: Spacing.md,
    padding: Spacing.sm,
    borderRadius: BorderRadius.full,
    backgroundColor: "rgba(0,0,0,0.6)",
  },
  exitButtonFixed: {
    position: "absolute",
    top: 16,
    right: 16,
    zIndex: 1001,
    padding: Spacing.sm,
    borderRadius: BorderRadius.full,
    backgroundColor: "rgba(0,0,0,0.6)",
  },
  fullscreenControls: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: Spacing.md,
    backgroundColor: "rgba(0,0,0,0.5)",
  },
  controlsLeft: {
    flexDirection: "row",
    alignItems: "center",
  },
  fullscreenButton: {
    padding: Spacing.sm,
  },
  fullscreenTitle: {
    flex: 1,
    fontSize: 16,
    fontWeight: "600",
    color: "#FFFFFF",
    textAlign: "center",
    marginHorizontal: Spacing.md,
  },
  fullscreenRightControls: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.xs,
  },
  infoBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
    backgroundColor: Colors.dark.backgroundSecondary,
  },
  titleContainer: {
    flex: 1,
    marginRight: Spacing.md,
  },
  dramaTitle: {
    fontSize: 16,
    fontWeight: "bold",
    color: Colors.dark.text,
  },
  episodeLabel: {
    fontSize: 13,
    color: Colors.dark.primary,
    marginTop: 2,
  },
  episodeNav: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.xs,
  },
  navArrowButton: {
    padding: Spacing.xs,
    borderRadius: BorderRadius.sm,
    backgroundColor: "rgba(255,255,255,0.1)",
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
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.md,
  },
  episodeSection: {
    marginBottom: Spacing.xl,
  },
  episodeSectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: Spacing.md,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: Colors.dark.text,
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
    padding: Spacing.xs,
  },
  pageInfo: {
    fontSize: 13,
    color: Colors.dark.textSecondary,
  },
  episodeScrollContent: {
    gap: Spacing.sm,
  },
  episodeBox: {
    width: 50,
    height: 50,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: Colors.dark.backgroundSecondary,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    borderColor: "transparent",
  },
  episodeBoxActive: {
    backgroundColor: Colors.dark.primary,
    borderColor: Colors.dark.primary,
  },
  episodeBoxText: {
    fontSize: 14,
    fontWeight: "600",
    color: Colors.dark.textSecondary,
  },
  episodeBoxTextActive: {
    color: "#FFFFFF",
  },
});
