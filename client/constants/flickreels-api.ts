export const FLICKREELS_API_BASE_URL = "https://dramabos.asia/api/flick";

export interface FlickreelsDrama {
  playlet_id: number;
  title: string;
  cover: string;
  background?: string;
  upload_num: string | number;
  status?: string;
  introduce?: string;
  subscript_url?: string;
  tag_name?: string;
  hot_num?: string;
  playlet_tag_name?: string[];
  rank_url?: string;
  rank_sort?: number;
  tag_list?: { tag_id: number; tag_name: string }[];
}

export interface FlickreelsEpisode {
  chapter_id: string;
  chapter_num: number;
  chapter_title: string;
  chapter_cover?: string;
  play_url: string;
  duration: number;
  is_lock: number;
  is_need_pay: number;
  size?: number;
}

export interface FlickreelsDramaDetail {
  playlet_id: string;
  title: string;
  cover: string;
  process_cover?: string;
  status: number;
  introduce?: string;
  description?: string;
  list: FlickreelsEpisode[];
}

export interface FlickreelsApiResponse<T> {
  status_code: number;
  msg: string;
  data: T;
}

export interface FlickreelsListData {
  list: FlickreelsDrama[];
}

export const FLICKREELS_CATEGORIES = [
  { key: "foryou", label: "For You" },
  { key: "trending", label: "Trending" },
  { key: "terbaru", label: "Terbaru" },
  { key: "populer", label: "Populer" },
] as const;

export type FlickreelsCategoryKey = typeof FLICKREELS_CATEGORIES[number]["key"];
