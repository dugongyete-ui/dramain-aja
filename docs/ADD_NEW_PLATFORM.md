# Template Prompt: Menambahkan Platform Streaming Baru

Gunakan template prompt di bawah ini saat Anda ingin menambahkan platform streaming baru ke aplikasi Dramain Aja.

---

## PROMPT TEMPLATE

Salin dan sesuaikan prompt berikut:

```
Tolong tambahkan platform streaming baru bernama "[NAMA_PLATFORM]" ke aplikasi Dramain Aja.

## Informasi API

- Base URL API: [URL_API_PLATFORM]
- Contoh endpoint yang tersedia:
  - Home/Daftar drama: [ENDPOINT_HOME]
  - Detail drama: [ENDPOINT_DETAIL]
  - Episode list: [ENDPOINT_EPISODES]
  - Play video: [ENDPOINT_PLAY]
  - Search: [ENDPOINT_SEARCH]
  - (tambahkan endpoint lain jika ada)

## Kategori yang Diinginkan

Buat kategori-kategori berikut untuk platform ini:
- For You / Untuk Kamu
- Trending / Populer
- Terbaru
- (tambahkan kategori lain sesuai kebutuhan)

## Persyaratan Fitur (WAJIB)

Platform baru harus memiliki semua fitur berikut:

### 1. Halaman Home Platform
- Tampilan carousel/banner untuk drama unggulan
- Kategori section horizontal dengan scroll
- Pills kategori yang bisa diklik untuk filter
- Tombol "Lihat Semua" untuk setiap kategori

### 2. Halaman Kategori (Category Screen)
- Grid layout 2 kolom untuk daftar drama
- **WAJIB: Tombol "Muat Lebih Banyak"** untuk pagination
- Pull-to-refresh untuk memperbarui data
- Skeleton loading saat memuat data
- Empty state jika tidak ada drama
- Error state dengan tombol retry
- **WAJIB: Tombol kembali di header**

### 3. Halaman Detail Drama
- Poster/cover drama
- Judul dan deskripsi
- Daftar episode dengan scroll horizontal
- Tombol "Tonton Sekarang" untuk episode pertama
- Badge untuk episode terkunci (jika ada)
- Pull-to-refresh
- **WAJIB: Tombol kembali di header**

### 4. Halaman Watch/Tonton Video
- Video player dengan kontrol native
- Informasi episode yang sedang diputar
- Navigasi episode (sebelumnya/selanjutnya)
- Daftar episode dengan pagination
- Tombol fullscreen
- **WAJIB: Tombol kembali di header**
- Error handling jika video tidak tersedia
- Tombol "Coba Episode Berikutnya" jika video error

### 5. Halaman Search
- Input pencarian dengan debounce
- Hasil pencarian dalam grid
- Loading state saat mencari
- Empty state jika tidak ditemukan
- **WAJIB: Tombol kembali di header**

### 6. Integrasi dengan Platform Switcher
- Tambahkan platform ke daftar platform di PlatformContext
- Icon/logo untuk platform (gunakan icon Feather yang sesuai)
- Warna accent untuk platform (opsional)

## File yang Perlu Dibuat

1. `client/lib/[namaplatform]-api.ts` - Fungsi fetch API
2. `client/screens/[NamaPlatform]CategoryScreen.tsx` - Halaman kategori
3. `client/screens/[NamaPlatform]DetailScreen.tsx` - Halaman detail drama
4. `client/screens/[NamaPlatform]WatchScreen.tsx` - Halaman watch video
5. `client/screens/[NamaPlatform]SearchScreen.tsx` - Halaman search
6. `client/components/[NamaPlatform]Card.tsx` - Komponen card drama
7. `client/components/[NamaPlatform]Section.tsx` - Komponen section kategori
8. `client/components/[NamaPlatform]HeroCarousel.tsx` - Komponen hero carousel
9. `client/components/[NamaPlatform]CategoryPills.tsx` - Komponen pills kategori

## Referensi

Gunakan implementasi platform FreeReels (WatchScreen.tsx) sebagai referensi untuk:
- Struktur file dan kode
- Pattern pagination dengan "Muat Lebih Banyak"
- Styling yang konsisten dengan tema Netflix
- Error handling dan retry logic
- Navigation dengan tombol kembali

## Catatan Tambahan

- Semua teks UI harus dalam Bahasa Indonesia
- Gunakan tema dark mode dengan warna accent merah (#E50914)
- Pastikan semua halaman memiliki tombol kembali yang berfungsi
- Implementasi harus menggunakan React Query untuk data fetching
- Tambahkan health check function untuk platform baru
```

---

## CONTOH PENGGUNAAN

Berikut contoh prompt lengkap untuk menambahkan platform fiktif "DramaKu":

