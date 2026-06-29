import {
  FLICKREELS_API_BASE_URL,
  FlickreelsDrama,
  FlickreelsDramaDetail,
  FlickreelsEpisode,
  FlickreelsApiResponse,
  FlickreelsListData,
} from "@/constants/flickreels-api";

async function fetchFlickreelsApi<T>(endpoint: string): Promise<T> {
  const url = `${FLICKREELS_API_BASE_URL}${endpoint}`;

  const response = await fetch(url, {
    headers: {
      Accept: "application/json",
    },
  });

  if (!response.ok) {
    throw new Error(`FlickReels API Error: ${response.status}`);
  }

  return response.json();
}

function normalizeDrama(item: FlickreelsDrama, index: number): FlickreelsDrama {
  return {
    ...item,
    playlet_id: item.playlet_id,
    title: item.title || "",
    cover: item.cover || "",
    upload_num: item.upload_num || "0",
    introduce: item.introduce || "",
    hot_num: item.hot_num || "",
    playlet_tag_name: item.playlet_tag_name || item.tag_list?.map(t => t.tag_name) || [],
    rank_sort: item.rank_sort || index + 1,
  };
}

export async function fetchFlickreelsHome(page: number = 1, pageSize: number = 10): Promise<{ items: FlickreelsDrama[]; hasMore: boolean }> {
  const response = await fetchFlickreelsApi<FlickreelsApiResponse<FlickreelsDrama[]>>(
    `/home?page=${page}&page_size=${pageSize}&lang=6`
  );
  
  if (response.data && Array.isArray(response.data)) {
    const items = response.data.flatMap(group => {
      if ((group as any).list && Array.isArray((group as any).list)) {
        return (group as any).list.map((d: any, idx: number) => normalizeDrama(d, idx));
      }
      return normalizeDrama(group, 0);
    });
    return { items, hasMore: items.length >= pageSize };
  }
  
  return { items: [], hasMore: false };
}

export async function fetchFlickreelsLatest(page: number = 1, pageSize: number = 10): Promise<{ items: FlickreelsDrama[]; hasMore: boolean }> {
  const response = await fetchFlickreelsApi<FlickreelsApiResponse<FlickreelsListData>>(
    `/latest?page=${page}&page_size=${pageSize}&lang=6`
  );
  
  if (response.data?.list && Array.isArray(response.data.list)) {
    const items = response.data.list.map((d, idx) => normalizeDrama(d, idx));
    return { items, hasMore: items.length >= pageSize };
  }
  
  return { items: [], hasMore: false };
}

const FLICKREELS_PAGE_SIZE = 10;
let cachedTrendingData: FlickreelsDrama[] | null = null;

export async function fetchFlickreelsTrending(page: number = 1): Promise<{ items: FlickreelsDrama[]; hasMore: boolean }> {
  if (!cachedTrendingData) {
    const response = await fetchFlickreelsApi<FlickreelsApiResponse<FlickreelsDrama[]>>("/trending");
    
    if (response.data && Array.isArray(response.data)) {
      cachedTrendingData = response.data.map((d, idx) => normalizeDrama(d, idx));
    } else {
      cachedTrendingData = [];
    }
  }
  
  const startIndex = (page - 1) * FLICKREELS_PAGE_SIZE;
  const endIndex = startIndex + FLICKREELS_PAGE_SIZE;
  const paginatedItems = cachedTrendingData.slice(startIndex, endIndex);
  
  return { 
    items: paginatedItems, 
    hasMore: endIndex < cachedTrendingData.length,
  };
}

export function clearFlickreelsCache() {
  cachedTrendingData = null;
}

export async function fetchFlickreelsExchange(): Promise<{ items: FlickreelsDrama[]; hasMore: boolean }> {
  const response = await fetchFlickreelsApi<FlickreelsApiResponse<FlickreelsListData>>("/exchange");
  
  if (response.data?.list && Array.isArray(response.data.list)) {
    const items = response.data.list.map((d, idx) => normalizeDrama(d, idx));
    return { items, hasMore: false };
  }
  
  return { items: [], hasMore: false };
}

export async function fetchFlickreelsNextHome(): Promise<{ items: FlickreelsDrama[]; hasMore: boolean }> {
  const response = await fetchFlickreelsApi<FlickreelsApiResponse<FlickreelsListData>>("/nexthome");
  
  if (response.data?.list && Array.isArray(response.data.list)) {
    const items = response.data.list.map((d, idx) => normalizeDrama(d, idx));
    return { items, hasMore: false };
  }
  
  return { items: [], hasMore: false };
}

export async function fetchFlickreelsDramaDetail(dramaId: number): Promise<FlickreelsDramaDetail> {
  const response = await fetchFlickreelsApi<FlickreelsApiResponse<FlickreelsDramaDetail>>(
    `/drama/${dramaId}?lang=6`
  );
  
  return response.data;
}

export async function fetchFlickreelsEpisodes(dramaId: number): Promise<{ episodes: FlickreelsEpisode[]; total: number }> {
  const detail = await fetchFlickreelsDramaDetail(dramaId);
  return {
    episodes: detail.list || [],
    total: detail.list?.length || 0,
  };
}

export async function searchFlickreels(query: string): Promise<{ items: FlickreelsDrama[]; hasMore: boolean }> {
  const response = await fetchFlickreelsApi<FlickreelsApiResponse<FlickreelsDrama[]>>(
    `/search?keyword=${encodeURIComponent(query)}&lang=6`
  );
  
  if (response.data && Array.isArray(response.data)) {
    const items = response.data.map((d, idx) => normalizeDrama(d, idx));
    return { items, hasMore: false };
  }
  
  return { items: [], hasMore: false };
}

export async function fetchFlickreelsByCategory(
  category: string,
  page: number = 1,
  pageSize: number = 10
): Promise<{ items: FlickreelsDrama[]; hasMore: boolean }> {
  switch (category) {
    case "foryou":
      return fetchFlickreelsHome(page, pageSize);
    case "trending":
      return fetchFlickreelsTrending(page);
    case "terbaru":
      return fetchFlickreelsLatest(page, pageSize);
    case "populer":
      return fetchFlickreelsTrending(page);
    default:
      return fetchFlickreelsHome(page, pageSize);
  }
}

export async function checkFlickreelsHealth(): Promise<boolean> {
  try {
    const response = await fetch(`${FLICKREELS_API_BASE_URL}/home?page=1&page_size=1&lang=6`);
    const data = await response.json();
    return data.status_code === 1;
  } catch {
    return false;
  }
}
