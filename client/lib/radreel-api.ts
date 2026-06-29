import {
  RADREEL_API_BASE_URL,
  RADREEL_LANG,
  RadreelDrama,
  RadreelEpisode,
  RadreelPlayInfo,
  RadreelDramaDetail,
} from "@/constants/radreel-api";

async function fetchRadreelApi<T>(endpoint: string, params: Record<string, string> = {}): Promise<T> {
  const url = new URL(`${RADREEL_API_BASE_URL}${endpoint}`);
  url.searchParams.set("lang", RADREEL_LANG);

  Object.entries(params).forEach(([key, value]) => {
    url.searchParams.set(key, value);
  });

  const response = await fetch(url.toString(), {
    headers: {
      Accept: "application/json",
    },
  });

  if (!response.ok) {
    throw new Error(`RadReel API Error: ${response.status}`);
  }

  return response.json();
}

function normalizeHomeDrama(item: any, index: number): RadreelDrama {
  return {
    id: String(item.compilationsId || item.id || ""),
    fakeId: item.fakeId || "",
    title: item.title || "",
    cover: item.coverImgUrl || item.cover || "",
    totalEpisodes: item.uploadOfEpisodes || item.totalOfEpisodes,
    description: item.introduce || item.description || "",
    genres: item.compilationsTags || item.tagList || [],
    views: item.views,
    showMark: item.showMark,
    rank: index + 1,
  };
}

function normalizeRankDrama(item: any, index: number): RadreelDrama {
  return {
    id: String(item.compilationsId || item.id || ""),
    fakeId: item.fakeId || "",
    title: item.title || "",
    cover: item.coverImgUrl || item.cover || "",
    description: item.introduce || "",
    genres: item.tagList || [],
    hotValue: item.hotValue,
    rank: index + 1,
  };
}

function normalizeRecommendDrama(item: any, index: number): RadreelDrama {
  return {
    id: String(item.compilationsId || item.id || ""),
    fakeId: item.compilationsFakeId || item.fakeId || "",
    title: item.title || "",
    cover: item.coverImgUrl || "",
    totalEpisodes: item.uploadOfEpisodes,
    description: item.introduce || "",
    genres: item.compilationsTags || [],
    views: item.collectionsTimes,
    rank: index + 1,
  };
}

function normalizeSearchDrama(item: any, index: number): RadreelDrama {
  const cleanTitle = (item.title || "").replace(/<\/?span>/g, "");
  const cleanIntro = (item.introduce || "").replace(/<\/?span>/g, "");
  
  return {
    id: String(item.compilationsId || item.id || ""),
    fakeId: item.fakeId || "",
    title: cleanTitle,
    cover: item.coverImgUrl || "",
    description: cleanIntro,
    genres: item.tagList || [],
    rank: index + 1,
  };
}

export async function fetchRadreelHome(tab: number = 17, page: number = 1, limit: number = 10): Promise<{ items: RadreelDrama[]; hasMore: boolean }> {
  const response = await fetchRadreelApi<any[]>("/api/v1/home", {
    tab: tab.toString(),
    page: page.toString(),
    limit: limit.toString(),
  });
  
  const dramas = Array.isArray(response) ? response.map((d, idx) => normalizeHomeDrama(d, (page - 1) * limit + idx)) : [];
  
  return {
    items: dramas,
    hasMore: dramas.length >= limit,
  };
}

const RADREEL_PAGE_SIZE = 10;
let cachedRankData: RadreelDrama[] | null = null;
let cachedRecommendData: RadreelDrama[] | null = null;

