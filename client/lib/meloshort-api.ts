import {
  MELOSHORT_API_BASE_URL,
  MeloshortDrama,
  MeloshortSearchItem,
  MeloshortEpisode,
  MeloshortPlayInfo,
  MeloshortHomeResponse,
  MeloshortTopnResponse,
  MeloshortSearchResponse,
  MeloshortDetailResponse,
  MeloshortPlayResponse,
} from "@/constants/meloshort-api";

async function fetchMeloshortApi<T>(endpoint: string, params: Record<string, string> = {}): Promise<T> {
  const url = new URL(`${MELOSHORT_API_BASE_URL}${endpoint}`);
  
  Object.entries(params).forEach(([key, value]) => {
    url.searchParams.set(key, value);
  });

  const response = await fetch(url.toString(), {
    headers: {
      "Accept": "application/json",
    },
  });

  if (!response.ok) {
    throw new Error(`API Error: ${response.status}`);
  }

  return response.json();
}

export async function fetchMeloshortHome(page: number = 1, pageSize: number = 20): Promise<{ items: MeloshortDrama[]; hasMore: boolean }> {
  const response = await fetchMeloshortApi<MeloshortHomeResponse>("/home", {
    page: page.toString(),
    page_size: pageSize.toString(),
  });

  const items = response.data || [];
  return {
    items,
    hasMore: items.length >= pageSize,
  };
}

export async function fetchMeloshortTopn(page: number = 1, pageSize: number = 20): Promise<{ items: MeloshortDrama[]; hasMore: boolean }> {
  const response = await fetchMeloshortApi<MeloshortTopnResponse>("/topn", {
    page: page.toString(),
    page_size: pageSize.toString(),
  });

  const items = response.data?.list || [];
  return {
    items,
    hasMore: items.length >= pageSize,
  };
}

interface MeloshortRankingResponse {
  code: number;
  msg?: string;
  data: {
    place_list: Array<{
      index: number;
      rank_type: string;
      name: string;
      list: MeloshortDrama[];
    }>;
  };
}

export async function fetchMeloshortRanking(page: number = 1, pageSize: number = 20): Promise<{ items: MeloshortDrama[]; hasMore: boolean }> {
  const response = await fetchMeloshortApi<MeloshortRankingResponse>("/ranking", {
    page: page.toString(),
    page_size: pageSize.toString(),
  });

  let items: MeloshortDrama[] = [];
  
  if (response.data?.place_list && Array.isArray(response.data.place_list)) {
    for (const place of response.data.place_list) {
      if (place.list && Array.isArray(place.list)) {
        items = items.concat(place.list);
      }
    }
  }
  
  return {
    items,
    hasMore: items.length >= pageSize,
  };
}

interface MeloshortRecommendResponse {
  code: number;
  msg?: string;
  data: {
    list: MeloshortDrama[];
  };
}

export async function fetchMeloshortRecommend(page: number = 1, pageSize: number = 20): Promise<{ items: MeloshortDrama[]; hasMore: boolean }> {
  const response = await fetchMeloshortApi<MeloshortRecommendResponse>("/recommend", {
    page: page.toString(),
    page_size: pageSize.toString(),
  });

  const items = response.data?.list || [];
  return {
    items,
    hasMore: items.length >= pageSize,
  };
}

export async function fetchMeloshortByCategory(
  category: string,
  page: number = 1,
  pageSize: number = 20
): Promise<{ items: MeloshortDrama[]; hasMore: boolean }> {
  switch (category) {
    case "foryou":
      return fetchMeloshortHome(page, pageSize);
    case "trending":
      return fetchMeloshortTopn(page, pageSize);
    case "terbaru":
      return fetchMeloshortRecommend(page, pageSize);
    case "ranking":
      return fetchMeloshortRanking(page, pageSize);
    default:
      return fetchMeloshortHome(page, pageSize);
  }
}

export async function fetchMeloshortSearch(query: string): Promise<{ items: MeloshortSearchItem[]; hasMore: boolean }> {
  const response = await fetchMeloshortApi<MeloshortSearchResponse>("/search", {
    q: query,
  });

  const items = response.data || [];
  return {
    items,
    hasMore: false,
  };
}

export async function fetchMeloshortDetail(dramaId: string): Promise<{ episodes: MeloshortEpisode[]; totalEpisodes: number; description?: string }> {
  const response = await fetchMeloshortApi<MeloshortDetailResponse>(`/drama/${dramaId}`);

  const episodes = response.data || [];
  
  const playResponse = await fetchMeloshortApi<MeloshortPlayResponse>(`/play/${dramaId}/1`).catch(() => null);
  const description = playResponse?.data?.drama_description || "";
  
  return {
    episodes,
    totalEpisodes: episodes.length,
    description,
  };
}

export async function fetchMeloshortPlay(dramaId: string, episodeNumber: number): Promise<MeloshortPlayInfo> {
  const response = await fetchMeloshortApi<MeloshortPlayResponse>(`/play/${dramaId}/${episodeNumber}`);

  if (response.code !== 0) {
    throw new Error("Failed to fetch play info");
  }

  return response.data;
}

export async function fetchMeloshortEpisodePlay(dramaId: string, chapterId: string): Promise<MeloshortPlayInfo> {
  const response = await fetchMeloshortApi<MeloshortPlayResponse>(`/episode/${dramaId}/${chapterId}`);

  if (response.code !== 0) {
    throw new Error("Failed to fetch episode play info");
  }

  return response.data;
}
