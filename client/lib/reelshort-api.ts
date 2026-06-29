import {
  REELSHORT_API_BASE_URL,
  ReelshortDrama,
  ReelshortDramaDetail,
  ReelshortChapter,
  ReelshortPlayInfo,
  ReelshortHomeResponse,
  ReelshortTrendingResponse,
  ReelshortSearchResponse,
  ReelshortChaptersResponse,
} from "@/constants/reelshort-api";

async function fetchReelshortApi<T>(endpoint: string): Promise<T> {
  const url = `${REELSHORT_API_BASE_URL}${endpoint}`;

  const response = await fetch(url, {
    headers: {
      Accept: "application/json",
    },
  });

  if (!response.ok) {
    throw new Error(`ReelShort API Error: ${response.status}`);
  }

  return response.json();
}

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

export async function fetchReelshortHome(
  tab: string = "populer",
  page: number = 1
): Promise<{ items: ReelshortDrama[]; hasMore: boolean }> {
  const response = await fetchReelshortApi<ReelshortHomeResponse>(
    `/home?tab=${tab}&page=${page}`
  );

  if (response.books && Array.isArray(response.books)) {
    return { items: response.books, hasMore: response.books.length >= 10 };
  }

  return { items: [], hasMore: false };
}

export async function fetchReelshortTrending(): Promise<{
  items: ReelshortDrama[];
  hasMore: boolean;
}> {
  const response = await fetchReelshortApi<ReelshortTrendingResponse>("/trending");

  if (response.popular && Array.isArray(response.popular)) {
    return { items: response.popular, hasMore: false };
  }

  return { items: [], hasMore: false };
}

export async function fetchReelshortByCategory(
  category: string,
  page: number = 1
): Promise<{ items: ReelshortDrama[]; hasMore: boolean }> {
  if (category === "trending") {
    return fetchReelshortTrending();
  }
  return fetchReelshortHome(category, page);
}

export async function fetchReelshortDetail(
  bookId: string
): Promise<ReelshortDramaDetail> {
  const response = await fetchReelshortApi<ReelshortDramaDetail>(
    `/detail/${bookId}`
  );

  return {
    ...response,
    special_desc: stripHtmlTags(response.special_desc || ""),
  };
}

export async function fetchReelshortChapters(
  bookId: string
): Promise<{ chapters: ReelshortChapter[]; total: number }> {
  const response = await fetchReelshortApi<ReelshortChaptersResponse>(
    `/chapters/${bookId}`
  );

  if (response.chapters && Array.isArray(response.chapters)) {
    return { chapters: response.chapters, total: response.chapters.length };
  }

  return { chapters: [], total: 0 };
}

export async function fetchReelshortPlay(
  bookId: string,
  episode: number
): Promise<ReelshortPlayInfo> {
  const response = await fetchReelshortApi<ReelshortPlayInfo>(
    `/play/${bookId}?ep=${episode}`
  );

  return response;
}

export async function searchReelshort(
  query: string,
  page: number = 1
): Promise<{ items: ReelshortDrama[]; hasMore: boolean }> {
  const response = await fetchReelshortApi<ReelshortSearchResponse>(
    `/search?q=${encodeURIComponent(query)}&page=${page}`
  );

  if (response.results && Array.isArray(response.results)) {
    return { items: response.results, hasMore: response.results.length >= 10 };
  }

  return { items: [], hasMore: false };
}

export async function checkReelshortHealth(): Promise<boolean> {
  try {
    const response = await fetch(`${REELSHORT_API_BASE_URL}/home?tab=20047701`);
    const data = await response.json();
    return data.books && Array.isArray(data.books);
  } catch {
    return false;
  }
}
