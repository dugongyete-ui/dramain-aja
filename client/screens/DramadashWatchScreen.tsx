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
import { fetchDramadashPlay, fetchDramadashEpisodes, fetchDramadashDramaDetail } from "@/lib/dramadash-api";
import { RootStackParamList } from "@/navigation/RootStackNavigator";
import { addWatchHistory } from "@/lib/storage";

type RoutePropType = RouteProp<RootStackParamList, "DramadashWatch">;
type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

const EPISODES_PER_PAGE = 30;

export default function DramadashWatchScreen() {
  const insets = useSafeAreaInsets();
  const route = useRoute<RoutePropType>();
  const navigation = useNavigation<NavigationProp>();
  const { dramaId, episodeNumber, title, totalEpisodes: paramTotalEpisodes } = route.params;
  const videoRef = useRef<any>(null);

  const [currentEpisode, setCurrentEpisode] = useState(episodeNumber);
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
    data: playData,
    isLoading: playLoading,
    error: playError,
    refetch: refetchPlay,
  } = useQuery({
    queryKey: ["dramadash", "play", dramaId, currentEpisode],
    queryFn: () => fetchDramadashPlay(dramaId, currentEpisode),
    staleTime: 0,
  });

  const { data: episodesData } = useQuery({
    queryKey: ["dramadash", "episodes", dramaId],
    queryFn: () => fetchDramadashEpisodes(dramaId),
    staleTime: 5 * 60 * 1000,
  });

  const { data: dramaData } = useQuery({
    queryKey: ["dramadash", "detail", dramaId],
    queryFn: () => fetchDramadashDramaDetail(dramaId),
    staleTime: 5 * 60 * 1000,
  });

  const videoUrl = playData?.videoUrl || null;
  const episodes = episodesData?.episodes || [];
  const totalEpisodes = episodes.length || paramTotalEpisodes || 0;
  const totalPages = Math.ceil(totalEpisodes / EPISODES_PER_PAGE);

  const sortedEpisodes = useMemo(() => {
    return [...episodes].sort((a, b) => a.episodeNumber - b.episodeNumber);
  }, [episodes]);

  const episodeNumbers = useMemo(() => {
    return sortedEpisodes.map(ep => ep.episodeNumber);
  }, [sortedEpisodes]);

  const currentEpisodePosition = useMemo(() => {
    return episodeNumbers.indexOf(currentEpisode);
  }, [episodeNumbers, currentEpisode]);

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
    if (videoUrl && !playLoading && !hasShownAdForEpisode.has(currentEpisode)) {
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
  }, [videoUrl, playLoading, currentEpisode]);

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
        title: dramaData.name || title,
        cover: dramaData.poster || "",
        platform: "dramadash",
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

  if (playError) {
    const errorMessage = playError instanceof Error
      ? playError.message
      : "Gagal memuat video. Coba lagi nanti.";

    return (
      <View style={[styles.container, { paddingTop: insets.top }]}>
        <Pressable onPress={handleBack} style={styles.backButton}>
          <Feather name="arrow-left" size={24} color="#FFFFFF" />
        </Pressable>
        <ErrorState
          message={errorMessage}
          onRetry={() => refetchPlay()}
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
        {playLoading ? (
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
            <ThemedText style={styles.loadingText}>Video tidak tersedia</ThemedText>
          </View>
        )}

        {!isFullscreen && videoUrl && player && !playLoading ? (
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
                    key={episode.id}
                    style={[
                      styles.episodeBox,
                      episode.episodeNumber === currentEpisode && styles.episodeBoxActive,
                    ]}
                    onPress={() => handleEpisodePress(episode.episodeNumber)}
                  >
                    <ThemedText
                      style={[
                        styles.episodeBoxText,
                        episode.episodeNumber === currentEpisode && styles.episodeBoxTextActive,
                      ]}
                    >
                      {episode.episodeNumber}
                    </ThemedText>
                  </Pressable>
                ))}
              </ScrollView>
            </View>

            {dramaData ? (
              <View style={styles.dramaInfoSection}>
                <ThemedText style={styles.sectionTitle}>Tentang Drama</ThemedText>
                <ThemedText style={styles.dramaDescription} numberOfLines={4}>
                  {dramaData.description || "Tidak ada deskripsi tersedia."}
                </ThemedText>
              </View>
            ) : null}
          </ScrollView>
        </>
      ) : null}

      <InterstitialAd
        visible={showInterstitialAd && !playLoading && !!videoUrl}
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
  videoContainer: {
    width: "100%",
    aspectRatio: 16 / 9,
    backgroundColor: "#000000",
    overflow: "hidden",
    position: "relative",
  },
  fullscreenVideoContainer: {
    flex: 1,
    aspectRatio: undefined,
    width: "100%",
    height: "100%",
  },
  videoWrapper: {
    flex: 1,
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
  },
  loadingText: {
    marginTop: Spacing.md,
    fontSize: 14,
    color: Colors.dark.textSecondary,
  },
  fullscreenToggle: {
    position: "absolute",
    bottom: Spacing.md,
    right: Spacing.md,
    width: 40,
    height: 40,
    borderRadius: BorderRadius.full,
    backgroundColor: "rgba(0,0,0,0.6)",
    justifyContent: "center",
    alignItems: "center",
  },
  exitButtonFixed: {
    position: "absolute",
    top: 50,
    left: Spacing.lg,
    width: 44,
    height: 44,
    borderRadius: BorderRadius.full,
    backgroundColor: "rgba(0,0,0,0.6)",
    justifyContent: "center",
    alignItems: "center",
    zIndex: 101,
  },
  fullscreenControls: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
    backgroundColor: "rgba(0,0,0,0.6)",
    zIndex: 100,
  },
  controlsLeft: {
    flexDirection: "row",
    alignItems: "center",
  },
  fullscreenButton: {
    width: 44,
    height: 44,
    justifyContent: "center",
    alignItems: "center",
  },
  fullscreenTitle: {
    flex: 1,
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "600",
    textAlign: "center",
    marginHorizontal: Spacing.md,
  },
  fullscreenRightControls: {
    flexDirection: "row",
    alignItems: "center",
  },
  infoBar: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
    backgroundColor: Colors.dark.backgroundSecondary,
  },
  titleContainer: {
    flex: 1,
  },
  dramaTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: "#FFFFFF",
  },
  episodeLabel: {
    fontSize: 14,
    color: Colors.dark.primary,
    marginTop: 2,
  },
  episodeNav: {
    flexDirection: "row",
    alignItems: "center",
  },
  navArrowButton: {
    width: 36,
    height: 36,
    justifyContent: "center",
    alignItems: "center",
  },
  navArrowDisabled: {
    opacity: 0.4,
  },
  episodeCounter: {
    fontSize: 14,
    color: Colors.dark.textSecondary,
    marginHorizontal: Spacing.sm,
  },
  content: {
    flex: 1,
  },
  episodeSection: {
    padding: Spacing.lg,
  },
  episodeSectionHeader: {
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
  totalEpisodes: {
    fontSize: 14,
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
    fontSize: 14,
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
  },
  episodeBoxActive: {
    backgroundColor: Colors.dark.primary,
  },
  episodeBoxText: {
    fontSize: 14,
    fontWeight: "600",
    color: Colors.dark.textSecondary,
  },
  episodeBoxTextActive: {
    color: "#FFFFFF",
  },
  dramaInfoSection: {
    paddingHorizontal: Spacing.lg,
    marginTop: Spacing.md,
  },
  dramaDescription: {
    fontSize: 14,
    color: Colors.dark.textSecondary,
    lineHeight: 22,
    marginTop: Spacing.sm,
  },
});