```
Tolong tambahkan platform streaming baru bernama "DramaKu" ke aplikasi Dramain Aja.

## Informasi API

- Base URL API: https://api.dramaku.com/v1
- Contoh endpoint yang tersedia:
  - Home/Daftar drama: /dramas?page=1&limit=10
  - Detail drama: /dramas/{id}
  - Episode list: /dramas/{id}/episodes
  - Play video: /episodes/{id}/play
  - Search: /search?q={query}

## Kategori yang Diinginkan

Buat kategori-kategori berikut untuk platform ini:
- For You (semua drama)
- Trending (drama populer)
- Terbaru (drama baru rilis)
- Romantis (filter genre romantis)

## Persyaratan Fitur (WAJIB)

[... salin semua persyaratan dari template di atas ...]

## Referensi

Gunakan implementasi platform FreeReels sebagai referensi utama.
```

---

## CHECKLIST SETELAH IMPLEMENTASI

Setelah platform baru ditambahkan, pastikan untuk mengecek:

- [ ] Home screen platform menampilkan drama dengan benar
- [ ] Kategori screen memiliki tombol "Muat Lebih Banyak" yang berfungsi
- [ ] Detail screen menampilkan info drama dan daftar episode
- [ ] Detail screen menampilkan deskripsi/sinopsis (atau placeholder jika tidak tersedia)
- [ ] Watch screen bisa memutar video dengan benar
- [ ] Fullscreen video berfungsi tanpa blank/error
- [ ] Search berfungsi dengan hasil yang benar
- [ ] Semua halaman memiliki tombol kembali
- [ ] Pagination berfungsi di semua halaman yang memerlukan
- [ ] Error handling menampilkan pesan yang jelas
- [ ] Platform muncul di platform switcher
- [ ] Platform terintegrasi dengan Favorites di ProfileScreen
- [ ] Platform terintegrasi dengan Watch History di ProfileScreen
- [ ] Platform muncul di ExploreScreen
- [ ] Tidak ada error di console

---

## TIPS

1. **Jika API tidak mendukung pagination server-side**: Minta implementasi client-side pagination dengan caching data
2. **Jika struktur response API berbeda**: Berikan contoh JSON response agar AI memahami struktur datanya
3. **Jika ada fitur khusus**: Jelaskan fitur tersebut dengan detail di bagian "Catatan Tambahan"

---

## CATATAN PENTING: STRUKTUR API RESPONSE

Berdasarkan pengalaman integrasi MeloShort, perhatikan bahwa setiap endpoint API mungkin memiliki struktur response yang berbeda:

### Contoh: MeloShort API Response Structures

**1. Home Endpoint (`/home`)**
```json
{
  "code": 0,
  "data": [
    { "drama_id": "...", "drama_title": "...", ... }
  ]
}
```
Response: Data langsung berupa array di `data`

**2. Topn/Trending Endpoint (`/topn`)**
```json
{
  "code": 0,
  "data": {
    "list": [
      { "drama_id": "...", "drama_title": "...", ... }
    ]
  }
}
```
Response: Data di dalam `data.list`

**3. Ranking Endpoint (`/ranking`)**
```json
{
  "code": 0,
  "data": {
    "place_list": [
      {
        "rank_type": "trend",
        "name": "Paling Tren",
        "list": [
          { "drama_id": "...", "drama_title": "...", ... }
        ]
      }
    ]
  }
}
```
Response: Data di dalam `data.place_list[].list` (nested array)

**4. Recommend Endpoint (`/recommend`)**
```json
{
  "code": 0,
  "data": {
    "list": [
      { "drama_id": "...", "drama_title": "...", ... }
    ]
  }
}
```
Response: Data di dalam `data.list`

### Solusi: Buat Interface Terpisah

Untuk menangani struktur response yang berbeda, buat interface TypeScript yang sesuai untuk setiap endpoint:

```typescript
// Untuk endpoint home - response langsung array
interface HomeResponse {
  code: number;
  data: Drama[];
}

// Untuk endpoint dengan nested list
interface ListResponse {
  code: number;
  data: {
    list: Drama[];
  };
}

// Untuk endpoint ranking dengan nested place_list
interface RankingResponse {
  code: number;
  data: {
    place_list: Array<{
      rank_type: string;
      name: string;
      list: Drama[];
    }>;
  };
}
```

### Best Practices

1. **Test setiap endpoint secara terpisah** sebelum implementasi
2. **Log response** untuk debug jika data tidak muncul
3. **Gunakan optional chaining** (`?.`) untuk mengakses nested data
4. **Buat fungsi fetch terpisah** untuk setiap jenis response
5. **Jangan asumsikan struktur response sama** di semua endpoint

---

## PENTING: PENANGANAN DESKRIPSI DRAMA

Banyak API tidak menyediakan deskripsi drama secara langsung di endpoint detail. Berikut panduan untuk menangani hal ini:

