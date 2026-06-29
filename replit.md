# Dramain Aja by Dzeck

## Overview
Dramain Aja is a premium Chinese drama streaming mobile application built with Expo React Native. Its primary purpose is to integrate and display content from multiple streaming platforms, offering Indonesian-subtitled Chinese dramas to users. The application provides a unified interface for accessing content from ten different streaming services, aiming to be the go-to platform for Chinese drama enthusiasts in Indonesia.

## User Preferences
- Language: Indonesian (id-ID)
- Theme: Dark mode with Netflix-style colors
- Brand: "Dramain Aja by Dzeck"

## System Architecture

### Core Technologies
The application is built using Expo React Native, ensuring cross-platform compatibility for iOS and Android.

### UI/UX Design
The application features a Netflix-inspired dark mode UI with a prominent red accent color (`#E50914`). It uses a deep black background (`#0F0F0F`) and incorporates gradient accents (`#F47040` to `#F52067`). UI components utilize rounded borders (8-24px radius) and the system default sans-serif font. Key UI components include:
- **Hero Carousel:** For featured dramas.
- **Category Pills:** Horizontal filtering for drama genres and sections.
- **Drama Cards:** Standardized display for individual drama titles.
- **Platform Switcher:** Allows users to seamlessly switch between integrated streaming platforms.

### Feature Specifications
- **Multi-Platform Integration:** Supports FreeReels, Dramabox, RadReel, DotDrama, DramaDash, FlickReels, Melolo, NetShort, MeloShort, and ReelShort.
- **Unified Content Display:** Presents dramas from various platforms within a consistent UI.
- **Drama Detail Screens:** Provides comprehensive information for each drama, including episode lists.
- **Video Player:** Integrated HLS streaming capabilities for episode playback.
- **Search Functionality:** Offers search with suggestions across integrated platforms.
- **Local Favorites:** Users can save favorite dramas locally using AsyncStorage.
- **Pagination:** "Muat Lebih Banyak" functionality implemented for loading additional content in category sections.
- **Error Handling & Resilience:** Includes auto-recovery features (refetching data on empty API response, app focus/reconnect) and retry logic (3 retries with exponential backoff) for API calls.

### Technical Implementation Details
- **Frontend Structure:**
    - `/client/screens/`: Houses all application screens, with separate screen implementations for different platforms where necessary (e.g., `DramaboxHome`, `RadreelDetailScreen`).
    - `/client/components/`: Contains reusable UI components.
    - `/client/context/`: Manages global state, notably `PlatformContext` for handling platform switching.
    - `/client/constants/`: Stores theme configurations and API constants.
    - `/client/lib/`: Encapsulates API interaction logic and query clients for each integrated platform.
    - `/client/navigation/`: Defines the React Navigation stack navigator setup.
- **API Communication:** All API requests include the `lang=id-ID` parameter. The application dynamically adapts to various API response structures, including nested data, direct arrays, and obfuscated field names, ensuring robust data parsing. Episode navigation is handled by array position rather than direct API index to prevent discrepancies.

## External Dependencies

- **FreeReels API:** `https://dramabos.asia/api/freereels`
- **Dramabox API:** `https://dramabox.sansekai.my.id/api/dramabox` (migrated from an older URL)
- **RadReel API:** `https://dramabos.asia/api/radreel`
- **DotDrama API:** `https://dramabos.asia/api/dotdrama` (VividShort-based platform)
- **DramaDash API:** `https://dramabos.asia/api/dramadash/api`
- **FlickReels API:** `https://dramabos.asia/api/flick`
- **Melolo API:** `https://dramabos.asia/api/melolo`
- **NetShort API:** `https://dramabos.asia/api/netshort/api/drama`
- **AsyncStorage:** Used for local storage, specifically for managing user favorites.
- **React Navigation:** For managing screen navigation within the application.
- **Expo:** The underlying framework for React Native development.
- **Firebase Hosting:** Hosts version configuration for force update system.

## Force Update System

### Overview
The app includes a force update mechanism that checks app version on startup and blocks usage if update is required.

### Files
- `client/lib/version-check.ts` - Version checking logic
- `client/components/UpdateRequired.tsx` - Full-screen update UI
- `dist/api/version.json` - Version configuration (deployed to Firebase)
- `docs/UPDATE_SYSTEM.md` - Detailed documentation

### Environment Variables
- `EXPO_PUBLIC_VERSION_URL` - Firebase Hosting URL for version check (e.g., `https://your-project.web.app/api/version`)

