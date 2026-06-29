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
import saweriaLogo from "../../assets/images/saweria-logo.png";

import { ThemedText } from "@/components/ThemedText";
import { HeroCarousel } from "@/components/HeroCarousel";
import { CategoryPills } from "@/components/CategoryPills";
import { DramaSection } from "@/components/DramaSection";
import { DramaboxSection } from "@/components/DramaboxSection";
import { DramaboxHeroCarousel } from "@/components/DramaboxHeroCarousel";
import { DramaboxCategoryPills, DRAMABOX_CATEGORIES } from "@/components/DramaboxCategoryPills";
import { RadreelSection } from "@/components/RadreelSection";
import { RadreelHeroCarousel } from "@/components/RadreelHeroCarousel";
import { RadreelCategoryPills, RADREEL_CATEGORIES } from "@/components/RadreelCategoryPills";
import { DotdramaSection } from "@/components/DotdramaSection";
import { DotdramaHeroCarousel } from "@/components/DotdramaHeroCarousel";
import { DotdramaCategoryPills, DOTDRAMA_CATEGORIES } from "@/components/DotdramaCategoryPills";
import { DramadashHeroCarousel } from "@/components/DramadashHeroCarousel";
import { DramadashCategoryPills, DRAMADASH_CATEGORIES } from "@/components/DramadashCategoryPills";
import { DramadashSection } from "@/components/DramadashSection";
import { FlickreelsHeroCarousel } from "@/components/FlickreelsHeroCarousel";
import { FlickreelsCategoryPills } from "@/components/FlickreelsCategoryPills";
import { FlickreelsSection } from "@/components/FlickreelsSection";
import { MeloloHeroCarousel } from "@/components/MeloloHeroCarousel";
import { MeloloCategoryPills, MELOLO_CATEGORIES } from "@/components/MeloloCategoryPills";
import { MeloloSection } from "@/components/MeloloSection";
import { NetshortHeroCarousel } from "@/components/NetshortHeroCarousel";
import { NetshortCategoryPills, NETSHORT_CATEGORIES } from "@/components/NetshortCategoryPills";
import { NetshortSection } from "@/components/NetshortSection";
import { MeloshortHeroCarousel } from "@/components/MeloshortHeroCarousel";
import { MeloshortCategoryPills, MELOSHORT_CATEGORIES } from "@/components/MeloshortCategoryPills";
import { MeloshortSection } from "@/components/MeloshortSection";
import { ReelshortHeroCarousel } from "@/components/ReelshortHeroCarousel";
import { ReelshortCategoryPills, REELSHORT_CATEGORIES } from "@/components/ReelshortCategoryPills";
import { ReelshortSection } from "@/components/ReelshortSection";
import { GoodshortHeroCarousel } from "@/components/GoodshortHeroCarousel";
import { GoodshortCategoryPills, GOODSHORT_CATEGORIES } from "@/components/GoodshortCategoryPills";
import { GoodshortSection } from "@/components/GoodshortSection";
import { PlatformSwitcher } from "@/components/PlatformSwitcher";
import { HeroSkeleton, DramaSectionSkeleton } from "@/components/LoadingSkeletons";
import { ErrorState } from "@/components/ErrorState";
import { Colors, Spacing, BorderRadius, Shadows } from "@/constants/theme";
import { CATEGORY_FETCHERS, fetchForYou, fetchPopular, fetchNew } from "@/lib/api";
import { fetchDramaboxForYou, fetchDramaboxTrending, fetchDramaboxLatest, fetchDramaboxByCategory } from "@/lib/dramabox-api";
import { fetchRadreelHome, fetchRadreelRank, fetchRadreelRecommend } from "@/lib/radreel-api";
import { fetchDotdramaList, fetchDotdramaRanking, fetchDotdramaTerbaru, fetchDotdramaCollections } from "@/lib/dotdrama-api";
import { fetchDramadashBanner, fetchDramadashByCategory } from "@/lib/dramadash-api";
import { fetchFlickreelsHome, fetchFlickreelsByCategory, fetchFlickreelsTrending } from "@/lib/flickreels-api";
import { fetchMeloloHome, fetchMeloloByCategory } from "@/lib/melolo-api";
import { fetchNetshortHome, fetchNetshortByCategory } from "@/lib/netshort-api";
import { fetchMeloshortHome, fetchMeloshortByCategory, fetchMeloshortTopn } from "@/lib/meloshort-api";
import { fetchReelshortHome, fetchReelshortTrending, fetchReelshortByCategory } from "@/lib/reelshort-api";
import { fetchGoodshortHome, fetchGoodshortByCategory } from "@/lib/goodshort-api";
import { GoodshortDrama } from "@/constants/goodshort-api";
import { CATEGORIES, Drama } from "@/constants/api";
import { DramaboxBook } from "@/constants/dramabox-api";
import { RadreelDrama } from "@/constants/radreel-api";
import { DotdramaDrama } from "@/constants/dotdrama-api";
import { DramadashDrama } from "@/constants/dramadash-api";
import { FlickreelsDrama, FLICKREELS_CATEGORIES } from "@/constants/flickreels-api";
import { MeloloDrama } from "@/constants/melolo-api";
import { NetshortDrama } from "@/constants/netshort-api";
import { MeloshortDrama, MELOSHORT_CATEGORIES as MELOSHORT_CATS } from "@/constants/meloshort-api";
import { ReelshortDrama, REELSHORT_CATEGORIES as REELSHORT_CATS } from "@/constants/reelshort-api";
import { usePlatform } from "@/context/PlatformContext";
import { RootStackParamList } from "@/navigation/RootStackNavigator";

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