### Masalah Umum

1. **Field deskripsi berbeda di setiap API**: `introduction`, `description`, `desc`, `shotIntroduce`, `drama_description`
2. **Deskripsi hanya tersedia di endpoint play**: Beberapa API (seperti MeloShort) hanya mengembalikan deskripsi saat memutar video
3. **Deskripsi kosong atau null**: API tidak menyediakan data deskripsi sama sekali

### Solusi di API Layer

Gunakan multiple fallback saat mengambil deskripsi:

```typescript
// Contoh: fetchPlatformDetail
export async function fetchPlatformDetail(dramaId: string): Promise<DetailResult> {
  const response = await fetchApi(`/detail/${dramaId}`);
  const data = response.data || response;
  
  // Fallback chain untuk deskripsi
  let description = data.introduction 
    || data.description 
    || data.desc 
    || data.shotIntroduce 
    || "";
  
  // Jika masih kosong, coba ambil dari endpoint play
  if (!description) {
    const playResponse = await fetchApi(`/play/${dramaId}/1`).catch(() => null);
    description = playResponse?.data?.drama_description || "";
  }
  
  // Strip HTML tags jika ada
  description = stripHtmlTags(description);
  
  return {
    ...otherData,
    description,
  };
}

// Utility function untuk membersihkan HTML
function stripHtmlTags(text: string): string {
  if (!text) return "";
  return text
    .replace(/<[^>]*>/g, "")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&nbsp;/g, " ")
    .trim();
}
```

### Solusi di Detail Screen

Selalu tampilkan bagian sinopsis/deskripsi dengan placeholder jika tidak tersedia:

```tsx
// Di DetailScreen
const description = drama?.drama_description 
  || detailData?.description 
  || routeDescription  // dari navigasi
  || "";

// Di render
<View style={styles.descriptionContainer}>
  <ThemedText style={styles.sectionTitle}>Sinopsis</ThemedText>
  {description ? (
    <>
      <ThemedText 
        style={styles.description}
        numberOfLines={showFullDescription ? undefined : 3}
      >
        {description}
      </ThemedText>
      {description.length > 120 ? (
        <Pressable onPress={() => setShowFullDescription(!showFullDescription)}>
          <ThemedText style={styles.readMore}>
            {showFullDescription ? "Lebih sedikit" : "Selengkapnya"}
          </ThemedText>
        </Pressable>
      ) : null}
    </>
  ) : (
    <ThemedText style={styles.descriptionPlaceholder}>
      Sinopsis tidak tersedia untuk drama ini. Tonton untuk menikmati ceritanya!
    </ThemedText>
  )}
</View>
```

### Style untuk Placeholder

```typescript
descriptionPlaceholder: {
  color: Colors.dark.textMuted,
  fontSize: 14,
  fontStyle: "italic",
  lineHeight: 22,
},
```

### Passing Description via Navigation

Saat navigasi dari Card ke DetailScreen, pass deskripsi jika tersedia:

```typescript
// Di Card atau Section component
navigation.navigate("PlatformDetail", {
  dramaId: drama.id,
  title: drama.title,
  cover: drama.cover,
  description: drama.description || "",  // Pass description jika ada
});

// Di RootStackParamList
PlatformDetail: { 
  dramaId: string; 
  title: string; 
  cover?: string;
  description?: string;  // Tambahkan field ini
};
```

---

## INTEGRASI FITUR FAVORITES & WATCH HISTORY

Jangan lupa menambahkan platform baru ke:

### 1. ProfileScreen.tsx - handleFavoritePress()
```typescript
case "platformname":
  navigation.navigate("PlatformnameDetail", { dramaId: id, title, cover });
  break;
```

### 2. ProfileScreen.tsx - handleHistoryPress()
```typescript
case "platformname":
  navigation.navigate("PlatformnameWatch", { dramaId: id, episodeNumber: episode, title });
  break;
```

### 3. ExploreScreen.tsx - PLATFORMS array
```typescript
{
  key: "platformname",
  label: "Platform Name",
  icon: "film" as const, // Feather icon
  color: "#E50914",
}
```

### 4. ExploreScreen.tsx - handlePlatformPress()
```typescript
case "platformname":
  navigation.navigate("PlatformnameSearch");
  break;
```

### 5. storage.ts - Platform identifier
Pastikan menggunakan nama platform yang konsisten (lowercase) saat menyimpan ke favorites/history:
```typescript
platform: "platformname"
```

---

## PENTING: IMPLEMENTASI WATCH SCREEN (VIDEO PLAYER)

Semua platform WAJIB menggunakan konsep video player yang sama seperti FreeReels (WatchScreen.tsx). Berikut panduan implementasinya:

### Struktur Dasar WatchScreen

```typescript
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
import { useQuery } from "@tanstack/react-query";
import { useVideoPlayer, VideoView } from "expo-video";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import * as ScreenOrientation from "expo-screen-orientation";
```

