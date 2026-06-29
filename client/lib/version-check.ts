import Constants from "expo-constants";

const VERSION_CHECK_URL = process.env.EXPO_PUBLIC_VERSION_URL || "";

interface VersionConfig {
  currentVersion: string;
  minimumVersion: string;
  forceUpdate: boolean;
  updateMessage: string;
  downloadUrl: string;
  playStoreUrl: string;
  appStoreUrl: string;
}

interface VersionCheckResult {
  needsUpdate: boolean;
  forceUpdate: boolean;
  message: string;
  downloadUrl: string;
  currentVersion: string;
  latestVersion: string;
}

function compareVersions(version1: string, version2: string): number {
  const v1Parts = version1.split(".").map(Number);
  const v2Parts = version2.split(".").map(Number);

  for (let i = 0; i < Math.max(v1Parts.length, v2Parts.length); i++) {
    const v1 = v1Parts[i] || 0;
    const v2 = v2Parts[i] || 0;

    if (v1 < v2) return -1;
    if (v1 > v2) return 1;
  }

  return 0;
}

export async function checkAppVersion(): Promise<VersionCheckResult> {
  try {
    if (!VERSION_CHECK_URL) {
      return {
        needsUpdate: false,
        forceUpdate: false,
        message: "",
        downloadUrl: "",
        currentVersion: Constants.expoConfig?.version || "1.0.0",
        latestVersion: "1.0.0",
      };
    }
    
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 5000);
    
    const response = await fetch(VERSION_CHECK_URL, {
      signal: controller.signal,
    });
    
    clearTimeout(timeoutId);
    
    if (!response.ok) {
      throw new Error("Failed to fetch version info");
    }

    const config: VersionConfig = await response.json();
    
    const appVersion = Constants.expoConfig?.version || "1.0.0";
    
    const comparison = compareVersions(appVersion, config.minimumVersion);
    const needsUpdate = comparison < 0;

    return {
      needsUpdate,
      forceUpdate: needsUpdate && config.forceUpdate,
      message: config.updateMessage,
      downloadUrl: config.downloadUrl,
      currentVersion: appVersion,
      latestVersion: config.currentVersion,
    };
  } catch (error) {
    console.log("Version check failed:", error);
    return {
      needsUpdate: false,
      forceUpdate: false,
      message: "",
      downloadUrl: "",
      currentVersion: Constants.expoConfig?.version || "1.0.0",
      latestVersion: "1.0.0",
    };
  }
}