export default function HomeScreen() {
  const insets = useSafeAreaInsets();
  const navigation = useNavigation<NavigationProp>();
  const { platform, setPlatform } = usePlatform();
  const [selectedCategory, setSelectedCategory] = useState("foryou");
  const [refreshing, setRefreshing] = useState(false);

  const [dramaboxCategory, setDramaboxCategory] = useState("foryou");
  const [radreelCategory, setRadreelCategory] = useState("foryou");
  const [dotdramaCategory, setDotdramaCategory] = useState("foryou");
  const [dramadashCategory, setDramadashCategory] = useState("foryou");
  const [flickreelsCategory, setFlickreelsCategory] = useState("foryou");
  const [meloloCategory, setMeloloCategory] = useState("foryou");
  const [netshortCategory, setNetshortCategory] = useState("foryou");
  const [meloshortCategory, setMeloshortCategory] = useState("foryou");
  const [reelshortCategory, setReelshortCategory] = useState("20047701");
  const [goodshortCategory, setGoodshortCategory] = useState("hot");

  const selectedCat = CATEGORIES.find((c) => c.key === selectedCategory);
  const selectedDramaboxCat = DRAMABOX_CATEGORIES.find((c) => c.key === dramaboxCategory);
  const selectedRadreelCat = RADREEL_CATEGORIES.find((c) => c.key === radreelCategory);
  const selectedDotdramaCat = DOTDRAMA_CATEGORIES.find((c) => c.key === dotdramaCategory);
  const selectedDramadashCat = DRAMADASH_CATEGORIES.find((c) => c.key === dramadashCategory);
  const selectedFlickreelsCat = FLICKREELS_CATEGORIES.find((c) => c.key === flickreelsCategory);
  const selectedMeloloCat = MELOLO_CATEGORIES.find((c) => c.key === meloloCategory);
  const selectedNetshortCat = NETSHORT_CATEGORIES.find((c) => c.key === netshortCategory);
  const selectedMeloshortCat = MELOSHORT_CATEGORIES.find((c) => c.key === meloshortCategory);
  const selectedReelshortCat = REELSHORT_CATEGORIES.find((c) => c.key === reelshortCategory);
  const selectedGoodshortCat = GOODSHORT_CATEGORIES.find((c) => c.key === goodshortCategory);
  const isFreeReels = platform === "freereels";
  const isDramabox = platform === "dramabox";
  const isRadreel = platform === "radreel";
  const isDotdrama = platform === "dotdrama";
  const isDramadash = platform === "dramadash";
  const isFlickreels = platform === "flickreels";
  const isMelolo = platform === "melolo";
  const isNetshort = platform === "netshort";
  const isMeloshort = platform === "meloshort";
  const isReelshort = platform === "reelshort";
  const isGoodshort = platform === "goodshort";

  const { data: popularData, isLoading: popularLoading, error: popularError, refetch: refetchPopular } = useQuery({
    queryKey: ["dramas", "popular", 0],
    queryFn: () => fetchPopular(0),
    staleTime: 5 * 60 * 1000,
    enabled: isFreeReels,
    retry: 1,
  });

  const categoryFetcher = CATEGORY_FETCHERS[selectedCategory] || fetchForYou;
  const { data: categoryData, isLoading: categoryLoading, error: categoryError, refetch: refetchCategory } = useQuery({
    queryKey: ["dramas", selectedCategory, 0],
    queryFn: () => categoryFetcher(0),
    staleTime: 5 * 60 * 1000,
    enabled: isFreeReels,
    retry: 1,
  });

  const { data: newData, isLoading: newLoading, refetch: refetchNewDramas } = useQuery({
    queryKey: ["dramas", "new", 0],
    queryFn: () => fetchNew(0),
    staleTime: 5 * 60 * 1000,
    enabled: isFreeReels,
    retry: 1,
  });

  const { data: dramaboxTrendingData, isLoading: dramaboxTrendingLoading, error: dramaboxTrendingError, refetch: refetchDramaboxTrending } = useQuery({
    queryKey: ["dramabox", "trending"],
    queryFn: () => fetchDramaboxTrending(),
    staleTime: 5 * 60 * 1000,
    enabled: isDramabox,
    retry: 1,
  });

  const { data: dramaboxCategoryData, isLoading: dramaboxCategoryLoading, error: dramaboxCategoryError, refetch: refetchDramaboxCategory } = useQuery({
    queryKey: ["dramabox", "category", dramaboxCategory],
    queryFn: () => fetchDramaboxByCategory(dramaboxCategory),
    staleTime: 5 * 60 * 1000,
    enabled: isDramabox,
    retry: 1,
  });

  const { data: radreelHomeData, isLoading: radreelHomeLoading, error: radreelHomeError, refetch: refetchRadreelHome } = useQuery({
    queryKey: ["radreel", "home", 17, 1],
    queryFn: () => fetchRadreelHome(17, 1),
    staleTime: 5 * 60 * 1000,
    enabled: isRadreel,
    retry: 1,
  });

  const { data: radreelRankData, isLoading: radreelRankLoading, error: radreelRankError, refetch: refetchRadreelRank } = useQuery({
    queryKey: ["radreel", "rank", 1, 1],
    queryFn: () => fetchRadreelRank(1, 1),
    staleTime: 5 * 60 * 1000,
    enabled: isRadreel,
    retry: 1,
  });

  const { data: radreelRecommendData, isLoading: radreelRecommendLoading, error: radreelRecommendError, refetch: refetchRadreelRecommend } = useQuery({
    queryKey: ["radreel", "recommend"],
    queryFn: () => fetchRadreelRecommend(),
    staleTime: 5 * 60 * 1000,
    enabled: isRadreel,
    retry: 1,
  });

  const { data: dotdramaListData, isLoading: dotdramaListLoading, error: dotdramaListError, refetch: refetchDotdramaList } = useQuery({
    queryKey: ["dotdrama", "list", 1, 20],
    queryFn: () => fetchDotdramaList(1, 20),
    staleTime: 5 * 60 * 1000,
    enabled: isDotdrama,
    retry: 1,
  });

  const { data: dotdramaTerbaruData, isLoading: dotdramaTerbaruLoading, error: dotdramaTerbaruError, refetch: refetchDotdramaTerbaru } = useQuery({
    queryKey: ["dotdrama", "terbaru", 1, 20],
    queryFn: () => fetchDotdramaTerbaru(1, 20),
    staleTime: 5 * 60 * 1000,
    enabled: isDotdrama,
    retry: 1,
  });

  const { data: dotdramaRankingData, isLoading: dotdramaRankingLoading, error: dotdramaRankingError, refetch: refetchDotdramaRanking } = useQuery({
    queryKey: ["dotdrama", "ranking", 1, 20],
    queryFn: () => fetchDotdramaRanking(1, 20),
    staleTime: 5 * 60 * 1000,
    enabled: isDotdrama,
    retry: 1,
  });

  const { data: dotdramaKoleksiData, isLoading: dotdramaKoleksiLoading, error: dotdramaKoleksiError, refetch: refetchDotdramaKoleksi } = useQuery({
    queryKey: ["dotdrama", "koleksi"],
    queryFn: () => fetchDotdramaCollections(),
    staleTime: 5 * 60 * 1000,
    enabled: isDotdrama,
    retry: 1,
  });

  const { data: dramadashBannerData, isLoading: dramadashBannerLoading, error: dramadashBannerError, refetch: refetchDramadashBanner } = useQuery({
    queryKey: ["dramadash", "banner"],
    queryFn: () => fetchDramadashBanner(),
    staleTime: 5 * 60 * 1000,
    enabled: isDramadash,
    retry: 1,
  });

  const { data: dramadashCategoryData, isLoading: dramadashCategoryLoading, error: dramadashCategoryError, refetch: refetchDramadashCategory } = useQuery({
    queryKey: ["dramadash", "category", dramadashCategory],
    queryFn: () => fetchDramadashByCategory(dramadashCategory),
    staleTime: 5 * 60 * 1000,
    enabled: isDramadash,
    retry: 1,
  });

  const { data: flickreelsHomeData, isLoading: flickreelsHomeLoading, error: flickreelsHomeError, refetch: refetchFlickreelsHome } = useQuery({
    queryKey: ["flickreels", "home", 1],
    queryFn: () => fetchFlickreelsHome(1, 10),
    staleTime: 5 * 60 * 1000,
    enabled: isFlickreels,
    retry: 1,
  });

  const { data: flickreelsCategoryData, isLoading: flickreelsCategoryLoading, error: flickreelsCategoryError, refetch: refetchFlickreelsCategory } = useQuery({
    queryKey: ["flickreels", "category", flickreelsCategory],
    queryFn: () => fetchFlickreelsByCategory(flickreelsCategory, 1, 10),
    staleTime: 5 * 60 * 1000,
    enabled: isFlickreels,
    retry: 1,
  });

  const { data: meloloHomeData, isLoading: meloloHomeLoading, error: meloloHomeError, refetch: refetchMeloloHome } = useQuery({
    queryKey: ["melolo", "home"],
    queryFn: () => fetchMeloloHome(),
    staleTime: 5 * 60 * 1000,
    enabled: isMelolo,
    retry: 1,
  });

  const { data: meloloCategoryData, isLoading: meloloCategoryLoading, error: meloloCategoryError, refetch: refetchMeloloCategory } = useQuery({
    queryKey: ["melolo", "category", meloloCategory],
    queryFn: () => fetchMeloloByCategory(meloloCategory, 0, 10),
    staleTime: 5 * 60 * 1000,
    enabled: isMelolo,
    retry: 1,
  });

  const { data: netshortHomeData, isLoading: netshortHomeLoading, error: netshortHomeError, refetch: refetchNetshortHome } = useQuery({
    queryKey: ["netshort", "home"],
    queryFn: () => fetchNetshortHome(),
    staleTime: 5 * 60 * 1000,
    enabled: isNetshort,
    retry: 1,
  });

  const { data: netshortCategoryData, isLoading: netshortCategoryLoading, error: netshortCategoryError, refetch: refetchNetshortCategory } = useQuery({
    queryKey: ["netshort", "category", netshortCategory],
    queryFn: () => fetchNetshortByCategory(netshortCategory, 0, 10),
    staleTime: 5 * 60 * 1000,
    enabled: isNetshort,
    retry: 1,
  });

  const { data: meloshortHomeData, isLoading: meloshortHomeLoading, error: meloshortHomeError, refetch: refetchMeloshortHome } = useQuery({
    queryKey: ["meloshort", "home"],
    queryFn: () => fetchMeloshortHome(),
    staleTime: 5 * 60 * 1000,
    enabled: isMeloshort,
    retry: 1,
  });

  const { data: meloshortTopnData, isLoading: meloshortTopnLoading, error: meloshortTopnError, refetch: refetchMeloshortTopn } = useQuery({
    queryKey: ["meloshort", "topn"],
    queryFn: () => fetchMeloshortTopn(),
    staleTime: 5 * 60 * 1000,
    enabled: isMeloshort,
    retry: 1,
  });

  const { data: meloshortCategoryData, isLoading: meloshortCategoryLoading, error: meloshortCategoryError, refetch: refetchMeloshortCategory } = useQuery({
    queryKey: ["meloshort", "category", meloshortCategory],
    queryFn: () => fetchMeloshortByCategory(meloshortCategory, 1, 10),
    staleTime: 5 * 60 * 1000,
    enabled: isMeloshort,
    retry: 1,
  });

  const { data: reelshortTrendingData, isLoading: reelshortTrendingLoading, error: reelshortTrendingError, refetch: refetchReelshortTrending } = useQuery({
    queryKey: ["reelshort", "trending"],
    queryFn: () => fetchReelshortTrending(),
    staleTime: 5 * 60 * 1000,
    enabled: isReelshort,
    retry: 1,
  });

  const { data: reelshortCategoryData, isLoading: reelshortCategoryLoading, error: reelshortCategoryError, refetch: refetchReelshortCategory } = useQuery({
    queryKey: ["reelshort", "category", reelshortCategory],
    queryFn: () => fetchReelshortByCategory(reelshortCategory, 1),
    staleTime: 5 * 60 * 1000,
    enabled: isReelshort,
    retry: 1,
  });

  const { data: goodshortHotData, isLoading: goodshortHotLoading, error: goodshortHotError, refetch: refetchGoodshortHot } = useQuery({
    queryKey: ["goodshort", "hot", 1],
    queryFn: () => fetchGoodshortHome(-1, 1, "in"),
    staleTime: 5 * 60 * 1000,
    enabled: isGoodshort,
    retry: 2,
  });

  const { data: goodshortCategoryData, isLoading: goodshortCategoryLoading, error: goodshortCategoryError, refetch: refetchGoodshortCategory } = useQuery({
    queryKey: ["goodshort", "category", goodshortCategory],
    queryFn: () => fetchGoodshortByCategory(goodshortCategory, 1),
    staleTime: 5 * 60 * 1000,
    enabled: isGoodshort,
    retry: 2,
  });

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    if (isFreeReels) {
      await Promise.all([refetchPopular(), refetchCategory(), refetchNewDramas()]);
    } else if (isDramabox) {
      await Promise.all([refetchDramaboxTrending(), refetchDramaboxCategory()]);
    } else if (isRadreel) {
      await Promise.all([refetchRadreelHome(), refetchRadreelRank(), refetchRadreelRecommend()]);
    } else if (isDotdrama) {
      await Promise.all([refetchDotdramaList(), refetchDotdramaTerbaru(), refetchDotdramaRanking(), refetchDotdramaKoleksi()]);
    } else if (isDramadash) {
      await Promise.all([refetchDramadashBanner(), refetchDramadashCategory()]);
    } else if (isFlickreels) {
      await Promise.all([refetchFlickreelsHome(), refetchFlickreelsCategory()]);
    } else if (isMelolo) {
      await Promise.all([refetchMeloloHome(), refetchMeloloCategory()]);
    } else if (isNetshort) {
      await Promise.all([refetchNetshortHome(), refetchNetshortCategory()]);
    } else if (isMeloshort) {
      await Promise.all([refetchMeloshortHome(), refetchMeloshortTopn(), refetchMeloshortCategory()]);
    } else if (isReelshort) {
      await Promise.all([refetchReelshortTrending(), refetchReelshortCategory()]);
    } else if (isGoodshort) {
      await Promise.all([refetchGoodshortHot(), refetchGoodshortCategory()]);
    }
    setRefreshing(false);
  }, [isFreeReels, isDramabox, isRadreel, isDotdrama, isDramadash, isFlickreels, isMelolo, isNetshort, isMeloshort, isReelshort, isGoodshort, refetchPopular, refetchCategory, refetchNewDramas, refetchDramaboxTrending, refetchDramaboxCategory, refetchRadreelHome, refetchRadreelRank, refetchRadreelRecommend, refetchDotdramaList, refetchDotdramaTerbaru, refetchDotdramaRanking, refetchDotdramaKoleksi, refetchDramadashBanner, refetchDramadashCategory, refetchFlickreelsHome, refetchFlickreelsCategory, refetchMeloloHome, refetchMeloloCategory, refetchNetshortHome, refetchNetshortCategory, refetchMeloshortHome, refetchMeloshortTopn, refetchMeloshortCategory, refetchReelshortTrending, refetchReelshortCategory, refetchGoodshortHot, refetchGoodshortCategory]);

  const handleDramaPress = (drama: Drama) => {
    navigation.navigate("DramaDetail", { dramaKey: drama.key, title: drama.title });
  };

  const handleDramaboxPress = (drama: DramaboxBook) => {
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

  const handleSeeAll = (category: string) => {
    const cat = CATEGORIES.find((c) => c.key === category);
    if (cat) {
      navigation.navigate("Category", { categoryKey: category, title: cat.label });
    }
  };

  const handleDramaboxSeeAll = (categoryKey: string, title: string) => {
    navigation.navigate("DramaboxCategory", { categoryKey, title });
  };

  const handleRadreelPress = (drama: RadreelDrama) => {
    navigation.navigate("RadreelDetail", { 
      dramaId: drama.fakeId || drama.id, 
      title: drama.title,
      cover: drama.cover,
      description: drama.description,
    });
  };

  const handleRadreelSeeAll = (categoryKey: string, title: string) => {
    navigation.navigate("RadreelCategory", { categoryKey, title });
  };

  const handleDotdramaPress = (drama: DotdramaDrama) => {
    navigation.navigate("DotdramaDetail", { 
      dramaId: drama.id, 
      title: drama.title,
      cover: drama.cover,
      description: drama.description,
    });
  };

  const handleDotdramaSeeAll = (categoryKey: string, title: string) => {
    navigation.navigate("DotdramaCategory", { categoryKey, title });
  };

  const handleDramadashSeeAll = (categoryKey: string, title: string) => {
    navigation.navigate("DramadashCategory", { categoryKey, title });
  };

  const handleDramadashPress = (drama: DramadashDrama) => {
    navigation.navigate("DramadashDetail", { 
      dramaId: drama.id, 
      title: drama.name,
      poster: drama.poster || undefined,
    });
  };

  const handleFlickreelsPress = (drama: FlickreelsDrama) => {
    navigation.navigate("FlickreelsDetail", { 
      dramaId: drama.playlet_id, 
      title: drama.title,
      poster: drama.cover,
    });
  };

  const handleFlickreelsSeeAll = (categoryKey: string, title: string) => {
    navigation.navigate("FlickreelsCategory", { categoryKey, title });
  };

  const handleMeloloPress = (drama: MeloloDrama) => {
    navigation.navigate("MeloloDetail", { 
      dramaId: drama.id, 
      title: drama.name,
      cover: drama.cover,
    });
  };

  const handleMeloloSeeAll = (categoryKey: string, title: string) => {
    navigation.navigate("MeloloCategory", { categoryKey, title });
  };

  const handleNetshortPress = (drama: NetshortDrama) => {
    navigation.navigate("NetshortDetail", { 
      dramaId: drama.id, 
      title: drama.name,
      cover: drama.cover,
    });
  };

  const handleNetshortSeeAll = (categoryKey: string, title: string) => {
    navigation.navigate("NetshortCategory", { categoryKey, title });
  };

  const handleMeloshortPress = (drama: MeloshortDrama) => {
    navigation.navigate("MeloshortDetail", { 
      dramaId: drama.drama_id, 
      title: drama.drama_title,
      cover: drama.drama_cover,
      description: drama.description,
    });
  };

  const handleMeloshortSeeAll = (categoryKey: string, title: string) => {
    navigation.navigate("MeloshortCategory", { categoryKey, title });
  };

  const handleReelshortPress = (drama: ReelshortDrama) => {
    navigation.navigate("ReelshortDetail", { 
      bookId: drama.book_id, 
      title: drama.title,
      cover: drama.pic,
    });
  };

  const handleReelshortSeeAll = (categoryKey: string, title: string) => {
    navigation.navigate("ReelshortCategory", { categoryKey, title });
  };

  const handleGoodshortPress = (drama: GoodshortDrama) => {
    navigation.navigate("GoodshortDetail", {
      bookId: drama.bookId,
      title: drama.bookName,
      cover: drama.cover,
      chapterCount: drama.chapterCount,
    });
  };

  const handleGoodshortSeeAll = (categoryKey: string, title: string) => {
    navigation.navigate("GoodshortCategory", { categoryKey, title });
  };

  const handleSearchPress = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    if (isFreeReels) {
      navigation.navigate("Search");
    } else if (isDramabox) {
      navigation.navigate("DramaboxSearch");
    } else if (isRadreel) {
      navigation.navigate("RadreelSearch");
    } else if (isDotdrama) {
      navigation.navigate("DotdramaSearch");
    } else if (isDramadash) {
      navigation.navigate("DramadashSearch");
    } else if (isFlickreels) {
      navigation.navigate("FlickreelsSearch");
    } else if (isMelolo) {
      navigation.navigate("MeloloSearch");
    } else if (isNetshort) {
      navigation.navigate("NetshortSearch");
    } else if (isMeloshort) {
      navigation.navigate("MeloshortSearch");
    } else if (isReelshort) {
      navigation.navigate("ReelshortSearch");
    } else if (isGoodshort) {
    }
  };

  const isLoading = isFreeReels 
    ? (popularLoading && categoryLoading) 
    : isDramabox
    ? (dramaboxTrendingLoading && dramaboxCategoryLoading)
    : isRadreel
    ? (radreelHomeLoading && radreelRankLoading)
    : isDramadash
    ? (dramadashBannerLoading && dramadashCategoryLoading)
    : isFlickreels
    ? (flickreelsHomeLoading && flickreelsCategoryLoading)
    : isMelolo
    ? (meloloHomeLoading && meloloCategoryLoading)
    : isNetshort
    ? (netshortHomeLoading && netshortCategoryLoading)
    : isMeloshort
    ? (meloshortHomeLoading && meloshortCategoryLoading)
    : isReelshort
    ? (reelshortTrendingLoading && reelshortCategoryLoading)
    : isGoodshort
    ? (goodshortHotLoading && goodshortCategoryLoading)
    : dotdramaListLoading;
  const hasError = isFreeReels 
    ? (popularError && categoryError) 
    : isDramabox
    ? (dramaboxTrendingError && dramaboxCategoryError)
    : isRadreel
    ? (radreelHomeError && !radreelRankData && !radreelRecommendData)
    : isDramadash
    ? (dramadashBannerError && dramadashCategoryError)
    : isFlickreels
    ? (flickreelsHomeError && flickreelsCategoryError)
    : isMelolo
    ? (meloloHomeError && meloloCategoryError)
    : isNetshort
    ? (netshortHomeError && netshortCategoryError)
    : isMeloshort
    ? (meloshortHomeError && meloshortCategoryError)
    : isGoodshort
    ? (goodshortHotError && goodshortCategoryError)
    : (dotdramaListError && !dotdramaListData);

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="transparent" translucent />
      
      <LinearGradient
        colors={[isFreeReels ? "rgba(229, 9, 20, 0.08)" : isDramabox ? "rgba(139, 92, 246, 0.08)" : isRadreel ? "rgba(16, 185, 129, 0.08)" : isDramadash ? "rgba(249, 115, 22, 0.08)" : "rgba(244, 63, 94, 0.08)", "transparent"]}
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
              <ThemedText style={styles.logoText}>
                Dramain aja
              </ThemedText>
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

        {isFreeReels ? (
          <>
            {popularLoading && categoryLoading ? (
              <HeroSkeleton />
            ) : (popularData?.items && popularData.items.length > 0) || (categoryData?.items && categoryData.items.length > 0) ? (
              <Animated.View entering={FadeInDown.duration(500).delay(150)}>
                <HeroCarousel
                  dramas={popularData?.items && popularData.items.length > 0 ? popularData.items : (categoryData?.items || [])}
                  onDramaPress={handleDramaPress}
                />
              </Animated.View>
            ) : null}

            <Animated.View entering={FadeInDown.duration(400).delay(200)}>
              <CategoryPills
                selectedCategory={selectedCategory}
                onCategoryChange={handleCategoryChange}
              />
            </Animated.View>

            {categoryLoading ? (
              <DramaSectionSkeleton />
            ) : (
              <Animated.View entering={FadeInDown.duration(400).delay(300)}>
                <DramaSection
                  title={selectedCat?.label || "For You"}
                  dramas={categoryData?.items || []}
                  onDramaPress={handleDramaPress}
                  hasMore={categoryData?.hasMore || false}
                  onSeeAll={() => handleSeeAll(selectedCategory)}
                  showEmptyState={true}
                />
              </Animated.View>
            )}

            <Animated.View entering={FadeInDown.duration(400).delay(350)} style={{ paddingHorizontal: Spacing.lg }}>
            </Animated.View>

            {!popularLoading && !categoryLoading && 
             (popularError || categoryError || (!popularData?.items?.length && !categoryData?.items?.length)) ? (
              <Animated.View entering={FadeInDown.duration(400)} style={styles.downContainer}>
                <View style={styles.downCard}>
                  <View style={styles.downIconWrapper}>
                    <Feather name="alert-circle" size={32} color="#E50914" />
                  </View>
                  <ThemedText style={styles.downTitle}>Server Sedang Maintenance</ThemedText>
                  <View style={[styles.downDivider, { backgroundColor: "#E50914" }]} />
                  <ThemedText style={styles.downMessage}>
                    FreeReels API sedang mengalami gangguan teknis. Tim kami sedang bekerja untuk memulihkan layanan.
                  </ThemedText>
                  <View style={styles.downStatusRow}>
                    <View style={styles.statusDot} />
                    <ThemedText style={styles.statusText}>Status: Tidak Tersedia</ThemedText>
                  </View>
                  <View style={styles.downActions}>
                    <Pressable
                      style={({ pressed }) => [
                        styles.refreshButton,
                        pressed && styles.refreshButtonPressed,
                      ]}
                      onPress={onRefresh}
                    >
                      <Feather name="refresh-cw" size={16} color="#FFFFFF" />
                      <ThemedText style={styles.refreshButtonText}>Coba Lagi</ThemedText>
                    </Pressable>
                  </View>
                  <ThemedText style={styles.alternativeText}>
                    Sementara itu, gunakan platform Dramabox untuk menonton drama.
                  </ThemedText>
                  <Pressable
                    style={({ pressed }) => [
                      styles.switchPlatformButton,
                      pressed && styles.switchPlatformButtonPressed,
                    ]}
                    onPress={() => {
                      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
                      setPlatform("dramabox");
                    }}
                  >
                    <Feather name="arrow-right" size={16} color={Colors.dark.primary} />
                    <ThemedText style={styles.switchPlatformText}>Beralih ke Dramabox</ThemedText>
                  </Pressable>
                </View>
              </Animated.View>
            ) : null}
          </>
        ) : isDramabox ? (
          <>
            {dramaboxTrendingLoading ? (
              <HeroSkeleton />
            ) : dramaboxTrendingData?.items && dramaboxTrendingData.items.length > 0 ? (
              <Animated.View entering={FadeInDown.duration(500).delay(150)}>
                <DramaboxHeroCarousel
                  dramas={dramaboxTrendingData.items}
                  onDramaPress={handleDramaboxPress}
                />
              </Animated.View>
            ) : null}

            <Animated.View entering={FadeInDown.duration(400).delay(200)}>
              <DramaboxCategoryPills
                selectedCategory={dramaboxCategory}
                onCategoryChange={setDramaboxCategory}
              />
            </Animated.View>

            {dramaboxCategoryLoading ? (
              <DramaSectionSkeleton />
            ) : (
              <View key={`dramabox-${dramaboxCategory}`}>
                <DramaboxSection
                  title={selectedDramaboxCat?.label || "For You"}
                  dramas={dramaboxCategoryData?.items || []}
                  onDramaPress={handleDramaboxPress}
                  hasMore={dramaboxCategoryData?.hasMore || false}
                  onSeeAll={() => handleDramaboxSeeAll(dramaboxCategory, selectedDramaboxCat?.label || "For You")}
                  showEmptyState={true}
                />
              </View>
            )}

            <Animated.View entering={FadeInDown.duration(400).delay(350)} style={{ paddingHorizontal: Spacing.lg }}>
            </Animated.View>

            {!dramaboxTrendingLoading && !dramaboxCategoryLoading && 
             (dramaboxTrendingError || dramaboxCategoryError || (!dramaboxTrendingData?.items?.length && !dramaboxCategoryData?.items?.length)) ? (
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
                      style={({ pressed }) => [
                        styles.refreshButton,
                        pressed && styles.refreshButtonPressed,
                      ]}
                      onPress={onRefresh}
                    >
                      <Feather name="refresh-cw" size={16} color="#FFFFFF" />
                      <ThemedText style={styles.refreshButtonText}>Coba Lagi</ThemedText>
                    </Pressable>
                  </View>
                  <ThemedText style={styles.alternativeText}>
                    Sementara itu, gunakan platform Dramabox untuk menonton drama.
                  </ThemedText>
                  <Pressable
                    style={({ pressed }) => [
                      styles.switchPlatformButton,
                      pressed && styles.switchPlatformButtonPressed,
                    ]}
                    onPress={() => {
                      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
                      setPlatform("dramabox");
                    }}
                  >
                    <Feather name="arrow-right" size={16} color={Colors.dark.primary} />
                    <ThemedText style={styles.switchPlatformText}>Beralih ke Dramabox</ThemedText>
                  </Pressable>
                </View>
              </Animated.View>
            ) : null}
          </>
        ) : isRadreel ? (
          <>
            {radreelRankLoading ? (
              <HeroSkeleton />
            ) : radreelRankData?.items && radreelRankData.items.length > 0 ? (
              <Animated.View entering={FadeInDown.duration(500).delay(150)}>
                <RadreelHeroCarousel
                  dramas={radreelRankData.items}
                  onDramaPress={handleRadreelPress}
                />
              </Animated.View>
            ) : radreelHomeData?.items && radreelHomeData.items.length > 0 ? (
              <Animated.View entering={FadeInDown.duration(500).delay(150)}>
                <RadreelHeroCarousel
                  dramas={radreelHomeData.items}
                  onDramaPress={handleRadreelPress}
                />
              </Animated.View>
            ) : null}

            <Animated.View entering={FadeInDown.duration(400).delay(200)}>
              <RadreelCategoryPills
                selectedCategory={radreelCategory}
                onCategoryChange={setRadreelCategory}
              />
            </Animated.View>

            {radreelCategory === "foryou" ? (
              radreelHomeLoading ? (
                <DramaSectionSkeleton />
              ) : (
                <View key="radreel-foryou">
                  <RadreelSection
                    title="For You"
                    dramas={radreelHomeData?.items || []}
                    onDramaPress={handleRadreelPress}
                    hasMore={true}
                    onSeeAll={() => handleRadreelSeeAll("foryou", "For You")}
                    showEmptyState={true}
                  />
                </View>
              )
            ) : radreelCategory === "ranking" ? (
              radreelRankLoading ? (
                <DramaSectionSkeleton />
              ) : (
                <View key="radreel-ranking">
                  <RadreelSection
                    title="Ranking"
                    dramas={radreelRankData?.items || []}
                    onDramaPress={handleRadreelPress}
                    hasMore={true}
                    onSeeAll={() => handleRadreelSeeAll("ranking", "Ranking")}
                    showEmptyState={true}
                    showRank={true}
                  />
                </View>
              )
            ) : radreelCategory === "recommend" ? (
              radreelRecommendLoading ? (
                <DramaSectionSkeleton />
              ) : (
                <View key="radreel-recommend">
                  <RadreelSection
                    title="Rekomendasi"
                    dramas={radreelRecommendData?.items || []}
                    onDramaPress={handleRadreelPress}
                    hasMore={true}
                    onSeeAll={() => handleRadreelSeeAll("recommend", "Rekomendasi")}
                    showEmptyState={true}
                  />
                </View>
              )
            ) : (
              radreelHomeLoading ? (
                <DramaSectionSkeleton />
              ) : (
                <View key="radreel-default">
                  <RadreelSection
                    title="For You"
                    dramas={radreelHomeData?.items || []}
                    onDramaPress={handleRadreelPress}
                    hasMore={true}
                    onSeeAll={() => handleRadreelSeeAll("foryou", "For You")}
                    showEmptyState={true}
                  />
                </View>
              )
            )}

            <Animated.View entering={FadeInDown.duration(400).delay(350)} style={{ paddingHorizontal: Spacing.lg }}>
            </Animated.View>

            {!radreelHomeLoading && !radreelRankLoading && !radreelRecommendLoading && 
             (radreelHomeError || (!radreelHomeData?.items?.length && !radreelRankData?.items?.length && !radreelRecommendData?.items?.length)) ? (
              <Animated.View entering={FadeInDown.duration(400)} style={styles.downContainer}>
                <View style={styles.downCard}>
                  <View style={styles.downIconWrapper}>
                    <Feather name="alert-circle" size={32} color="#10B981" />
                  </View>
                  <ThemedText style={styles.downTitle}>Server Sedang Maintenance</ThemedText>
                  <View style={[styles.downDivider, { backgroundColor: "#10B981" }]} />
                  <ThemedText style={styles.downMessage}>
                    RadReel API sedang mengalami gangguan teknis. Tim kami sedang bekerja untuk memulihkan layanan.
                  </ThemedText>
                  <View style={styles.downStatusRow}>
                    <View style={[styles.statusDot, { backgroundColor: "#EF4444" }]} />
                    <ThemedText style={styles.statusText}>Status: Tidak Tersedia</ThemedText>
                  </View>
                  <View style={styles.downActions}>
                    <Pressable
                      style={({ pressed }) => [
                        styles.refreshButton,
                        pressed && styles.refreshButtonPressed,
                      ]}
                      onPress={onRefresh}
                    >
                      <Feather name="refresh-cw" size={16} color="#FFFFFF" />
                      <ThemedText style={styles.refreshButtonText}>Coba Lagi</ThemedText>
                    </Pressable>
                  </View>
                  <ThemedText style={styles.alternativeText}>
                    Sementara itu, gunakan platform Dramabox untuk menonton drama.
                  </ThemedText>
                  <Pressable
                    style={({ pressed }) => [
                      styles.switchPlatformButton,
                      pressed && styles.switchPlatformButtonPressed,
                    ]}
                    onPress={() => {
                      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
                      setPlatform("dramabox");
                    }}
                  >
                    <Feather name="arrow-right" size={16} color={Colors.dark.primary} />
                    <ThemedText style={styles.switchPlatformText}>Beralih ke Dramabox</ThemedText>
                  </Pressable>
                </View>
              </Animated.View>
            ) : null}
          </>
        ) : isDotdrama ? (
          <>
            {dotdramaListLoading ? (
              <HeroSkeleton />
            ) : dotdramaListData?.items && dotdramaListData.items.length > 0 ? (
              <Animated.View entering={FadeInDown.duration(500).delay(150)}>
                <DotdramaHeroCarousel
                  dramas={dotdramaListData.items}
                  onDramaPress={handleDotdramaPress}
                />
              </Animated.View>
            ) : null}

            <Animated.View entering={FadeInDown.duration(400).delay(200)}>
              <DotdramaCategoryPills
                selectedCategory={dotdramaCategory}
                onCategoryChange={setDotdramaCategory}
              />
            </Animated.View>

            {dotdramaCategory === "foryou" ? (
              dotdramaListLoading ? (
                <DramaSectionSkeleton />
              ) : (
                <View key="dotdrama-foryou">
                  <DotdramaSection
                    title="For You"
                    dramas={dotdramaListData?.items || []}
                    onDramaPress={handleDotdramaPress}
                    hasMore={dotdramaListData?.hasMore || false}
                    onSeeAll={() => handleDotdramaSeeAll("foryou", "For You")}
                    showEmptyState={true}
                  />
                </View>
              )
            ) : dotdramaCategory === "terbaru" ? (
              dotdramaTerbaruLoading ? (
                <DramaSectionSkeleton />
              ) : (
                <View key="dotdrama-terbaru">
                  <DotdramaSection
                    title="Terbaru"
                    dramas={dotdramaTerbaruData?.items || []}
                    onDramaPress={handleDotdramaPress}
                    hasMore={dotdramaTerbaruData?.hasMore || false}
                    onSeeAll={() => handleDotdramaSeeAll("terbaru", "Terbaru")}
                    showEmptyState={true}
                  />
                </View>
              )
            ) : dotdramaCategory === "ranking" ? (
              dotdramaRankingLoading ? (
                <DramaSectionSkeleton />
              ) : (
                <View key="dotdrama-ranking">
                  <DotdramaSection
                    title="Ranking"
                    dramas={dotdramaRankingData?.items || []}
                    onDramaPress={handleDotdramaPress}
                    hasMore={dotdramaRankingData?.hasMore || false}
                    onSeeAll={() => handleDotdramaSeeAll("ranking", "Ranking")}
                    showEmptyState={true}
                    showRank={true}
                  />
                </View>
              )
            ) : dotdramaCategory === "koleksi" ? (
              dotdramaKoleksiLoading ? (
                <DramaSectionSkeleton />
              ) : (
                <View key="dotdrama-koleksi">
                  <DotdramaSection
                    title="Koleksi"
                    dramas={dotdramaKoleksiData?.items || []}
                    onDramaPress={handleDotdramaPress}
                    hasMore={dotdramaKoleksiData?.hasMore || false}
                    onSeeAll={() => handleDotdramaSeeAll("koleksi", "Koleksi")}
                    showEmptyState={true}
                  />
                </View>
              )
            ) : (
              dotdramaListLoading ? (
                <DramaSectionSkeleton />
              ) : (
                <View key="dotdrama-default">
                  <DotdramaSection
                    title="For You"
                    dramas={dotdramaListData?.items || []}
                    onDramaPress={handleDotdramaPress}
                    hasMore={dotdramaListData?.hasMore || false}
                    onSeeAll={() => handleDotdramaSeeAll("foryou", "For You")}
                    showEmptyState={true}
                  />
                </View>
              )
            )}

            <Animated.View entering={FadeInDown.duration(400).delay(350)} style={{ paddingHorizontal: Spacing.lg }}>
            </Animated.View>

            {!dotdramaListLoading && (dotdramaListError || !dotdramaListData?.items?.length) ? (
              <Animated.View entering={FadeInDown.duration(400)} style={styles.downContainer}>
                <View style={styles.downCard}>
                  <View style={styles.downIconWrapper}>
                    <Feather name="alert-circle" size={32} color="#F43F5E" />
                  </View>
                  <ThemedText style={styles.downTitle}>Server Sedang Maintenance</ThemedText>
                  <View style={[styles.downDivider, { backgroundColor: "#F43F5E" }]} />
                  <ThemedText style={styles.downMessage}>
                    DotDrama API sedang mengalami gangguan teknis. Tim kami sedang bekerja untuk memulihkan layanan.
                  </ThemedText>
                  <View style={styles.downStatusRow}>
                    <View style={[styles.statusDot, { backgroundColor: "#EF4444" }]} />
                    <ThemedText style={styles.statusText}>Status: Tidak Tersedia</ThemedText>
                  </View>
                  <View style={styles.downActions}>
                    <Pressable
                      style={({ pressed }) => [
                        styles.refreshButton,
                        pressed && styles.refreshButtonPressed,
                      ]}
                      onPress={onRefresh}
                    >
                      <Feather name="refresh-cw" size={16} color="#FFFFFF" />
                      <ThemedText style={styles.refreshButtonText}>Coba Lagi</ThemedText>
                    </Pressable>
                  </View>
                  <ThemedText style={styles.alternativeText}>
                    Sementara itu, gunakan platform Dramabox untuk menonton drama.
                  </ThemedText>
                  <Pressable
                    style={({ pressed }) => [
                      styles.switchPlatformButton,
                      pressed && styles.switchPlatformButtonPressed,
                    ]}
                    onPress={() => {
                      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
                      setPlatform("dramabox");
                    }}
                  >
                    <Feather name="arrow-right" size={16} color={Colors.dark.primary} />
                    <ThemedText style={styles.switchPlatformText}>Beralih ke Dramabox</ThemedText>
                  </Pressable>
                </View>
              </Animated.View>
            ) : null}
          </>
        ) : isDramadash ? (
          <>
            {dramadashBannerLoading ? (
              <HeroSkeleton />
            ) : dramadashBannerData?.items && dramadashBannerData.items.length > 0 ? (
              <Animated.View entering={FadeInDown.duration(500).delay(150)}>
                <DramadashHeroCarousel
                  dramas={dramadashBannerData.items}
                  onDramaPress={handleDramadashPress}
                />
              </Animated.View>
            ) : null}

            <Animated.View entering={FadeInDown.duration(400).delay(200)}>
              <DramadashCategoryPills
                selectedCategory={dramadashCategory}
                onCategoryChange={setDramadashCategory}
              />
            </Animated.View>

            {dramadashCategoryLoading ? (
              <DramaSectionSkeleton />
            ) : (
              <View key={`dramadash-${dramadashCategory}`}>
                <DramadashSection
                  title={selectedDramadashCat?.label || "For You"}
                  items={dramadashCategoryData?.items || []}
                  onDramaPress={handleDramadashPress}
                  onSeeAll={() => handleDramadashSeeAll(dramadashCategory, selectedDramadashCat?.label || "For You")}
                  size="medium"
                  showRank={dramadashCategory === "trending" || dramadashCategory === "populer"}
                />
              </View>
            )}

            <Animated.View entering={FadeInDown.duration(400).delay(350)} style={{ paddingHorizontal: Spacing.lg }}>
            </Animated.View>

            {!dramadashBannerLoading && !dramadashCategoryLoading && 
             (dramadashBannerError || dramadashCategoryError || (!dramadashBannerData?.items?.length && !dramadashCategoryData?.items?.length)) ? (
              <Animated.View entering={FadeInDown.duration(400)} style={styles.downContainer}>
                <View style={styles.downCard}>
                  <View style={styles.downIconWrapper}>
                    <Feather name="alert-circle" size={32} color="#F59E0B" />
                  </View>
                  <ThemedText style={styles.downTitle}>Server Sedang Maintenance</ThemedText>
                  <View style={styles.downDivider} />
                  <ThemedText style={styles.downMessage}>
                    DramaDash API sedang mengalami gangguan teknis. Tim kami sedang bekerja untuk memulihkan layanan.
                  </ThemedText>
                  <View style={styles.downStatusRow}>
                    <View style={styles.statusDot} />
                    <ThemedText style={styles.statusText}>Status: Tidak Tersedia</ThemedText>
                  </View>
                  <View style={styles.downActions}>
                    <Pressable
                      style={({ pressed }) => [
                        styles.refreshButton,
                        pressed && styles.refreshButtonPressed,
                      ]}
                      onPress={onRefresh}
                    >
                      <Feather name="refresh-cw" size={16} color="#FFFFFF" />
                      <ThemedText style={styles.refreshButtonText}>Coba Lagi</ThemedText>
                    </Pressable>
                  </View>
                  <ThemedText style={styles.alternativeText}>
                    Sementara itu, gunakan platform Dramabox untuk menonton drama.
                  </ThemedText>
                  <Pressable
                    style={({ pressed }) => [
                      styles.switchPlatformButton,
                      pressed && styles.switchPlatformButtonPressed,
                    ]}
                    onPress={() => {
                      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
                      setPlatform("dramabox");
                    }}
                  >
                    <Feather name="arrow-right" size={16} color={Colors.dark.primary} />
                    <ThemedText style={styles.switchPlatformText}>Beralih ke Dramabox</ThemedText>
                  </Pressable>
                </View>
              </Animated.View>
            ) : null}
          </>
        ) : isFlickreels ? (
          <>
            {flickreelsHomeLoading ? (
              <HeroSkeleton />
            ) : flickreelsHomeData?.items && flickreelsHomeData.items.length > 0 ? (
              <Animated.View entering={FadeInDown.duration(500).delay(150)}>
                <FlickreelsHeroCarousel
                  dramas={flickreelsHomeData.items}
                  onDramaPress={handleFlickreelsPress}
                />
              </Animated.View>
            ) : null}

            <Animated.View entering={FadeInDown.duration(400).delay(200)}>
              <FlickreelsCategoryPills
                selectedCategory={flickreelsCategory}
                onCategoryChange={setFlickreelsCategory}
              />
            </Animated.View>

            {flickreelsCategoryLoading ? (
              <DramaSectionSkeleton />
            ) : (
              <View key={`flickreels-${flickreelsCategory}`}>
                <FlickreelsSection
                  title={selectedFlickreelsCat?.label || "For You"}
                  dramas={flickreelsCategoryData?.items || []}
                  onDramaPress={handleFlickreelsPress}
                  hasMore={flickreelsCategoryData?.hasMore || false}
                  onSeeAll={() => handleFlickreelsSeeAll(flickreelsCategory, selectedFlickreelsCat?.label || "For You")}
                  showEmptyState={true}
                  showRank={flickreelsCategory === "trending" || flickreelsCategory === "populer"}
                />
              </View>
            )}

            <Animated.View entering={FadeInDown.duration(400).delay(350)} style={{ paddingHorizontal: Spacing.lg }}>
            </Animated.View>

            {!flickreelsHomeLoading && !flickreelsCategoryLoading && 
             (flickreelsHomeError || flickreelsCategoryError || (!flickreelsHomeData?.items?.length && !flickreelsCategoryData?.items?.length)) ? (
              <Animated.View entering={FadeInDown.duration(400)} style={styles.downContainer}>
                <View style={styles.downCard}>
                  <View style={styles.downIconWrapper}>
                    <Feather name="alert-circle" size={32} color="#06B6D4" />
                  </View>
                  <ThemedText style={styles.downTitle}>Server Sedang Maintenance</ThemedText>
                  <View style={[styles.downDivider, { backgroundColor: "#06B6D4" }]} />
                  <ThemedText style={styles.downMessage}>
                    FlickReels API sedang mengalami gangguan teknis. Tim kami sedang bekerja untuk memulihkan layanan.
                  </ThemedText>
                  <View style={styles.downStatusRow}>
                    <View style={styles.statusDot} />
                    <ThemedText style={styles.statusText}>Status: Tidak Tersedia</ThemedText>
                  </View>
                  <View style={styles.downActions}>
                    <Pressable
                      style={({ pressed }) => [
                        styles.refreshButton,
                        pressed && styles.refreshButtonPressed,
                      ]}
                      onPress={onRefresh}
                    >
                      <Feather name="refresh-cw" size={16} color="#FFFFFF" />
                      <ThemedText style={styles.refreshButtonText}>Coba Lagi</ThemedText>
                    </Pressable>
                  </View>
                  <ThemedText style={styles.alternativeText}>
                    Sementara itu, gunakan platform Dramabox untuk menonton drama.
                  </ThemedText>
                  <Pressable
                    style={({ pressed }) => [
                      styles.switchPlatformButton,
                      pressed && styles.switchPlatformButtonPressed,
                    ]}
                    onPress={() => {
                      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
                      setPlatform("dramabox");
                    }}
                  >
                    <Feather name="arrow-right" size={16} color={Colors.dark.primary} />
                    <ThemedText style={styles.switchPlatformText}>Beralih ke Dramabox</ThemedText>
                  </Pressable>
                </View>
              </Animated.View>
            ) : null}
          </>
        ) : isMelolo ? (
          <>
            {meloloHomeLoading ? (
              <HeroSkeleton />
            ) : meloloHomeData?.items && meloloHomeData.items.length > 0 ? (
              <Animated.View entering={FadeInDown.duration(500).delay(150)}>
                <MeloloHeroCarousel
                  dramas={meloloHomeData.items}
                  onDramaPress={handleMeloloPress}
                />
              </Animated.View>
            ) : null}

            <Animated.View entering={FadeInDown.duration(400).delay(200)}>
              <MeloloCategoryPills
                selectedCategory={meloloCategory}
                onCategoryChange={setMeloloCategory}
              />
            </Animated.View>

            {meloloCategoryLoading ? (
              <DramaSectionSkeleton />
            ) : (
              <View key={`melolo-${meloloCategory}`}>
                <MeloloSection
                  title={selectedMeloloCat?.label || "For You"}
                  dramas={meloloCategoryData?.items || []}
                  onDramaPress={handleMeloloPress}
                  hasMore={meloloCategoryData?.hasMore || false}
                  onSeeAll={() => handleMeloloSeeAll(meloloCategory, selectedMeloloCat?.label || "For You")}
                  showEmptyState={true}
                />
              </View>
            )}

            <Animated.View entering={FadeInDown.duration(400).delay(350)} style={{ paddingHorizontal: Spacing.lg }}>
            </Animated.View>

            {!meloloHomeLoading && !meloloCategoryLoading && 
             (meloloHomeError || meloloCategoryError || (!meloloHomeData?.items?.length && !meloloCategoryData?.items?.length)) ? (
              <Animated.View entering={FadeInDown.duration(400)} style={styles.downContainer}>
                <View style={styles.downCard}>
                  <View style={styles.downIconWrapper}>
                    <Feather name="alert-circle" size={32} color="#8B5CF6" />
                  </View>
                  <ThemedText style={styles.downTitle}>Server Sedang Maintenance</ThemedText>
                  <View style={[styles.downDivider, { backgroundColor: "#8B5CF6" }]} />
                  <ThemedText style={styles.downMessage}>
                    Melolo API sedang mengalami gangguan teknis. Tim kami sedang bekerja untuk memulihkan layanan.
                  </ThemedText>
                  <View style={styles.downStatusRow}>
                    <View style={styles.statusDot} />
                    <ThemedText style={styles.statusText}>Status: Tidak Tersedia</ThemedText>
                  </View>
                  <View style={styles.downActions}>
                    <Pressable
                      style={({ pressed }) => [
                        styles.refreshButton,
                        pressed && styles.refreshButtonPressed,
                      ]}
                      onPress={onRefresh}
                    >
                      <Feather name="refresh-cw" size={16} color="#FFFFFF" />
                      <ThemedText style={styles.refreshButtonText}>Coba Lagi</ThemedText>
                    </Pressable>
                  </View>
                  <ThemedText style={styles.alternativeText}>
                    Sementara itu, gunakan platform Dramabox untuk menonton drama.
                  </ThemedText>
                  <Pressable
                    style={({ pressed }) => [
                      styles.switchPlatformButton,
                      pressed && styles.switchPlatformButtonPressed,
                    ]}
                    onPress={() => {
                      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
                      setPlatform("dramabox");
                    }}
                  >
                    <Feather name="arrow-right" size={16} color={Colors.dark.primary} />
                    <ThemedText style={styles.switchPlatformText}>Beralih ke Dramabox</ThemedText>
                  </Pressable>
                </View>
              </Animated.View>
            ) : null}
          </>
        ) : isNetshort ? (
          <>
            {netshortHomeLoading ? (
              <HeroSkeleton />
            ) : netshortHomeData?.items && netshortHomeData.items.length > 0 ? (
              <Animated.View entering={FadeInDown.duration(500).delay(150)}>
                <NetshortHeroCarousel
                  dramas={netshortHomeData.items}
                  onDramaPress={handleNetshortPress}
                />
              </Animated.View>
            ) : null}

            <Animated.View entering={FadeInDown.duration(400).delay(200)}>
              <NetshortCategoryPills
                selectedCategory={netshortCategory}
                onCategoryChange={setNetshortCategory}
              />
            </Animated.View>

            {netshortCategoryLoading ? (
              <DramaSectionSkeleton />
            ) : (
              <View key={`netshort-${netshortCategory}`}>
                <NetshortSection
                  title={selectedNetshortCat?.label || "For You"}
                  dramas={netshortCategoryData?.items || []}
                  onDramaPress={handleNetshortPress}
                  hasMore={netshortCategoryData?.hasMore || false}
                  onSeeAll={() => handleNetshortSeeAll(netshortCategory, selectedNetshortCat?.label || "For You")}
                  showEmptyState={true}
                />
              </View>
            )}

            <Animated.View entering={FadeInDown.duration(400).delay(350)} style={{ paddingHorizontal: Spacing.lg }}>
            </Animated.View>

            {!netshortHomeLoading && !netshortCategoryLoading && 
             (netshortHomeError || netshortCategoryError || (!netshortHomeData?.items?.length && !netshortCategoryData?.items?.length)) ? (
              <Animated.View entering={FadeInDown.duration(400)} style={styles.downContainer}>
                <View style={styles.downCard}>
                  <View style={styles.downIconWrapper}>
                    <Feather name="alert-circle" size={32} color="#10B981" />
                  </View>
                  <ThemedText style={styles.downTitle}>Server Sedang Maintenance</ThemedText>
                  <View style={[styles.downDivider, { backgroundColor: "#10B981" }]} />
                  <ThemedText style={styles.downMessage}>
                    NetShort API sedang mengalami gangguan teknis. Tim kami sedang bekerja untuk memulihkan layanan.
                  </ThemedText>
                  <View style={styles.downStatusRow}>
                    <View style={styles.statusDot} />
                    <ThemedText style={styles.statusText}>Status: Tidak Tersedia</ThemedText>
                  </View>
                  <View style={styles.downActions}>
                    <Pressable
                      style={({ pressed }) => [
                        styles.refreshButton,
                        pressed && styles.refreshButtonPressed,
                      ]}
                      onPress={onRefresh}
                    >
                      <Feather name="refresh-cw" size={16} color="#FFFFFF" />
                      <ThemedText style={styles.refreshButtonText}>Coba Lagi</ThemedText>
                    </Pressable>
                  </View>
                  <ThemedText style={styles.alternativeText}>
                    Sementara itu, gunakan platform Dramabox untuk menonton drama.
                  </ThemedText>
                  <Pressable
                    style={({ pressed }) => [
                      styles.switchPlatformButton,
                      pressed && styles.switchPlatformButtonPressed,
                    ]}
                    onPress={() => {
                      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
                      setPlatform("dramabox");
                    }}
                  >
                    <Feather name="arrow-right" size={16} color={Colors.dark.primary} />
                    <ThemedText style={styles.switchPlatformText}>Beralih ke Dramabox</ThemedText>
                  </Pressable>
                </View>
              </Animated.View>
            ) : null}
          </>
        ) : isMeloshort ? (
          <>
            {meloshortHomeLoading ? (
              <HeroSkeleton />
            ) : meloshortHomeData?.items && meloshortHomeData.items.length > 0 ? (
              <Animated.View entering={FadeInDown.duration(500).delay(150)}>
                <MeloshortHeroCarousel
                  dramas={meloshortHomeData.items}
                  onDramaPress={handleMeloshortPress}
                />
              </Animated.View>
            ) : null}

            <Animated.View entering={FadeInDown.duration(400).delay(200)}>
              <MeloshortCategoryPills
                selectedCategory={meloshortCategory}
                onCategoryChange={setMeloshortCategory}
              />
            </Animated.View>

            {meloshortCategoryLoading ? (
              <DramaSectionSkeleton />
            ) : (
              <View key={`meloshort-${meloshortCategory}`}>
                <MeloshortSection
                  title={selectedMeloshortCat?.label || "Untuk Kamu"}
                  dramas={meloshortCategoryData?.items || []}
                  onDramaPress={handleMeloshortPress}
                  hasMore={meloshortCategoryData?.hasMore || false}
                  onSeeAll={() => handleMeloshortSeeAll(meloshortCategory, selectedMeloshortCat?.label || "Untuk Kamu")}
                  showEmptyState={true}
                  showRank={meloshortCategory === "trending" || meloshortCategory === "ranking"}
                />
              </View>
            )}

            {meloshortTopnData?.items && meloshortTopnData.items.length > 0 ? (
              <MeloshortSection
                title="Top 10 Minggu Ini"
                dramas={meloshortTopnData.items}
                onDramaPress={handleMeloshortPress}
                hasMore={false}
                onSeeAll={() => handleMeloshortSeeAll("ranking", "Ranking")}
                showEmptyState={false}
                showRank={true}
              />
            ) : null}

            <Animated.View entering={FadeInDown.duration(400).delay(350)} style={{ paddingHorizontal: Spacing.lg }}>
            </Animated.View>

            {!meloshortHomeLoading && !meloshortCategoryLoading && 
             (meloshortHomeError || meloshortCategoryError || (!meloshortHomeData?.items?.length && !meloshortCategoryData?.items?.length)) ? (
              <Animated.View entering={FadeInDown.duration(400)} style={styles.downContainer}>
                <View style={styles.downCard}>
                  <View style={styles.downIconWrapper}>
                    <Feather name="alert-circle" size={32} color="#F97316" />
                  </View>
                  <ThemedText style={styles.downTitle}>Server Sedang Maintenance</ThemedText>
                  <View style={[styles.downDivider, { backgroundColor: "#F97316" }]} />
                  <ThemedText style={styles.downMessage}>
                    MeloShort API sedang mengalami gangguan teknis. Tim kami sedang bekerja untuk memulihkan layanan.
                  </ThemedText>
                  <View style={styles.downStatusRow}>
                    <View style={styles.statusDot} />
                    <ThemedText style={styles.statusText}>Status: Tidak Tersedia</ThemedText>
                  </View>
                  <View style={styles.downActions}>
                    <Pressable
                      style={({ pressed }) => [
                        styles.refreshButton,
                        pressed && styles.refreshButtonPressed,
                      ]}
                      onPress={onRefresh}
                    >
                      <Feather name="refresh-cw" size={16} color="#FFFFFF" />
                      <ThemedText style={styles.refreshButtonText}>Coba Lagi</ThemedText>
                    </Pressable>
                  </View>
                  <ThemedText style={styles.alternativeText}>
                    Sementara itu, gunakan platform Dramabox untuk menonton drama.
                  </ThemedText>
                  <Pressable
                    style={({ pressed }) => [
                      styles.switchPlatformButton,
                      pressed && styles.switchPlatformButtonPressed,
                    ]}
                    onPress={() => {
                      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
                      setPlatform("dramabox");
                    }}
                  >
                    <Feather name="arrow-right" size={16} color={Colors.dark.primary} />
                    <ThemedText style={styles.switchPlatformText}>Beralih ke Dramabox</ThemedText>
                  </Pressable>
                </View>
              </Animated.View>
            ) : null}
          </>
        ) : isReelshort ? (
          <>
            {reelshortTrendingLoading ? (
              <HeroSkeleton />
            ) : reelshortTrendingData?.items && reelshortTrendingData.items.length > 0 ? (
              <Animated.View entering={FadeInDown.duration(500).delay(150)}>
                <ReelshortHeroCarousel
                  dramas={reelshortTrendingData.items}
                  onDramaPress={handleReelshortPress}
                />
              </Animated.View>
            ) : null}

            <Animated.View entering={FadeInDown.duration(400).delay(200)}>
              <ReelshortCategoryPills
                selectedCategory={reelshortCategory}
                onCategoryChange={setReelshortCategory}
              />
            </Animated.View>

            {reelshortCategoryLoading ? (
              <DramaSectionSkeleton />
            ) : (
              <View key={`reelshort-${reelshortCategory}`}>
                <ReelshortSection
                  title={selectedReelshortCat?.label || "Populer"}
                  dramas={reelshortCategoryData?.items || []}
                  onDramaPress={handleReelshortPress}
                  hasMore={reelshortCategoryData?.hasMore || false}
                  onSeeAll={() => handleReelshortSeeAll(reelshortCategory, selectedReelshortCat?.label || "Populer")}
                  showEmptyState={true}
                  showRank={reelshortCategory === "trending" || reelshortCategory === "ranking"}
                />
              </View>
            )}

            <Animated.View entering={FadeInDown.duration(400).delay(350)} style={{ paddingHorizontal: Spacing.lg }}>
            </Animated.View>

            {!reelshortTrendingLoading && !reelshortCategoryLoading && 
             (reelshortTrendingError || reelshortCategoryError || (!reelshortTrendingData?.items?.length && !reelshortCategoryData?.items?.length)) ? (
              <Animated.View entering={FadeInDown.duration(400)} style={styles.downContainer}>
                <View style={styles.downCard}>
                  <View style={styles.downIconWrapper}>
                    <Feather name="alert-circle" size={32} color="#FF6B35" />
                  </View>
                  <ThemedText style={styles.downTitle}>Server Sedang Maintenance</ThemedText>
                  <View style={[styles.downDivider, { backgroundColor: "#FF6B35" }]} />
                  <ThemedText style={styles.downMessage}>
                    ReelShort API sedang mengalami gangguan teknis. Tim kami sedang bekerja untuk memulihkan layanan.
                  </ThemedText>
                  <View style={styles.downStatusRow}>
                    <View style={styles.statusDot} />
                    <ThemedText style={styles.statusText}>Status: Tidak Tersedia</ThemedText>
                  </View>
                  <View style={styles.downActions}>
                    <Pressable
                      style={({ pressed }) => [
                        styles.refreshButton,
                        pressed && styles.refreshButtonPressed,
                      ]}
                      onPress={onRefresh}
                    >
                      <Feather name="refresh-cw" size={16} color="#FFFFFF" />
                      <ThemedText style={styles.refreshButtonText}>Coba Lagi</ThemedText>
                    </Pressable>
                  </View>
                  <ThemedText style={styles.alternativeText}>
                    Sementara itu, gunakan platform Dramabox untuk menonton drama.
                  </ThemedText>
                  <Pressable
                    style={({ pressed }) => [
                      styles.switchPlatformButton,
                      pressed && styles.switchPlatformButtonPressed,
                    ]}
                    onPress={() => {
                      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
                      setPlatform("dramabox");
                    }}
                  >
                    <Feather name="arrow-right" size={16} color={Colors.dark.primary} />
                    <ThemedText style={styles.switchPlatformText}>Beralih ke Dramabox</ThemedText>
                  </Pressable>
                </View>
              </Animated.View>
            ) : null}
          </>
        ) : isGoodshort ? (
          <>
            {goodshortHotLoading ? (
              <HeroSkeleton />
            ) : goodshortHotData?.items && goodshortHotData.items.length > 0 ? (
              <Animated.View entering={FadeInDown.duration(500).delay(150)}>
                <GoodshortHeroCarousel
                  dramas={goodshortHotData.items}
                  onDramaPress={handleGoodshortPress}
                />
              </Animated.View>
            ) : null}

            <Animated.View entering={FadeInDown.duration(400).delay(200)}>
              <GoodshortCategoryPills
                selectedCategory={goodshortCategory}
                onCategoryChange={setGoodshortCategory}
              />
            </Animated.View>

            {goodshortCategoryLoading ? (
              <DramaSectionSkeleton />
            ) : (
              <View key={`goodshort-${goodshortCategory}`}>
                <GoodshortSection
                  title={selectedGoodshortCat?.label || "Tren"}
                  dramas={goodshortCategoryData?.items || []}
                  onDramaPress={handleGoodshortPress}
                  hasMore={goodshortCategoryData?.hasMore || false}
                  onSeeAll={() => handleGoodshortSeeAll(goodshortCategory, selectedGoodshortCat?.label || "Tren")}
                  showEmptyState={true}
                />
              </View>
            )}

            {!goodshortHotLoading && !goodshortCategoryLoading &&
             (goodshortHotError || goodshortCategoryError || (!goodshortHotData?.items?.length && !goodshortCategoryData?.items?.length)) ? (
              <Animated.View entering={FadeInDown.duration(400)} style={styles.downContainer}>
                <View style={styles.downCard}>
                  <View style={styles.downIconWrapper}>
                    <Feather name="alert-circle" size={32} color={Colors.dark.primary} />
                  </View>
                  <ThemedText style={styles.downTitle}>Server Sedang Maintenance</ThemedText>
                  <View style={styles.downDivider} />
                  <ThemedText style={styles.downMessage}>
                    GoodShort API sedang mengalami gangguan teknis. Tim kami sedang bekerja untuk memulihkan layanan.
                  </ThemedText>
                  <View style={styles.downStatusRow}>
                    <View style={styles.statusDot} />
                    <ThemedText style={styles.statusText}>Status: Tidak Tersedia</ThemedText>
                  </View>
                  <View style={styles.downActions}>
                    <Pressable
                      style={({ pressed }) => [
                        styles.refreshButton,
                        pressed && styles.refreshButtonPressed,
                      ]}
                      onPress={onRefresh}
                    >
                      <Feather name="refresh-cw" size={16} color="#FFFFFF" />
                      <ThemedText style={styles.refreshButtonText}>Coba Lagi</ThemedText>
                    </Pressable>
                  </View>
                </View>
              </Animated.View>
            ) : null}
          </>
        ) : null}

        <Animated.View entering={FadeInDown.duration(400).delay(400)} style={styles.donationSection}>
          <Pressable
            style={({ pressed }) => [styles.donationCard, pressed && styles.donationCardPressed]}
            onPress={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              Linking.openURL("https://saweria.co/dugongyete");
            }}
          >
            <Image source={saweriaLogo} style={styles.saweriaLogo} contentFit="contain" />
            <View style={styles.donationTextContainer}>
              <ThemedText style={styles.donationTitle}>Traktir Ngopi</ThemedText>
              <ThemedText style={styles.donationSubtitle}>Dukung developer via Saweria</ThemedText>
            </View>
            <View style={styles.donationArrow}>
              <Feather name="external-link" size={18} color={Colors.dark.primary} />
            </View>
          </Pressable>
        </Animated.View>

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
  refreshButtonPressed: {
    opacity: 0.8,
    transform: [{ scale: 0.97 }],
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
  donationSection: {
    paddingHorizontal: Spacing.lg,
    marginTop: Spacing["2xl"],
  },
  donationCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.dark.backgroundSecondary,
    borderRadius: BorderRadius.lg,
    padding: Spacing.md,
    borderWidth: 1,
    borderColor: "rgba(255, 165, 0, 0.3)",
  },
  donationCardPressed: {
    opacity: 0.8,
    backgroundColor: "rgba(255, 165, 0, 0.1)",
  },
  saweriaLogo: {
    width: 50,
    height: 50,
    borderRadius: BorderRadius.md,
  },
  donationTextContainer: {
    flex: 1,
    marginLeft: Spacing.md,
  },
  donationTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: "#FFFFFF",
  },
  donationSubtitle: {
    fontSize: 12,
    color: Colors.dark.textSecondary,
    marginTop: 2,
  },
  donationArrow: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "rgba(229, 9, 20, 0.1)",
    justifyContent: "center",
    alignItems: "center",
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
