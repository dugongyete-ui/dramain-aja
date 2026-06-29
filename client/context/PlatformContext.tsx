import React, { createContext, useContext, useState, useCallback, ReactNode } from "react";

export type Platform = "freereels" | "dramabox" | "radreel" | "dotdrama" | "dramadash" | "flickreels" | "melolo" | "netshort" | "meloshort" | "reelshort" | "goodshort";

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
  const [platform, setPlatformState] = useState<Platform>("goodshort");

  const setPlatform = useCallback((newPlatform: Platform) => {
    setPlatformState(newPlatform);
  }, []);

  const togglePlatform = useCallback(() => {
    setPlatformState("goodshort");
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