### State Management

```typescript
const [currentEpisode, setCurrentEpisode] = useState(initialEpisode);
const [currentPage, setCurrentPage] = useState(1);
const [isFullscreen, setIsFullscreen] = useState(false);
const [showControls, setShowControls] = useState(true);
const [screenDimensions, setScreenDimensions] = useState(() => Dimensions.get("window"));
```

### Video Player Setup

```typescript
const player = useVideoPlayer(videoUrl, (p) => {
  p.loop = false;
  p.play();
});
```

### Fullscreen Implementation (PENTING!)

**JANGAN gunakan `transform: [{ rotate: "90deg" }]`** untuk fullscreen karena akan menyebabkan blank screen.

**Gunakan pendekatan position absolute:**

```typescript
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
```

### Video Container Style

```typescript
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
```

### VideoView Component

```tsx
<VideoView
  ref={videoRef}
  player={player}
  style={videoStyle}
  contentFit="contain"
  nativeControls={true}  // WAJIB: Gunakan native controls
/>
```

### Fullscreen Controls Overlay

```tsx
{isFullscreen ? (
  <>
    {/* Tombol exit di pojok kiri atas - SELALU visible */}
    <Pressable onPress={exitFullscreen} style={styles.exitButtonFixed}>
      <Feather name="x" size={28} color="#FFFFFF" />
    </Pressable>

    {/* Controls bar yang bisa di-hide */}
    {showControls ? (
      <View style={[styles.fullscreenControls, { paddingTop: insets.top + Spacing.sm }]}>
        {/* ... controls content ... */}
      </View>
    ) : null}
    
    {/* Tombol exit floating di pojok kanan bawah */}
    <Pressable onPress={exitFullscreen} style={[styles.exitFullscreenFloating, { bottom: insets.bottom + Spacing.xl }]}>
      <Feather name="minimize-2" size={24} color="#FFFFFF" />
    </Pressable>
  </>
) : null}
```

### Styles untuk Video Player

```typescript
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
    left: Spacing.md,
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: "rgba(0,0,0,0.6)",
    justifyContent: "center",
    alignItems: "center",
    zIndex: 1001,
  },
  exitFullscreenFloating: {
    position: "absolute",
    right: Spacing.lg,
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: "rgba(0,0,0,0.6)",
    justifyContent: "center",
    alignItems: "center",
    zIndex: 1001,
  },
});
```

### Handle Back Button (Android) - PENTING!

**WAJIB menggunakan pattern ini agar tombol back Android tidak keluar dari aplikasi:**

```typescript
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
```

**JANGAN gunakan `return false`** karena akan menyebabkan aplikasi keluar saat tombol back ditekan!

### Auto-hide Controls

```typescript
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
```

---

## RINGKASAN: DO's and DON'Ts

### DO's (Lakukan)
- Gunakan `nativeControls={true}` pada VideoView
- Gunakan position absolute untuk fullscreen container
- Gunakan dimensi layar eksplisit untuk fullscreen video
- Tambahkan tombol exit yang selalu visible di fullscreen
- Handle Android back button untuk keluar dari fullscreen
- Auto-hide controls setelah 4 detik di fullscreen

### DON'Ts (Jangan Lakukan)
- **JANGAN** gunakan `transform: [{ rotate: "90deg" }]` untuk fullscreen
- **JANGAN** gunakan custom controls yang kompleks, gunakan native controls
- **JANGAN** lupa handle screen orientation saat masuk/keluar fullscreen
- **JANGAN** lupa menyembunyikan status bar saat fullscreen

---

## NAVIGATION REGISTRATION

Jangan lupa mendaftarkan screen baru ke RootStackNavigator.tsx:

```typescript
// Di RootStackParamList type
PlatformnameDetail: { dramaId: string; title: string; cover?: string };
PlatformnameWatch: { dramaId: string; episodeNumber: number; title: string; totalEpisodes?: number };
PlatformnameSearch: undefined;
PlatformnameCategory: { category: string; title: string };

// Di Stack.Navigator
<Stack.Screen name="PlatformnameDetail" component={PlatformnameDetailScreen} />
<Stack.Screen name="PlatformnameWatch" component={PlatformnameWatchScreen} />
<Stack.Screen name="PlatformnameSearch" component={PlatformnameSearchScreen} />
<Stack.Screen name="PlatformnameCategory" component={PlatformnameCategoryScreen} />
```

---

## HOMESCREEN INTEGRATION

Tambahkan platform baru ke HomeScreen.tsx:

### 1. Import komponen
```typescript
import { PlatformnameSection } from "@/components/PlatformnameSection";
import { PlatformnameHeroCarousel } from "@/components/PlatformnameHeroCarousel";
```

