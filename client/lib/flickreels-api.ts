import {
  FLICKREELS_API_BASE_URL,
  DRAMABOS_API_KEY,
  FlickreelsDrama,
  FlickreelsDramaDetail,
} from "@/constants/flickreels-api";

const AUTH_HEADER = { Authorization: `Bearer ${DRAMABOS_API_KEY}` };

async function fetchFlickreelsApi<T>(endpoint: string): Promise<T> {
  const url = `${FLICKREELS_API_BASE_URL}${endpoint}`;

  const response = await fetch(url, {
    headers: {
      Accept: "application/json",
      ...AUTH_HEADER,
    },
  });

  if (!response.ok) {
    throw new Error(`FlickReels API Error: ${response.status}`);
  }

  return response.json();
}

interface ListingResponse {
  hasMore: boolean;
  items: FlickreelsDrama[];
}

interface AllepisodeResponse {
  cover: string;
  episodes: {
    chapterId: string;
    hlsUrl: string;
    locked: boolean;
    number: number;
    title: string;
  }[];
  id: string;
  source: string;
  title: string;
  totalEpisodes: number;
}

interface DetailResponse {
  cover: string;
  desc: string;
  id: string;
  source: string;
  title: string;
}

export async function fetchFlickreelsHome(page: number = 1, _pageSize: number = 10): Promise<{ items: FlickreelsDrama[]; hasMore: boolean }> {
  return fetchFlickreelsTrending(page);
}

export async function fetchFlickreelsLatest(page: number = 1, _pageSize: number = 10): Promise<{ items: FlickreelsDrama[]; hasMore: boolean }> {
  try {
    const response = await fetchFlickreelsApi<ListingResponse>(`/latest?page=${page}`);
    const items = Array.isArray(response.items) ? response.items : [];
    return { items, hasMore: response.hasMore ?? false };
  } catch {
    return { items: [], hasMore: false };
  }
}

const FLICKREELS_PAGE_SIZE = 10;
let cachedTrendingData: FlickreelsDrama[] | null = null;

export async function fetchFlickreelsTrending(page: number = 1): Promise<{ items: FlickreelsDrama[]; hasMore: boolean }> {
  if (!cachedTrendingData) {
    try {
      const response = await fetchFlickreelsApi<ListingResponse>("/trending");
      cachedTrendingData = Array.isArray(response.items) ? response.items : [];
    } catch {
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

export async function fetchFlickreelsDramaDetail(dramaId: string): Promise<FlickreelsDramaDetail> {
  const [allepisodeData, detailData] = await Promise.all([
    fetchFlickreelsApi<AllepisodeResponse>(`/allepisode?id=${dramaId}`),
    fetchFlickreelsApi<DetailResponse>(`/detail?id=${dramaId}`).catch(() => null),
  ]);

  return {
    id: allepisodeData.id,
    title: allepisodeData.title,
    cover: allepisodeData.cover,
    desc: detailData?.desc,
    source: allepisodeData.source,
    episodes: allepisodeData.episodes || [],
    totalEpisodes: allepisodeData.totalEpisodes || allepisodeData.episodes?.length || 0,
  };
}

export async function searchFlickreels(query: string): Promise<{ items: FlickreelsDrama[]; hasMore: boolean }> {
  try {
    const response = await fetchFlickreelsApi<FlickreelsDrama[]>(
      `/search?keyword=${encodeURIComponent(query)}`
    );

    if (Array.isArray(response)) {
      return { items: response, hasMore: false };
    }
    return { items: [], hasMore: false };
  } catch {
    return { items: [], hasMore: false };
  }
}

export async function fetchFlickreelsByCategory(
  category: string,
  page: number = 1,
  pageSize: number = 10
): Promise<{ items: FlickreelsDrama[]; hasMore: boolean }> {
  switch (category) {
    case "latest":
      return fetchFlickreelsLatest(page, pageSize);
    case "trending":
    default:
      return fetchFlickreelsTrending(page);
  }
}

export async function checkFlickreelsHealth(): Promise<boolean> {
  try {
    const response = await fetch(`${FLICKREELS_API_BASE_URL}/trending`, {
      headers: AUTH_HEADER,
    });
    return response.ok;
  } catch {
    return false;
  }
}