### Workflow
1. Build new APK with updated version in `app.json`
2. Upload APK to hosting (Google Drive, GitHub, etc.)
3. Update `dist/api/version.json` with new version and download URL
4. Deploy to Firebase: `firebase deploy --only hosting`

## Recent Changes

### January 31, 2026
- **Durasi Iklan Random 10-15 Detik:**
  - Mengubah durasi iklan dari 7 detik tetap menjadi random antara 10-15 detik
  - Setiap kali iklan muncul, durasi baru akan diacak
  - Perubahan diterapkan ke semua 10 platform: FreeReels, Dramabox, RadReel, DotDrama, DramaDash, FlickReels, Melolo, NetShort, MeloShort, dan ReelShort

### January 30, 2026
- **Perbaikan Iklan Adsterra untuk Web dan Mobile:**
  - Memperbaiki komponen `InterstitialAd.tsx` agar iklan berfungsi di versi web dan aplikasi mobile
  - Untuk mobile: menggunakan WebView dengan script Adsterra
  - Untuk web: menggunakan dynamic script injection langsung ke DOM untuk kompatibilitas browser
  - Mengubah logika tampilan iklan: iklan muncul di episode pertama dan setiap 6 episode setelahnya
  - Kondisi baru: `newCount === 1 || newCount % AD_INTERVAL === 0`
  - Perubahan diterapkan ke semua 10 platform: FreeReels, Dramabox, RadReel, DotDrama, DramaDash, FlickReels, Melolo, NetShort, MeloShort, dan ReelShort

### January 25, 2026
- **ReelShort Video Player Fix & HEVC Codec Issue:**
  - **PENTING:** Video ReelShort menggunakan codec HEVC/H.265 yang TIDAK didukung browser web (Chrome, Firefox, Edge)
  - Video akan berjalan (progress bar bergerak) tapi tidak tampil secara visual di browser
  - **Solusi:** Gunakan Expo Go di HP untuk memutar video ReelShort (iOS dan Android mendukung HEVC)
  - Menambahkan peringatan visual di web yang menjelaskan batasan ini
  - Memperbaiki styling video player agar konsisten dengan platform lain (FreeReels)
  - Memperbaiki parameter `categoryKey` di ReelshortCategoryScreen
- **Completed ReelShort Platform Integration:** Added ReelShort as the 10th streaming platform:
  - ReelShort API uses `book_id` instead of `dramaId` and chapters instead of episodes
  - Created full API integration layer (`client/lib/reelshort-api.ts`) with 8 endpoints:
    - `/home` - Home page with tabs (populer, new, trending, ranking, asian, movies)
    - `/trending` - Trending/popular dramas
    - `/search` - Search functionality
    - `/detail/:bookId` - Drama details
    - `/chapters/:bookId` - Episode/chapter list
    - `/play/:bookId?ep=N` - Video playback URL
  - Created ReelShort UI components:
    - `ReelshortCard.tsx` - Drama card component
    - `ReelshortSection.tsx` - Drama section component
    - `ReelshortHeroCarousel.tsx` - Hero carousel for featured dramas
    - `ReelshortCategoryPills.tsx` - Category pills for filtering
  - Created ReelShort screens:
    - `ReelshortDetailScreen.tsx` - Drama detail screen
    - `ReelshortWatchScreen.tsx` - Video player screen
    - `ReelshortSearchScreen.tsx` - Search screen
    - `ReelshortCategoryScreen.tsx` - Category screen
  - Integrated into navigation (RootStackNavigator)
  - Added to ExploreScreen platforms list
  - Added favorites/history handlers in ProfileScreen
  - Integrated into HomeScreen with hero carousel and category sections
  - Updated PlatformContext to include "reelshort" platform type
- **ReelShort API:** `https://dramabos.asia/api/reelshort`
- **Platform Color:** #FF6B35
- **Categories:** populer, new, trending, ranking, asian, movies

### January 24, 2026
- **Fixed Meloshort API Response Parsing:** Different endpoints return data in different structures:
  - `/ranking` returns data in `data.place_list[].list` nested format
  - `/recommend` (Terbaru) returns data in `data.list` format
  - `/home` returns data directly in `data` array
  - Created separate interfaces for each endpoint to handle different structures
