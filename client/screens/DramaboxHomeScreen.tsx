import React, { useState, useCallback } from "react";
import { StyleSheet, View, ScrollView, RefreshControl, Pressable, StatusBar, Linking } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { useQuery } from "@tanstack/react-query";
import { Feather } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { Image } from "expo-image";
import * as Haptics from "expo-haptics";
import Animated, { FadeIn, FadeInDown } from "react-native-reanimated";

import logoImage from "../../assets/images/icon.png";

import { ThemedText } from "@/components/ThemedText";
import { PlatformSwitcher } from "@/components/PlatformSwitcher";
import { DramaboxHeroCarousel } from "@/components/DramaboxHeroCarousel";
import { DramaboxCategoryPills, DRAMABOX_CATEGORIES } from "@/components/DramaboxCategoryPills";
import { DramaboxSection } from "@/components/DramaboxSection";
import { HeroSkeleton, DramaSectionSkeleton } from "@/components/LoadingSkeletons";
import { ErrorState } from "@/components/ErrorState";
import { Colors, Spacing, BorderRadius } from "@/constants/theme";
import { fetchDramaboxForYou, fetchDramaboxTrending, fetchDramaboxLatest, fetchDramaboxRandom, fetchDramaboxPopuler, fetchDramaboxDubindo, fetchDramaboxVip, fetchDramaboxByCategory } from "@/lib/dramabox-api";
import { DramaboxBook } from "@/constants/dramabox-api";
import { RootStackParamList } from "@/navigation/RootStackNavigator";
import { usePlatform } from "@/context/PlatformContext";

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

