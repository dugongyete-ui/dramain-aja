import {
  DRAMADASH_API_BASE_URL,
  DramadashDrama,
  DramadashHomeData,
  DramadashDramaDetail,
  DramadashEpisode,
  DramadashPlayInfo,
  DramadashTabData,
} from "@/constants/dramadash-api";

async function fetchDramadashApi<T>(endpoint: string): Promise<T> {
  const url = `${DRAMADASH_API_BASE_URL}${endpoint}`;

  const response = await fetch(url, {
    headers: {
      Accept: "application/json",
    },
  });

  if (!response.ok) {
    throw new Error(`DramaDash API Error: ${response.status}`);
  }

  return response.json();
}

function normalizeDrama(item: any, index: number): DramadashDrama {
  return {
    id: item.id,
    name: item.name || "",
    poster: item.poster || null,
    description: item.desc || item.description || "",
    viewCount: item.viewCount,
    tags: item.tags || [],
    genres: item.genres || item.gendres || [],
    gendres: item.gendres || item.genres || [],
    slug: item.slug,
    rank: index + 1,
  };
}

export async function fetchDramadashHome(): Promise<DramadashHomeData> {
  const response = await fetchDramadashApi<{ status: number; data: DramadashHomeData }>("/home");
  return response.data;
}

export async function fetchDramadashBanner(): Promise<{ items: DramadashDrama[]; hasMore: boolean }> {
  const homeData = await fetchDramadashHome();
  const items = homeData.banner.map((b, idx) => normalizeDrama(b, idx));
  return { items, hasMore: false };
}

export async function fetchDramadashTrending(): Promise<{ items: DramadashDrama[]; hasMore: boolean }> {
  const homeData = await fetchDramadashHome();
  const items = homeData.trending.map((d, idx) => normalizeDrama(d, idx));
  return { items, hasMore: false };
}

export async function fetchDramadashTabs(tabId: number = 1): Promise<DramadashTabData> {
  const response = await fetchDramadashApi<DramadashTabData>(`/tabs/${tabId}`);
  return response;
}

export async function fetchDramadashTrendingSearches(): Promise<{ items: DramadashDrama[]; hasMore: boolean }> {
  const tabData = await fetchDramadashTabs(1);
  const items = tabData.trendingSearches.map((d, idx) => normalizeDrama(d, idx));
  return { items, hasMore: false };
}

export async function fetchDramadashDramaDetail(dramaId: number): Promise<DramadashDramaDetail> {
  const response = await fetchDramadashApi<{ status: number; data: any; episodes: DramadashEpisode[] }>(`/drama/${dramaId}`);
  
  return {
    name: response.data.name,
    poster: response.data.poster,
    description: response.data.description || "",
    episodes: response.episodes || [],
  };
}

export async function fetchDramadashEpisodes(dramaId: number): Promise<{ episodes: DramadashEpisode[]; total: number }> {
  const detail = await fetchDramadashDramaDetail(dramaId);
  return {
    episodes: detail.episodes,
    total: detail.episodes.length,
  };
}

export async function fetchDramadashPlay(dramaId: number, episodeNumber: number): Promise<DramadashPlayInfo> {
  const response = await fetchDramadashApi<{ status: number; data: DramadashPlayInfo }>(`/episode/${dramaId}/${episodeNumber}`);
  return response.data;
}

export async function searchDramadash(query: string): Promise<{ items: DramadashDrama[]; hasMore: boolean }> {
  const response = await fetchDramadashApi<{ status: number; data: any[] }>(`/search/${encodeURIComponent(query)}`);
  const items = response.data.map((d, idx) => normalizeDrama(d, idx));
  return { items, hasMore: false };
}

export async function checkDramadashHealth(): Promise<boolean> {
  try {
    const response = await fetch(`${DRAMADASH_API_BASE_URL.replace("/api", "")}/health`);
    const data = await response.json();
    return data.status === "ok" || data.status === 200;
  } catch {
    return false;
  }
}

