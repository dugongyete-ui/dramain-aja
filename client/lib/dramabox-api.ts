import {
  DRAMABOX_API_BASE_URL,
  DramaboxBook,
  DramaboxChapter,
  DramaboxPlayInfo,
} from "@/constants/dramabox-api";

async function fetchDramaboxApi<T>(endpoint: string, params: Record<string, string> = {}): Promise<T> {
  const url = new URL(`${DRAMABOX_API_BASE_URL}${endpoint}`);

  Object.entries(params).forEach(([key, value]) => {
    url.searchParams.set(key, value);
  });

  const response = await fetch(url.toString(), {
    headers: {
      Accept: "*/*",
    },
  });

  if (!response.ok) {
    throw new Error(`Dramabox API Error: ${response.status}`);
  }

  return response.json();
}

function normalizeBook(book: any, index?: number): DramaboxBook {
  return {
    bookId: book.bookId || book.id || "",
    name: book.bookName || book.name || book.title || "",
    bookName: book.bookName,
    cover: book.coverWap || book.cover || book.bookCover || book.coverUrl || "",
    coverWap: book.coverWap,
    introduction: book.introduction || book.desc || book.description || "",
    totalChapters: book.chapterCount || book.totalChapterNum || book.totalChapters,
    chapterCount: book.chapterCount || book.totalChapterNum,
    status: book.status,
    tags: book.tags,
    heat: book.heat,
    playCount: book.playCount || book.viewCount,
    score: book.score,
    rankVo: book.rankVo,
    rank: book.rankVo || (typeof book.rank === "object" ? book.rank : undefined),
    rankNumber: index !== undefined ? index + 1 : undefined,
    corner: book.corner,
  };
}

const PAGE_SIZE = 10;

let cachedForYouData: DramaboxBook[] | null = null;
let cachedLatestData: DramaboxBook[] | null = null;
let cachedTrendingData: DramaboxBook[] | null = null;
let cachedRandomData: DramaboxBook[] | null = null;
let cachedPopulerData: DramaboxBook[] | null = null;

export async function fetchDramaboxForYou(page: number = 1): Promise<{ items: DramaboxBook[]; hasMore: boolean }> {
  if (!cachedForYouData) {
    const data = await fetchDramaboxApi<any[]>("/foryou");
    cachedForYouData = Array.isArray(data) ? data.map((book, index) => normalizeBook(book, index)) : [];
  }
  
  const startIndex = (page - 1) * PAGE_SIZE;
  const endIndex = startIndex + PAGE_SIZE;
  const paginatedBooks = cachedForYouData.slice(startIndex, endIndex);
  
  return {
    items: paginatedBooks,
    hasMore: endIndex < cachedForYouData.length,
  };
}

export async function fetchDramaboxLatest(page: number = 1): Promise<{ items: DramaboxBook[]; hasMore: boolean }> {
  if (!cachedLatestData) {
    const data = await fetchDramaboxApi<any[]>("/latest");
    cachedLatestData = Array.isArray(data) ? data.map((book, index) => normalizeBook(book, index)) : [];
  }
  
  const startIndex = (page - 1) * PAGE_SIZE;
  const endIndex = startIndex + PAGE_SIZE;
  const paginatedBooks = cachedLatestData.slice(startIndex, endIndex);
  
  return {
    items: paginatedBooks,
    hasMore: endIndex < cachedLatestData.length,
  };
}

export async function fetchDramaboxTrending(page: number = 1): Promise<{ items: DramaboxBook[]; hasMore: boolean }> {
  if (!cachedTrendingData) {
    const data = await fetchDramaboxApi<any[]>("/trending");
    cachedTrendingData = Array.isArray(data) ? data.map((book, index) => normalizeBook(book, index)) : [];
  }
  
  const startIndex = (page - 1) * PAGE_SIZE;
  const endIndex = startIndex + PAGE_SIZE;
  const paginatedBooks = cachedTrendingData.slice(startIndex, endIndex);
  
  return {
    items: paginatedBooks,
    hasMore: endIndex < cachedTrendingData.length,
  };
}

export async function fetchDramaboxRandom(page: number = 1): Promise<{ items: DramaboxBook[]; hasMore: boolean }> {
  if (!cachedRandomData) {
    const data = await fetchDramaboxApi<any[]>("/randomdrama");
    cachedRandomData = Array.isArray(data) ? data.map((book, index) => normalizeBook(book, index)) : [];
  }
  
  const startIndex = (page - 1) * PAGE_SIZE;
  const endIndex = startIndex + PAGE_SIZE;
  const paginatedBooks = cachedRandomData.slice(startIndex, endIndex);
  
  return {
    items: paginatedBooks,
    hasMore: endIndex < cachedRandomData.length,
  };
}

export async function fetchDramaboxPopuler(page: number = 1): Promise<{ items: DramaboxBook[]; hasMore: boolean }> {
  if (!cachedPopulerData) {
    const data = await fetchDramaboxApi<any[]>("/populersearch");
    cachedPopulerData = Array.isArray(data) ? data.map((book, index) => normalizeBook(book, index)) : [];
  }
  
  const startIndex = (page - 1) * PAGE_SIZE;
  const endIndex = startIndex + PAGE_SIZE;
  const paginatedBooks = cachedPopulerData.slice(startIndex, endIndex);
  
  return {
    items: paginatedBooks,
    hasMore: endIndex < cachedPopulerData.length,
  };
}

