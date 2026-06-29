export const DRAMABOX_API_BASE_URL = "https://dramabox.sansekai.my.id/api/dramabox";

export const DRAMABOX_ENDPOINTS = {
  forYou: "/foryou",
  latest: "/latest",
  trending: "/trending",
  random: "/randomdrama",
  populerSearch: "/populersearch",
  search: "/search",
  detail: "/detail",
  allEpisode: "/allepisode",
  vip: "/vip",
  dubindo: "/dubindo",
};

export const DRAMABOX_CATEGORIES = [
  { key: "foryou", label: "For You" },
  { key: "trending", label: "Trending" },
  { key: "latest", label: "Terbaru" },
  { key: "random", label: "Random" },
  { key: "populer", label: "Populer" },
  { key: "sulihsuara", label: "Sulih Suara" },
  { key: "vip", label: "VIP" },
];

export interface DramaboxRankInfo {
  rankType: number;
  hotCode: string;
  recCopy?: string;
  sort: number;
}

export interface DramaboxBook {
  bookId: string;
  name: string;
  bookName?: string;
  cover: string;
  coverWap?: string;
  introduction?: string;
  totalChapters?: number;
  chapterCount?: number;
  status?: string;
  tags?: string[];
  heat?: number;
  playCount?: string;
  score?: number;
  rank?: DramaboxRankInfo;
  rankNumber?: number;
  rankVo?: DramaboxRankInfo;
  corner?: {
    cornerType: number;
    name: string;
    color: string;
  };
}

export interface DramaboxChapter {
  index: number;
  chapterId: string;
  title: string;
  isVip?: boolean;
  duration?: number;
  videoPath?: string;
  chapterImg?: string;
}

export interface DramaboxCategory {
  id: string;
  name: string;
  books?: DramaboxBook[];
}

export interface DramaboxPlayInfo {
  videoUrl: string;
  chapterInfo?: {
    index: number;
    title: string;
  };
  nextChapter?: number;
}

export interface DramaboxApiResponse<T> {
  code: number;
  data: T;
  message?: string;
}

export interface DramaboxListResponse {
  books?: DramaboxBook[];
  list?: DramaboxBook[];
  items?: DramaboxBook[];
  pageInfo?: {
    hasMore: boolean;
    page: number;
  };
}

export interface DramaboxDetailResponse {
  bookId: string;
  bookName: string;
  coverWap: string;
  introduction?: string;
  chapterCount?: number;
  tags?: string[];
  playCount?: string;
}

export interface DramaboxEpisodeResponse {
  chapterId: string;
  chapterIndex: number;
  chapterName?: string;
  videoPath?: string;
  cdnList?: any[];
}
