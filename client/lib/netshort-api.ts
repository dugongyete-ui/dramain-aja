import {
  NETSHORT_API_BASE_URL,
  NETSHORT_LANG,
  NetshortDrama,
  NetshortDramaDetail,
  NetshortEpisode,
  NetshortApiResponse,
  NetshortExploreResponse,
  NetshortSearchResponse,
  NetshortCategory,
} from "@/constants/netshort-api";

function stripHtmlTags(text: string): string {
  if (!text) return "";
  return text
    .replace(/<[^>]*>/g, "")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&nbsp;/g, " ")
    .trim();
}

async function fetchNetshortApi<T>(endpoint: string, params: Record<string, string> = {}): Promise<T> {
  const url = new URL(`${NETSHORT_API_BASE_URL}${endpoint}`);
  url.searchParams.set("lang", NETSHORT_LANG);
  
  Object.entries(params).forEach(([key, value]) => {
    url.searchParams.set(key, value);
  });

  const response = await fetch(url.toString(), {
    headers: {
      "Accept": "application/json",
    },
  });

  if (!response.ok) {
    throw new Error(`Netshort API Error: ${response.status}`);
  }

  return response.json();
}

function mapNetshortDrama(raw: any): NetshortDrama {
  return {
    id: String(raw.id || raw.shortPlayId || raw.drama_id || ""),
    name: stripHtmlTags(raw.name || raw.shortPlayName || raw.title || ""),
    cover: raw.cover || raw.shortPlayCover || raw.poster || raw.image || "",
    introduction: raw.introduction || raw.desc || raw.description || "",
    total_episode: raw.total_episode || raw.totalEpisode || raw.episode_count || 0,
    totalEpisode: raw.total_episode || raw.totalEpisode || raw.episode_count || 0,
    status: raw.status,
    update_time: raw.update_time,
    play_count: raw.play_count || raw.playCount || 0,
    like_count: raw.like_count || raw.likeCount || 0,
    collect_count: raw.collect_count || raw.collectCount || 0,
    tags: raw.tags || raw.labelArray || [],
    region: raw.region,
    audio: raw.audio,
    year: raw.year,
  };
}

function mapDiscoverDrama(raw: any): NetshortDrama {
  return {
    id: String(raw.shortPlayId || raw.id || ""),
    name: stripHtmlTags((raw.shortPlayName || raw.name || "").replace(/-/g, " ")),
    cover: raw.shortPlayCover || raw.cover || "",
    introduction: raw.introduction || raw.desc || "",
    total_episode: raw.totalEpisode || raw.total_episode || 0,
    totalEpisode: raw.totalEpisode || raw.total_episode || 0,
    status: raw.status,
    tags: raw.labelArray || raw.tags || [],
    play_count: parseInt(raw.heatScoreShow?.replace(/[^0-9]/g, "") || "0") || 0,
  };
}

function mapExploreDrama(raw: any): NetshortDrama {
  return {
    id: String(raw.id || ""),
    name: stripHtmlTags((raw.name || "").replace(/-/g, " ")),
    cover: raw.cover || "",
    introduction: "",
    total_episode: 0,
    totalEpisode: 0,
    tags: [],
  };
}

export async function fetchNetshortExplore(offset: number = 0, limit: number = 20, sort: string = ""): Promise<{ items: NetshortDrama[]; hasMore: boolean }> {
  try {
    const params: Record<string, string> = {
      offset: offset.toString(),
      limit: limit.toString(),
    };
    if (sort) {
      params.sort = sort;
    }
    const response = await fetchNetshortApi<any>("/explore", params);
    
    const data = response.data || response;
    const rawList = data.result || data.list || data.items || data.data || [];
    const items = Array.isArray(rawList) ? rawList.map(mapExploreDrama) : [];
    
    const hasMore = data.isEnd === false || items.length >= limit;
    
    return {
      items,
      hasMore,
    };
  } catch (error) {
    console.error("Netshort explore error:", error);
    return { items: [], hasMore: false };
  }
}

export async function fetchNetshortDiscover(): Promise<{ items: NetshortDrama[]; hasMore: boolean }> {
  try {
    const response = await fetchNetshortApi<any>("/discover");
    
    const data = response.data || response;
    const rawList = data.dataList || data.list || data.items || data.data || [];
    const items = Array.isArray(rawList) ? rawList.map(mapDiscoverDrama) : [];
    
    return {
      items,
      hasMore: data.maxOffset > 0,
    };
  } catch (error) {
    console.error("Netshort discover error:", error);
    return { items: [], hasMore: false };
  }
}

export async function fetchNetshortSearch(query: string): Promise<{ items: NetshortDrama[]; hasMore: boolean }> {
  try {
    const response = await fetchNetshortApi<any>("/find", {
      q: query,
    });
    
    const data = response.data || response;
    const rawList = data.result || data.list || data.items || data.data || [];
    const items = Array.isArray(rawList) ? rawList.map(mapNetshortDrama) : [];
    
    return {
      items,
      hasMore: false,
    };
  } catch (error) {
    console.error("Netshort search error:", error);
    return { items: [], hasMore: false };
  }
}

