import {
  GOODSHORT_API_BASE_URL,
  GOODSHORT_CHANNELS,
  GoodshortDrama,
  GoodshortChannel,
  GoodshortHomeResponse,
  GoodshortNavResponse,
  GoodshortEpisodeResponse,
  GoodshortPlayInfo,
} from "@/constants/goodshort-api";

async function fetchGoodshortApi<T>(endpoint: string, params: Record<string, string> = {}): Promise<T> {
  const url = new URL(`${GOODSHORT_API_BASE_URL}${endpoint}`);
  Object.entries(params).forEach(([key, value]) => {
    url.searchParams.set(key, value);
  });

  const response = await fetch(url.toString(), {
    headers: {
      Accept: "application/json",
    },
  });

  if (!response.ok) {
    throw new Error(`GoodShort API Error: ${response.status}`);
  }

  return response.json();
}

function flattenDramas(records: GoodshortHomeResponse["data"]["records"]): GoodshortDrama[] {
  const items: GoodshortDrama[] = [];
  for (const record of records) {
    if (Array.isArray(record.items)) {
      for (const item of record.items) {
        if (item.bookId) {
          items.push({
            bookId: item.bookId,
            bookName: item.bookName || "",
            cover: item.cover || "",
            chapterCount: item.chapterCount || 0,
            bookType: item.bookType,
            channelId: item.channelId,
          });
        }
      }
    }
  }
  return items;
}

let cachedChannels: GoodshortChannel[] | null = null;

export async function fetchGoodshortChannels(lang: string = "in"): Promise<GoodshortChannel[]> {
  if (cachedChannels) return cachedChannels;
  try {
    const data = await fetchGoodshortApi<GoodshortNavResponse>("/nav", { lang });
    const list = data?.data?.list || [];
    cachedChannels = list.length > 0 ? list : GOODSHORT_CHANNELS;
    return cachedChannels;
  } catch {
    return GOODSHORT_CHANNELS;
  }
}

export async function fetchGoodshortHome(
  channelId: number = -1,
  page: number = 1,
  lang: string = "in"
): Promise<{ items: GoodshortDrama[]; hasMore: boolean; totalPages: number }> {
  const data = await fetchGoodshortApi<GoodshortHomeResponse>("/home", {
    lang,
    channelId: channelId.toString(),
    page: page.toString(),
    size: "20",
  });

  const records = data?.data?.records || [];
  const items = flattenDramas(records);
  const totalPages = data?.data?.pages || 1;
  const current = data?.data?.current || 1;

  return {
    items,
    hasMore: current < totalPages,
    totalPages,
  };
}

export async function fetchGoodshortHot(page: number = 1): Promise<{ items: GoodshortDrama[]; hasMore: boolean }> {
  return fetchGoodshortHome(-1, page, "in");
}

export async function fetchGoodshortNew(page: number = 1): Promise<{ items: GoodshortDrama[]; hasMore: boolean }> {
  return fetchGoodshortHome(563, page, "in");
}

export async function fetchGoodshortRanking(page: number = 1): Promise<{ items: GoodshortDrama[]; hasMore: boolean }> {
  return fetchGoodshortHome(-3, page, "in");
}

export async function fetchGoodshortByCategory(
  categoryKey: string,
  page: number = 1
): Promise<{ items: GoodshortDrama[]; hasMore: boolean }> {
  const channelMap: Record<string, number> = {
    hot: -1,
    terbaru: 563,
    ranking: -3,
  };

  const channelId = channelMap[categoryKey] ?? parseInt(categoryKey) ?? -1;
  return fetchGoodshortHome(channelId, page, "in");
}

export async function fetchGoodshortEpisode(
  bookId: string,
  ep: number
): Promise<GoodshortPlayInfo> {
  const data = await fetchGoodshortApi<GoodshortEpisodeResponse>("/episode/", {
    bookId,
    ep: ep.toString(),
  });

  const episodeData = data?.data?.list?.[0];
  if (!episodeData) {
    throw new Error("Episode tidak tersedia");
  }

  const isFree = episodeData.buyWay === "免费";
  const primaryUrl = episodeData.cdnList?.[0]?.videoPath || "";
  const fallbackUrl = episodeData.cdnList?.[1]?.videoPath;

  return {
    videoUrl: primaryUrl,
    isFree,
    fallbackUrl,
    episodeNumber: ep,
  };
}

export function clearGoodshortCache() {
  cachedChannels = null;
}
