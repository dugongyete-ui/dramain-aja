import React, { useState, useMemo } from "react";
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
import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import { Feather, Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import Animated, {
  FadeInDown,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

import { ThemedText } from "@/components/ThemedText";
import { Colors, Spacing, BorderRadius } from "@/constants/theme";
import { RootStackParamList } from "@/navigation/RootStackNavigator";
import { isFavorite as checkIsFavorite, addFavorite, removeFavorite } from "@/lib/storage";

type RoutePropType = RouteProp<RootStackParamList, "GoodshortDetail">;
type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

const { width: SCREEN_WIDTH } = Dimensions.get("window");
const COVER_HEIGHT = SCREEN_WIDTH * 0.6;
const CHAPTERS_PER_PAGE = 30;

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
      style={[styles.favoriteButton, animatedStyle]}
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

export default function GoodshortDetailScreen() {
  const insets = useSafeAreaInsets();
  const route = useRoute<RoutePropType>();
  const navigation = useNavigation<NavigationProp>();
  const { bookId, title, cover, chapterCount } = route.params;

  const [isFavorite, setIsFavorite] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);

  const totalEpisodes = chapterCount || 0;
  const totalPages = Math.ceil(totalEpisodes / CHAPTERS_PER_PAGE);

  const episodeNumbers = useMemo(() => {
    return Array.from({ length: totalEpisodes }, (_, i) => i + 1);
  }, [totalEpisodes]);

  const currentPageEpisodes = useMemo(() => {
    const start = (currentPage - 1) * CHAPTERS_PER_PAGE;
    const end = Math.min(start + CHAPTERS_PER_PAGE, totalEpisodes);
    return episodeNumbers.slice(start, end);
  }, [currentPage, totalEpisodes, episodeNumbers]);

  React.useEffect(() => {
    const check = async () => {
      const result = await checkIsFavorite(bookId, "goodshort");
      setIsFavorite(result);
    };
    check();
  }, [bookId]);

  const handleBack = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    navigation.goBack();
  };

  const handleToggleFavorite = async () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    if (isFavorite) {
      await removeFavorite(bookId, "goodshort");
      setIsFavorite(false);
    } else {
      await addFavorite({
        id: bookId,
        title,
        cover: cover || "",
        platform: "goodshort",
      });
      setIsFavorite(true);
    }
  };

  const handleWatchEpisode = (ep: number) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    navigation.navigate("GoodshortWatch", {
      bookId,
      episodeNumber: ep,
      title,
      totalEpisodes,
    });
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="transparent" translucent />

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={{ paddingBottom: insets.bottom + Spacing["3xl"] }}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.coverContainer}>
          <Image
            source={{ uri: cover }}
            style={styles.coverImage}
            contentFit="cover"
            transition={300}
          />
          <LinearGradient
            colors={["transparent", "rgba(0,0,0,0.7)", Colors.dark.backgroundRoot]}
            style={styles.coverGradient}
          />

          <View style={[styles.headerButtons, { top: insets.top + Spacing.md }]}>
            <Pressable onPress={handleBack} style={styles.headerButton}>
              <Feather name="chevron-left" size={28} color="#FFFFFF" />
            </Pressable>
          </View>
        </View>

        <Animated.View entering={FadeInDown.duration(400)} style={styles.infoSection}>
          <ThemedText style={styles.titleText}>{title}</ThemedText>

          <View style={styles.statsRow}>
            <View style={styles.stat}>
              <Feather name="film" size={16} color={Colors.dark.textSecondary} />
              <ThemedText style={styles.statText}>{totalEpisodes} Episode</ThemedText>
            </View>
            <View style={[styles.stat, styles.freeStat]}>
              <Feather name="check-circle" size={16} color={Colors.dark.success} />
              <ThemedText style={[styles.statText, { color: Colors.dark.success }]}>Gratis Stream</ThemedText>
            </View>
          </View>

          <View style={styles.actions}>
            <Pressable
              style={styles.watchButton}
              onPress={() => handleWatchEpisode(1)}
            >
              <LinearGradient
                colors={[Colors.dark.gradientStart, Colors.dark.gradientEnd]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={styles.watchButtonGradient}
              >
                <Feather name="play" size={20} color="#FFFFFF" />
                <ThemedText style={styles.watchButtonText}>Tonton Episode 1</ThemedText>
              </LinearGradient>
            </Pressable>

            <FavoriteButton isFavorite={isFavorite} onPress={handleToggleFavorite} />
          </View>
        </Animated.View>

        <Animated.View entering={FadeInDown.duration(400).delay(200)} style={styles.episodesSection}>
          <View style={styles.sectionHeader}>
            <ThemedText style={styles.sectionTitle}>Daftar Episode</ThemedText>
            <ThemedText style={styles.episodeCount}>{totalEpisodes} Episode</ThemedText>
          </View>

          {totalPages > 1 ? (
            <View style={styles.pagination}>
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
              <ThemedText style={styles.pageText}>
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

          <View style={styles.episodesGrid}>
            {currentPageEpisodes.map((ep) => (
              <Pressable
                key={ep}
                style={styles.episodeBox}
                onPress={() => handleWatchEpisode(ep)}
              >
                <ThemedText style={styles.episodeNumber}>{ep}</ThemedText>
              </Pressable>
            ))}
          </View>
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
  coverContainer: {
    width: SCREEN_WIDTH,
    height: COVER_HEIGHT,
    position: "relative",
  },
  coverImage: {
    width: "100%",
    height: "100%",
  },
  coverGradient: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    height: COVER_HEIGHT * 0.6,
  },
  headerButtons: {
    position: "absolute",
    left: Spacing.md,
    right: Spacing.md,
    flexDirection: "row",
    justifyContent: "space-between",
  },
  headerButton: {
    width: 44,
    height: 44,
    borderRadius: BorderRadius.full,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "center",
    alignItems: "center",
  },
  infoSection: {
    paddingHorizontal: Spacing.lg,
    marginTop: -Spacing["2xl"],
  },
  titleText: {
    fontSize: 26,
    fontWeight: "700",
    color: "#FFFFFF",
    marginBottom: Spacing.md,
  },
  statsRow: {
    flexDirection: "row",
    gap: Spacing.xl,
    marginBottom: Spacing.md,
  },
  stat: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.xs,
  },
  freeStat: {
    gap: Spacing.xs,
  },
  statText: {
    fontSize: 14,
    color: Colors.dark.textSecondary,
  },
  actions: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.md,
    marginBottom: Spacing.xl,
    marginTop: Spacing.md,
  },
  favoriteButton: {
    width: 52,
    height: 52,
    borderRadius: BorderRadius.lg,
    backgroundColor: "rgba(255,255,255,0.1)",
    justifyContent: "center",
    alignItems: "center",
  },
  watchButton: {
    flex: 1,
    borderRadius: BorderRadius.lg,
    overflow: "hidden",
  },
  watchButtonGradient: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: Spacing.lg,
    gap: Spacing.sm,
  },
  watchButtonText: {
    fontSize: 16,
    fontWeight: "700",
    color: "#FFFFFF",
  },
  episodesSection: {
    paddingHorizontal: Spacing.lg,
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
    color: "#FFFFFF",
  },
  episodeCount: {
    fontSize: 14,
    color: Colors.dark.textSecondary,
  },
  pagination: {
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
  pageText: {
    fontSize: 14,
    color: Colors.dark.textSecondary,
  },
  episodesGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: Spacing.sm,
  },
  episodeBox: {
    width: 60,
    height: 44,
    backgroundColor: Colors.dark.backgroundSecondary,
    borderRadius: BorderRadius.md,
    justifyContent: "center",
    alignItems: "center",
  },
  episodeNumber: {
    fontSize: 14,
    fontWeight: "600",
    color: "#FFFFFF",
  },
});