### 2. Tambahkan ke PLATFORMS array
```typescript
{ key: "platformname", label: "Platform Name", icon: "film" as const }
```

### 3. Render di switch case
```typescript
case "platformname":
  return (
    <>
      <PlatformnameHeroCarousel />
      <PlatformnameSection title="Untuk Kamu" category="foryou" />
      <PlatformnameSection title="Trending" category="trending" />
      <PlatformnameSection title="Terbaru" category="latest" />
    </>
  );
```

---

## REFERENSI: 10 PLATFORM YANG SUDAH ADA

Berikut adalah daftar lengkap 10 platform yang sudah diimplementasi beserta kategori masing-masing. Gunakan ini sebagai referensi untuk konsistensi:

| No | Platform | File Prefix | Jumlah Kategori | Kategori |
|----|----------|-------------|-----------------|----------|
| 1 | **Shortmax** (Generic) | `(tanpa prefix)` | 7 | For You, Populer, Terbaru, Untuk Wanita, Untuk Pria, Anime, Sulih Suara |
| 2 | **Dramabox** | `Dramabox` | 7 | For You, Trending, Terbaru, Random, Populer, Sulih Suara, VIP |
| 3 | **Dotdrama** | `Dotdrama` | 4 | For You, Terbaru, Ranking, Koleksi |
| 4 | **Dramadash** | `Dramadash` | 5 | For You, Trending, Terbaru, Eksklusif, Populer |
| 5 | **Flickreels** | `Flickreels` | 4 | For You, Trending, Terbaru, Populer |
| 6 | **Melolo** | `Melolo` | 3 | Untuk Kamu, Trending, Terbaru |
| 7 | **Meloshort** | `Meloshort` | 4 | Untuk Kamu, Trending, Terbaru, Ranking |
| 8 | **Netshort** | `Netshort` | 6 | For You, Trending, Terbaru, Romance, Action, Comedy |
| 9 | **Radreel** | `Radreel` | 3 | For You, Ranking, Rekomendasi |
| 10 | **Reelshort** | `Reelshort` | 9 | Popular, Terbaru, Trending, Ranking, Asian, Movies, Male, Female, TV Series |

### File Structure per Platform

Setiap platform memiliki file-file berikut:

```
client/
├── constants/
│   └── [platformname]-api.ts          # Types, interfaces, categories
├── lib/
│   └── [platformname]-api.ts          # API fetch functions
├── components/
│   ├── [Platformname]Card.tsx         # Drama card component
│   ├── [Platformname]Section.tsx      # Horizontal section component
│   ├── [Platformname]HeroCarousel.tsx # Hero/banner carousel (opsional)
│   └── [Platformname]CategoryPills.tsx # Category filter pills
└── screens/
    ├── [Platformname]HomeScreen.tsx   # Main home screen (opsional, jika terpisah)
    ├── [Platformname]CategoryScreen.tsx # Category list screen
    ├── [Platformname]DetailScreen.tsx  # Drama detail screen
    ├── [Platformname]WatchScreen.tsx   # Video player screen
    └── [Platformname]SearchScreen.tsx  # Search screen
```

---

## WAJIB: PATTERN KATEGORI SCREEN PAGINATION

Semua Category Screen **WAJIB** mengimplementasikan pola pagination berikut:

### 1. State Management

```typescript
const [page, setPage] = useState(1);           // atau offset untuk API offset-based
const [allDramas, setAllDramas] = useState<Drama[]>([]);
const [hasMore, setHasMore] = useState(true);   // Penting untuk indikator pagination
const [refreshing, setRefreshing] = useState(false);
```

### 2. Footer Component (KRITIS!)

```typescript
const renderFooter = () => {
  // Jangan tampilkan apa-apa jika list kosong
  if (allDramas.length === 0) return null;
  
  // WAJIB: Tampilkan text ini jika sudah tidak ada konten lagi
  if (!hasMore) {
    return (
      <View style={styles.endOfContentContainer}>
        <ThemedText style={styles.endOfContentText}>
          Semua konten telah dimuat
        </ThemedText>
      </View>
    );
  }
  
  // Tampilkan tombol Load More jika masih ada konten
  return (
    <View style={styles.loadMoreContainer}>
      <Button
        onPress={handleLoadMore}
        disabled={isFetching}
        style={styles.loadMoreButton}
      >
        {isFetching ? "Memuat..." : "Muat Lebih Banyak"}
      </Button>
    </View>
  );
};
```

### 3. Required Styles

```typescript
endOfContentContainer: {
  marginTop: Spacing.lg,
  marginBottom: Spacing.xl,
  alignItems: "center",
  paddingVertical: Spacing.md,
},
endOfContentText: {
  color: Colors.dark.textSecondary,
  fontSize: 14,
  fontWeight: "500",
},
loadMoreContainer: {
  marginTop: Spacing.lg,
  marginBottom: Spacing.xl,
},
loadMoreButton: {
  backgroundColor: "transparent",
  borderWidth: 1,
  borderColor: Colors.dark.primary,
},
```