export default function DramaboxHomeScreen() {
  const insets = useSafeAreaInsets();
  const navigation = useNavigation<NavigationProp>();
  const { setPlatform } = usePlatform();
  const [selectedCategory, setSelectedCategory] = useState("foryou");
  const [refreshing, setRefreshing] = useState(false);

  const selectedCat = DRAMABOX_CATEGORIES.find((c) => c.key === selectedCategory);

  const { data: trendingData, isLoading: trendingLoading, error: trendingError, refetch: refetchTrending } = useQuery({
    queryKey: ["dramabox", "trending"],
    queryFn: () => fetchDramaboxTrending(),
    staleTime: 5 * 60 * 1000,
  });

  const { data: categoryData, isLoading: categoryLoading, error: categoryError, refetch: refetchCategory } = useQuery({
    queryKey: ["dramabox", "category", selectedCategory],
    queryFn: () => fetchDramaboxByCategory(selectedCategory),
    staleTime: 5 * 60 * 1000,
  });

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    await Promise.all([refetchTrending(), refetchCategory()]);
    setRefreshing(false);
  }, [refetchTrending, refetchCategory]);

  const handleDramaPress = (drama: DramaboxBook) => {
    navigation.navigate("DramaboxDetail", { 
      bookId: drama.bookId, 
      title: drama.name,
      cover: drama.cover,
      introduction: drama.introduction,
    });
  };

  const handleCategoryChange = (categoryKey: string) => {
    setSelectedCategory(categoryKey);
  };

  const handleSeeAll = (categoryKey: string, title: string) => {
    navigation.navigate("DramaboxCategory", { categoryKey, title });
  };

  const handleSearchPress = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    navigation.navigate("DramaboxSearch");
  };

  const isLoading = trendingLoading && categoryLoading;
  const hasError = trendingError && categoryError;
  const isEmpty = !trendingData?.items?.length && !categoryData?.items?.length;

  if (hasError) {
    return (
      <View style={[styles.container, { paddingTop: insets.top }]}>
        <ErrorState onRetry={onRefresh} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="transparent" translucent />

      <LinearGradient
        colors={["rgba(139, 92, 246, 0.08)", "transparent"]}
        style={styles.topGlow}
        start={{ x: 0.5, y: 0 }}
        end={{ x: 0.5, y: 1 }}
      />

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={{
          paddingBottom: insets.bottom + Spacing["3xl"],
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
        <Animated.View
          entering={FadeIn.duration(400)}
          style={[styles.header, { paddingTop: insets.top + Spacing.lg }]}
        >
          <View style={styles.logoContainer}>
            <Image source={logoImage} style={styles.logoImage} contentFit="contain" />
            <View style={styles.logoTextWrapper}>
              <ThemedText style={styles.logoText}>Dramain aja</ThemedText>
              <ThemedText style={styles.logoSubtext}>by dzeck</ThemedText>
            </View>
          </View>
          <View style={styles.headerActions}>
            <Pressable
              onPress={handleSearchPress}
              style={({ pressed }) => [
                styles.iconButton,
                pressed && styles.iconButtonPressed,
              ]}
            >
              <LinearGradient
                colors={[Colors.dark.backgroundTertiary, Colors.dark.backgroundSecondary]}
                style={styles.iconButtonGradient}
              >
                <Feather name="search" size={22} color="#FFFFFF" />
              </LinearGradient>
            </Pressable>
          </View>
        </Animated.View>

        <Animated.View entering={FadeInDown.duration(400).delay(100)}>
          <PlatformSwitcher />
        </Animated.View>

        {trendingLoading ? (
          <HeroSkeleton />
        ) : trendingData?.items && trendingData.items.length > 0 ? (
          <Animated.View entering={FadeInDown.duration(500).delay(150)}>
            <DramaboxHeroCarousel
              dramas={trendingData.items}
              onDramaPress={handleDramaPress}
            />
          </Animated.View>
        ) : null}

        <Animated.View entering={FadeInDown.duration(400).delay(200)}>
          <DramaboxCategoryPills
            selectedCategory={selectedCategory}
            onCategoryChange={handleCategoryChange}
          />
        </Animated.View>

        {categoryLoading ? (
          <DramaSectionSkeleton />
        ) : categoryData?.items && categoryData.items.length > 0 ? (
          <Animated.View entering={FadeInDown.duration(400).delay(300)}>
            <DramaboxSection
              title={selectedCat?.label || "For You"}
              dramas={categoryData.items}
              onDramaPress={handleDramaPress}
              hasMore={categoryData.hasMore}
              onSeeAll={() => handleSeeAll(selectedCategory, selectedCat?.label || "For You")}
            />
          </Animated.View>
        ) : null}

        <Animated.View entering={FadeInDown.duration(400).delay(350)} style={{ paddingHorizontal: Spacing.lg }}>
        </Animated.View>

        {!isLoading && isEmpty ? (
          <Animated.View entering={FadeInDown.duration(400)} style={styles.downContainer}>
            <View style={styles.downCard}>
              <View style={styles.downIconWrapper}>
                <Feather name="alert-circle" size={32} color="#F59E0B" />
              </View>
              <ThemedText style={styles.downTitle}>Server Sedang Maintenance</ThemedText>
              <View style={styles.downDivider} />
              <ThemedText style={styles.downMessage}>
                Dramabox API sedang mengalami gangguan teknis. Tim kami sedang bekerja untuk memulihkan layanan.
              </ThemedText>
              <View style={styles.downStatusRow}>
                <View style={styles.statusDot} />
                <ThemedText style={styles.statusText}>Status: Tidak Tersedia</ThemedText>
              </View>
              <View style={styles.downActions}>
                <Pressable
                  style={styles.refreshButton}
                  onPress={onRefresh}
                >
                  <Feather name="refresh-cw" size={16} color="#FFFFFF" />
                  <ThemedText style={styles.refreshButtonText}>Coba Lagi</ThemedText>
                </Pressable>
              </View>
              <ThemedText style={styles.alternativeText}>
                Sementara itu, gunakan platform FreeReels untuk menonton drama.
              </ThemedText>
              <Pressable
                style={({ pressed }) => [
                  styles.switchPlatformButton,
                  pressed && styles.switchPlatformButtonPressed,
                ]}
                onPress={() => {
                  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
                  setPlatform("freereels");
                }}
              >
                <Feather name="arrow-right" size={16} color={Colors.dark.primary} />
                <ThemedText style={styles.switchPlatformText}>Beralih ke FreeReels</ThemedText>
              </Pressable>
            </View>
          </Animated.View>
        ) : null}

        <View style={styles.footer}>
          <View style={styles.footerDivider} />
          <ThemedText style={styles.footerDeveloper}>Developer: Dzeck YETE</ThemedText>
          <Pressable
            style={({ pressed }) => [styles.footerLink, pressed && styles.footerLinkPressed]}
            onPress={() => Linking.openURL("mailto:dramainajalah@gmail.com")}
          >
            <Feather name="mail" size={14} color={Colors.dark.primary} />
            <ThemedText style={styles.footerLinkText}>dramainajalah@gmail.com</ThemedText>
          </Pressable>
          <ThemedText style={styles.footerThanks}>Special thanks to Tg @yourealya for API</ThemedText>
        </View>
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
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: Spacing.lg,
    paddingBottom: Spacing.xl,
    zIndex: 10,
  },
  logoContainer: {
    flexDirection: "row",
    alignItems: "center",
  },
  logoImage: {
    width: 40,
    height: 40,
    borderRadius: 8,
    marginRight: Spacing.md,
  },
  logoTextWrapper: {
    flexDirection: "column",
  },
  logoText: {
    color: "#FFFFFF",
    fontSize: 22,
    fontWeight: "800",
    letterSpacing: 2,
  },
  logoSubtext: {
    color: Colors.dark.primary,
    fontSize: 11,
    fontWeight: "600",
    letterSpacing: 0.5,
    marginTop: -2,
  },
  headerActions: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.md,
  },
  iconButton: {
    borderRadius: BorderRadius.full,
    overflow: "hidden",
  },
  iconButtonPressed: {
    opacity: 0.8,
    transform: [{ scale: 0.95 }],
  },
  iconButtonGradient: {
    width: 46,
    height: 46,
    borderRadius: BorderRadius.full,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 1,
    borderColor: Colors.dark.borderLight,
  },
  downContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: Spacing.xl,
    paddingVertical: Spacing["3xl"],
    marginTop: Spacing.xl,
  },
  downCard: {
    backgroundColor: Colors.dark.backgroundSecondary,
    borderRadius: BorderRadius.xl,
    padding: Spacing.xl,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "rgba(245, 158, 11, 0.3)",
    width: "100%",
    maxWidth: 340,
  },
  downIconWrapper: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: "rgba(245, 158, 11, 0.15)",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: Spacing.lg,
  },
  downTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#FFFFFF",
    textAlign: "center",
    letterSpacing: 0.3,
  },
  downDivider: {
    width: 40,
    height: 3,
    backgroundColor: "#F59E0B",
    borderRadius: 2,
    marginVertical: Spacing.md,
  },
  downMessage: {
    fontSize: 14,
    color: Colors.dark.textSecondary,
    textAlign: "center",
    lineHeight: 22,
    marginBottom: Spacing.lg,
  },
  downStatusRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.sm,
    marginBottom: Spacing.lg,
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: "#EF4444",
  },
  statusText: {
    fontSize: 13,
    color: "#EF4444",
    fontWeight: "600",
  },
  downActions: {
    marginBottom: Spacing.lg,
  },
  refreshButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.sm,
    backgroundColor: Colors.dark.primary,
    paddingHorizontal: Spacing.xl,
    paddingVertical: Spacing.md,
    borderRadius: BorderRadius.lg,
  },
  refreshButtonText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#FFFFFF",
  },
  alternativeText: {
    fontSize: 12,
    color: Colors.dark.textMuted,
    textAlign: "center",
    lineHeight: 18,
    marginBottom: Spacing.md,
  },
  switchPlatformButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.sm,
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
    borderColor: Colors.dark.primary,
  },
  switchPlatformButtonPressed: {
    opacity: 0.8,
    backgroundColor: "rgba(229, 9, 20, 0.1)",
  },
  switchPlatformText: {
    fontSize: 14,
    fontWeight: "600",
    color: Colors.dark.primary,
  },
  footer: {
    alignItems: "center",
    paddingVertical: Spacing["2xl"],
    paddingHorizontal: Spacing.lg,
    marginTop: Spacing.xl,
  },
  footerDivider: {
    width: 60,
    height: 2,
    backgroundColor: Colors.dark.border,
    borderRadius: 1,
    marginBottom: Spacing.lg,
  },
  footerDeveloper: {
    fontSize: 13,
    fontWeight: "600",
    color: Colors.dark.textSecondary,
    marginBottom: Spacing.sm,
  },
  footerLink: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.xs,
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.md,
    borderRadius: BorderRadius.md,
  },
  footerLinkPressed: {
    backgroundColor: "rgba(229, 9, 20, 0.1)",
  },
  footerLinkText: {
    fontSize: 13,
    color: Colors.dark.primary,
    fontWeight: "500",
  },
  footerThanks: {
    fontSize: 11,
    color: Colors.dark.textMuted,
    marginTop: Spacing.sm,
    textAlign: "center",
  },
});
