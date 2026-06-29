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
import { fetchNetshortPlayInfo, fetchNetshortDetail } from "@/lib/netshort-api";
import { RootStackParamList } from "@/navigation/RootStackNavigator";
import { addWatchHistory } from "@/lib/storage";

type RoutePropType = RouteProp<RootStackParamList, "NetshortWatch">;
type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

const EPISODES_PER_PAGE = 30;

export default function NetshortWatchScreen() {
  const insets = useSafeAreaInsets();
  const route = useRoute<RoutePropType>();
  const navigation = useNavigation<NavigationProp>();
  const { dramaId, episodeNumber, title, totalEpisodes } = route.params;
  const videoRef = useRef<any>(null);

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
  const wasPlayingBeforeAdRef = useRef(false);
  const AD_INTERVAL = 6; // Tampilkan iklan setiap 6 episode

  const {
    data: playData,
    isLoading: playLoading,
    error: playError,
    refetch: refetchPlay,
  } = useQuery({
    queryKey: ["netshort", "play", dramaId, currentEpisode],
    queryFn: () => fetchNetshortPlayInfo(dramaId, currentEpisode),
    staleTime: 0,
  });

  const { data: detailData } = useQuery({
    queryKey: ["netshort", "detail", dramaId],
    queryFn: () => fetchNetshortDetail(dramaId),
    staleTime: 5 * 60 * 1000,
  });

  const videoUrl = playData?.m3u8 || playData?.url || null;
  const episodes = detailData?.episodes || [];
  const sortedEpisodes = useMemo(() => {
    return [...episodes].sort((a, b) => a.ep - b.ep);
  }, [episodes]);
  const totalEps = totalEpisodes || sortedEpisodes.length || 0;
  const totalPages = Math.ceil(totalEps / EPISODES_PER_PAGE);

  const episodeNumbers = useMemo(() => {
    if (sortedEpisodes.length > 0) {
      return sortedEpisodes.map(ep => ep.ep);
    }
    return Array.from({ length: totalEps }, (_, i) => i + 1);
  }, [sortedEpisodes, totalEps]);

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

  const handleAdClose = useCallback(() => {
    setShowInterstitialAd(false);
    if (player && wasPlayingBeforeAdRef.current) {
      player.play();
    } else if (player) {
      player.play();
    }
  }, [player]);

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
    if (detailData) {
      addWatchHistory({
        id: dramaId,
        title: detailData.name || title,
        cover: detailData.cover || "",
        platform: "netshort",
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
    const endIndex = Math.min(startIndex + EPISODES_PER_PAGE, episodeNumbers.length);
    return episodeNumbers.slice(startIndex, endIndex);
  }, [currentPage, episodeNumbers]);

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

  const startEp = currentPageEpisodes[0] || 1;
  const endEp = currentPageEpisodes[currentPageEpisodes.length - 1] || totalEps;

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
                    <Feather name="skip-back" size={22} color={currentEpisodePosition <= 0 ? "rgba(255,255,255,0.4)" : "#FFFFFF"} />
                  </Pressable>
                  <Pressable 
                    onPress={handleNextEpisode} 
                    disabled={currentEpisodePosition >= episodeNumbers.length - 1}
                    style={styles.fullscreenButton}
                  >
                    <Feather name="skip-forward" size={22} color={currentEpisodePosition >= episodeNumbers.length - 1 ? "rgba(255,255,255,0.4)" : "#FFFFFF"} />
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
                {currentEpisodePosition + 1} / {episodeNumbers.length || "?"}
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
                <ThemedText style={styles.totalEpisodes}>{episodeNumbers.length} Episode</ThemedText>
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
                          onPress={() => {
                            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                            setCurrentPage(page);
                          }}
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
                {currentPageEpisodes.map((epNum) => (
                  <Pressable
                    key={epNum}
                    style={[styles.episodeBox, epNum === currentEpisode && styles.episodeBoxActive]}
                    onPress={() => handleEpisodePress(epNum)}
                  >
                    <ThemedText 
                      style={[styles.episodeBoxText, epNum === currentEpisode && styles.episodeBoxTextActive]}
                    >
                      {epNum}
                    </ThemedText>
                  </Pressable>
                ))}
              </ScrollView>
            </View>

            {detailData ? (
              <View style={styles.dramaInfoSection}>
                <ThemedText style={styles.sectionTitle}>Tentang Drama</ThemedText>
                <ThemedText style={styles.dramaDescription} numberOfLines={4}>
                  {detailData.introduction || "Tidak ada deskripsi tersedia."}
                </ThemedText>
                {detailData.tags && detailData.tags.length > 0 ? (
                  <View style={styles.tagsContainer}>
                    {detailData.tags.slice(0, 5).map((tag, index) => (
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
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "600",
    textAlign: "center",
  },
  backButton: {
    position: "absolute",
    top: 50,
    left: Spacing.lg,
    zIndex: 100,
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
    top: 50,
    left: Spacing.lg,
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: "rgba(0,0,0,0.6)",
    justifyContent: "center",
    alignItems: "center",
    zIndex: 200,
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
    fontSize: 15,
    fontWeight: "600",
    textAlign: "center",
    marginHorizontal: Spacing.sm,
  },
  fullscreenRightControls: {
    flexDirection: "row",
    alignItems: "center",
  },
  exitFullscreenFloating: {
    position: "absolute",
    right: Spacing.xl,
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: "rgba(0,0,0,0.7)",
    justifyContent: "center",
    alignItems: "center",
    zIndex: 200,
  },
  infoBar: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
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
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "700",
  },
  episodeLabel: {
    color: Colors.dark.primary,
    fontSize: 13,
    fontWeight: "600",
    marginTop: 2,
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
    minWidth: 50,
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
    marginBottom: Spacing.sm,
  },
  pageArrow: {
    width: 36,
    height: 36,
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
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: Colors.dark.backgroundSecondary,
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
    marginBottom: Spacing.md,
  },
  episodeScrollContent: {
    gap: Spacing.sm,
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
    gap: Spacing.sm,
    marginTop: Spacing.md,
  },
  tag: {
    backgroundColor: Colors.dark.backgroundSecondary,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.sm,
    borderWidth: 1,
    borderColor: Colors.dark.border,
  },
  tagText: {
    color: Colors.dark.textSecondary,
    fontSize: 12,
  },
});
