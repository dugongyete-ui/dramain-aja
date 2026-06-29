import AsyncStorage from "@react-native-async-storage/async-storage";

export const FAVORITES_STORAGE_KEY = "favorites";
export const WATCH_HISTORY_KEY = "watchHistory";

export interface FavoriteDrama {
  id: string;
  title: string;
  cover: string;
  platform: string;
}

export interface WatchHistoryItem {
  id: string;
  title: string;
  cover: string;
  platform: string;
  episode: number;
  timestamp: number;
}

export async function getFavorites(): Promise<FavoriteDrama[]> {
  try {
    const stored = await AsyncStorage.getItem(FAVORITES_STORAGE_KEY);
    if (stored) {
      return JSON.parse(stored);
    }
  } catch (error) {
    console.error("Failed to get favorites:", error);
  }
  return [];
}

export async function addFavorite(drama: FavoriteDrama): Promise<boolean> {
  try {
    const favorites = await getFavorites();
    const exists = favorites.some((f) => f.id === drama.id && f.platform === drama.platform);
    if (!exists) {
      favorites.unshift(drama);
      await AsyncStorage.setItem(FAVORITES_STORAGE_KEY, JSON.stringify(favorites));
      return true;
    }
  } catch (error) {
    console.error("Failed to add favorite:", error);
  }
  return false;
}

export async function removeFavorite(dramaId: string, platform: string): Promise<boolean> {
  try {
    const favorites = await getFavorites();
    const filtered = favorites.filter((f) => !(f.id === dramaId && f.platform === platform));
    await AsyncStorage.setItem(FAVORITES_STORAGE_KEY, JSON.stringify(filtered));
    return true;
  } catch (error) {
    console.error("Failed to remove favorite:", error);
  }
  return false;
}

export async function isFavorite(dramaId: string, platform: string): Promise<boolean> {
  try {
    const favorites = await getFavorites();
    return favorites.some((f) => f.id === dramaId && f.platform === platform);
  } catch (error) {
    console.error("Failed to check favorite:", error);
  }
  return false;
}

export async function getWatchHistory(): Promise<WatchHistoryItem[]> {
  try {
    const stored = await AsyncStorage.getItem(WATCH_HISTORY_KEY);
    if (stored) {
      return JSON.parse(stored);
    }
  } catch (error) {
    console.error("Failed to get watch history:", error);
  }
  return [];
}

export async function addWatchHistory(item: Omit<WatchHistoryItem, "timestamp">): Promise<void> {
  try {
    const history = await getWatchHistory();
    const existingIndex = history.findIndex(
      (h) => h.id === item.id && h.platform === item.platform
    );
    
    const newItem: WatchHistoryItem = {
      ...item,
      timestamp: Date.now(),
    };

    if (existingIndex !== -1) {
      history.splice(existingIndex, 1);
    }
    
    history.unshift(newItem);
    
    const limited = history.slice(0, 50);
    
    await AsyncStorage.setItem(WATCH_HISTORY_KEY, JSON.stringify(limited));
  } catch (error) {
    console.error("Failed to add watch history:", error);
  }
}

export async function clearWatchHistory(): Promise<void> {
  try {
    await AsyncStorage.removeItem(WATCH_HISTORY_KEY);
  } catch (error) {
    console.error("Failed to clear watch history:", error);
  }
}

export async function clearFavorites(): Promise<void> {
  try {
    await AsyncStorage.removeItem(FAVORITES_STORAGE_KEY);
  } catch (error) {
    console.error("Failed to clear favorites:", error);
  }
}
