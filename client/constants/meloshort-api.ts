export const MELOSHORT_API_BASE_URL = "https://dramabos.asia/api/meloshort/api";

export const MELOSHORT_ENDPOINTS = {
  home: "/home",
  topn: "/topn",
  ranking: "/ranking",
  recommend: "/recommend",
  search: "/search",
  drama: "/drama",
  play: "/play",
  episode: "/episode",
};

export interface MeloshortSubTag {
  id: number;
  lang: string;
  title: string;
}

export interface MeloshortDrama {
  drama_id: string;
  drama_intid?: number | string;
  drama_title: string;
  drama_cover: string;
  drama_cover_h?: string;
  chapters: number;
  min_chapter_index?: number;
  description: string;
  is_completed?: number;
  fav_count?: number;
  tags?: string[];
  sub_tags?: MeloshortSubTag[];
  unlock_type?: string;
  category?: string;
  chapter_id?: string;
  chapter_index?: number;
  chapter_name?: string;
}

export interface MeloshortSearchItem {
  dramaId: string;
  dramaIntId?: number;
  title: string;
  cover: string;
  chapterTotal: number;
  description: string;
  fav_count?: number;
  min_chapter_index?: number;
  subTags?: MeloshortSubTag[];
  tags?: string[];
  unlockType?: string;
  chapterId?: string;
}

export interface MeloshortEpisode {
  chapter_id: string;
  chapter_index: number;
  chapter_name: string;
  chapter_price?: number;
  first_frame?: string;
  is_free?: number;
}

export interface MeloshortPlayInfo {
  chapter_id: string;
  chapter_index: number;
  chapter_name: string;
  chapter_duration?: number;
  chapters: number;
  drama_id: string;
  drama_intid?: number;
  drama_title: string;
  drama_cover: string;
  drama_description?: string;
  drama_tags?: string[];
  drama_sub_tags?: MeloshortSubTag[];
  is_completed?: number;
  min_chapter_index?: number;
  play_url: string;
  play_url_720p?: string;
  full_play_url?: string;
  next_chapter_id?: string;
  prev_chapter_id?: string;
  sublist?: {
    expire: number;
    format: string;
    index: number;
    language: string;
    languageId: number;
    subtitleId: number;
    url: string;
  }[];
}

export interface MeloshortHomeResponse {
  code: number;
  data: MeloshortDrama[];
}

export interface MeloshortTopnResponse {
  code: number;
  msg?: string;
  data: {
    list: MeloshortDrama[];
  };
}

export interface MeloshortSearchResponse {
  code: number;
  data: MeloshortSearchItem[];
}

export interface MeloshortDetailResponse {
  code: number;
  data: MeloshortEpisode[];
}

export interface MeloshortPlayResponse {
  code: number;
  msg?: string;
  data: MeloshortPlayInfo;
}

export const MELOSHORT_CATEGORIES = [
  { key: "foryou", label: "Untuk Kamu" },
  { key: "trending", label: "Trending" },
  { key: "terbaru", label: "Terbaru" },
  { key: "ranking", label: "Ranking" },
];
