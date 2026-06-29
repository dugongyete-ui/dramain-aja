import {
  DOTDRAMA_API_BASE_URL,
  DOTDRAMA_LANG,
  DotdramaDrama,
  DotdramaDramaDetail,
  DotdramaEpisodeInfo,
  DotdramaPlayInfo,
} from "@/constants/dotdrama-api";

async function fetchDotdramaApi<T>(endpoint: string, params: Record<string, string> = {}): Promise<T> {
  const url = new URL(`${DOTDRAMA_API_BASE_URL}${endpoint}`);
  
  Object.entries(params).forEach(([key, value]) => {
    url.searchParams.set(key, value);
  });

  const response = await fetch(url.toString(), {
    headers: {
      Accept: "application/json",
    },
  });

  if (!response.ok) {
    throw new Error(`DotDrama API Error: ${response.status}`);
  }

  return response.json();
}

function normalizeDrama(item: any, index: number): DotdramaDrama {
  return {
    id: item.dcup || "",
    title: item.nseri || "",
    description: item.dwill || "",
    cover: item.pday || "",
    episodeCount: item.ewood || 0,
    rank: index + 1,
  };
}

export async function fetchDotdramaList(page: number = 1, limit: number = 20): Promise<{ items: DotdramaDrama[]; hasMore: boolean; total: number }> {
  const response = await fetchDotdramaApi<any>("/api/drama/list", {
    page: page.toString(),
    limit: limit.toString(),
    lang: DOTDRAMA_LANG,
  });
  
  const items = response.dgiv?.lint || [];
  const dramas = Array.isArray(items) ? items.map((d: any, idx: number) => normalizeDrama(d, (page - 1) * limit + idx)) : [];
  
  return {
    items: dramas,
    hasMore: dramas.length >= limit,
    total: response.dgiv?.total || dramas.length,
  };
}

export async function searchDotdrama(query: string): Promise<{ items: DotdramaDrama[]; hasMore: boolean }> {
  const response = await fetchDotdramaApi<any>("/api/search", {
    q: query,
    lang: DOTDRAMA_LANG,
  });
  
  const items = response.dgiv?.lint || response.results || [];
  const dramas = Array.isArray(items) ? items.map((d: any, idx: number) => normalizeDrama(d, idx)) : [];
  
  return {
    items: dramas,
    hasMore: false,
  };
}

export async function fetchDotdramaDetail(dramaId: string): Promise<DotdramaDramaDetail> {
  const response = await fetchDotdramaApi<any>(`/api/drama/${dramaId}`);
  
  const drama = response.dgiv?.bswitc || {};
  const episodesRaw = response.dgiv?.ebeer || [];
  
  const episodes: DotdramaEpisodeInfo[] = episodesRaw.map((ep: any) => ({
    episodeNumber: ep.ewheel || 1,
    videoId: ep.vcity || "",
    duration: ep.pphys?.[0]?.Dissue || 0,
  }));

  episodes.sort((a, b) => a.episodeNumber - b.episodeNumber);
  
  return {
    id: drama.dcup || dramaId,
    title: drama.nseri || "",
    description: drama.dwill || "",
    cover: drama.pday || "",
    episodeCount: drama.ewood || episodes.length,
    episodes,
  };
}

export async function fetchDotdramaPlay(dramaId: string, episodeNumber: number): Promise<DotdramaPlayInfo> {
  const response = await fetchDotdramaApi<any>(`/api/drama/${dramaId}/${episodeNumber}`);
  
  if (!response.video_url && !response.videoUrl) {
    throw new Error("Video tidak tersedia");
  }
  
  return {
    dramaId: response.drama_id || dramaId,
    episode: response.episode || episodeNumber,
    totalEpisodes: response.total_episodes || 0,
    videoUrl: response.video_url || response.videoUrl || "",
    videoHd: response.video_hd || response.videoHd || "",
  };
}

export async function checkDotdramaHealth(): Promise<boolean> {
  try {
    const response = await fetchDotdramaApi<any>("/health");
    return response.status === "ok" || response.status === "OK";
  } catch {
    return false;
  }
}

export async function fetchDotdramaCategories(): Promise<{ id: string; name: string; count: number }[]> {
  try {
    const response = await fetchDotdramaApi<any>("/api/categories");
    return response.categories || [];
  } catch {
    return [];
  }
}

export async function fetchDotdramaCollections(): Promise<{ items: DotdramaDrama[]; hasMore: boolean }> {
  try {
    const response = await fetchDotdramaApi<any>("/api/collections");
    const csalar = response.dgiv?.[0]?.csalar || response.dgiv?.csalar || [];
    
    const dramas = csalar.map((item: any, idx: number) => ({
      id: item.rbirt || "",
      title: item.rdinn?.substring(0, 50) || "Drama",
      description: item.rdinn || "",
      cover: item.puser || "",
      episodeCount: 0,
      rank: item.sremo || idx + 1,
    }));
    
    return { items: dramas, hasMore: false };
  } catch {
    return { items: [], hasMore: false };
  }
}

export async function fetchDotdramaRanking(page: number = 1, limit: number = 50): Promise<{ items: DotdramaDrama[]; hasMore: boolean }> {
  try {
    const response = await fetchDotdramaApi<any>("/api/drama/list", {
      page: "1",
      limit: "100",
      lang: DOTDRAMA_LANG,
    });
    
    const items = response.dgiv?.lint || [];
    
    const ratingOrder: Record<string, number> = {
      "S_PLUS": 1, "S": 2, "A": 3, "B": 4, "C": 5, "NULL": 6
    };
    
    const sortedItems = [...items].sort((a: any, b: any) => {
      const ratingA = ratingOrder[a.rbatt] || 6;
      const ratingB = ratingOrder[b.rbatt] || 6;
      return ratingA - ratingB;
    });
    
    const startIdx = (page - 1) * limit;
    const paginatedItems = sortedItems.slice(startIdx, startIdx + limit);
    
    const dramas = paginatedItems.map((d: any, idx: number) => ({
      id: d.dcup || "",
      title: d.nseri || "",
      description: d.dwill || "",
      cover: d.pday || "",
      episodeCount: d.ewood || 0,
      rank: startIdx + idx + 1,
      rating: d.rbatt || "NULL",
    }));
    
    return { items: dramas, hasMore: startIdx + limit < sortedItems.length };
  } catch {
    return { items: [], hasMore: false };
  }
}

export async function fetchDotdramaTerbaru(page: number = 1, limit: number = 20): Promise<{ items: DotdramaDrama[]; hasMore: boolean }> {
  try {
    const response = await fetchDotdramaApi<any>("/api/drama/list", {
      page: "2",
      limit: limit.toString(),
      lang: DOTDRAMA_LANG,
    });
    
    const items = response.dgiv?.lint || [];
    
    const dramas = items.map((d: any, idx: number) => ({
      id: d.dcup || "",
      title: d.nseri || "",
      description: d.dwill || "",
      cover: d.pday || "",
      episodeCount: d.ewood || 0,
      rank: idx + 1,
    }));
    
    return { items: dramas, hasMore: dramas.length >= limit };
  } catch {
    return { items: [], hasMore: false };
  }
}
