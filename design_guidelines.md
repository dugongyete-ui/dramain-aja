# Dramain Aja by Dzeck - Design Guidelines

## 1. Brand Identity

**Purpose**: Premium Chinese drama streaming for Indonesian audiences. Competes with mainstream platforms through curated, niche content.

**Aesthetic Direction**: Luxurious/Cinematic - Dark, immersive Netflix-inspired interface with dramatic red accents. High contrast, premium materials, sophisticated typography. Emphasizes visual storytelling through large imagery.

**Memorable Element**: Bold red gradient overlays on hero content, creating a theatrical "spotlight" effect that draws viewers into featured dramas.

## 2. Navigation Architecture

**Root Navigation**: Tab Navigation (3 tabs)
- Beranda (Home) - left
- Jelajahi (Explore) - center with prominent icon
- Profil (Profile) - right

**No Authentication Required** - Local preference storage with profile customization.

**Screen List**:
- Beranda: Browse featured and categorized content
- Platform Detail (FreeReels/Dramabox): Platform-specific content
- Jelajahi: Search and discover by genre/category
- Drama Detail: Synopsis, episodes, cast
- Video Player: Full-screen playback
- Profil: User preferences, watchlist, settings

## 3. Screen-by-Screen Specifications

### Beranda (Home)
**Layout**:
- Header: Transparent, logo left (Dramain Aja wordmark), search icon right
- Content: Scrollable vertical list
- Top inset: headerHeight + Spacing.xl
- Bottom inset: tabBarHeight + Spacing.xl

**Components**:
1. Platform switcher - Horizontal pill selector (FreeReels/Dramabox) below header
2. Hero carousel - Full-width auto-playing cards (16:9 ratio), title/subtitle overlay with gradient, "Tonton Sekarang" CTA button
3. Category pills - Horizontal scrollable chips (Semua, Romance, Action, Comedy, etc.)
4. Drama sections - Multiple titled sections ("Trending", "Baru Ditambahkan", "Drama Populer")
   - Each section: horizontal scrollable cards
   - Card: Poster image (2:3 ratio), title, episode count badge

**Empty State**: Show when no content loaded

### Platform Detail (FreeReels/Dramabox)
**Layout**: Same as Beranda but filtered to selected platform
- Header: Back button left, platform name center, search right
- Top inset: Spacing.xl (non-transparent header)

### Jelajahi (Explore)
**Layout**:
- Header: Default with search bar integrated
- Content: Scrollable form/list
- Top inset: Spacing.xl (non-transparent header)
- Bottom inset: tabBarHeight + Spacing.xl

**Components**:
1. Search bar - Prominent at top with "Cari drama..." placeholder
2. Genre grid - 2-column grid of category cards (image + label overlay)
3. Recent searches (if applicable)

**Empty State**: "Mulai cari drama favorit Anda" with illustration

### Drama Detail
**Layout**:
- Header: Transparent, back button left, share icon right
- Content: Scrollable
- Top inset: headerHeight + Spacing.xl
- Floating CTA: "Mulai Tonton" button fixed at bottom
- Bottom inset for floating CTA: insets.bottom + Spacing.xl

**Components**:
1. Hero image - Large backdrop (16:9) with gradient overlay
2. Title, year, rating, episode count
3. "Tambah ke Daftar Saya" button
4. Synopsis expandable text
5. Episode list - Numbered cards with thumbnail (16:9), title, duration
6. Cast horizontal scroll - Circular avatars + names

### Video Player
**Layout**: Full-screen native video player
- Custom controls overlay
- Header: Back button top-left, title top-center, settings top-right
- Playback controls: 10s rewind, play/pause, 10s forward
- Progress bar at bottom
- Episode selector (next/previous)

### Profil (Profile)
**Layout**:
- Header: Default, "Profil" title center, settings icon right
- Content: Scrollable form
- Top inset: Spacing.xl
- Bottom inset: tabBarHeight + Spacing.xl

**Components**:
1. Avatar (editable, 1 preset provided) + display name
2. "Daftar Saya" section - Horizontal scroll of saved dramas
3. "Riwayat Tonton" - Continue watching grid
4. Settings options: Theme (dark only), notifications, language, about
5. App version footer

**Empty States**:
- Empty watchlist: "Belum ada drama di daftar Anda"
- Empty history: "Mulai menonton untuk melihat riwayat"

## 4. Color Palette

**Primary**: #E50914 (Netflix red - bold, cinematic)
**Primary Dark**: #B20710 (pressed states)
**Background**: #141414 (deep charcoal)
**Surface**: #1F1F1F (card backgrounds)
**Surface Elevated**: #2A2A2A (modal, bottom sheets)
**Text Primary**: #FFFFFF
**Text Secondary**: #B3B3B3
**Text Disabled**: #808080
**Divider**: #333333
**Success**: #46D369
**Error**: #F84141

**Gradient Overlays**: Linear gradient from transparent to rgba(20, 20, 20, 0.9) for hero images

## 5. Typography

**Font**: Montserrat (Google Font) - Bold and sophisticated
- Pair with Inter for body text (superior readability at small sizes)

**Type Scale**:
- Hero Title: Montserrat Bold, 32px, line height 1.2
- H1: Montserrat Bold, 24px, line height 1.3
- H2: Montserrat SemiBold, 20px, line height 1.4
- H3: Montserrat SemiBold, 18px, line height 1.4
- Body: Inter Regular, 16px, line height 1.5
- Caption: Inter Regular, 14px, line height 1.4
- Small: Inter Regular, 12px, line height 1.3

## 6. Assets to Generate

**App Assets**:
1. **icon.png** - App icon featuring red "D" lettermark on dark background with subtle film reel motif - WHERE USED: Device home screen
2. **splash-icon.png** - Same as app icon, centered on dark background - WHERE USED: Launch screen

**Empty State Illustrations** (minimalist, monochromatic red line art):
3. **empty-home.png** - Stylized film reel with play button, subtle and elegant - WHERE USED: Beranda when no content loaded
4. **empty-search.png** - Magnifying glass with sparkles, refined line art - WHERE USED: Jelajahi before search performed
5. **empty-watchlist.png** - Bookmark icon with heart outline, sophisticated - WHERE USED: Profil "Daftar Saya" section
6. **empty-history.png** - Clock with play symbol, clean minimal design - WHERE USED: Profil "Riwayat Tonton" section

**Profile Assets**:
7. **avatar-preset-1.png** - Neutral circular avatar with abstract geometric pattern in red/dark theme - WHERE USED: Default Profil avatar

**Placeholder Content** (for prototype):
8. **hero-drama-1.png to hero-drama-3.png** - Dramatic 16:9 hero images with Chinese drama aesthetic - WHERE USED: Hero carousel
9. **drama-poster-1.png to drama-poster-6.png** - Vertical 2:3 drama posters - WHERE USED: Drama cards in sections
10. **genre-romance.png, genre-action.png, genre-comedy.png, genre-historical.png** - Genre category cards with thematic imagery - WHERE USED: Jelajahi genre grid

**Visual Design Notes**:
- All touchable cards: Subtle scale transform (0.98) on press, no shadows
- Floating "Mulai Tonton" button: shadowOffset (0, 2), shadowOpacity 0.10, shadowRadius 2
- Category pills: 30px height, rounded full, selected state uses Primary color background
- Drama cards: 8px border radius, no border, surface color background
- Use Feather icons from @expo/vector-icons throughout (no emojis)