export async function fetchRadreelRank(type: number = 1, page: number = 1, limit: number = 10): Promise<{ items: RadreelDrama[]; hasMore: boolean }> {
  if (!cachedRankData) {
    const response = await fetchRadreelApi<any>("/api/v1/rank", {
      type: type.toString(),
    });
    
    const rawDramas = response.compilationsInfoList || response.data || [];
    cachedRankData = Array.isArray(rawDramas) ? rawDramas.map((d, idx) => normalizeRankDrama(d, idx)) : [];
  }
  
  const startIndex = (page - 1) * RADREEL_PAGE_SIZE;
  const endIndex = startIndex + RADREEL_PAGE_SIZE;
  const paginatedDramas = cachedRankData.slice(startIndex, endIndex);
  
  return {
    items: paginatedDramas,
    hasMore: endIndex < cachedRankData.length,
  };
}

export async function fetchRadreelRecommend(page: number = 1): Promise<{ items: RadreelDrama[]; hasMore: boolean }> {
  if (!cachedRecommendData) {
    const response = await fetchRadreelApi<any>("/api/v1/recommend");
    
    const rawDramas = response.forYoucompilationsList || response.data || [];
    cachedRecommendData = Array.isArray(rawDramas) ? rawDramas.map((d, idx) => normalizeRecommendDrama(d, idx)) : [];
  }
  
  const startIndex = (page - 1) * RADREEL_PAGE_SIZE;
  const endIndex = startIndex + RADREEL_PAGE_SIZE;
  const paginatedDramas = cachedRecommendData.slice(startIndex, endIndex);
  
  return {
    items: paginatedDramas,
    hasMore: endIndex < cachedRecommendData.length,
  };
}

export function clearRadreelCache() {
  cachedRankData = null;
  cachedRecommendData = null;
}

export async function searchRadreel(query: string, page: number = 1): Promise<{ items: RadreelDrama[]; hasMore: boolean }> {
  const response = await fetchRadreelApi<any[]>("/api/v1/search", {
    q: query,
    page: page.toString(),
  });
  
  const dramas = Array.isArray(response) ? response.map((d, idx) => normalizeSearchDrama(d, idx)) : [];
  
  return {
    items: dramas,
    hasMore: dramas.length > 0,
  };
}

export async function fetchRadreelDramaDetail(dramaId: string): Promise<RadreelDramaDetail> {
  const response = await fetchRadreelApi<any>(`/api/v1/drama/${dramaId}`);
  
  return {
    id: response.id,
    fakeId: response.fakeId || dramaId,
    title: response.title || "",
    description: response.introduce || "",
    cover: response.coverImgUrl || "",
    totalEpisodes: response.totalOfEpisodes || response.uploadOfEpisodes || 0,
    uploadedEpisodes: response.uploadOfEpisodes || 0,
    isFinished: response.finish || false,
  };
}

export async function fetchRadreelEpisodes(dramaId: string): Promise<{ episodes: RadreelEpisode[]; total: number }> {
  const response = await fetchRadreelApi<any[]>(`/api/v1/episodes/${dramaId}`);
  
  const episodes: RadreelEpisode[] = Array.isArray(response) ? response.map((ep: any) => ({
    id: ep.id,
    videoId: ep.videoId,
    videoFakeId: ep.videoFakeId || "",
    seq: ep.sequence,
    title: ep.title || `Episode ${ep.sequence + 1}`,
    duration: ep.duration,
    thumbnail: ep.coverImgUrl,
    isLocked: ep.lock || false,
    isOpen: ep.open !== false,
  })) : [];
  
  return {
    episodes,
    total: episodes.length,
  };
}

export async function fetchRadreelPlay(dramaId: string, seq: number): Promise<RadreelPlayInfo> {
  const response = await fetchRadreelApi<any>(`/api/v1/play/${dramaId}`, {
    seq: seq.toString(),
  });
  
  return {
    videoUrl: response.videoUrl || "",
    sequence: response.sequence,
    title: response.title || "",
    duration: response.duration,
  };
}

export async function checkRadreelHealth(): Promise<boolean> {
  try {
    const response = await fetchRadreelApi<any>("/health");
    return response.status === "ok";
  } catch {
    return false;
  }
}
