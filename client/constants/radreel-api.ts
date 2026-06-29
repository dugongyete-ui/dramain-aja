export const RADREEL_API_BASE_URL = "https://dramabos.asia/api/radreel";

export const RADREEL_ENDPOINTS = {
  health: "/health",
  home: "/api/v1/home",
  search: "/api/v1/search",
  rank: "/api/v1/rank",
  drama: "/api/v1/drama",
  episodes: "/api/v1/episodes",
  play: "/api/v1/play",
  recommend: "/api/v1/recommend",
};

export const RADREEL_LANG = "id";

export const RADREEL_TABS = {
  all: 17,
};

export const RADREEL_CATEGORIES = [
  { key: "foryou", label: "For You", tab: 17 },
  { key: "ranking", label: "Ranking", tab: null },
  { key: "recommend", label: "Rekomendasi", tab: null },
];

export interface RadreelDrama {
  id: string;
  fakeId: string;
  title: string;
  cover: string;
  totalEpisodes?: number;
  rating?: number;
  description?: string;
  genres?: string[];
  year?: string;
  actors?: string[];
  views?: number;
  rank?: number;
  hotValue?: string;
  showMark?: string;
}

export interface RadreelEpisode {
  id: number;
  videoId: number;
  videoFakeId: string;
  seq: number;
  title: string;
  duration?: string;
  thumbnail?: string;
  isLocked?: boolean;
  isOpen?: boolean;
}

export interface RadreelPlayInfo {
  videoUrl: string;
  sequence: number;
  title: string;
  duration?: string;
}

export interface RadreelDramaDetail {
  id: number;
  fakeId: string;
  title: string;
  description: string;
  cover: string;
  totalEpisodes: number;
  uploadedEpisodes: number;
  isFinished: boolean;
}
