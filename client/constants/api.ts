export const API_BASE_URL = "https://dramabos.asia/api/freereels";

export const ENDPOINTS = {
  forYou: "/v1/foryou",
  popular: "/v1/popular",
  new: "/v1/new",
  female: "/v1/female",
  male: "/v1/male",
  anime: "/v1/anime",
  dubbing: "/v1/dubbing",
  comingSoon: "/v1/coming-soon",
  search: "/v1/search/suggest",
  searchKeywords: "/v1/search/keywords",
  dramas: "/v1/dramas",
  languages: "/v1/languages",
};

export const LANG = "id-ID";

export const CATEGORIES = [
  { key: "foryou", label: "For You", endpoint: ENDPOINTS.forYou },
  { key: "popular", label: "Populer", endpoint: ENDPOINTS.popular },
  { key: "new", label: "Terbaru", endpoint: ENDPOINTS.new },
  { key: "female", label: "Untuk Wanita", endpoint: ENDPOINTS.female },
  { key: "male", label: "Untuk Pria", endpoint: ENDPOINTS.male },
  { key: "anime", label: "Anime", endpoint: ENDPOINTS.anime },
  { key: "dubbing", label: "Sulih Suara", endpoint: ENDPOINTS.dubbing },
];

export interface OperationTag {
  text: string;
  text_color: string;
  bg_start: string;
  bg_end: string;
  tag_type: string;
}

export interface EpisodeInfo {
  id: string;
  name: string;
  cover: string;
  external_audio_h264_m3u8: string;
  external_audio_h265_m3u8: string;
  index: number;
  duration: number;
  video_type: string;
  unlock: boolean;
  h5_available: boolean;
  subtitle_list?: SubtitleInfo[];
}

export interface Drama {
  key: string;
  title: string;
  cover: string;
  description?: string;
  followers?: number;
  episode_count?: number;
  series_tag?: string[];
  free?: boolean;
  dubbing?: boolean;
  operation_tags?: OperationTag[];
  episode_info?: EpisodeInfo;
}

export interface Episode {
  id: string;
  name: string;
  cover: string;
  index: number;
  duration: number;
  video_type: string;
  unlock: boolean;
  external_audio_h264_m3u8?: string;
  external_audio_h265_m3u8?: string;
  subtitle_list?: SubtitleInfo[];
}

export interface PageInfo {
  has_more: boolean;
  next?: string;
}

export interface ModuleItem {
  module_key: string;
  module_name: string;
  module_type: number;
  items: RawDramaItem[];
  show_title: boolean;
}

export interface RawDramaItem {
  key: string;
  title: string;
  cover: string;
  desc?: string;
  follow_count?: number;
  episode_count?: number;
  series_tag?: string[];
  free?: boolean;
  operation_tags?: OperationTag[];
  episode_info?: EpisodeInfo;
}

export interface ApiResponse {
  code: number;
  data: {
    items: ModuleItem[];
    page_info: PageInfo;
    scene_source?: string;
  };
}

export interface DramaDetailInfo {
  key?: string;
  name: string;
  cover: string;
  description?: string;
  follow_count: number;
  episode_count: number;
  series_tag?: string[];
  free?: boolean;
  dubbing?: boolean;
  operation_tags?: OperationTag[];
  episode_info?: EpisodeInfo;
  performers?: { name: string }[];
  hot_score?: string;
}

export interface DramaDetailResponse {
  code: number;
  data: {
    info: DramaDetailInfo;
  };
}

export interface EpisodesResponse {
  code: number;
  data: Episode[];
}

export interface SubtitleInfo {
  language: string;
  type: string;
  subtitle: string;
  display_name: string;
}

export interface PlayInfo {
  id: string;
  name: string;
  cover: string;
  external_audio_h264_m3u8: string;
  external_audio_h265_m3u8?: string;
  subtitle_list?: SubtitleInfo[];
  duration: number;
  index: number;
  unlock: boolean;
  video_type: string;
}

export interface StreamResponse {
  code: number;
  data: {
    proxy: string;
    m3u8: string;
    subtitle: SubtitleInfo[];
  };
}

export interface SearchSuggestion {
  id: number;
  keyword: string;
  weight: number;
  deep_link: string;
}

export interface SearchSuggestResponse {
  code: number;
  data: {
    page_info: PageInfo | null;
    items: SearchSuggestion[];
  };
}