export async function fetchNetshortCategories(): Promise<NetshortCategory[]> {
  try {
    const response = await fetchNetshortApi<NetshortApiResponse<any>>("/categories");
    
    const rawData = response.data || response;
    const rawList = (rawData as any).list || (rawData as any).items || (rawData as any).data || rawData || [];
    
    if (Array.isArray(rawList)) {
      return rawList.map((cat: any) => ({
        id: String(cat.id || cat.category_id || ""),
        name: cat.name || cat.title || "",
        cover: cat.cover || cat.image || "",
      }));
    }
    
    return [];
  } catch (error) {
    console.error("Netshort categories error:", error);
    return [];
  }
}

export async function fetchNetshortDetail(dramaId: string): Promise<NetshortDramaDetail | null> {
  try {
    const response = await fetchNetshortApi<any>(`/info/${dramaId}`);
    
    const data = response.data || response;
    if (!data) return null;
    
    const dramaName = data.name || "";
    const episodesRaw = data.result || data.episodes || data.episode_list || [];
    
    const episodes: NetshortEpisode[] = Array.isArray(episodesRaw) 
      ? episodesRaw.map((ep: any, idx: number) => ({
          id: String(ep.id || ep.episode_id || idx + 1),
          ep: ep.episodeNo || ep.ep || ep.episode || ep.index || idx + 1,
          name: ep.name || ep.title || `Episode ${ep.episodeNo || idx + 1}`,
          cover: ep.cover || ep.thumbnail || "",
          duration: ep.duration || 0,
          is_free: ep.is_free ?? ep.isFree ?? true,
          isFree: ep.is_free ?? ep.isFree ?? true,
          play_url: ep.videoUrl || ep.play_url || ep.playUrl || "",
          playUrl: ep.videoUrl || ep.play_url || ep.playUrl || "",
          videoUrl: ep.videoUrl || "",
          subtitles: ep.subtitles || [],
        }))
      : [];
    
    let introduction = data.introduction || data.desc || data.description || data.shotIntroduce || "";
    
    if (!introduction && episodesRaw.length > 0) {
      const firstEp = episodesRaw[0];
      introduction = firstEp.introduction || firstEp.desc || firstEp.description || "";
    }
    
    return {
      id: String(dramaId),
      name: stripHtmlTags(dramaName.replace(/-/g, " ")),
      cover: data.cover || "",
      introduction: stripHtmlTags(introduction),
      total_episode: episodes.length,
      totalEpisode: episodes.length,
      status: data.status,
      tags: data.tags || data.labelArray || data.labelNameList || [],
      region: data.region,
      audio: data.audio,
      year: data.year,
      play_count: data.play_count || data.playCount || data.heatScore || 0,
      like_count: data.like_count || data.likeCount || 0,
      collect_count: data.collect_count || data.collectCount || 0,
      episodes,
    };
  } catch (error) {
    console.error("Netshort detail error:", error);
    return null;
  }
}

export async function fetchNetshortEpisodes(dramaId: string): Promise<NetshortEpisode[]> {
  try {
    const detail = await fetchNetshortDetail(dramaId);
    return detail?.episodes || [];
  } catch (error) {
    console.error("Netshort episodes error:", error);
    return [];
  }
}

export async function fetchNetshortPlayInfo(dramaId: string, episodeNumber: number): Promise<{ url: string; m3u8?: string } | null> {
  try {
    const detail = await fetchNetshortDetail(dramaId);
    if (!detail || !detail.episodes) return null;
    
    const episode = detail.episodes.find(ep => ep.ep === episodeNumber);
    if (!episode) {
      const epByIndex = detail.episodes[episodeNumber - 1];
      if (epByIndex) {
        const videoUrl = epByIndex.videoUrl || epByIndex.playUrl || epByIndex.play_url || "";
        return videoUrl ? { url: videoUrl, m3u8: videoUrl } : null;
      }
      return null;
    }
    
    const videoUrl = episode.videoUrl || episode.playUrl || episode.play_url || "";
    return videoUrl ? { url: videoUrl, m3u8: videoUrl } : null;
  } catch (error) {
    console.error("Netshort play info error:", error);
    return null;
  }
}

const CATEGORY_SEARCH_TERMS: Record<string, string> = {
  romance: "Romance Love cinta romantis",
  action: "Action laga aksi balas dendam",
  comedy: "Comedy lucu komedi funny",
};