export async function fetchDramadashForYou(): Promise<{ items: DramadashDrama[]; hasMore: boolean }> {
  const homeData = await fetchDramadashHome();
  const allItems = [...homeData.banner, ...homeData.trending];
  const uniqueItems = allItems.filter((item, index, self) => 
    index === self.findIndex((t) => t.id === item.id)
  );
  const items = uniqueItems.map((d, idx) => normalizeDrama(d, idx));
  return { items, hasMore: false };
}

export async function fetchDramadashNew(): Promise<{ items: DramadashDrama[]; hasMore: boolean }> {
  const homeData = await fetchDramadashHome();
  const newItems = homeData.banner.filter(b => b.tags?.includes("Baru"));
  const items = newItems.map((d, idx) => normalizeDrama(d, idx));
  return { items, hasMore: false };
}

export async function fetchDramadashExclusive(): Promise<{ items: DramadashDrama[]; hasMore: boolean }> {
  const homeData = await fetchDramadashHome();
  const exclusiveItems = homeData.banner.filter(b => b.tags?.includes("Eksklusif"));
  const items = exclusiveItems.map((d, idx) => normalizeDrama(d, idx));
  return { items, hasMore: false };
}

function parseViewCount(viewCount: string | number | undefined): number {
  if (!viewCount) return 0;
  if (typeof viewCount === 'number') return viewCount;
  const cleaned = viewCount.replace(/[km]/gi, '');
  const num = parseFloat(cleaned);
  if (viewCount.toLowerCase().includes('m')) return num * 1000000;
  if (viewCount.toLowerCase().includes('k')) return num * 1000;
  return num || 0;
}

export async function fetchDramadashPopuler(): Promise<{ items: DramadashDrama[]; hasMore: boolean }> {
  const homeData = await fetchDramadashHome();
  const sortedByViews = [...homeData.trending].sort((a, b) => parseViewCount(b.viewCount) - parseViewCount(a.viewCount));
  const items = sortedByViews.map((d, idx) => normalizeDrama(d, idx));
  return { items, hasMore: false };
}

export async function fetchDramadashAllDramas(): Promise<DramadashDrama[]> {
  const [homeData, tabData] = await Promise.all([
    fetchDramadashHome(),
    fetchDramadashTabs(1),
  ]);
  
  const allItems: any[] = [
    ...homeData.banner,
    ...homeData.trending,
    ...tabData.trendingSearches,
  ];
  
  const uniqueItems = allItems.filter((item, index, self) => 
    index === self.findIndex((t) => t.id === item.id)
  );
  
  return uniqueItems.map((d, idx) => normalizeDrama(d, idx));
}

export async function fetchDramadashByCategory(
  category: string, 
  page: number = 0, 
  pageSize: number = 10
): Promise<{ items: DramadashDrama[]; hasMore: boolean; total: number }> {
  const allDramas = await fetchDramadashAllDramas();
  
  let filteredItems: DramadashDrama[];
  
  switch (category) {
    case "foryou":
      filteredItems = allDramas;
      break;
    case "trending":
      filteredItems = [...allDramas].sort((a, b) => parseViewCount(b.viewCount) - parseViewCount(a.viewCount));
      break;
    case "terbaru":
      filteredItems = allDramas.filter(d => d.tags?.includes("Baru"));
      break;
    case "eksklusif":
      filteredItems = allDramas.filter(d => d.tags?.includes("Eksklusif"));
      break;
    case "populer":
      filteredItems = [...allDramas].sort((a, b) => parseViewCount(b.viewCount) - parseViewCount(a.viewCount));
      break;
    default:
      filteredItems = allDramas;
  }
  
  const start = page * pageSize;
  const end = start + pageSize;
  const paginatedItems = filteredItems.slice(start, end);
  const hasMore = end < filteredItems.length;
  
  return { 
    items: paginatedItems, 
    hasMore,
    total: filteredItems.length,
  };
}