- **Completed Meloshort Platform Integration:** Added MeloShort as the 9th streaming platform:
  - Added to `PLATFORMS` array in ExploreScreen for genre navigation
  - Added search handler for MeloshortSearch navigation
  - Added favorites navigation in ProfileScreen (MeloshortDetail)
  - Added watch history navigation in ProfileScreen (MeloshortWatch)
  - Fixed `Array.isArray()` checks in MeloshortSection and MeloshortHeroCarousel to prevent runtime errors
  - Fixed EmptyState type prop from "empty" to "default" to resolve invalid hook call error
- **Key Meloshort Files:**
  - `client/lib/meloshort-api.ts` - API interaction logic (updated with correct response parsing)
  - `client/components/MeloshortSection.tsx` - Drama section component
  - `client/components/MeloshortHeroCarousel.tsx` - Hero carousel component
  - `client/screens/MeloshortDetailScreen.tsx` - Drama detail screen
  - `client/screens/MeloshortWatchScreen.tsx` - Video player screen
  - `client/screens/MeloshortSearchScreen.tsx` - Search screen
  - `client/screens/MeloshortCategoryScreen.tsx` - Category screen
- **Meloshort API:** `https://dramabos.asia/api/meloshort/api`

### January 23, 2026
- **Added Bottom Tab Navigation:** Implemented 3-tab navigation structure:
  - **Beranda (Home):** Main home screen with platform switcher, hero carousel, and drama categories
  - **Jelajahi (Explore):** Genre exploration screen with colorful genre cards (Romance, Action, Comedy, Drama, Fantasy, Historical, Mystery, Thriller) and platform switcher
  - **Profil (Profile):** User profile with favorites list, watch history, and settings (theme, language, developer support link)
- **Navigation Files:**
  - `client/navigation/MainTabNavigator.tsx` - Bottom tab navigator with blur background effect
  - `client/screens/ExploreScreen.tsx` - Genre exploration screen
  - `client/screens/ProfileScreen.tsx` - User profile and settings screen
- **Fixed NetShort category differentiation:** Previously "For You" and "Trending" categories showed identical content. Now:
  - "For You" uses `/discover` endpoint for recommended content
  - "Trending" uses `/explore` endpoint with offset and sorts by popularity
  - "Terbaru" (Latest) uses `/explore` for newest content
  - Genre categories (Romance, Action, Comedy) use improved search terms for better results
- **Fixed HTML tag display issue in NetShort platform:** Added `stripHtmlTags` utility function in `client/lib/netshort-api.ts` to clean HTML tags (like `<em>`, `</em>`) from drama titles returned by the NetShort search API. This fixes titles like "Taktik <em>Balas Dendam</em>" displaying with raw HTML tags.
- **Fixed ReelShort video player display issues (January 25, 2026):** The ReelShort watch screen had inconsistent video container styling compared to other platforms, causing blank/black screen display and white UI elements appearing incorrectly. Changes made:
  - Changed `videoContainer` from fixed pixel dimensions (`width: SCREEN_WIDTH, height: Math.round(SCREEN_WIDTH * 9 / 16)`) to responsive styling (`width: "100%", aspectRatio: 16 / 9`) matching FreeReels and other platforms
  - Updated `videoWrapper` to use `flex: 1` for proper layout
  - Removed unnecessary `backgroundColor: "#000000"` from video styles
  - Removed Alert-based HEVC codec warning popup that only appeared on ReelShort
  - Removed `webWarningOverlay` component and related styles to match other platforms' clean UI
  - Fixed video stream URL priority: Changed from prioritizing index 2 (0p quality) to index 0 (720p quality) for better playback compatibility
  - **Note:** ReelShort videos use HEVC (H.265) codec which may not play on web browsers. For best experience, use Expo Go on mobile device.

## Web Font Icon Fix

### Problem
Icon-icon pada versi website yang dipublish (Firebase Hosting) tampil kotak-kotak karena font @expo/vector-icons tidak di-bundle ke dalam build web.

### Solution
Script `scripts/inject-web-fonts.js` menginjek font icon dari CDN (jsdelivr) ke dalam `dist/index.html`.

### Files
- `scripts/web-index-template.html` - Template HTML dengan font icon dari CDN
- `scripts/inject-web-fonts.js` - Script untuk menginjek font ke dist/index.html

### Usage
Setelah melakukan Expo web export, jalankan:
```bash
node scripts/inject-web-fonts.js
```

Kemudian deploy ulang ke Firebase:
```bash
firebase deploy --only hosting
```

## Documentation

- `docs/UPDATE_SYSTEM.md` - Dokumentasi sistem force update
- `docs/ADD_NEW_PLATFORM.md` - Template prompt untuk menambahkan platform streaming baru