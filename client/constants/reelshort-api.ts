export const REELSHORT_API_BASE_URL = "https://dramabos.asia/api/reelshort";

export interface ReelshortDrama {
  book_id: string;
  title: string;
  pic: string;
  chapters: number;
}

export interface ReelshortChapter {
  id: string;
  name: string;
  duration: number;
  is_lock: number;
}

export interface ReelshortDramaDetail {
  book_id: string;
  book_title: string;
  book_pic: string;
  special_desc: string;
  chapter_count: number;
  read_count: number;
  collect_count: number;
  tag: string[];
  tag_list: { tag_id: string; tag_name: string }[];
  is_paid: number;
  status: number;
  paid_start: number;
}

export interface ReelshortPlayInfo {
  episode: number;
  title: string;
  duration: number;
  streams: { url: string; quality: string }[];
}

export interface ReelshortHomeResponse {
  tab: string;
  lang: string;
  tabs: { id: number; name: string }[];
  books: ReelshortDrama[];
}

export interface ReelshortTrendingResponse {
  lang: string;
  tags: { id: string; name: string }[];
  popular: ReelshortDrama[];
}

export interface ReelshortSearchResponse {
  query: string;
  lang: string;
  page: number;
  results: ReelshortDrama[];
}

export interface ReelshortChaptersResponse {
  lang: string;
  chapters: ReelshortChapter[];
}

export const REELSHORT_CATEGORIES = [
  { key: "20047701", label: "Popular", tabId: 20047701 },
  { key: "20047702", label: "Terbaru", tabId: 20047702 },
  { key: "trending", label: "Trending", tabId: null },
  { key: "20047703", label: "Ranking", tabId: 20047703 },
  { key: "20047704", label: "Asian", tabId: 20047704 },
  { key: "20047707", label: "Movies", tabId: 20047707 },
  { key: "20047705", label: "Male", tabId: 20047705 },
  { key: "20047706", label: "Female", tabId: 20047706 },
  { key: "20047708", label: "TV Series", tabId: 20047708 },
] as const;

export type ReelshortCategoryKey = typeof REELSHORT_CATEGORIES[number]["key"];
