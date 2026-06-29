export const NETSHORT_API_BASE_URL = "https://dramabos.asia/api/netshort/api/drama";

export const NETSHORT_ENDPOINTS = {
  lang: "/lang",
  find: "/find",
  discover: "/discover",
  explore: "/explore",
  categories: "/categories",
  tags: "/meta/tags",
  regions: "/meta/regions",
  audio: "/meta/audio",
  constants: "/config/constants",
  info: "/info",
  view: "/view",
};

export const NETSHORT_LANG = "id_ID";

export interface NetshortEpisodeWithUrl {
  id: string;
  episodeNo: number;
  videoUrl: string;
  subtitles?: { lang: string; url: string }[];
}

export const NETSHORT_CATEGORIES = [
  { key: "foryou", label: "For You" },
  { key: "trending", label: "Trending" },
  { key: "terbaru", label: "Terbaru" },
  { key: "romance", label: "Romance" },
  { key: "action", label: "Action" },
  { key: "comedy", label: "Comedy" },
];

export interface NetshortDrama {
  id: string;
  name: string;
  cover: string;
  introduction?: string;
  total_episode?: number;
  totalEpisode?: number;
  status?: number;
  update_time?: number;
  play_count?: number;
  like_count?: number;
  collect_count?: number;
  tags?: string[];
  region?: string;
  audio?: string;
  year?: number;
}

export interface NetshortEpisode {
  id: string;
  ep: number;
  name?: string;
  cover?: string;
  duration?: number;
  is_free?: boolean;
  isFree?: boolean;
  play_url?: string;
  playUrl?: string;
  videoUrl?: string;
  subtitles?: { lang: string; url: string }[];
}

export interface NetshortDramaDetail {
  id: string;
  name: string;
  cover: string;
  introduction?: string;
  total_episode?: number;
  totalEpisode?: number;
  status?: number;
  tags?: string[];
  region?: string;
  audio?: string;
  year?: number;
  episodes?: NetshortEpisode[];
  play_count?: number;
  like_count?: number;
  collect_count?: number;
}

export interface NetshortPlayInfo {
  url: string;
  m3u8?: string;
  mp4?: string;
}

export interface NetshortApiResponse<T> {
  code?: number;
  status?: number;
  message?: string;
  data?: T;
}

export interface NetshortExploreResponse {
  list?: NetshortDrama[];
  items?: NetshortDrama[];
  total?: number;
  hasMore?: boolean;
}

export interface NetshortSearchResponse {
  list?: NetshortDrama[];
  items?: NetshortDrama[];
  total?: number;
}

export interface NetshortCategory {
  id: string;
  name: string;
  cover?: string;
}
