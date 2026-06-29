export const MELOLO_API_BASE_URL = "https://dramabos.asia/api/melolo";

export const MELOLO_ENDPOINTS = {
  health: "/health",
  home: "/api/v1/home",
  search: "/api/v1/search",
  detail: "/api/v1/detail",
  video: "/api/v1/video",
};

export const MELOLO_LANG = "id";

export interface MeloloDrama {
  id: string;
  name: string;
  cover: string;
  author?: string;
  episodes: number;
  intro?: string;
}

export interface MeloloVideo {
  vid: string;
  episode: number;
  duration: number;
}

export interface MeloloDetail {
  id: string;
  title: string;
  episodes: number;
  cover: string;
  intro: string;
  videos: MeloloVideo[];
}

export interface MeloloVideoInfo {
  url: string;
  backup: string;
  list: { definition: string; url: string }[];
}

export interface MeloloHomeResponse {
  code: number;
  offset: number;
  count: number;
  has_more: boolean;
  data: MeloloDrama[];
}

export interface MeloloSearchResponse {
  code: number;
  query: string;
  offset: number;
  count: number;
  has_more: boolean;
  data: MeloloDrama[];
}

export interface MeloloDetailResponse {
  code: number;
  id: string;
  title: string;
  episodes: number;
  cover: string;
  intro: string;
  videos: MeloloVideo[];
}

export interface MeloloVideoResponse {
  url: string;
  backup: string;
  list: { definition: string; url: string }[];
}

export const MELOLO_CATEGORIES = [
  { key: "foryou", label: "Untuk Kamu" },
  { key: "trending", label: "Trending" },
  { key: "terbaru", label: "Terbaru" },
];
