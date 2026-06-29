export const FLICKREELS_API_BASE_URL = "https://prod-api.dramabos.live/flickreels/api/flickreels";
export const DRAMABOS_API_KEY = "dbk_live_32cf4e238cb0710103e7ff7301e6095763fd9a3c0c72d07e";

export interface FlickreelsDrama {
  id: string;
  title: string;
  cover: string;
  episodes: number;
  source: string;
}

export interface FlickreelsEpisode {
  chapterId: string;
  hlsUrl: string;
  locked: boolean;
  number: number;
  title: string;
}

export interface FlickreelsDramaDetail {
  id: string;
  title: string;
  cover: string;
  desc?: string;
  source: string;
  episodes: FlickreelsEpisode[];
  totalEpisodes: number;
}

export const FLICKREELS_CATEGORIES = [
  { key: "trending", label: "Trending" },
  { key: "latest", label: "Terbaru" },
] as const;

export type FlickreelsCategoryKey = typeof FLICKREELS_CATEGORIES[number]["key"];
