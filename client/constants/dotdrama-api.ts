export const DOTDRAMA_API_BASE_URL = "https://dramabos.asia/api/dotdrama";

export const DOTDRAMA_ENDPOINTS = {
  health: "/health",
  list: "/api/drama/list",
  collections: "/api/collections",
  categories: "/api/categories",
  drama: "/api/drama",
  search: "/api/search",
  info: "/api/v1/info",
  languages: "/api/languages",
};

export const DOTDRAMA_LANG = "id";

export const DOTDRAMA_CATEGORIES = [
  { key: "foryou", label: "For You" },
  { key: "terbaru", label: "Terbaru" },
  { key: "ranking", label: "Ranking" },
  { key: "koleksi", label: "Koleksi" },
];

export interface DotdramaDrama {
  id: string;
  title: string;
  description: string;
  cover: string;
  episodeCount: number;
  rank?: number;
  rating?: string;
}

export interface DotdramaEpisode {
  dramaId: string;
  episodeNumber: number;
  videoUrl: string;
  videoHd?: string;
}

export interface DotdramaDramaDetail {
  id: string;
  title: string;
  description: string;
  cover: string;
  episodeCount: number;
  episodes: DotdramaEpisodeInfo[];
}

export interface DotdramaEpisodeInfo {
  episodeNumber: number;
  videoId: string;
  duration?: number;
}

export interface DotdramaPlayInfo {
  dramaId: string;
  episode: number;
  totalEpisodes: number;
  videoUrl: string;
  videoHd?: string;
}
