import { 
  API_BASE_URL, 
  LANG, 
  Drama, 
  Episode, 
  DramaDetailInfo,
  PlayInfo, 
  ApiResponse,
  DramaDetailResponse,
  EpisodesResponse,
  SearchSuggestResponse,
  StreamResponse,
  RawDramaItem,
} from "@/constants/api";

async function fetchApi<T>(endpoint: string, params: Record<string, string> = {}): Promise<T> {
  const url = new URL(`${API_BASE_URL}${endpoint}`);
  url.searchParams.set("lang", LANG);
  
  Object.entries(params).forEach(([key, value]) => {
    url.searchParams.set(key, value);
  });

  const response = await fetch(url.toString(), {
    headers: {
      "Accept": "application/json",
    },
  });

  if (!response.ok) {
    if (response.status === 406) {
      return { code: 406, data: { items: [], page_info: { has_more: false } } } as T;
    }
    throw new Error(`API Error: ${response.status}`);
  }

  const json = await response.json();
  
  if (json.code === 406) {
    return { code: 406, data: { items: [], page_info: { has_more: false } } } as T;
  }

  return json;
}

function mapRawDramaToDrama(raw: RawDramaItem): Drama {
  const hasDubbing = raw.operation_tags?.some(tag => 
    tag.text.toLowerCase().includes("dubbing") || 
    tag.text.toLowerCase().includes("sulih suara")
  ) ?? false;

  return {
    key: raw.key,
    title: raw.title,
    cover: raw.cover,
    description: raw.desc,
    followers: raw.follow_count,
    episode_count: raw.episode_count,
    series_tag: raw.series_tag,
    free: raw.free,
    dubbing: hasDubbing,
    operation_tags: raw.operation_tags,
    episode_info: raw.episode_info,
  };
}

export async function fetchDramas(endpoint: string, page: number = 0): Promise<{ items: Drama[]; hasMore: boolean; next?: string }> {
  const response = await fetchApi<ApiResponse>(endpoint, { page: page.toString() });
  
  let allDramas: Drama[] = [];
  
  if (response.data?.items && Array.isArray(response.data.items)) {
    const firstItem = response.data.items[0];
    
    if (firstItem && 'items' in firstItem && Array.isArray(firstItem.items)) {
      for (const module of response.data.items as any[]) {
        if (module.items && Array.isArray(module.items)) {
          const dramas = module.items.map(mapRawDramaToDrama);
          allDramas = allDramas.concat(dramas);
        }
      }
    } else {
      allDramas = (response.data.items as unknown as RawDramaItem[]).map(mapRawDramaToDrama);
    }
  }

  return {
    items: allDramas,
    hasMore: response.data?.page_info?.has_more ?? false,
    next: response.data?.page_info?.next,
  };
}

export async function fetchDramaDetail(dramaKey: string): Promise<{ data: Drama }> {
  const response = await fetchApi<DramaDetailResponse>(`/v1/dramas/${dramaKey}`);
  
  const info = response.data?.info;
  if (!info) {
    throw new Error("Drama not found");
  }

  const hasDubbing = info.operation_tags?.some(tag => 
    tag.text.toLowerCase().includes("dubbing") || 
    tag.text.toLowerCase().includes("sulih suara")
  ) ?? false;

  const drama: Drama = {
    key: info.key || dramaKey,
    title: info.name,
    cover: info.cover,
    description: info.description || (info as any).desc || "",
    followers: info.follow_count,
    episode_count: info.episode_count,
    series_tag: info.series_tag,
    free: info.free,
    dubbing: hasDubbing,
    operation_tags: info.operation_tags,
    episode_info: info.episode_info,
  };

  return { data: drama };
}

export async function fetchEpisodes(dramaKey: string): Promise<{ data: { items: Episode[] } }> {
  const response = await fetchApi<EpisodesResponse>(`/v1/dramas/${dramaKey}/episodes`);
  
  const episodes = response.data || [];
  
  return { 
    data: { 
      items: episodes.map((ep, idx) => ({
        ...ep,
        name: ep.name,
        cover: ep.cover,
        index: ep.index ?? (idx + 1),
        duration: ep.duration,
      }))
    } 
  };
}

export async function fetchPlayInfo(dramaKey: string, episodeNumber: number): Promise<{ data: PlayInfo }> {
  const response = await fetchApi<{ code: number; data: PlayInfo }>(`/v1/dramas/${dramaKey}/play/${episodeNumber}`);
  return { data: response.data };
}

