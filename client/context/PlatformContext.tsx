import React, { createContext, useContext, useState, useCallback, ReactNode } from "react";

export type Platform = "freereels" | "dramabox" | "radreel" | "dotdrama" | "dramadash" | "flickreels" | "melolo" | "netshort" | "meloshort" | "reelshort";

interface PlatformContextType {
  platform: Platform;
  setPlatform: (platform: Platform) => void;
  togglePlatform: () => void;
}

const PlatformContext = createContext<PlatformContextType | undefined>(undefined);

interface PlatformProviderProps {
  children: ReactNode;
}

export function PlatformProvider({ children }: PlatformProviderProps) {
  const [platform, setPlatformState] = useState<Platform>("freereels");

  const setPlatform = useCallback((newPlatform: Platform) => {
    setPlatformState(newPlatform);
  }, []);

  const togglePlatform = useCallback(() => {
    setPlatformState((prev) => {
      if (prev === "freereels") return "dramabox";
      if (prev === "dramabox") return "radreel";
      if (prev === "radreel") return "dotdrama";
      if (prev === "dotdrama") return "dramadash";
      if (prev === "dramadash") return "flickreels";
      if (prev === "flickreels") return "melolo";
      if (prev === "melolo") return "netshort";
      if (prev === "netshort") return "meloshort";
      if (prev === "meloshort") return "reelshort";
      return "freereels";
    });
  }, []);

  return (
    <PlatformContext.Provider value={{ platform, setPlatform, togglePlatform }}>
      {children}
    </PlatformContext.Provider>
  );
}

export function usePlatform() {
  const context = useContext(PlatformContext);
  if (context === undefined) {
    throw new Error("usePlatform must be used within a PlatformProvider");
  }
  return context;
}
