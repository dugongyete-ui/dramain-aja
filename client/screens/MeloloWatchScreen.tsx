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
import { fetchMeloloVideo, fetchMeloloDetail } from "@/lib/melolo-api";
import { RootStackParamList } from "@/navigation/RootStackNavigator";
import { addWatchHistory } from "@/lib/storage";

type RoutePropType = RouteProp<RootStackParamList, "MeloloWatch">;
type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

const EPISODES_PER_PAGE = 30;

export default function MeloloWatchScreen() {
  const insets = useSafeAreaInsets();
  const route = useRoute<RoutePropType>();
  const navigation = useNavigation<NavigationProp>();
  const { dramaId, videoId, episodeNumber, title } = route.params;
  const videoRef = useRef<any>(null);

  const initialEpisode = Math.max(1, episodeNumber || 1);
  const [currentEpisode, setCurrentEpisode] = useState(initialEpisode);
  const [currentVideoId, setCurrentVideoId] = useState(videoId);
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
    data: videoData,
    isLoading: videoLoading,
    error: videoError,
    refetch: refetchVideo,
  } = useQuery({
    queryKey: ["melolo", "video", currentVideoId],
    queryFn: () => fetchMeloloVideo(currentVideoId),
    staleTime: 0,
  });

  const { data: detailData } = useQuery({
    queryKey: ["melolo", "detail", dramaId],
    queryFn: () => fetchMeloloDetail(dramaId),
    staleTime: 5 * 60 * 1000,
  });

  const videoUrl = videoData?.url || videoData?.backup || null;
  const videos = detailData?.videos || [];
  const totalEpisodes = videos.length;
  const totalPages = Math.ceil(totalEpisodes / EPISODES_PER_PAGE);

  const currentEpisodePosition = useMemo(() => {
    return videos.findIndex(v => v.episode === currentEpisode);
  }, [videos, currentEpisode]);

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

      const subscription = BackHandler.addEventListener('hardwareBackPress', onBackPress);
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
    if (videoUrl && !videoLoading && !hasShownAdForEpisode.has(currentEpisode)) {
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
  }, [videoUrl, videoLoading, currentEpisode]);

  // Gunakan ref untuk track episode terkini (lebih stabil di native)
  const currentEpisodeRef = useRef(currentEpisode);
  const videosRef = useRef(videos);
  
  useEffect(() => {
    currentEpisodeRef.current = currentEpisode;
  }, [currentEpisode]);
  
  useEffect(() => {
    videosRef.current = videos;
  }, [videos]);

  useEffect(() => {
    if (!player) return;
    
    const subscription = player.addListener("playToEnd", () => {
      const videoList = videosRef.current;
      const currentEp = currentEpisodeRef.current;
      
      // Guard: pastikan data tersedia
      if (!videoList || videoList.length === 0) {
        console.log("Auto-next: Video data belum ready");
        return;
      }
      
      const currentPos = videoList.findIndex(v => v.episode === currentEp);
      
      // Guard: pastikan posisi valid
      if (currentPos < 0) {
        console.log("Auto-next: Posisi episode tidak ditemukan, current:", currentEp);
        return;
      }
      
      // Guard: pastikan bukan episode terakhir
      if (currentPos >= videoList.length - 1) {
        console.log("Auto-next: Sudah episode terakhir");
        return;
      }
      
      const nextVideo = videoList[currentPos + 1];
      console.log("Auto-next: Pindah dari EP", currentEp, "ke EP", nextVideo.episode);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      setCurrentEpisode(nextVideo.episode);
      setCurrentVideoId(nextVideo.vid);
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
    if (detailData) {
      addWatchHistory({
        id: dramaId,
        title: detailData.title || title,
        cover: detailData.cover || "",
        platform: "melolo",
        episode: currentEpisode,
      });
    }
  }, [dramaId, currentEpisode, detailData, title]);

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
    return videos.slice(startIndex, endIndex);
  }, [currentPage, totalEpisodes, videos]);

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
      const prevVideo = videos[currentEpisodePosition - 1];
      setCurrentEpisode(prevVideo.episode);
      setCurrentVideoId(prevVideo.vid);
    }
  }, [currentEpisodePosition, videos]);

  const handleNextEpisode = useCallback(() => {
    if (currentEpisodePosition < videos.length - 1) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      const nextVideo = videos[currentEpisodePosition + 1];
      setCurrentEpisode(nextVideo.episode);
      setCurrentVideoId(nextVideo.vid);
    }
  }, [currentEpisodePosition, videos]);

  const handleEpisodePress = useCallback((video: { vid: string; episode: number }) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setCurrentEpisode(video.episode);
    setCurrentVideoId(video.vid);
  }, []);

  const handlePrevPage = useCallback(() => {
    if (currentPage > 1) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      setCurrentPage(currentPage - 1);
    }
  }, [currentPage]);

  const handleNextPage = useCallback(() => {
    if (currentPage < totalPages) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      setCurrentPage(currentPage + 1);
    }
  }, [currentPage, totalPages]);

  const handlePageSelect = useCallback((page: number) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setCurrentPage(page);
  }, []);

  const enterFullscreen = useCallback(async () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setIsFullscreen(true);
    setShowControls(true);
    
    if (Platform.OS !== "web") {
      StatusBar.setHidden(true, "fade");
      try {
        await ScreenOrientation.lockAsync(ScreenOrientation.OrientationLock.PORTRAIT_UP);
      } catch (error) {
        console.log("Screen orientation error:", error);
      }
    }
  }, []);

  const exitFullscreen = useCallback(async () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setIsFullscreen(false);
    
    if (Platform.OS !== "web") {
      StatusBar.setHidden(false, "fade");
      try {
        await ScreenOrientation.lockAsync(ScreenOrientation.OrientationLock.PORTRAIT_UP);
      } catch (error) {
        console.log("Screen orientation error:", error);
      }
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
      setShowControls(prev => !prev);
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

  if (videoError) {
    return (
      <View style={[styles.container, { paddingTop: insets.top }]}>
        <Pressable onPress={handleBack} style={styles.backButton}>
          <Feather name="arrow-left" size={24} color="#FFFFFF" />
        </Pressable>
        <ErrorState
          message="Gagal memuat video. Coba lagi nanti."
          onRetry={() => refetchVideo()}
        />
      </View>
    );
  }

  const startEpPosition = (currentPage - 1) * EPISODES_PER_PAGE;
  const endEpPosition = Math.min(currentPage * EPISODES_PER_PAGE, totalEpisodes) - 1;
  const startEp = videos[startEpPosition]?.episode ?? 1;
  const endEp = videos[endEpPosition]?.episode ?? totalEpisodes;

  const videoContainerStyle = isFullscreen
    ? [styles.videoContainer, styles.fullscreenVideoContainer, { 
        width: screenDimensions.width, 
        height: screenDimensions.height,
        position: 'absolute' as const,
        top: 0,
        left: 0,
        zIndex: 1000,
      }]
    : styles.videoContainer;

  const videoStyle = isFullscreen 
    ? { width: screenDimensions.width, height: screenDimensions.height } 
    : styles.video;

  return (
    <View style={[styles.container, isFullscreen && styles.fullscreenRoot]}>
      <StatusBar 
        barStyle="light-content" 
        backgroundColor="#000000" 
        hidden={isFullscreen}
      />

      {!isFullscreen ? (
        <View style={[styles.header, { paddingTop: insets.top }]}>
          <Pressable onPress={handleBack} style={styles.headerButton}>
            <Feather name="chevron-left" size={28} color="#FFFFFF" />
          </Pressable>
          <ThemedText style={styles.headerTitle} numberOfLines={1}>Kembali ke Detail</ThemedText>
          <View style={styles.headerButton} />
        </View>
      ) : null}

      <View style={videoContainerStyle}>
        {videoLoading ? (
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
                height: screenDimensions.height 
              }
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
        
        {!isFullscreen && videoUrl && player && !videoLoading ? (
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
                    <Feather name="skip-back" size={22} color={currentEpisodePosition <= 0 ? "rgba(255,255,255,0.4)" : "#FFFFFF"} />
                  </Pressable>
                  <Pressable 
                    onPress={handleNextEpisode} 
                    disabled={currentEpisodePosition >= videos.length - 1}
                    style={styles.fullscreenButton}
                  >
                    <Feather name="skip-forward" size={22} color={currentEpisodePosition >= videos.length - 1 ? "rgba(255,255,255,0.4)" : "#FFFFFF"} />
                  </Pressable>
                  <Pressable onPress={exitFullscreen} style={styles.fullscreenButton}>
                    <Feather name="minimize" size={22} color="#FFFFFF" />
                  </Pressable>
                </View>
              </View>
            ) : null}
            
            <Pressable onPress={exitFullscreen} style={[styles.exitFullscreenFloating, { bottom: insets.bottom + Spacing.xl }]}>
              <Feather name="minimize-2" size={24} color="#FFFFFF" />
            </Pressable>
          </>
        ) : null}
      </View>

      {!isFullscreen ? (
        <>
          <View style={{ paddingHorizontal: Spacing.lg, paddingTop: Spacing.sm }}>
          </View>

          <View style={styles.infoBar}>
            <View style={styles.titleContainer}>
              <ThemedText style={styles.dramaTitle} numberOfLines={1}>{title}</ThemedText>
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
                disabled={currentEpisodePosition >= videos.length - 1}
                style={[styles.navArrowButton, currentEpisodePosition >= videos.length - 1 && styles.navArrowDisabled]}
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
                <>
                  <View style={styles.paginationContainer}>
                    <Pressable 
                      onPress={handlePrevPage} 
                      disabled={currentPage <= 1}
                      style={styles.pageArrow}
                    >
                      <Feather 
                        name="chevron-left" 
                        size={20} 
                        color={currentPage <= 1 ? "rgba(255,255,255,0.3)" : "#FFFFFF"} 
                      />
                    </Pressable>
                    
                    <View style={styles.pageNumbers}>
                      {Array.from({ length: totalPages }, (_, i) => i + 1).slice(
                        Math.max(0, currentPage - 3),
                        Math.min(totalPages, currentPage + 2)
                      ).map(page => (
                        <Pressable 
                          key={page}
                          onPress={() => handlePageSelect(page)}
                          style={[styles.pageButton, page === currentPage && styles.pageButtonActive]}
                        >
                          <ThemedText style={[styles.pageText, page === currentPage && styles.pageTextActive]}>
                            {page}
                          </ThemedText>
                        </Pressable>
                      ))}
                    </View>
                    
                    <Pressable 
                      onPress={handleNextPage}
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
                  
                  <ThemedText style={styles.pageRange}>
                    Episode {startEp} - {endEp}
                  </ThemedText>
                </>
              ) : null}

              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.episodeScrollContent}
              >
                {currentPageEpisodes.map((video) => (
                  <Pressable
                    key={video.vid}
                    style={[styles.episodeBox, video.episode === currentEpisode && styles.episodeBoxActive]}
                    onPress={() => handleEpisodePress(video)}
                  >
                    <ThemedText 
                      style={[styles.episodeBoxText, video.episode === currentEpisode && styles.episodeBoxTextActive]}
                    >
                      {video.episode}
                    </ThemedText>
                  </Pressable>
                ))}
              </ScrollView>
            </View>

            {detailData ? (
              <View style={styles.dramaInfoSection}>
                <ThemedText style={styles.sectionTitle}>Tentang Drama</ThemedText>
                <ThemedText style={styles.dramaDescription} numberOfLines={4}>
                  {detailData.intro || "Tidak ada deskripsi tersedia."}
                </ThemedText>
              </View>
            ) : null}
          </ScrollView>
        </>
      ) : null}

      <InterstitialAd
        visible={showInterstitialAd && !videoLoading && !!videoUrl}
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
    paddingBottom: Spacing.md,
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
    textAlign: "center",
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "600",
  },
  backButton: {
    padding: Spacing.md,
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
    gap: Spacing.md,
  },
  loadingText: {
    color: Colors.dark.textSecondary,
    fontSize: 14,
  },
  fullscreenToggle: {
    position: "absolute",
    bottom: Spacing.md,
    right: Spacing.md,
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "rgba(0,0,0,0.6)",
    justifyContent: "center",
    alignItems: "center",
  },
  exitButtonFixed: {
    position: "absolute",
    top: Spacing.xl,
    left: Spacing.lg,
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: "rgba(0,0,0,0.6)",
    justifyContent: "center",
    alignItems: "center",
    zIndex: 1001,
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
  exitFullscreenFloating: {
    position: "absolute",
    right: Spacing.xl,
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: "rgba(229, 9, 20, 0.9)",
    justifyContent: "center",
    alignItems: "center",
    zIndex: 1001,
  },
  infoBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: Colors.dark.border,
  },
  titleContainer: {
    flex: 1,
    gap: Spacing.xs,
  },
  dramaTitle: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "700",
  },
  episodeLabel: {
    color: Colors.dark.primary,
    fontSize: 13,
    fontWeight: "600",
  },
  episodeNav: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.sm,
  },
  navArrowButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: Colors.dark.backgroundSecondary,
    justifyContent: "center",
    alignItems: "center",
  },
  navArrowDisabled: {
    opacity: 0.4,
  },
  episodeCounter: {
    color: Colors.dark.textSecondary,
    fontSize: 13,
    fontWeight: "500",
    minWidth: 60,
    textAlign: "center",
  },
  content: {
    flex: 1,
  },
  episodeSection: {
    padding: Spacing.lg,
    gap: Spacing.md,
  },
  episodeSectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  sectionTitle: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "700",
  },
  totalEpisodes: {
    color: Colors.dark.textMuted,
    fontSize: 13,
  },
  paginationContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: Spacing.sm,
    marginTop: Spacing.sm,
  },
  pageArrow: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: Colors.dark.backgroundSecondary,
    justifyContent: "center",
    alignItems: "center",
  },
  pageNumbers: {
    flexDirection: "row",
    gap: Spacing.xs,
  },
  pageButton: {
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: Colors.dark.backgroundSecondary,
    justifyContent: "center",
    alignItems: "center",
  },
  pageButtonActive: {
    backgroundColor: Colors.dark.primary,
  },
  pageText: {
    color: Colors.dark.textSecondary,
    fontSize: 13,
    fontWeight: "600",
  },
  pageTextActive: {
    color: "#FFFFFF",
  },
  pageRange: {
    color: Colors.dark.textMuted,
    fontSize: 12,
    textAlign: "center",
  },
  episodeScrollContent: {
    gap: Spacing.sm,
    paddingVertical: Spacing.sm,
  },
  episodeBox: {
    width: 48,
    height: 48,
    borderRadius: BorderRadius.md,
    backgroundColor: Colors.dark.backgroundSecondary,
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
    color: Colors.dark.textSecondary,
    fontSize: 14,
    fontWeight: "600",
  },
  episodeBoxTextActive: {
    color: "#FFFFFF",
  },
  dramaInfoSection: {
    padding: Spacing.lg,
    gap: Spacing.md,
    borderTopWidth: 1,
    borderTopColor: Colors.dark.border,
  },
  dramaDescription: {
    color: Colors.dark.textSecondary,
    fontSize: 14,
    lineHeight: 20,
  },
});
