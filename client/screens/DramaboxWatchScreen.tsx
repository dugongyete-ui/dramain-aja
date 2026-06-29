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
import { fetchDramaboxWatchPlayer, fetchDramaboxChapters, fetchDramaboxDramaDetail } from "@/lib/dramabox-api";
import { RootStackParamList } from "@/navigation/RootStackNavigator";
import { addWatchHistory } from "@/lib/storage";

type RoutePropType = RouteProp<RootStackParamList, "DramaboxWatch">;
type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

const CHAPTERS_PER_PAGE = 30;

export default function DramaboxWatchScreen() {
  const insets = useSafeAreaInsets();
  const route = useRoute<RoutePropType>();
  const navigation = useNavigation<NavigationProp>();
  const { bookId, chapterIndex, title } = route.params;
  const videoRef = useRef<any>(null);

  const initialChapter = chapterIndex !== undefined ? chapterIndex : 0;
  const [currentChapter, setCurrentChapter] = useState(initialChapter);
  const [currentPage, setCurrentPage] = useState(1);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showControls, setShowControls] = useState(true);
  const [screenDimensions, setScreenDimensions] = useState(() => Dimensions.get("window"));
  const controlsTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const [showInterstitialAd, setShowInterstitialAd] = useState(false);
  const [hasShownAdForChapter, setHasShownAdForChapter] = useState<Set<number>>(new Set());
  const [chaptersWatched, setChaptersWatched] = useState(0);
  const wasPlayingBeforeAdRef = useRef(false);
  const AD_INTERVAL = 6; // Tampilkan iklan setiap 6 episode/chapter

  const {
    data: playData,
    isLoading: playLoading,
    error: playError,
    refetch: refetchPlay,
  } = useQuery({
    queryKey: ["dramabox", "watch", bookId, currentChapter],
    queryFn: () => fetchDramaboxWatchPlayer(bookId, currentChapter),
    staleTime: 0,
  });

  const { data: chaptersData } = useQuery({
    queryKey: ["dramabox", "chapters", bookId],
    queryFn: () => fetchDramaboxChapters(bookId),
    staleTime: 5 * 60 * 1000,
  });

  const { data: dramaData } = useQuery({
    queryKey: ["dramabox", "drama", bookId],
    queryFn: () => fetchDramaboxDramaDetail(bookId),
    staleTime: 5 * 60 * 1000,
  });

  const videoUrl = playData?.videoUrl || null;
  const chapters = chaptersData?.chapters || [];
  
  // PERBAIKAN: Urutkan chapters berdasarkan index dan gunakan posisi array untuk navigasi
  const sortedChapters = useMemo(() => {
    return [...chapters].sort((a, b) => a.index - b.index);
  }, [chapters]);
  
  const totalChapters = sortedChapters.length;
  const totalPages = Math.ceil(totalChapters / CHAPTERS_PER_PAGE);
  
  // PERBAIKAN: Dapatkan array index yang valid dari chapters
  const chapterIndices = useMemo(() => {
    return sortedChapters.map(ch => ch.index);
  }, [sortedChapters]);
  
  // PERBAIKAN: Cari posisi current chapter dalam array sorted (bukan nilai index)
  const currentChapterPosition = useMemo(() => {
    return chapterIndices.indexOf(currentChapter);
  }, [chapterIndices, currentChapter]);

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
      window.history.pushState({ watchScreen: true, chapter: currentChapter }, "");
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
  }, [isFullscreen, currentChapter, navigation]);

  useEffect(() => {
    const subscription = Dimensions.addEventListener("change", ({ window }) => {
      setScreenDimensions(window);
    });
    return () => subscription.remove();
  }, []);

  useEffect(() => {
    if (videoUrl && !playLoading && !hasShownAdForChapter.has(currentChapter)) {
      setHasShownAdForChapter(prev => new Set(prev).add(currentChapter));
      const newCount = chaptersWatched + 1;
      setChaptersWatched(newCount);
      
      // Tampilkan iklan di episode pertama dan setiap 6 episode setelahnya
      if (newCount === 1 || newCount % AD_INTERVAL === 0) {
        wasPlayingBeforeAdRef.current = player?.playing || false;
        if (player?.playing) {
          player.pause();
        }
        setShowInterstitialAd(true);
      }
    }
  }, [videoUrl, playLoading, currentChapter]);

  const handleAdClose = useCallback(() => {
    setShowInterstitialAd(false);
    if (player && wasPlayingBeforeAdRef.current) {
      player.play();
    } else if (player) {
      player.play();
    }
  }, [player]);

  // Gunakan ref untuk track chapter terkini (lebih stabil di native)
  const currentChapterRef = useRef(currentChapter);
  const chapterIndicesRef = useRef(chapterIndices);
  
  // Update ref setiap kali state berubah
  useEffect(() => {
    currentChapterRef.current = currentChapter;
  }, [currentChapter]);
  
  useEffect(() => {
    chapterIndicesRef.current = chapterIndices;
  }, [chapterIndices]);

  // PERBAIKAN: Auto-next menggunakan ref untuk konsistensi di native
  useEffect(() => {
    if (!player) return;

    const subscription = player.addListener("playToEnd", () => {
      const indices = chapterIndicesRef.current;
      const currentCh = currentChapterRef.current;
      
      // Guard: pastikan data tersedia
      if (!indices || indices.length === 0) {
        console.log("Auto-next: Chapter data belum ready");
        return;
      }
      
      const currentPos = indices.indexOf(currentCh);
      
      // Guard: pastikan posisi valid
      if (currentPos < 0) {
        console.log("Auto-next: Posisi chapter tidak ditemukan, current:", currentCh);
        return;
      }
      
      // Guard: pastikan bukan chapter terakhir
      if (currentPos >= indices.length - 1) {
        console.log("Auto-next: Sudah chapter terakhir");
        return;
      }
      
      const nextChapterIndex = indices[currentPos + 1];
      console.log("Auto-next: Pindah dari CH", currentCh, "ke CH", nextChapterIndex);
      
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      setCurrentChapter(nextChapterIndex);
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
        id: bookId,
        title: dramaData.name || title,
        cover: dramaData.cover || "",
        platform: "dramabox",
        episode: currentChapter + 1,
      });
    }
  }, [bookId, currentChapter, dramaData, title]);

  // PERBAIKAN: Update page berdasarkan posisi chapter, bukan nilai index
  useEffect(() => {
    if (currentChapterPosition >= 0) {
      const pageForChapter = Math.ceil((currentChapterPosition + 1) / CHAPTERS_PER_PAGE);
      setCurrentPage(pageForChapter);
    }
  }, [currentChapterPosition]);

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

  // PERBAIKAN: Gunakan sortedChapters untuk pagination agar urutan benar
  const currentPageChapters = useMemo(() => {
    const startIndex = (currentPage - 1) * CHAPTERS_PER_PAGE;
    const endIndex = Math.min(startIndex + CHAPTERS_PER_PAGE, totalChapters);
    return sortedChapters.slice(startIndex, endIndex);
  }, [currentPage, totalChapters, sortedChapters]);

  const handleBack = useCallback(() => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    if (isFullscreen) {
      exitFullscreen();
    } else {
      navigation.goBack();
    }
  }, [isFullscreen, navigation]);

  // PERBAIKAN: Navigasi ke chapter sebelumnya berdasarkan posisi di array, bukan decrement
  const handlePreviousChapter = useCallback(() => {
    if (currentChapterPosition > 0) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      const prevChapterIndex = chapterIndices[currentChapterPosition - 1];
      setCurrentChapter(prevChapterIndex);
    }
  }, [currentChapterPosition, chapterIndices]);

  // PERBAIKAN: Navigasi ke chapter selanjutnya berdasarkan posisi di array
  const handleNextChapter = useCallback(() => {
    if (currentChapterPosition < chapterIndices.length - 1) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      const nextChapterIndex = chapterIndices[currentChapterPosition + 1];
      setCurrentChapter(nextChapterIndex);
    }
  }, [currentChapterPosition, chapterIndices]);

  const handleChapterPress = useCallback((chapterNum: number) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setCurrentChapter(chapterNum);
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
                  {title} - EP {currentChapter + 1}
                </ThemedText>

                <View style={styles.fullscreenRightControls}>
                  <Pressable
                    onPress={handlePreviousChapter}
                    disabled={currentChapterPosition <= 0}
                    style={styles.fullscreenButton}
                  >
                    <Feather
                      name="skip-back"
                      size={22}
                      color={currentChapterPosition <= 0 ? "rgba(255,255,255,0.4)" : "#FFFFFF"}
                    />
                  </Pressable>
                  <Pressable
                    onPress={handleNextChapter}
                    disabled={currentChapterPosition >= chapterIndices.length - 1}
                    style={styles.fullscreenButton}
                  >
                    <Feather
                      name="skip-forward"
                      size={22}
                      color={currentChapterPosition >= chapterIndices.length - 1 ? "rgba(255,255,255,0.4)" : "#FFFFFF"}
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
              <ThemedText style={styles.episodeLabel}>EP {currentChapter + 1}</ThemedText>
            </View>
            <View style={styles.episodeNav}>
              <Pressable
                onPress={handlePreviousChapter}
                disabled={currentChapterPosition <= 0}
                style={[styles.navArrowButton, currentChapterPosition <= 0 && styles.navArrowDisabled]}
              >
                <Feather name="chevron-left" size={20} color="#FFFFFF" />
              </Pressable>
              <ThemedText style={styles.episodeCounter}>
                {currentChapterPosition + 1} / {totalChapters || "?"}
              </ThemedText>
              <Pressable
                onPress={handleNextChapter}
                disabled={currentChapterPosition >= chapterIndices.length - 1}
                style={[styles.navArrowButton, currentChapterPosition >= chapterIndices.length - 1 && styles.navArrowDisabled]}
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
                <ThemedText style={styles.totalEpisodes}>{totalChapters} Episode</ThemedText>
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
                {currentPageChapters.map((chapter) => (
                  <Pressable
                    key={chapter.index}
                    style={[
                      styles.episodeBox,
                      chapter.index === currentChapter && styles.episodeBoxActive,
                    ]}
                    onPress={() => handleChapterPress(chapter.index)}
                  >
                    <ThemedText
                      style={[
                        styles.episodeBoxText,
                        chapter.index === currentChapter && styles.episodeBoxTextActive,
                      ]}
                    >
                      {chapter.index + 1}
                    </ThemedText>
                  </Pressable>
                ))}
              </ScrollView>
            </View>

            {dramaData ? (
              <View style={styles.dramaInfoSection}>
                <ThemedText style={styles.sectionTitle}>Tentang Drama</ThemedText>
                <ThemedText style={styles.dramaDescription} numberOfLines={4}>
                  {dramaData.introduction || "Tidak ada deskripsi tersedia."}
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
    marginHorizontal: Spacing.md,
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
    backgroundColor: Colors.dark.backgroundTertiary,
    borderRadius: BorderRadius.md,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "transparent",
  },
  episodeBoxActive: {
    borderColor: Colors.dark.primary,
    backgroundColor: "rgba(229, 9, 20, 0.2)",
  },
  episodeBoxText: {
    fontSize: 14,
    fontWeight: "500",
    color: "#FFFFFF",
  },
  episodeBoxTextActive: {
    color: Colors.dark.primary,
    fontWeight: "700",
  },
  dramaInfoSection: {
    padding: Spacing.lg,
    paddingTop: 0,
  },
  dramaDescription: {
    fontSize: 14,
    color: Colors.dark.textSecondary,
    lineHeight: 22,
    marginTop: Spacing.sm,
  },
});