### 4. Load More Handler

```typescript
const handleLoadMore = () => {
  if (!isFetching && hasMore) {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setPage((prev) => prev + 1);  // atau setOffset((prev) => prev + limit)
  }
};
```

### 5. Data Deduplication

```typescript
React.useEffect(() => {
  if (data?.items) {
    if (page === 1) {
      setAllDramas(data.items);
    } else {
      setAllDramas((prev) => {
        // Hapus duplikat berdasarkan ID unik drama
        const existingIds = new Set(prev.map(d => d.id));
        const newItems = data.items.filter(d => !existingIds.has(d.id));
        return [...prev, ...newItems];
      });
    }
    setHasMore(data.hasMore);  // API harus return hasMore boolean
  }
}, [data, page]);
```

---

## WAJIB: CONSTANTS FILE STRUCTURE

Setiap platform harus memiliki file constants dengan struktur:

### `client/constants/[platformname]-api.ts`

```typescript
// 1. Base URL
export const PLATFORMNAME_API_BASE_URL = "https://api.example.com";

// 2. Categories Array
export const PLATFORMNAME_CATEGORIES = [
  { key: "foryou", label: "For You" },
  { key: "trending", label: "Trending" },
  { key: "terbaru", label: "Terbaru" },
  // ... kategori lainnya
] as const;

// 3. Type untuk category key (opsional tapi direkomendasikan)
export type PlatformnameCategoryKey = typeof PLATFORMNAME_CATEGORIES[number]["key"];

// 4. Drama Interface
export interface PlatformnameDrama {
  id: string;
  title: string;
  cover: string;
  description?: string;
  totalEpisodes?: number;
  // ... field lainnya sesuai API response
}

// 5. Episode Interface
export interface PlatformnameEpisode {
  id: string;
  number: number;
  title: string;
  videoUrl: string;
  duration?: number;
  isLocked?: boolean;
}

// 6. Detail Interface
export interface PlatformnameDetail {
  id: string;
  title: string;
  cover: string;
  description?: string;
  episodes: PlatformnameEpisode[];
}

// 7. API Response wrapper (jika API menggunakan wrapper)
export interface PlatformnameApiResponse<T> {
  code: number;
  msg?: string;
  data: T;
}
```

---

## WAJIB: API FETCH FUNCTIONS

### `client/lib/[platformname]-api.ts`

```typescript
import { getApiUrl, apiRequest } from "./query-client";
import type { 
  PlatformnameDrama, 
  PlatformnameDetail,
  PlatformnameApiResponse 
} from "@/constants/[platformname]-api";

// 1. Fetch dengan pagination - HARUS return hasMore
export async function fetchPlatformnameByCategory(
  categoryKey: string, 
  page: number = 1, 
  limit: number = 20
): Promise<{ items: PlatformnameDrama[]; hasMore: boolean }> {
  const response = await apiRequest<PlatformnameApiResponse<PlatformnameDrama[]>>(
    `/api/platformname/${categoryKey}?page=${page}&limit=${limit}`
  );
  
  const items = response.data || [];
  
  return {
    items,
    hasMore: items.length >= limit, // atau gunakan total count dari API
  };
}

// 2. Fetch Detail
export async function fetchPlatformnameDetail(
  dramaId: string
): Promise<PlatformnameDetail> {
  const response = await apiRequest<PlatformnameApiResponse<PlatformnameDetail>>(
    `/api/platformname/detail/${dramaId}`
  );
  
  return response.data;
}

// 3. Fetch Episode Video URL
export async function fetchPlatformnamePlay(
  dramaId: string, 
  episodeNumber: number
): Promise<{ videoUrl: string; nextEpisode?: number }> {
  const response = await apiRequest<PlatformnameApiResponse<any>>(
    `/api/platformname/play/${dramaId}/${episodeNumber}`
  );
  
  return {
    videoUrl: response.data.video_url || response.data.play_url,
    nextEpisode: response.data.next_episode,
  };
}

// 4. Search
export async function searchPlatformname(
  query: string
): Promise<PlatformnameDrama[]> {
  const response = await apiRequest<PlatformnameApiResponse<PlatformnameDrama[]>>(
    `/api/platformname/search?q=${encodeURIComponent(query)}`
  );
  
  return response.data || [];
}
```

---

## WAJIB: SECTION COMPONENT PATTERN

Semua Section component harus memiliki:
1. Tombol "Lihat Semua"
2. Tombol "Muat Lebih Banyak" (jika inline pagination)
3. Handler untuk navigasi ke CategoryScreen