export async function fetchNetshortTrending(offset: number = 0, limit: number = 20): Promise<{ items: NetshortDrama[]; hasMore: boolean }> {
  try {
    const response = await fetchNetshortApi<any>("/explore", {
      offset: offset.toString(),
      limit: (limit * 2).toString(),
      sort: "popular",
    });
    
    const data = response.data || response;
    const rawList = data.result || data.list || data.items || data.data || [];
    const allItems = Array.isArray(rawList) ? rawList.map(mapExploreDrama) : [];
    
    const startIndex = Math.min(limit, Math.floor(allItems.length / 2));
    const trendingItems = allItems.slice(startIndex, startIndex + limit);
    
    const hasMore = data.isEnd === false || allItems.length >= limit * 2;
    
    return {
      items: trendingItems.length > 0 ? trendingItems : allItems.slice(0, limit),
      hasMore,
    };
  } catch (error) {
    console.error("Netshort trending error:", error);
    return { items: [], hasMore: false };
  }
}

async function searchByGenre(genre: string): Promise<{ items: NetshortDrama[]; hasMore: boolean }> {
  try {
    const response = await fetchNetshortApi<any>("/find", {
      q: genre,
    });
    
    const data = response.data || response;
    const rawList = Array.isArray(data) ? data : (data.result || data.list || data.items || []);
    
    const items = Array.isArray(rawList) ? rawList.map((raw: any) => ({
      id: String(raw.shortPlayId || raw.id || ""),
      name: stripHtmlTags((raw.shortPlayName || raw.name || "").replace(/-/g, " ")),
      cover: raw.shortPlayCover || raw.cover || "",
      introduction: raw.shotIntroduce || raw.introduction || "",
      total_episode: raw.totalEpisode || 0,
      totalEpisode: raw.totalEpisode || 0,
      tags: raw.labelNameList || raw.labelArray || [],
      play_count: raw.heatScore || 0,
    })) : [];
    
    return {
      items,
      hasMore: items.length >= 5,
    };
  } catch (error) {
    console.error(`Netshort genre search error for ${genre}:`, error);
    return { items: [], hasMore: false };
  }
}

export async function fetchNetshortByCategory(categoryKey: string, offset: number = 0, limit: number = 20): Promise<{ items: NetshortDrama[]; hasMore: boolean }> {
  if (categoryKey === "foryou") {
    return fetchNetshortDiscover();
  }
  
  if (categoryKey === "trending") {
    return fetchNetshortTrending(offset, limit);
  }
  
  if (categoryKey === "terbaru") {
    return fetchNetshortExplore(offset, limit, "newest");
  }
  
  const searchTerm = CATEGORY_SEARCH_TERMS[categoryKey];
  if (searchTerm) {
    return searchByGenreWithFallback(categoryKey, searchTerm, offset, limit);
  }
  
  return fetchNetshortExplore(offset, limit);
}

async function searchByGenreWithFallback(
  categoryKey: string, 
  searchTerm: string, 
  offset: number = 0, 
  limit: number = 20
): Promise<{ items: NetshortDrama[]; hasMore: boolean }> {
  try {
    const result = await searchByGenre(searchTerm);
    
    if (result.items.length > 0) {
      return {
        items: result.items,
        hasMore: true,
      };
    }
    
    const response = await fetchNetshortApi<any>("/explore", {
      offset: offset.toString(),
      limit: (limit * 3).toString(),
    });
    
    const data = response.data || response;
    const rawList = data.result || data.list || data.items || data.data || [];
    const allItems = Array.isArray(rawList) ? rawList.map(mapExploreDrama) : [];
    
    const categorySlices: Record<string, { start: number; end: number }> = {
      romance: { start: 0, end: limit },
      action: { start: limit, end: limit * 2 },
      comedy: { start: limit * 2, end: limit * 3 },
    };
    
    const slice = categorySlices[categoryKey] || { start: 0, end: limit };
    const items = allItems.slice(slice.start, Math.min(slice.end, allItems.length));
    
    return {
      items: items.length > 0 ? items : allItems.slice(0, limit),
      hasMore: true,
    };
  } catch (error) {
    console.error(`Netshort category ${categoryKey} error:`, error);
    return { items: [], hasMore: false };
  }
}

export async function fetchNetshortHome(): Promise<{ items: NetshortDrama[]; hasMore: boolean }> {
  return fetchNetshortDiscover();
}

export const NETSHORT_CATEGORY_FETCHERS: Record<string, (offset: number, limit: number) => Promise<{ items: NetshortDrama[]; hasMore: boolean }>> = {
  foryou: () => fetchNetshortDiscover(),
  trending: (offset, limit) => fetchNetshortTrending(offset, limit),
  terbaru: (offset, limit) => fetchNetshortExplore(offset, limit, "newest"),
  romance: (offset, limit) => searchByGenreWithFallback("romance", CATEGORY_SEARCH_TERMS.romance, offset, limit),
  action: (offset, limit) => searchByGenreWithFallback("action", CATEGORY_SEARCH_TERMS.action, offset, limit),
  comedy: (offset, limit) => searchByGenreWithFallback("comedy", CATEGORY_SEARCH_TERMS.comedy, offset, limit),
};
