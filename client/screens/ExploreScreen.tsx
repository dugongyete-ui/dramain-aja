import React, { useState } from "react";
import { StyleSheet, View, ScrollView, Pressable, StatusBar, TextInput, RefreshControl, Dimensions } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { Feather } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import * as Haptics from "expo-haptics";
import Animated, { FadeIn, FadeInDown } from "react-native-reanimated";

import { ThemedText } from "@/components/ThemedText";
import { Colors, Spacing, BorderRadius } from "@/constants/theme";
import { usePlatform } from "@/context/PlatformContext";
import { RootStackParamList } from "@/navigation/RootStackNavigator";

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

const { width } = Dimensions.get("window");
const CARD_WIDTH = (width - Spacing.lg * 3) / 2;

interface GenreCard {
  id: string;
  name: string;
  icon: keyof typeof Feather.glyphMap;
  colors: string[];
}

const GENRES: GenreCard[] = [
  { id: "romance", name: "Romance", icon: "heart", colors: ["#E91E63", "#F06292"] },
  { id: "action", name: "Action", icon: "zap", colors: ["#FF5722", "#FF8A65"] },
  { id: "comedy", name: "Komedi", icon: "smile", colors: ["#FFC107", "#FFD54F"] },
  { id: "drama", name: "Drama", icon: "film", colors: ["#9C27B0", "#BA68C8"] },
  { id: "fantasy", name: "Fantasi", icon: "star", colors: ["#3F51B5", "#7986CB"] },
  { id: "historical", name: "Sejarah", icon: "book", colors: ["#795548", "#A1887F"] },
  { id: "mystery", name: "Misteri", icon: "eye", colors: ["#607D8B", "#90A4AE"] },
  { id: "thriller", name: "Thriller", icon: "alert-triangle", colors: ["#F44336", "#E57373"] },
];

const PLATFORMS = [
  { id: "freereels", name: "FreeReels", color: "#E50914" },
  { id: "dramabox", name: "Dramabox", color: "#8B5CF6" },
  { id: "radreel", name: "RadReel", color: "#10B981" },
  { id: "dotdrama", name: "DotDrama", color: "#F43F5E" },
  { id: "dramadash", name: "DramaDash", color: "#F97316" },
  { id: "flickreels", name: "FlickReels", color: "#06B6D4" },
  { id: "melolo", name: "Melolo", color: "#EC4899" },
  { id: "netshort", name: "NetShort", color: "#8B5CF6" },
  { id: "meloshort", name: "MeloShort", color: "#14B8A6" },
  { id: "reelshort", name: "ReelShort", color: "#FF6B35" },
];