export async function searchDramabox(query: string): Promise<{ items: DramaboxBook[]; hasMore: boolean }> {
  const data = await fetchDramaboxApi<any[]>("/search", { query });
  const books = Array.isArray(data) ? data.map((book, index) => normalizeBook(book, index)) : [];
  return {
    items: books,
    hasMore: false,
  };
}

export async function fetchDramaboxDramaDetail(bookId: string): Promise<DramaboxBook> {
  const data = await fetchDramaboxApi<any>("/detail", { bookId });
  return normalizeBook(data);
}

function extractVideoUrl(chapter: any): string {
  if (chapter.videoPath) {
    return chapter.videoPath;
  }
  
  if (chapter.cdnList && Array.isArray(chapter.cdnList)) {
    const defaultCdn = chapter.cdnList.find((cdn: any) => cdn.isDefault === 1) || chapter.cdnList[0];
    if (defaultCdn?.videoPathList && Array.isArray(defaultCdn.videoPathList)) {
      const defaultVideo = defaultCdn.videoPathList.find((v: any) => v.isDefault === 1) || 
                          defaultCdn.videoPathList.find((v: any) => v.quality === 720) ||
                          defaultCdn.videoPathList[0];
      return defaultVideo?.videoPath || "";
    }
  }
  
  return "";
}

export async function fetchDramaboxChapters(bookId: string): Promise<{ chapters: DramaboxChapter[]; total: number }> {
  const data = await fetchDramaboxApi<any[]>("/allepisode", { bookId });
  
  const chapters: DramaboxChapter[] = Array.isArray(data) ? data.map((ch: any, index: number) => ({
    index: ch.chapterIndex !== undefined ? ch.chapterIndex : index,
    chapterId: ch.chapterId || "",
    title: ch.chapterName || `EP ${index + 1}`,
    isVip: ch.isCharge === 1 || ch.isVip === true,
    duration: ch.duration,
    videoPath: extractVideoUrl(ch),
    chapterImg: ch.chapterImg,
  })) : [];

  return {
    chapters,
    total: chapters.length,
  };
}

export async function fetchDramaboxWatchPlayer(bookId: string, chapterIndex: number): Promise<DramaboxPlayInfo> {
  const { chapters } = await fetchDramaboxChapters(bookId);
  const chapter = chapters.find(ch => ch.index === chapterIndex) || chapters[chapterIndex];
  
  return {
    videoUrl: chapter?.videoPath || "",
    chapterInfo: {
      index: chapterIndex,
      title: chapter?.title || `EP ${chapterIndex + 1}`,
    },
    nextChapter: chapterIndex + 1 < chapters.length ? chapterIndex + 1 : undefined,
  };
}

export async function fetchDramaboxVip(page: number = 1): Promise<{ items: DramaboxBook[]; hasMore: boolean }> {
  const data = await fetchDramaboxApi<any>("/vip");
  const columnVoList = data?.columnVoList || [];
  
  const allBooks: DramaboxBook[] = [];
  columnVoList.forEach((column: any) => {
    const bookList = column?.bookList || [];
    bookList.forEach((book: any) => {
      allBooks.push(normalizeBook(book, allBooks.length));
    });
  });

  const itemsPerPage = 12;
  const startIndex = (page - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const paginatedBooks = allBooks.slice(startIndex, endIndex);

  return {
    items: paginatedBooks,
    hasMore: endIndex < allBooks.length,
  };
}

export async function fetchDramaboxDubindo(classify: string = "terbaru", page: number = 1): Promise<{ items: DramaboxBook[]; hasMore: boolean }> {
  const data = await fetchDramaboxApi<any[]>("/dubindo", { classify, page: page.toString() });
  const books = Array.isArray(data) ? data.map((book, index) => normalizeBook(book, index)) : [];
  
  return {
    items: books,
    hasMore: books.length >= 10,
  };
}

export async function fetchDramaboxByCategory(category: string, page: number = 1): Promise<{ items: DramaboxBook[]; hasMore: boolean }> {
  switch (category) {
    case "foryou":
      return fetchDramaboxForYou(page);
    case "trending":
      return fetchDramaboxTrending(page);
    case "latest":
      return fetchDramaboxLatest(page);
    case "random":
      return fetchDramaboxRandom(page);
    case "populer":
      return fetchDramaboxPopuler(page);
    case "sulihsuara":
      return fetchDramaboxDubindo("terbaru", page);
    case "vip":
      return fetchDramaboxVip(page);
    default:
      return fetchDramaboxForYou(page);
  }
}

export async function fetchDramaboxNew(page: number = 1): Promise<{ items: DramaboxBook[]; hasMore: boolean }> {
  return fetchDramaboxLatest(page);
}

export async function fetchDramaboxRank(page: number = 1): Promise<{ items: DramaboxBook[]; hasMore: boolean }> {
  return fetchDramaboxTrending(page);
}

export function clearDramaboxCache() {
  cachedForYouData = null;
  cachedLatestData = null;
  cachedTrendingData = null;
  cachedRandomData = null;
  cachedPopulerData = null;
}

export async function fetchDramaboxSuggest(keyword: string): Promise<{ keyword: string; bookId?: string }[]> {
  const { items } = await searchDramabox(keyword);
  return items.map(book => ({ keyword: book.name, bookId: book.bookId }));
}
