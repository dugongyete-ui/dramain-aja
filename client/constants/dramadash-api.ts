export const DRAMADASH_API_BASE_URL = "https://dramabos.asia/api/dramadash/api";

export interface DramadashDrama {
  id: number;
  name: string;
  poster: string | null;
  description?: string;
  viewCount?: string | number;
  tags?: string[];
  genres?: string[];
  gendres?: string[];
  slug?: string;
  rank?: number;
}

export interface DramadashBanner {
  id: number;
  name: string;
  poster: string | null;
  desc?: string;
  viewCount?: string | number;
  tags?: string[];
  gendres?: string[];
}

export interface DramadashHomeData {
  banner: DramadashBanner[];
  trending: DramadashDrama[];
}

export interface DramadashEpisode {
  id: number;
  episodeNumber: number;
  isLocked: boolean;
  isLiked: boolean;
  isWatched: boolean;
  duration: number;
  current: boolean;
  videoUrl?: string;
  subtitles?: DramadashSubtitle[];
}

export interface DramadashSubtitle {
  language: string;
  languageDisplayName: string;
  url: string;
}

export interface DramadashDramaDetail {
  name: string;
  poster: string | null;
  description: string;
  episodes: DramadashEpisode[];
}

export interface DramadashPlayInfo {
  id: number;
  episodeNumber: number;
  isLocked: boolean;
  videoUrl: string;
  subtitles?: DramadashSubtitle[];
  duration: number;
}

export interface DramadashGenre {
  name: string;
  displayName: string;
}

export interface DramadashTabData {
  list: DramadashDrama[];
  moreToExplore: DramadashGenre[];
  trendingSearches: DramadashDrama[];
}
