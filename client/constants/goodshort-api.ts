export const GOODSHORT_API_BASE_URL = "https://goodshort.goodbos.online";
export const GOODSHORT_REFERER = "https://goodshort.goodbos.online/";

export const GOODSHORT_CHANNELS = [
  { channelId: -1, title: "Tren" },
  { channelId: 563, title: "Terbaru" },
  { channelId: -3, title: "Ranking" },
];

export interface GoodshortChannel {
  channelId: number;
  title: string;
  channelType?: number;
  layerId?: string;
}

export interface GoodshortDrama {
  bookId: string;
  bookName: string;
  cover: string;
  chapterCount: number;
  bookType?: number;
  channelId?: number;
}

export interface GoodshortEpisode {
  bookId: string;
  buyWay: string;
  cdn?: string;
  cdnList: Array<{
    cdnDomain: string;
    videoPath: string;
  }>;
}

export interface GoodshortEpisodeResponse {
  data: {
    consumptionUnLock: boolean;
    list: GoodshortEpisode[];
  };
}

export interface GoodshortHomeResponse {
  data: {
    current: number;
    pages: number;
    continueWatching: boolean;
    records: Array<{
      channelId: number;
      columnStyle: string;
      items: GoodshortDrama[];
    }>;
  };
}

export interface GoodshortNavResponse {
  data: {
    list: GoodshortChannel[];
  };
}

export interface GoodshortPlayInfo {
  videoUrl: string;
  isFree: boolean;
  fallbackUrl?: string;
  episodeNumber: number;
}