```typescript
interface PlatformnameSectionProps {
  title: string;
  dramas: PlatformnameDrama[];
  isLoading?: boolean;
  hasMore?: boolean;           // Untuk inline load more
  onLoadMore?: () => void;      // Handler load more
  onDramaPress: (drama: PlatformnameDrama) => void;
  onSeeAll?: () => void;        // Handler lihat semua
  showEmptyState?: boolean;
}

export function PlatformnameSection({
  title,
  dramas,
  isLoading = false,
  hasMore = true,
  onLoadMore,
  onDramaPress,
  onSeeAll,
  showEmptyState = false,
}: PlatformnameSectionProps) {
  // ... implementasi
  
  return (
    <View style={styles.container}>
      {/* Header dengan tombol Lihat Semua */}
      <View style={styles.header}>
        <ThemedText style={styles.title}>{title}</ThemedText>
        {onSeeAll ? <SeeAllButton onPress={onSeeAll} /> : null}
      </View>
      
      {/* Drama List */}
      <FlatList
        data={dramas}
        horizontal
        // ...
      />
      
      {/* Load More Button (jika diperlukan untuk inline) */}
      {hasMore && onLoadMore && dramas.length > 0 ? (
        <Pressable onPress={onLoadMore} disabled={isLoading}>
          {isLoading ? (
            <ActivityIndicator />
          ) : !hasMore ? (
            <ThemedText>Tidak ada lagi</ThemedText>
          ) : (
            <ThemedText>Muat Lebih Banyak</ThemedText>
          )}
        </Pressable>
      ) : null}
    </View>
  );
}
```

---

## CATATAN KONSISTENSI

1. **Naming Convention**:
   - File: `kebab-case` untuk lib/constants, `PascalCase` untuk components/screens
   - Variables: `camelCase`
   - Constants: `UPPER_SNAKE_CASE`
   - Types/Interfaces: `PascalCase`

2. **Color Scheme**:
   - Primary: `#E50914` (Netflix red)
   - Background: `Colors.dark.backgroundRoot`
   - Secondary Background: `Colors.dark.backgroundSecondary`
   - Text: `Colors.dark.textPrimary`, `Colors.dark.textSecondary`, `Colors.dark.textMuted`

3. **Spacing**:
   - Gunakan `Spacing` dari theme: `Spacing.xs`, `Spacing.sm`, `Spacing.md`, `Spacing.lg`, `Spacing.xl`

4. **Border Radius**:
   - Gunakan `BorderRadius` dari theme: `BorderRadius.xs`, `BorderRadius.sm`, `BorderRadius.md`, `BorderRadius.lg`, `BorderRadius.full`

5. **Icons**:
   - Gunakan `Feather` icons dari `@expo/vector-icons`

6. **Haptic Feedback**:
   - Selalu gunakan `Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)` untuk button press

7. **Loading States**:
   - Gunakan `DramaCardSkeleton` untuk loading cards
   - Gunakan `ActivityIndicator` untuk inline loading

8. **Error Handling**:
   - Gunakan `ErrorState` component dengan `onRetry` prop
   - Gunakan `EmptyState` component untuk empty lists

---

## WAJIB: INTEGRASI IKLAN ADSTERRA (INTERSTITIAL AD)

Setiap platform streaming WAJIB memiliki iklan interstitial yang muncul saat menonton episode. Iklan menggunakan Adsterra dan sudah dikonfigurasi di komponen `InterstitialAd.tsx`.

### Cara Kerja Iklan

1. **Kapan Iklan Muncul:**
   - Episode pertama (episode 1)
   - Setiap 6 episode setelahnya (episode 7, 13, 19, dst.)
   - Formula: `episodeCount === 1 || episodeCount % AD_INTERVAL === 0`

2. **Durasi Iklan:**
   - Random antara 10-15 detik
   - Pengguna bisa skip setelah countdown selesai

### Implementasi di WatchScreen

Setiap WatchScreen platform WAJIB mengimplementasikan iklan dengan pattern berikut:

```typescript
import { InterstitialAd } from "@/components/InterstitialAd";

// Di dalam component
const AD_INTERVAL = 6;
const [showAd, setShowAd] = useState(false);
const [episodeWatchCount, setEpisodeWatchCount] = useState(0);
const hasShownAdForCurrentEpisode = useRef(false);

// Effect untuk menampilkan iklan
useEffect(() => {
  if (hasShownAdForCurrentEpisode.current) return;
  
  const newCount = episodeWatchCount + 1;
  setEpisodeWatchCount(newCount);
  hasShownAdForCurrentEpisode.current = true;
  
  // Tampilkan iklan di episode 1 dan setiap kelipatan AD_INTERVAL
  if (newCount === 1 || newCount % AD_INTERVAL === 0) {
    setShowAd(true);
  }
}, [currentEpisode]);

// Reset flag saat ganti episode
useEffect(() => {
  hasShownAdForCurrentEpisode.current = false;
}, [currentEpisode]);

// Handler tutup iklan
const handleAdClose = useCallback(() => {
  setShowAd(false);
}, []);

// Di render
return (
  <View style={styles.container}>
    {/* ... konten video player ... */}
    
    {/* Interstitial Ad - WAJIB di setiap WatchScreen */}
    <InterstitialAd visible={showAd} onClose={handleAdClose} />
  </View>
);
```

