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
import { fetchStreamInfo, fetchEpisodes, fetchDramaDetail } from "@/lib/api";
import { RootStackParamList } from "@/navigation/RootStackNavigator";
import { addWatchHistory } from "@/lib/storage";

type RoutePropType = RouteProp<RootStackParamList, "Watch">;
type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

const EPISODES_PER_PAGE = 30;

export default function WatchScreen() {
  const insets = useSafeAreaInsets();
  const route = useRoute<RoutePropType>();
  const navigation = useNavigation<NavigationProp>();
  const { dramaKey, episodeNumber, title } = route.params;
  const videoRef = useRef<any>(null);

  // PERBAIKAN: Pastikan episode dimulai dari nilai yang benar (minimal 1)
  const initialEpisode = Math.max(1, episodeNumber || 1);
  const [currentEpisode, setCurrentEpisode] = useState(initialEpisode);
  const [currentPage, setCurrentPage] = useState(1);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showControls, setShowControls] = useState(true);
  const [screenDimensions, setScreenDimensions] = useState(() => Dimensions.get("window"));
  const controlsTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const [showInterstitialAd, setShowInterstitialAd] = useState(false);
  const [hasShownAdForEpisode, setHasShownAdForEpisode] = useState<Set<number>>(new Set());
  const [episodesWatched, setEpisodesWatched] = useState(0);
  const AD_INTERVAL = 6; // Tampilkan iklan setiap 6 episode

  const {
    data: streamData,
    isLoading: playLoading,
    error: playError,
    refetch: refetchPlay,
  } = useQuery({
    queryKey: ["stream", dramaKey, currentEpisode],
    queryFn: () => fetchStreamInfo(dramaKey, currentEpisode),
    staleTime: 0,
  });

  const { data: episodesData } = useQuery({
    queryKey: ["episodes", dramaKey],
    queryFn: () => fetchEpisodes(dramaKey),
    staleTime: 5 * 60 * 1000,
  });

  const { data: dramaData } = useQuery({
    queryKey: ["drama", dramaKey],
    queryFn: () => fetchDramaDetail(dramaKey),
    staleTime: 5 * 60 * 1000,
  });

  const videoUrl = streamData?.data?.m3u8 || streamData?.data?.proxy || null;
  const episodes = episodesData?.data?.items || [];
  // PERBAIKAN: Urutkan episode berdasarkan index dan gunakan index yang benar
  const sortedEpisodes = useMemo(() => {
    return [...episodes].sort((a, b) => a.index - b.index);
  }, [episodes]);
  const totalEpisodes = sortedEpisodes.length;
  const totalPages = Math.ceil(totalEpisodes / EPISODES_PER_PAGE);
  
  // PERBAIKAN: Dapatkan episode index yang valid (bukan posisi array)
  const episodeIndices = useMemo(() => {
    return sortedEpisodes.map(ep => ep.index);
  }, [sortedEpisodes]);
  
  // PERBAIKAN: Cari posisi current episode dalam array sorted
  const currentEpisodePosition = useMemo(() => {
    return episodeIndices.indexOf(currentEpisode);
  }, [episodeIndices, currentEpisode]);

  const player = useVideoPlayer(videoUrl, (p) => {
    p.loop = false;
    if (!showInterstitialAd) {
      p.play();
    }
  });

  useEffect(() => {
    if (videoUrl && !playLoading && !hasShownAdForEpisode.has(currentEpisode)) {
      setHasShownAdForEpisode(prev => new Set(prev).add(currentEpisode));
      const newCount = episodesWatched + 1;
      setEpisodesWatched(newCount);
      
      // Tampilkan iklan di episode pertama dan setiap 6 episode setelahnya
      if (newCount === 1 || newCount % AD_INTERVAL === 0) {
        if (player) {
          player.pause();
        }
        setShowInterstitialAd(true);
      }
    }
  }, [videoUrl, playLoading, currentEpisode]);

  const handleAdClose = useCallback(() => {
    setShowInterstitialAd(false);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    if (player && videoUrl) {
      player.play();
    }
  }, [player, videoUrl]);

  // PERBAIKAN: Lock orientasi saat screen mount dan focus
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
        // Cleanup: pastikan orientasi portrait saat keluar
        if (Platform.OS !== "web") {
          ScreenOrientation.lockAsync(ScreenOrientation.OrientationLock.PORTRAIT_UP).catch(() => {});
        }
      };
    }, [])
  );

  // Handle Android back button - PERBAIKAN: Selalu tangani back button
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
    
    // Push dummy state saat masuk ke WatchScreen
    const pushState = () => {
      window.history.pushState({ watchScreen: true, episode: currentEpisode }, "");
    };
    
    const handlePopState = (event: PopStateEvent) => {
      // Jika dalam fullscreen, keluar dari fullscreen dan push state lagi
      if (isFullscreen) {
        exitFullscreen();
        pushState();
        return;
      }
      // Jika tidak fullscreen, biarkan React Navigation menangani
      // Tapi push state lagi jika masih di WatchScreen untuk mencegah keluar total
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

  // Gunakan ref untuk track episode terkini (lebih stabil di native)
  const currentEpisodeRef = useRef(currentEpisode);
  const episodeIndicesRef = useRef(episodeIndices);
  
  // Update ref setiap kali state berubah
  useEffect(() => {
    currentEpisodeRef.current = currentEpisode;
  }, [currentEpisode]);
  
  useEffect(() => {
    episodeIndicesRef.current = episodeIndices;
  }, [episodeIndices]);

  // PERBAIKAN: Auto-next menggunakan ref untuk konsistensi di native
  useEffect(() => {
    if (!player) return;
    
    const subscription = player.addListener("playToEnd", () => {
      const indices = episodeIndicesRef.current;
      const currentEp = currentEpisodeRef.current;
      
      // Guard: pastikan data tersedia
      if (!indices || indices.length === 0) {
        console.log("Auto-next: Episode data belum ready");
        return;
      }
      
      const currentPos = indices.indexOf(currentEp);
      
      // Guard: pastikan posisi valid
      if (currentPos < 0) {
        console.log("Auto-next: Posisi episode tidak ditemukan, current:", currentEp);
        return;
      }
      
      // Guard: pastikan bukan episode terakhir
      if (currentPos >= indices.length - 1) {
        console.log("Auto-next: Sudah episode terakhir");
        return;
      }
      
      const nextEpisodeIndex = indices[currentPos + 1];
      console.log("Auto-next: Pindah dari EP", currentEp, "ke EP", nextEpisodeIndex);
      
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      setCurrentEpisode(nextEpisodeIndex);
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
    if (dramaData?.data) {
      addWatchHistory({
        id: dramaKey,
        title: dramaData.data.title || title,
        cover: dramaData.data.cover || "",
        platform: "freereels",
        episode: currentEpisode,
      });
    }
  }, [dramaKey, currentEpisode, dramaData]);

  // PERBAIKAN: Update page berdasarkan posisi episode, bukan nilai index
  useEffect(() => {
    if (currentEpisodePosition >= 0) {
      const pageForEpisode = Math.ceil((currentEpisodePosition + 1) / EPISODES_PER_PAGE);
      setCurrentPage(pageForEpisode);
    }
  }, [currentEpisodePosition]);

  // Auto-hide controls setelah 4 detik (lebih lama)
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

  // PERBAIKAN: Gunakan episode index dari sorted array, bukan nomor urut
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

  // PERBAIKAN: Navigasi ke episode sebelumnya berdasarkan posisi di array, bukan decrement
  const handlePreviousEpisode = useCallback(() => {
    if (currentEpisodePosition > 0) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      const prevEpisodeIndex = episodeIndices[currentEpisodePosition - 1];
      setCurrentEpisode(prevEpisodeIndex);
    }
  }, [currentEpisodePosition, episodeIndices]);

  // PERBAIKAN: Navigasi ke episode selanjutnya berdasarkan posisi di array
  const handleNextEpisode = useCallback(() => {
    if (currentEpisodePosition < episodeIndices.length - 1) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      const nextEpisodeIndex = episodeIndices[currentEpisodePosition + 1];
      setCurrentEpisode(nextEpisodeIndex);
    }
  }, [currentEpisodePosition, episodeIndices]);

  const handleEpisodePress = useCallback((epNumber: number) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setCurrentEpisode(epNumber);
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
      // Tetap portrait saat fullscreen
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

  if (playError) {
    return (
      <View style={[styles.container, { paddingTop: insets.top }]}>
        <Pressable onPress={handleBack} style={styles.backButton}>
          <Feather name="arrow-left" size={24} color="#FFFFFF" />
        </Pressable>
        <ErrorState
          message="Gagal memuat video. Coba lagi nanti."
          onRetry={() => refetchPlay()}
        />
      </View>
    );
  }

  // PERBAIKAN: Hitung range episode berdasarkan posisi, tampilkan index episode yang benar
  const startEpPosition = (currentPage - 1) * EPISODES_PER_PAGE;
  const endEpPosition = Math.min(currentPage * EPISODES_PER_PAGE, totalEpisodes) - 1;
  const startEp = sortedEpisodes[startEpPosition]?.index ?? 1;
  const endEp = sortedEpisodes[endEpPosition]?.index ?? totalEpisodes;

  // PERBAIKAN: Gunakan dimensi layar eksplisit untuk fullscreen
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
        
        {/* Tombol fullscreen (mode normal) */}
        {!isFullscreen && videoUrl && player && !playLoading ? (
          <Pressable onPress={toggleFullscreen} style={styles.fullscreenToggle}>
            <Feather name="maximize" size={20} color="#FFFFFF" />
          </Pressable>
        ) : null}

        {/* PERBAIKAN: Tombol keluar fullscreen yang SELALU visible */}
        {isFullscreen ? (
          <>
            {/* Tombol exit di pojok kiri atas - SELALU visible */}
            <Pressable onPress={exitFullscreen} style={styles.exitButtonFixed}>
              <Feather name="x" size={28} color="#FFFFFF" />
            </Pressable>

            {/* Controls bar yang bisa di-hide */}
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
                    disabled={currentEpisodePosition >= episodeIndices.length - 1}
                    style={styles.fullscreenButton}
                  >
                    <Feather name="skip-forward" size={22} color={currentEpisodePosition >= episodeIndices.length - 1 ? "rgba(255,255,255,0.4)" : "#FFFFFF"} />
                  </Pressable>
                  <Pressable onPress={exitFullscreen} style={styles.fullscreenButton}>
                    <Feather name="minimize" size={22} color="#FFFFFF" />
                  </Pressable>
                </View>
              </View>
            ) : null}
            
            {/* Tombol exit floating di pojok kanan bawah - SELALU visible */}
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
                disabled={currentEpisodePosition >= episodeIndices.length - 1}
                style={[styles.navArrowButton, currentEpisodePosition >= episodeIndices.length - 1 && styles.navArrowDisabled]}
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
                {currentPageEpisodes.map((episode) => (
                  <Pressable
                    key={episode.index}
                    style={[styles.episodeBox, episode.index === currentEpisode && styles.episodeBoxActive]}
                    onPress={() => handleEpisodePress(episode.index)}
                  >
                    <ThemedText 
                      style={[styles.episodeBoxText, episode.index === currentEpisode && styles.episodeBoxTextActive]}
                    >
                      {episode.index}
                    </ThemedText>
                  </Pressable>
                ))}
              </ScrollView>
            </View>

            {dramaData?.data ? (
              <View style={styles.dramaInfoSection}>
                <ThemedText style={styles.sectionTitle}>Tentang Drama</ThemedText>
                <ThemedText style={styles.dramaDescription} numberOfLines={4}>
                  {dramaData.data.description || "Tidak ada deskripsi tersedia."}
                </ThemedText>
                {dramaData.data.series_tag && dramaData.data.series_tag.length > 0 ? (
                  <View style={styles.tagsContainer}>
                    {dramaData.data.series_tag.slice(0, 5).map((tag, index) => (
                      <View key={index} style={styles.tag}>
                        <ThemedText style={styles.tagText}>{tag}</ThemedText>
                      </View>
                    ))}
                  </View>
                ) : null}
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

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get("window");

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.dark.backgroundRoot,
  },
  fullscreenRoot: {
    backgroundColor: "#000000",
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
  fullscreenVideo: {
    width: "100%",
    height: "100%",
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
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: Spacing.sm,
    paddingBottom: Spacing.sm,
    backgroundColor: "#000000",
  },
  headerButton: {
    width: 44,
    height: 44,
    justifyContent: "center",
    alignItems: "center",
  },
  headerTitle: {
    flex: 1,
    color: Colors.dark.textSecondary,
    fontSize: 14,
  },
  backButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "center",
    alignItems: "center",
    position: "absolute",
    top: Spacing.lg,
    left: Spacing.lg,
    zIndex: 10,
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
    zIndex: 10,
  },
  // PERBAIKAN: Tombol exit yang SELALU visible di pojok kiri atas
  exitButtonFixed: {
    position: "absolute",
    top: Spacing.xl + 10,
    left: Spacing.lg,
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: "rgba(0,0,0,0.8)",
    justifyContent: "center",
    alignItems: "center",
    zIndex: 999,
    borderWidth: 2,
    borderColor: "rgba(255,255,255,0.4)",
  },
  exitFullscreenFloating: {
    position: "absolute",
    right: Spacing.xl,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: "rgba(0,0,0,0.8)",
    justifyContent: "center",
    alignItems: "center",
    zIndex: 999,
    borderWidth: 2,
    borderColor: "rgba(255,255,255,0.4)",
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
    marginRight: Spacing.md,
  },
  dramaTitle: {
    color: Colors.dark.primary,
    fontSize: 16,
    fontWeight: "600",
  },
  episodeLabel: {
    color: Colors.dark.textSecondary,
    fontSize: 13,
    marginTop: 2,
  },
  episodeNav: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.xs,
  },
  navArrowButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: Colors.dark.backgroundSecondary,
    justifyContent: "center",
    alignItems: "center",
  },
  navArrowDisabled: {
    opacity: 0.5,
  },
  episodeCounter: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "500",
    minWidth: 60,
    textAlign: "center",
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
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "600",
  },
  totalEpisodes: {
    color: Colors.dark.textSecondary,
    fontSize: 14,
  },
  paginationContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: Spacing.md,
    gap: Spacing.sm,
  },
  pageArrow: {
    width: 32,
    height: 32,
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
    borderRadius: 16,
    backgroundColor: Colors.dark.backgroundSecondary,
    justifyContent: "center",
    alignItems: "center",
  },
  pageButtonActive: {
    backgroundColor: Colors.dark.primary,
  },
  pageText: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "500",
  },
  pageTextActive: {
    color: "#FFFFFF",
  },
  pageRange: {
    color: Colors.dark.textSecondary,
    fontSize: 13,
    textAlign: "center",
    marginBottom: Spacing.lg,
  },
  episodeGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: Spacing.sm,
  },
  episodeScrollContent: {
    gap: Spacing.sm,
    paddingRight: Spacing.lg,
  },
  episodeBox: {
    width: 60,
    height: 44,
    borderRadius: BorderRadius.md,
    backgroundColor: Colors.dark.backgroundSecondary,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "transparent",
  },
  episodeBoxActive: {
    backgroundColor: "rgba(229,9,20,0.2)",
    borderColor: Colors.dark.primary,
  },
  episodeBoxText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "600",
  },
  episodeBoxTextActive: {
    color: Colors.dark.primary,
  },
  dramaInfoSection: {
    padding: Spacing.lg,
    paddingTop: 0,
  },
  dramaDescription: {
    color: Colors.dark.textSecondary,
    fontSize: 14,
    lineHeight: 20,
    marginTop: Spacing.sm,
  },
  tagsContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: Spacing.xs,
    marginTop: Spacing.md,
  },
  tag: {
    backgroundColor: Colors.dark.backgroundSecondary,
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.sm,
  },
  tagText: {
    color: Colors.dark.textSecondary,
    fontSize: 12,
  },
});