export default function ExploreScreen() {
  const insets = useSafeAreaInsets();
  const navigation = useNavigation<NavigationProp>();
  const { platform, setPlatform } = usePlatform();
  const [searchQuery, setSearchQuery] = useState("");
  const [refreshing, setRefreshing] = useState(false);

  const handleGenrePress = (genre: GenreCard) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    if (platform === "freereels") {
      navigation.navigate("Category", { categoryKey: genre.id, title: genre.name });
    } else if (platform === "dramabox") {
      navigation.navigate("DramaboxCategory", { categoryKey: genre.id, title: genre.name });
    } else if (platform === "radreel") {
      navigation.navigate("RadreelCategory", { categoryKey: genre.id, title: genre.name });
    } else if (platform === "dotdrama") {
      navigation.navigate("DotdramaCategory", { categoryKey: genre.id, title: genre.name });
    } else if (platform === "dramadash") {
      navigation.navigate("DramadashCategory", { categoryKey: genre.id, title: genre.name });
    } else if (platform === "flickreels") {
      navigation.navigate("FlickreelsCategory", { categoryKey: genre.id, title: genre.name });
    } else if (platform === "melolo") {
      navigation.navigate("MeloloCategory", { categoryKey: genre.id, title: genre.name });
    } else if (platform === "netshort") {
      navigation.navigate("NetshortCategory", { categoryKey: genre.id, title: genre.name });
    } else if (platform === "meloshort") {
      navigation.navigate("MeloshortCategory", { categoryKey: genre.id, title: genre.name });
    } else if (platform === "reelshort") {
      navigation.navigate("ReelshortCategory", { categoryKey: genre.id, title: genre.name });
    }
  };

  const handleSearchPress = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    if (platform === "freereels") {
      navigation.navigate("Search");
    } else if (platform === "dramabox") {
      navigation.navigate("DramaboxSearch");
    } else if (platform === "radreel") {
      navigation.navigate("RadreelSearch");
    } else if (platform === "dotdrama") {
      navigation.navigate("DotdramaSearch");
    } else if (platform === "dramadash") {
      navigation.navigate("DramadashSearch");
    } else if (platform === "flickreels") {
      navigation.navigate("FlickreelsSearch");
    } else if (platform === "melolo") {
      navigation.navigate("MeloloSearch");
    } else if (platform === "netshort") {
      navigation.navigate("NetshortSearch");
    } else if (platform === "meloshort") {
      navigation.navigate("MeloshortSearch");
    } else if (platform === "reelshort") {
      navigation.navigate("ReelshortSearch");
    }
  };

  const handlePlatformPress = (platformId: string) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setPlatform(platformId as any);
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await new Promise(resolve => setTimeout(resolve, 1000));
    setRefreshing(false);
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="transparent" translucent />
      
      <LinearGradient
        colors={["rgba(229, 9, 20, 0.08)", "transparent"]}
        style={styles.topGlow}
        start={{ x: 0.5, y: 0 }}
        end={{ x: 0.5, y: 1 }}
      />

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={{
          paddingTop: insets.top + Spacing.lg,
          paddingBottom: insets.bottom + 100,
        }}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={Colors.dark.primary}
            progressBackgroundColor={Colors.dark.backgroundSecondary}
          />
        }
        showsVerticalScrollIndicator={false}
      >
        <Animated.View entering={FadeIn.duration(400)} style={styles.header}>
          <ThemedText style={styles.headerTitle}>Jelajahi</ThemedText>
          <ThemedText style={styles.headerSubtitle}>Temukan drama favoritmu</ThemedText>
        </Animated.View>

        <Animated.View entering={FadeInDown.duration(400).delay(100)}>
          <Pressable onPress={handleSearchPress} style={styles.searchContainer}>
            <View style={styles.searchInputContainer}>
              <Feather name="search" size={20} color={Colors.dark.textSecondary} />
              <ThemedText style={styles.searchPlaceholder}>Cari drama...</ThemedText>
            </View>
          </Pressable>
        </Animated.View>

        <Animated.View entering={FadeInDown.duration(400).delay(150)}>
          <ThemedText style={styles.sectionTitle}>Platform</ThemedText>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.platformsContainer}
          >
            {PLATFORMS.map((p) => (
              <Pressable
                key={p.id}
                onPress={() => handlePlatformPress(p.id)}
                style={({ pressed }) => [
                  styles.platformPill,
                  platform === p.id && { backgroundColor: p.color },
                  pressed && styles.platformPillPressed,
                ]}
              >
                <ThemedText
                  style={[
                    styles.platformText,
                    platform === p.id && styles.platformTextActive,
                  ]}
                >
                  {p.name}
                </ThemedText>
              </Pressable>
            ))}
          </ScrollView>
        </Animated.View>

        <Animated.View entering={FadeInDown.duration(400).delay(200)}>
          <ThemedText style={styles.sectionTitle}>Telusuri Genre</ThemedText>
          <View style={styles.genresGrid}>
            {GENRES.map((genre, index) => (
              <Animated.View
                key={genre.id}
                entering={FadeInDown.duration(400).delay(250 + index * 50)}
              >
                <Pressable
                  onPress={() => handleGenrePress(genre)}
                  style={({ pressed }) => [
                    styles.genreCard,
                    pressed && styles.genreCardPressed,
                  ]}
                >
                  <LinearGradient
                    colors={genre.colors}
                    style={styles.genreCardGradient}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                  >
                    <View style={styles.genreIconContainer}>
                      <Feather name={genre.icon} size={24} color="#FFFFFF" />
                    </View>
                    <ThemedText style={styles.genreName}>{genre.name}</ThemedText>
                  </LinearGradient>
                </Pressable>
              </Animated.View>
            ))}
          </View>
        </Animated.View>

        <Animated.View entering={FadeInDown.duration(400).delay(600)} style={styles.footerContainer}>
          <View style={styles.footerIcon}>
            <Feather name="compass" size={48} color={Colors.dark.textTertiary} />
          </View>
          <ThemedText style={styles.footerText}>
            Pilih genre untuk menemukan drama sesuai selera Anda
          </ThemedText>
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
  topGlow: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    height: 200,
    zIndex: 0,
  },
  scrollView: {
    flex: 1,
  },
  header: {
    paddingHorizontal: Spacing.lg,
    marginBottom: Spacing.lg,
  },
  headerTitle: {
    fontSize: 32,
    fontWeight: "700",
    color: "#FFFFFF",
    marginBottom: Spacing.xs,
  },
  headerSubtitle: {
    fontSize: 16,
    color: Colors.dark.textSecondary,
  },
  searchContainer: {
    paddingHorizontal: Spacing.lg,
    marginBottom: Spacing.xl,
  },
  searchInputContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.dark.backgroundSecondary,
    borderRadius: BorderRadius.lg,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.md,
    gap: Spacing.sm,
  },
  searchPlaceholder: {
    fontSize: 16,
    color: Colors.dark.textSecondary,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "600",
    color: "#FFFFFF",
    paddingHorizontal: Spacing.lg,
    marginBottom: Spacing.md,
  },
  platformsContainer: {
    paddingHorizontal: Spacing.lg,
    gap: Spacing.sm,
    marginBottom: Spacing.xl,
  },
  platformPill: {
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.dark.backgroundSecondary,
    marginRight: Spacing.sm,
  },
  platformPillPressed: {
    opacity: 0.8,
  },
  platformText: {
    fontSize: 14,
    fontWeight: "500",
    color: Colors.dark.textSecondary,
  },
  platformTextActive: {
    color: "#FFFFFF",
    fontWeight: "600",
  },
  genresGrid: {
    paddingHorizontal: Spacing.lg,
    gap: Spacing.md,
  },
  genreCard: {
    width: "100%",
    borderRadius: BorderRadius.lg,
    overflow: "hidden",
    marginBottom: Spacing.sm,
  },
  genreCardPressed: {
    opacity: 0.9,
    transform: [{ scale: 0.98 }],
  },
  genreCardGradient: {
    paddingVertical: Spacing.xl,
    paddingHorizontal: Spacing.lg,
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.md,
  },
  genreIconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "rgba(255, 255, 255, 0.2)",
    justifyContent: "center",
    alignItems: "center",
  },
  genreName: {
    fontSize: 18,
    fontWeight: "600",
    color: "#FFFFFF",
  },
  footerContainer: {
    alignItems: "center",
    paddingVertical: Spacing["3xl"],
    paddingHorizontal: Spacing.lg,
  },
  footerIcon: {
    marginBottom: Spacing.md,
    opacity: 0.5,
  },
  footerText: {
    fontSize: 14,
    color: Colors.dark.textTertiary,
    textAlign: "center",
  },
});
