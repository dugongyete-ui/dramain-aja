import {
  MELOLO_API_BASE_URL,
  MELOLO_LANG,
  MeloloDrama,
  MeloloDetail,
  MeloloVideoInfo,
  MeloloHomeResponse,
  MeloloSearchResponse,
  MeloloDetailResponse,
  MeloloVideoResponse,
} from "@/constants/melolo-api";

async function fetchMeloloApi<T>(endpoint: string, params: Record<string, string> = {}): Promise<T> {
  const url = new URL(`${MELOLO_API_BASE_URL}${endpoint}`);
  url.searchParams.set("lang", MELOLO_LANG);
  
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

export async function checkMeloloHealth(): Promise<boolean> {
  try {
    const response = await fetchMeloloApi<{ status: string }>("/health");
    return response.status === "ok";
  } catch {
    return false;
  }
}

export async function fetchMeloloHome(offset: number = 0, count: number = 18): Promise<{ items: MeloloDrama[]; hasMore: boolean }> {
  const response = await fetchMeloloApi<MeloloHomeResponse>("/api/v1/home", {
    offset: offset.toString(),
    count: count.toString(),
  });

  return {
    items: response.data || [],
    hasMore: response.has_more ?? false,
  };
}

export async function fetchMeloloByCategory(
  category: string,
  offset: number = 0,
  count: number = 18
): Promise<{ items: MeloloDrama[]; hasMore: boolean }> {
  let fetchOffset = offset;
  let fetchCount = count;
  
  if (category === "trending") {
    fetchOffset = Math.max(0, offset);
    fetchCount = Math.max(count, 30);
  } else if (category === "terbaru") {
    fetchOffset = offset + 18;
    fetchCount = Math.max(count, 30);
  }
  
  const params: Record<string, string> = {
    offset: fetchOffset.toString(),
    count: fetchCount.toString(),
  };
  
  const response = await fetchMeloloApi<MeloloHomeResponse>("/api/v1/home", params);
  let items = response.data || [];
  
  if (category === "trending") {
    items = [...items].sort((a, b) => (b.episodes || 0) - (a.episodes || 0));
    items = items.slice(0, count);
  } else if (category === "terbaru") {
    items = [...items].reverse();
    items = items.slice(0, count);
  } else {
    items = items.slice(0, count);
  }

  return {
    items,
    hasMore: response.has_more ?? false,
  };
}

export async function fetchMeloloSearch(
  query: string,
  offset: number = 0,
  count: number = 10
): Promise<{ items: MeloloDrama[]; hasMore: boolean }> {
  const response = await fetchMeloloApi<MeloloSearchResponse>("/api/v1/search", {
    q: query,
    offset: offset.toString(),
    count: count.toString(),
  });

  return {
    items: response.data || [],
    hasMore: response.has_more ?? false,
  };
}

export async function fetchMeloloDetail(dramaId: string): Promise<MeloloDetail> {
  const response = await fetchMeloloApi<MeloloDetailResponse>(`/api/v1/detail/${dramaId}`);

  return {
    id: response.id,
    title: response.title,
    episodes: response.episodes,
    cover: response.cover,
    intro: response.intro,
    videos: response.videos || [],
  };
}

export async function fetchMeloloVideo(videoId: string): Promise<MeloloVideoInfo> {
  const response = await fetchMeloloApi<MeloloVideoResponse>(`/api/v1/video/${videoId}`);

  return {
    url: response.url,
    backup: response.backup,
    list: response.list || [],
  };
}
