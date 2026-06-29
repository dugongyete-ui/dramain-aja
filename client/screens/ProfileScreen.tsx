import React, { useState, useCallback } from "react";
import { StyleSheet, View, ScrollView, Pressable, StatusBar, Linking, Alert, Platform } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useNavigation, useFocusEffect } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { Feather } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { Image } from "expo-image";
import * as Haptics from "expo-haptics";
import Animated, { FadeIn, FadeInDown } from "react-native-reanimated";
import { ThemedText } from "@/components/ThemedText";
import { Colors, Spacing, BorderRadius } from "@/constants/theme";
import { RootStackParamList } from "@/navigation/RootStackNavigator";
import { 
  getFavorites, 
  getWatchHistory, 
  clearFavorites, 
  clearWatchHistory,
  FavoriteDrama,
  WatchHistoryItem,
} from "@/lib/storage";

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

const APP_VERSION = "1.1.0";

export default function ProfileScreen() {
  const insets = useSafeAreaInsets();
  const navigation = useNavigation<NavigationProp>();
  const [favorites, setFavorites] = useState<FavoriteDrama[]>([]);
  const [watchHistory, setWatchHistory] = useState<WatchHistoryItem[]>([]);
  const [theme, setTheme] = useState<"dark" | "light">("dark");

  const loadData = useCallback(async () => {
    const [favs, history] = await Promise.all([
      getFavorites(),
      getWatchHistory(),
    ]);
    setFavorites(favs);
    setWatchHistory(history);
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [loadData])
  );

  const handleSupportPress = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    Linking.openURL("https://saweria.co/dugongyete");
  };

  const handleFavoritePress = (drama: FavoriteDrama) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    const { id, platform, title, cover } = drama;
    
    switch (platform) {
      case "freereels":
        navigation.navigate("DramaDetail", { dramaKey: id, title });
        break;
      case "dramabox":
        navigation.navigate("DramaboxDetail", { bookId: id, title, cover });
        break;
      case "radreel":
        navigation.navigate("RadreelDetail", { dramaId: id, title, cover });
        break;
      case "dotdrama":
        navigation.navigate("DotdramaDetail", { dramaId: id, title, cover });
        break;
      case "dramadash":
        navigation.navigate("DramadashDetail", { dramaId: parseInt(id), title, poster: cover });
        break;
      case "flickreels":
        navigation.navigate("FlickreelsDetail", { dramaId: parseInt(id), title, poster: cover });
        break;
      case "melolo":
        navigation.navigate("MeloloDetail", { dramaId: id, title, cover });
        break;
      case "netshort":
        navigation.navigate("NetshortDetail", { dramaId: id, title, cover });
        break;
      case "meloshort":
        navigation.navigate("MeloshortDetail", { dramaId: id, title, cover });
        break;
      case "reelshort":
        navigation.navigate("ReelshortDetail", { bookId: id, title, cover });
        break;
      case "goodshort":
        navigation.navigate("GoodshortDetail", { bookId: id, title, cover: cover || "", chapterCount: 0 });
        break;
      default:
        navigation.navigate("DramaDetail", { dramaKey: id, title });
    }
  };

  const handleHistoryPress = (item: WatchHistoryItem) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    const { id, platform, title, cover, episode } = item;
    
    switch (platform) {
      case "freereels":
        navigation.navigate("Watch", { dramaKey: id, episodeNumber: episode, title });
        break;
      case "dramabox":
        navigation.navigate("DramaboxWatch", { bookId: id, chapterIndex: episode - 1, title });
        break;
      case "radreel":
        navigation.navigate("RadreelWatch", { dramaId: id, episodeSeq: episode, title });
        break;
      case "dotdrama":
        navigation.navigate("DotdramaWatch", { dramaId: id, episodeNumber: episode, title });
        break;
      case "dramadash":
        navigation.navigate("DramadashWatch", { dramaId: parseInt(id), episodeNumber: episode, title });
        break;
      case "flickreels":
        navigation.navigate("FlickreelsWatch", { dramaId: parseInt(id), episodeNum: episode, title });
        break;
      case "melolo":
        navigation.navigate("MeloloDetail", { dramaId: id, title, cover });
        break;
      case "netshort":
        navigation.navigate("NetshortWatch", { dramaId: id, episodeNumber: episode, title });
        break;
      case "meloshort":
        navigation.navigate("MeloshortWatch", { dramaId: id, episodeNumber: episode, title });
        break;
      case "reelshort":
        navigation.navigate("ReelshortWatch", { bookId: id, episodeNumber: episode, title });
        break;
      case "goodshort":
        navigation.navigate("GoodshortWatch", { bookId: id, episodeNumber: episode, title, totalEpisodes: 0 });
        break;
      default:
        navigation.navigate("Watch", { dramaKey: id, episodeNumber: episode, title });
    }
  };

  const handleThemePress = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  };

  const handleLanguagePress = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  };

  const handleClearHistory = async () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    
    if (Platform.OS === "web") {
      const confirmed = window.confirm("Apakah Anda yakin ingin menghapus semua riwayat tonton?");
      if (confirmed) {
        await clearWatchHistory();
        setWatchHistory([]);
      }
    } else {
      Alert.alert(
        "Hapus Riwayat",
        "Apakah Anda yakin ingin menghapus semua riwayat tonton?",
        [
          { text: "Batal", style: "cancel" },
          {
            text: "Hapus",
            style: "destructive",
            onPress: async () => {
              await clearWatchHistory();
              setWatchHistory([]);
            },
          },
        ]
      );
    }
  };

  const handleClearFavorites = async () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    
    if (Platform.OS === "web") {
      const confirmed = window.confirm("Apakah Anda yakin ingin menghapus semua drama favorit?");
      if (confirmed) {
        await clearFavorites();
        setFavorites([]);
      }
    } else {
      Alert.alert(
        "Hapus Favorit",
        "Apakah Anda yakin ingin menghapus semua drama favorit?",
        [
          { text: "Batal", style: "cancel" },
          {
            text: "Hapus",
            style: "destructive",
            onPress: async () => {
              await clearFavorites();
              setFavorites([]);
            },
          },
        ]
      );
    }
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
        showsVerticalScrollIndicator={false}
      >
        <Animated.View entering={FadeIn.duration(400)} style={styles.profileHeader}>
          <View style={styles.avatarContainer}>
            <LinearGradient
              colors={[Colors.dark.primary, "#FF6B6B"]}
              style={styles.avatarGradient}
            >
              <Feather name="user" size={32} color="#FFFFFF" />
            </LinearGradient>
          </View>
          <View style={styles.profileInfo}>
            <ThemedText style={styles.profileName}>Pengguna Dramain</ThemedText>
            <ThemedText style={styles.profileSubtitle}>Penggemar Drama Tiongkok</ThemedText>
          </View>
        </Animated.View>

        <Animated.View entering={FadeInDown.duration(400).delay(100)} style={styles.section}>
          <View style={styles.sectionHeader}>
            <ThemedText style={styles.sectionTitle}>Daftar Saya</ThemedText>
            <View style={styles.sectionHeaderRight}>
              <ThemedText style={styles.sectionCount}>{favorites.length} drama</ThemedText>
              {favorites.length > 0 && (
                <Pressable 
                  onPress={handleClearFavorites}
                  hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                  style={({ pressed }) => [
                    styles.clearButton,
                    pressed && styles.clearButtonPressed,
                  ]}
                >
                  <ThemedText style={styles.clearText}>Hapus</ThemedText>
                </Pressable>
              )}
            </View>
          </View>
          
          {favorites.length > 0 ? (
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.favoritesContainer}
            >
              {favorites.map((drama) => (
                <Pressable 
                  key={`${drama.platform}-${drama.id}`} 
                  style={({ pressed }) => [
                    styles.favoriteCard,
                    pressed && styles.cardPressed,
                  ]}
                  onPress={() => handleFavoritePress(drama)}
                >
                  <Image source={{ uri: drama.cover }} style={styles.favoriteImage} />
                  <ThemedText style={styles.favoriteTitle} numberOfLines={2}>
                    {drama.title}
                  </ThemedText>
                </Pressable>
              ))}
            </ScrollView>
          ) : (
            <View style={styles.emptyState}>
              <View style={styles.emptyIconContainer}>
                <Feather name="heart" size={48} color={Colors.dark.primary} />
              </View>
              <ThemedText style={styles.emptyTitle}>Belum Ada Drama</ThemedText>
              <ThemedText style={styles.emptySubtitle}>
                Tambahkan drama favorit Anda ke daftar
              </ThemedText>
            </View>
          )}
        </Animated.View>

        <Animated.View entering={FadeInDown.duration(400).delay(200)} style={styles.section}>
          <View style={styles.sectionHeader}>
            <ThemedText style={styles.sectionTitle}>Riwayat Tonton</ThemedText>
            {watchHistory.length > 0 && (
              <Pressable 
                onPress={handleClearHistory}
                hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                style={({ pressed }) => [
                  styles.clearButton,
                  pressed && styles.clearButtonPressed,
                ]}
              >
                <ThemedText style={styles.clearText}>Hapus</ThemedText>
              </Pressable>
            )}
          </View>
          
          {watchHistory.length > 0 ? (
            <View style={styles.historyList}>
              {watchHistory.slice(0, 5).map((item) => (
                <Pressable 
                  key={`${item.platform}-${item.id}`} 
                  style={({ pressed }) => [
                    styles.historyItem,
                    pressed && styles.historyItemPressed,
                  ]}
                  onPress={() => handleHistoryPress(item)}
                >
                  <Image source={{ uri: item.cover }} style={styles.historyImage} />
                  <View style={styles.historyInfo}>
                    <ThemedText style={styles.historyTitle} numberOfLines={1}>
                      {item.title}
                    </ThemedText>
                    <ThemedText style={styles.historyEpisode}>
                      Episode {item.episode}
                    </ThemedText>
                  </View>
                  <Feather name="play-circle" size={24} color={Colors.dark.primary} />
                </Pressable>
              ))}
            </View>
          ) : (
            <View style={styles.emptyState}>
              <View style={styles.emptyIconContainer}>
                <Feather name="play-circle" size={48} color={Colors.dark.primary} />
              </View>
              <ThemedText style={styles.emptyTitle}>Belum Ada Riwayat</ThemedText>
              <ThemedText style={styles.emptySubtitle}>
                Mulai menonton untuk melihat riwayat
              </ThemedText>
            </View>
          )}
        </Animated.View>

        <Animated.View entering={FadeInDown.duration(400).delay(300)} style={styles.section}>
          <ThemedText style={styles.sectionTitle}>Pengaturan</ThemedText>
          
          <View style={styles.settingsGroup}>
            <Pressable
              style={({ pressed }) => [
                styles.settingsItem,
                pressed && styles.settingsItemPressed,
              ]}
              onPress={handleSupportPress}
            >
              <View style={[styles.settingsIcon, { backgroundColor: Colors.dark.primary }]}>
                <Feather name="heart" size={20} color="#FFFFFF" />
              </View>
              <View style={styles.settingsContent}>
                <ThemedText style={styles.settingsLabel}>Dukung Pengembang</ThemedText>
                <ThemedText style={styles.settingsValue}>Saweria.co/dugongyete</ThemedText>
              </View>
              <Feather name="external-link" size={20} color={Colors.dark.textTertiary} />
            </Pressable>

            <Pressable
              style={({ pressed }) => [
                styles.settingsItem,
                pressed && styles.settingsItemPressed,
              ]}
              onPress={handleThemePress}
            >
              <View style={[styles.settingsIcon, { backgroundColor: "#6366F1" }]}>
                <Feather name="moon" size={20} color="#FFFFFF" />
              </View>
              <View style={styles.settingsContent}>
                <ThemedText style={styles.settingsLabel}>Tema</ThemedText>
                <ThemedText style={styles.settingsValue}>Gelap (Default)</ThemedText>
              </View>
            </Pressable>

            <Pressable
              style={({ pressed }) => [
                styles.settingsItem,
                pressed && styles.settingsItemPressed,
              ]}
              onPress={handleLanguagePress}
            >
              <View style={[styles.settingsIcon, { backgroundColor: "#10B981" }]}>
                <Feather name="globe" size={20} color="#FFFFFF" />
              </View>
              <View style={styles.settingsContent}>
                <ThemedText style={styles.settingsLabel}>Bahasa</ThemedText>
                <ThemedText style={styles.settingsValue}>Indonesia</ThemedText>
              </View>
            </Pressable>
          </View>
        </Animated.View>

        <Animated.View entering={FadeInDown.duration(400).delay(400)} style={styles.footer}>
          <ThemedText style={styles.appName}>Dramain Aja by Dzeck</ThemedText>
          <ThemedText style={styles.version}>Versi {APP_VERSION}</ThemedText>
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
  profileHeader: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: Spacing.lg,
    marginBottom: Spacing["2xl"],
    gap: Spacing.lg,
  },
  avatarContainer: {
    width: 72,
    height: 72,
    borderRadius: 36,
    overflow: "hidden",
  },
  avatarGradient: {
    width: "100%",
    height: "100%",
    justifyContent: "center",
    alignItems: "center",
  },
  profileInfo: {
    flex: 1,
  },
  profileName: {
    fontSize: 22,
    fontWeight: "700",
    color: "#FFFFFF",
    marginBottom: Spacing.xs,
  },
  profileSubtitle: {
    fontSize: 14,
    color: Colors.dark.textSecondary,
  },
  section: {
    marginBottom: Spacing["2xl"],
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: Spacing.lg,
    marginBottom: Spacing.md,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "600",
    color: "#FFFFFF",
    paddingHorizontal: Spacing.lg,
    marginBottom: Spacing.md,
  },
  sectionCount: {
    fontSize: 14,
    color: Colors.dark.textSecondary,
  },
  sectionHeaderRight: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.md,
  },
  clearButton: {
    paddingVertical: Spacing.xs,
    paddingHorizontal: Spacing.sm,
    borderRadius: BorderRadius.sm,
  },
  clearButtonPressed: {
    backgroundColor: "rgba(229, 9, 20, 0.2)",
  },
  clearText: {
    fontSize: 14,
    color: Colors.dark.primary,
    fontWeight: "500",
  },
  favoritesContainer: {
    paddingHorizontal: Spacing.lg,
    gap: Spacing.md,
  },
  favoriteCard: {
    width: 120,
    marginRight: Spacing.md,
  },
  cardPressed: {
    opacity: 0.7,
    transform: [{ scale: 0.95 }],
  },
  favoriteImage: {
    width: 120,
    height: 160,
    borderRadius: BorderRadius.md,
    backgroundColor: Colors.dark.backgroundSecondary,
    marginBottom: Spacing.xs,
  },
  favoriteTitle: {
    fontSize: 12,
    color: Colors.dark.textSecondary,
  },
  emptyState: {
    alignItems: "center",
    paddingVertical: Spacing["2xl"],
    paddingHorizontal: Spacing.lg,
    marginHorizontal: Spacing.lg,
    backgroundColor: Colors.dark.backgroundSecondary,
    borderRadius: BorderRadius.lg,
  },
  emptyIconContainer: {
    marginBottom: Spacing.md,
    opacity: 0.7,
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: "#FFFFFF",
    marginBottom: Spacing.xs,
  },
  emptySubtitle: {
    fontSize: 14,
    color: Colors.dark.textSecondary,
    textAlign: "center",
  },
  historyList: {
    paddingHorizontal: Spacing.lg,
    gap: Spacing.sm,
  },
  historyItem: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.dark.backgroundSecondary,
    borderRadius: BorderRadius.md,
    padding: Spacing.sm,
    gap: Spacing.md,
  },
  historyItemPressed: {
    backgroundColor: Colors.dark.backgroundTertiary,
  },
  historyImage: {
    width: 60,
    height: 80,
    borderRadius: BorderRadius.sm,
    backgroundColor: Colors.dark.backgroundTertiary,
  },
  historyInfo: {
    flex: 1,
  },
  historyTitle: {
    fontSize: 14,
    fontWeight: "500",
    color: "#FFFFFF",
    marginBottom: Spacing.xs,
  },
  historyEpisode: {
    fontSize: 12,
    color: Colors.dark.textSecondary,
  },
  settingsGroup: {
    marginHorizontal: Spacing.lg,
    backgroundColor: Colors.dark.backgroundSecondary,
    borderRadius: BorderRadius.lg,
    overflow: "hidden",
  },
  settingsItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.md,
    gap: Spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: Colors.dark.backgroundTertiary,
  },
  settingsItemPressed: {
    backgroundColor: Colors.dark.backgroundTertiary,
  },
  settingsIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    justifyContent: "center",
    alignItems: "center",
  },
  settingsContent: {
    flex: 1,
  },
  settingsLabel: {
    fontSize: 16,
    fontWeight: "500",
    color: "#FFFFFF",
  },
  settingsValue: {
    fontSize: 12,
    color: Colors.dark.textSecondary,
  },
  footer: {
    alignItems: "center",
    paddingVertical: Spacing["2xl"],
  },
  appName: {
    fontSize: 14,
    color: Colors.dark.textSecondary,
    marginBottom: Spacing.xs,
  },
  version: {
    fontSize: 12,
    color: Colors.dark.textTertiary,
  },
});