export async function fetchStreamInfo(dramaKey: string, episodeNumber: number): Promise<StreamResponse> {
  return fetchApi<StreamResponse>(`/v1/dramas/${dramaKey}/stream/${episodeNumber}`);
}

export async function searchDramas(query: string): Promise<{ items: Drama[]; hasMore: boolean; isRecommendation?: boolean }> {
  const response = await fetchApi<SearchSuggestResponse>("/v1/search/suggest", { q: query });
  
  const suggestions = response.data?.items || [];
  
  if (suggestions.length === 0) {
    return { items: [], hasMore: false, isRecommendation: false };
  }
  
  const queryLower = query.toLowerCase();
  const queryWords = queryLower.split(/\s+/).filter(w => w.length > 1);
  
  const dramaPromises = suggestions.slice(0, 10).map(async (suggestion) => {
    if (!suggestion.deep_link || !suggestion.keyword) return null;
    
    const match = suggestion.deep_link.match(/id=([A-Za-z0-9]+)/);
    const dramaKey = match ? match[1] : null;
    
    if (!dramaKey) return null;
    
    try {
      const detail = await fetchDramaDetail(dramaKey);
      return detail.data;
    } catch {
      return {
        key: dramaKey,
        title: suggestion.keyword,
        cover: "",
        description: "",
      } as Drama;
    }
  });
  
  const results = await Promise.all(dramaPromises);
  const validDramas = results.filter((d): d is Drama => d !== null);
  
  const matchingDramas = validDramas.filter(drama => {
    const titleLower = drama.title.toLowerCase();
    const descLower = (drama.description || "").toLowerCase();
    return titleLower.includes(queryLower) ||
           queryWords.some(word => 
             titleLower.includes(word) || 
             descLower.includes(word) ||
             drama.series_tag?.some(tag => tag.toLowerCase().includes(word))
           );
  });
  
  if (matchingDramas.length > 0) {
    return {
      items: matchingDramas,
      hasMore: false,
      isRecommendation: false,
    };
  }
  
  return {
    items: validDramas,
    hasMore: false,
    isRecommendation: true,
  };
}

export async function fetchSearchSuggestions(query: string): Promise<{ data: { items: { keyword: string; deep_link: string }[] } }> {
  const response = await fetchApi<SearchSuggestResponse>("/v1/search/suggest", { q: query });
  
  const suggestions = response.data?.items || [];
  
  return {
    data: {
      items: suggestions.map(s => ({
        keyword: s.keyword,
        deep_link: s.deep_link,
      }))
    }
  };
}

export async function fetchLanguages(): Promise<{ supported: string[]; default: string }> {
  const response = await fetchApi<{ code: number; data: { supported: string[]; default: string } }>("/v1/languages");
  return response.data;
}

export async function fetchForYou(page: number = 0): Promise<{ items: Drama[]; hasMore: boolean }> {
  return fetchDramas("/v1/foryou", page);
}

export async function fetchPopular(page: number = 0): Promise<{ items: Drama[]; hasMore: boolean }> {
  return fetchDramas("/v1/popular", page);
}

export async function fetchNew(page: number = 0): Promise<{ items: Drama[]; hasMore: boolean }> {
  return fetchDramas("/v1/new", page);
}

export async function fetchFemale(page: number = 0): Promise<{ items: Drama[]; hasMore: boolean }> {
  return fetchDramas("/v1/female", page);
}

export async function fetchMale(page: number = 0): Promise<{ items: Drama[]; hasMore: boolean }> {
  return fetchDramas("/v1/male", page);
}

export async function fetchAnime(page: number = 0): Promise<{ items: Drama[]; hasMore: boolean }> {
  return fetchDramas("/v1/anime", page);
}

export async function fetchDubbing(page: number = 0): Promise<{ items: Drama[]; hasMore: boolean }> {
  return fetchDramas("/v1/dubbing", page);
}

export const CATEGORY_FETCHERS: Record<string, (page: number) => Promise<{ items: Drama[]; hasMore: boolean }>> = {
  foryou: fetchForYou,
  popular: fetchPopular,
  new: fetchNew,
  female: fetchFemale,
  male: fetchMale,
  anime: fetchAnime,
  dubbing: fetchDubbing,
};