### Kode Iklan Adsterra yang Aktif

Berikut adalah kode iklan yang sudah terpasang di `InterstitialAd.tsx`:

#### 1. Iklan Existing (dari sebelumnya)
```javascript
// Popunder
https://pl28604567.effectivegatecpm.com/f1/ea/cc/f1eaccf6e91c6d1883e3ecdd863bae31.js

// Native Banner
https://pl28604570.effectivegatecpm.com/0eb91f935a13464cd586f8674a5e5fa9/invoke.js

// Banner 468x60
key: '729bb31e0b9f7bb8378c26ce85b7df77'
https://www.highperformanceformat.com/729bb31e0b9f7bb8378c26ce85b7df77/invoke.js

// Social Bar
https://pl28604584.effectivegatecpm.com/75/3f/1a/753f1a4d97804cd6df264ed87f12b620.js
```

#### 2. Iklan Banner Baru (Januari 2026)
```javascript
// Banner 300x250 (Medium Rectangle)
atOptions = {
  'key' : 'e3faf41c09046f72483f6d2eafded156',
  'format' : 'iframe',
  'height' : 250,
  'width' : 300,
  'params' : {}
};
https://www.highperformanceformat.com/e3faf41c09046f72483f6d2eafded156/invoke.js

// Banner 160x300 (Wide Skyscraper)
atOptions = {
  'key' : '5b3a5731971726ff611dc9559bea72aa',
  'format' : 'iframe',
  'height' : 300,
  'width' : 160,
  'params' : {}
};
https://www.highperformanceformat.com/5b3a5731971726ff611dc9559bea72aa/invoke.js

// Banner 160x600 (Skyscraper)
atOptions = {
  'key' : '9c6a7735297d37e5defb1553a70d45b0',
  'format' : 'iframe',
  'height' : 600,
  'width' : 160,
  'params' : {}
};
https://www.highperformanceformat.com/9c6a7735297d37e5defb1553a70d45b0/invoke.js

// Banner 320x50 (Mobile Leaderboard)
atOptions = {
  'key' : 'ba8536d86edbb4e28bcc8cb32b37c074',
  'format' : 'iframe',
  'height' : 50,
  'width' : 320,
  'params' : {}
};
https://www.highperformanceformat.com/ba8536d86edbb4e28bcc8cb32b37c074/invoke.js

// Banner 728x90 (Leaderboard - Desktop)
atOptions = {
  'key' : '4c112354178bbc24e39d6c7e2dbb09d6',
  'format' : 'iframe',
  'height' : 90,
  'width' : 728,
  'params' : {}
};
https://www.highperformanceformat.com/4c112354178bbc24e39d6c7e2dbb09d6/invoke.js
```

### Checklist Iklan untuk Platform Baru

- [ ] Import `InterstitialAd` component di WatchScreen
- [ ] Tambahkan state `showAd` dan `episodeWatchCount`
- [ ] Implementasi effect untuk menampilkan iklan sesuai interval
- [ ] Tambahkan `<InterstitialAd visible={showAd} onClose={handleAdClose} />` di render
- [ ] Test iklan muncul di episode 1
- [ ] Test iklan muncul di episode 7 (setelah 6 episode)
- [ ] Pastikan iklan bisa di-skip setelah countdown
- [ ] Pastikan video melanjutkan setelah iklan ditutup

### Catatan Penting

1. **Jangan edit `InterstitialAd.tsx`** kecuali untuk menambahkan kode iklan baru
2. **Durasi iklan random** (10-15 detik) sudah diatur otomatis
3. **Iklan berfungsi di mobile (APK) dan web** dengan implementasi berbeda:
   - Mobile: Menggunakan WebView dengan AD_HTML
   - Web: Menggunakan dynamic script injection
4. **Jika menambahkan kode iklan baru**, tambahkan ke:
   - `AD_HTML` template string (untuk mobile)
   - `WebAdComponent` function (untuk web)

---

## REFERENSI: CONTOH WATCH SCREEN LENGKAP DENGAN IKLAN

Lihat file berikut sebagai referensi implementasi WatchScreen dengan iklan:
- `client/screens/WatchScreen.tsx` (FreeReels - referensi utama)
- `client/screens/DramaboxWatchScreen.tsx`
- `client/screens/RadreelWatchScreen.tsx`

Semua WatchScreen platform mengikuti pattern yang sama untuk konsistensi.
