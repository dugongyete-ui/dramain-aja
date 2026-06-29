import React, { useState, useEffect, useRef } from "react";
import {
  StyleSheet,
  View,
  Modal,
  Pressable,
  Dimensions,
  Platform,
} from "react-native";
import { WebView } from "react-native-webview";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Feather } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import Animated, { FadeIn, FadeOut } from "react-native-reanimated";

import { ThemedText } from "@/components/ThemedText";
import { Colors, Spacing, BorderRadius } from "@/constants/theme";

interface InterstitialAdProps {
  visible: boolean;
  onClose: () => void;
  duration?: number;
}

const AD_HTML = `
<!DOCTYPE html>
<html>
<head>
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no">
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    html, body {
      width: 100%;
      height: 100%;
      background: #000;
      overflow: hidden;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
    }
    .ad-container {
      width: 100%;
      height: 100%;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 16px;
    }
    .ad-label {
      color: rgba(255,255,255,0.6);
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      font-size: 12px;
      text-transform: uppercase;
      letter-spacing: 1px;
    }
  </style>
</head>
<body>
  <div class="ad-container">
    <script src="https://pl28604567.effectivegatecpm.com/f1/ea/cc/f1eaccf6e91c6d1883e3ecdd863bae31.js"></script>

    <script async="async" data-cfasync="false"
      src="https://pl28604570.effectivegatecpm.com/0eb91f935a13464cd586f8674a5e5fa9/invoke.js">
    </script>
    <div id="container-0eb91f935a13464cd586f8674a5e5fa9"></div>

    <script>
      atOptions = {
        key: '729bb31e0b9f7bb8378c26ce85b7df77',
        format: 'iframe',
        height: 60,
        width: 468,
        params: {}
      };
    </script>
    <script src="https://www.highperformanceformat.com/729bb31e0b9f7bb8378c26ce85b7df77/invoke.js"></script>

    <script src="https://pl28604584.effectivegatecpm.com/75/3f/1a/753f1a4d97804cd6df264ed87f12b620.js"></script>

    <!-- Banner 300x250 -->
    <script>
      atOptions = {
        'key' : 'e3faf41c09046f72483f6d2eafded156',
        'format' : 'iframe',
        'height' : 250,
        'width' : 300,
        'params' : {}
      };
    </script>
    <script src="https://www.highperformanceformat.com/e3faf41c09046f72483f6d2eafded156/invoke.js"></script>

    <!-- Banner 320x50 Mobile -->
    <script>
      atOptions = {
        'key' : 'ba8536d86edbb4e28bcc8cb32b37c074',
        'format' : 'iframe',
        'height' : 50,
        'width' : 320,
        'params' : {}
      };
    </script>
    <script src="https://www.highperformanceformat.com/ba8536d86edbb4e28bcc8cb32b37c074/invoke.js"></script>

    <!-- Banner 160x600 Skyscraper -->
    <script>
      atOptions = {
        'key' : '9c6a7735297d37e5defb1553a70d45b0',
        'format' : 'iframe',
        'height' : 600,
        'width' : 160,
        'params' : {}
      };
    </script>
    <script src="https://www.highperformanceformat.com/9c6a7735297d37e5defb1553a70d45b0/invoke.js"></script>

    <!-- Banner 160x300 -->
    <script>
      atOptions = {
        'key' : '5b3a5731971726ff611dc9559bea72aa',
        'format' : 'iframe',
        'height' : 300,
        'width' : 160,
        'params' : {}
      };
    </script>
    <script src="https://www.highperformanceformat.com/5b3a5731971726ff611dc9559bea72aa/invoke.js"></script>

    <!-- Banner 728x90 Leaderboard -->
    <script>
      atOptions = {
        'key' : '4c112354178bbc24e39d6c7e2dbb09d6',
        'format' : 'iframe',
        'height' : 90,
        'width' : 728,
        'params' : {}
      };
    </script>
    <script src="https://www.highperformanceformat.com/4c112354178bbc24e39d6c7e2dbb09d6/invoke.js"></script>
  </div>
</body>
</html>
`;

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get("window");

function WebAdComponent() {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const scriptsLoadedRef = useRef(false);

  useEffect(() => {
    if (Platform.OS !== "web" || scriptsLoadedRef.current) return;
    
    const container = containerRef.current;
    if (!container) return;

    scriptsLoadedRef.current = true;

    container.innerHTML = "";

    const adContainer = document.createElement("div");
    adContainer.style.cssText = `
      width: 100%;
      height: 100%;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 16px;
      background: #000;
    `;

    const script1 = document.createElement("script");
    script1.src = "https://pl28604567.effectivegatecpm.com/f1/ea/cc/f1eaccf6e91c6d1883e3ecdd863bae31.js";
    script1.async = true;

    const nativeAdContainer = document.createElement("div");
    nativeAdContainer.id = "container-0eb91f935a13464cd586f8674a5e5fa9";
    
    const script2 = document.createElement("script");
    script2.src = "https://pl28604570.effectivegatecpm.com/0eb91f935a13464cd586f8674a5e5fa9/invoke.js";
    script2.async = true;
    script2.setAttribute("data-cfasync", "false");

    const bannerScript = document.createElement("script");
    bannerScript.innerHTML = `
      atOptions = {
        key: '729bb31e0b9f7bb8378c26ce85b7df77',
        format: 'iframe',
        height: 60,
        width: 468,
        params: {}
      };
    `;

    const script3 = document.createElement("script");
    script3.src = "https://www.highperformanceformat.com/729bb31e0b9f7bb8378c26ce85b7df77/invoke.js";
    script3.async = true;

    const script4 = document.createElement("script");
    script4.src = "https://pl28604584.effectivegatecpm.com/75/3f/1a/753f1a4d97804cd6df264ed87f12b620.js";
    script4.async = true;

    // Banner 300x250
    const banner300x250Script = document.createElement("script");
    banner300x250Script.innerHTML = `
      atOptions = {
        'key' : 'e3faf41c09046f72483f6d2eafded156',
        'format' : 'iframe',
        'height' : 250,
        'width' : 300,
        'params' : {}
      };
    `;
    const banner300x250Invoke = document.createElement("script");
    banner300x250Invoke.src = "https://www.highperformanceformat.com/e3faf41c09046f72483f6d2eafded156/invoke.js";
    banner300x250Invoke.async = true;

    // Banner 320x50 Mobile
    const banner320x50Script = document.createElement("script");
    banner320x50Script.innerHTML = `
      atOptions = {
        'key' : 'ba8536d86edbb4e28bcc8cb32b37c074',
        'format' : 'iframe',
        'height' : 50,
        'width' : 320,
        'params' : {}
      };
    `;
    const banner320x50Invoke = document.createElement("script");
    banner320x50Invoke.src = "https://www.highperformanceformat.com/ba8536d86edbb4e28bcc8cb32b37c074/invoke.js";
    banner320x50Invoke.async = true;

    // Banner 728x90 Leaderboard (untuk desktop)
    const banner728x90Script = document.createElement("script");
    banner728x90Script.innerHTML = `
      atOptions = {
        'key' : '4c112354178bbc24e39d6c7e2dbb09d6',
        'format' : 'iframe',
        'height' : 90,
        'width' : 728,
        'params' : {}
      };
    `;
    const banner728x90Invoke = document.createElement("script");
    banner728x90Invoke.src = "https://www.highperformanceformat.com/4c112354178bbc24e39d6c7e2dbb09d6/invoke.js";
    banner728x90Invoke.async = true;

    // Banner 160x600 Skyscraper
    const banner160x600Script = document.createElement("script");
    banner160x600Script.innerHTML = `
      atOptions = {
        'key' : '9c6a7735297d37e5defb1553a70d45b0',
        'format' : 'iframe',
        'height' : 600,
        'width' : 160,
        'params' : {}
      };
    `;
    const banner160x600Invoke = document.createElement("script");
    banner160x600Invoke.src = "https://www.highperformanceformat.com/9c6a7735297d37e5defb1553a70d45b0/invoke.js";
    banner160x600Invoke.async = true;

    // Banner 160x300
    const banner160x300Script = document.createElement("script");
    banner160x300Script.innerHTML = `
      atOptions = {
        'key' : '5b3a5731971726ff611dc9559bea72aa',
        'format' : 'iframe',
        'height' : 300,
        'width' : 160,
        'params' : {}
      };
    `;
    const banner160x300Invoke = document.createElement("script");
    banner160x300Invoke.src = "https://www.highperformanceformat.com/5b3a5731971726ff611dc9559bea72aa/invoke.js";
    banner160x300Invoke.async = true;

    adContainer.appendChild(script1);
    adContainer.appendChild(nativeAdContainer);
    adContainer.appendChild(script2);
    adContainer.appendChild(bannerScript);
    adContainer.appendChild(script3);
    adContainer.appendChild(script4);
    adContainer.appendChild(banner300x250Script);
    adContainer.appendChild(banner300x250Invoke);
    adContainer.appendChild(banner320x50Script);
    adContainer.appendChild(banner320x50Invoke);
    adContainer.appendChild(banner728x90Script);
    adContainer.appendChild(banner728x90Invoke);
    adContainer.appendChild(banner160x600Script);
    adContainer.appendChild(banner160x600Invoke);
    adContainer.appendChild(banner160x300Script);
    adContainer.appendChild(banner160x300Invoke);

    container.appendChild(adContainer);

    return () => {
      if (container) {
        container.innerHTML = "";
      }
      scriptsLoadedRef.current = false;
    };
  }, []);

  if (Platform.OS !== "web") return null;

  return (
    <div
      ref={containerRef as any}
      style={{
        width: "100%",
        height: "100%",
        backgroundColor: "#000",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    />
  );
}

function getRandomAdDuration(): number {
  return Math.floor(Math.random() * 6) + 10;
}

export function InterstitialAd({
  visible,
  onClose,
}: InterstitialAdProps) {
  const insets = useSafeAreaInsets();
  const [adDuration, setAdDuration] = useState(() => getRandomAdDuration());
  const [countdown, setCountdown] = useState(adDuration);
  const [canSkip, setCanSkip] = useState(false);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    if (visible) {
      const newDuration = getRandomAdDuration();
      setAdDuration(newDuration);
      setCountdown(newDuration);
      setCanSkip(false);

      timerRef.current = setInterval(() => {
        setCountdown((prev) => {
          if (prev <= 1) {
            if (timerRef.current) {
              clearInterval(timerRef.current);
            }
            setCanSkip(true);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);

      return () => {
        if (timerRef.current) {
          clearInterval(timerRef.current);
        }
      };
    }
  }, [visible]);

  useEffect(() => {
    if (countdown === 0 && visible) {
      const autoCloseTimer = setTimeout(() => {
        onClose();
      }, 1000);
      return () => clearTimeout(autoCloseTimer);
    }
  }, [countdown, visible, onClose]);

  const handleSkip = () => {
    if (canSkip) {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
      onClose();
    }
  };

  if (!visible) return null;

  return (
    <Modal
      visible={visible}
      animationType="fade"
      transparent={false}
      statusBarTranslucent
      onRequestClose={canSkip ? handleSkip : undefined}
    >
      <View style={styles.container}>
        <LinearGradient
          colors={["rgba(0,0,0,0.8)", "transparent"]}
          style={[styles.topOverlay, { paddingTop: insets.top }]}
        >
          <View style={styles.header}>
            <View style={styles.adBadge}>
              <ThemedText style={styles.adBadgeText}>IKLAN</ThemedText>
            </View>
            <View style={styles.spacer} />
            {canSkip ? (
              <Animated.View entering={FadeIn.duration(300)}>
                <Pressable
                  onPress={handleSkip}
                  style={({ pressed }) => [
                    styles.skipButton,
                    pressed && styles.skipButtonPressed,
                  ]}
                >
                  <ThemedText style={styles.skipText}>Lewati</ThemedText>
                  <Feather name="chevron-right" size={18} color="#FFFFFF" />
                </Pressable>
              </Animated.View>
            ) : (
              <View style={styles.countdownContainer}>
                <ThemedText style={styles.countdownText}>
                  Lewati dalam {countdown}s
                </ThemedText>
              </View>
            )}
          </View>
        </LinearGradient>

        <View style={styles.webviewContainer}>
          {Platform.OS === "web" ? (
            <WebAdComponent />
          ) : (
            <WebView
              source={{ html: AD_HTML }}
              style={styles.webview}
              javaScriptEnabled={true}
              domStorageEnabled={true}
              allowsInlineMediaPlayback={true}
              mediaPlaybackRequiresUserAction={false}
              scalesPageToFit={true}
              scrollEnabled={false}
              bounces={false}
              showsHorizontalScrollIndicator={false}
              showsVerticalScrollIndicator={false}
              originWhitelist={["*"]}
              mixedContentMode="always"
              thirdPartyCookiesEnabled={true}
              sharedCookiesEnabled={true}
              onError={(syntheticEvent) => {
                console.log("WebView error:", syntheticEvent.nativeEvent);
              }}
            />
          )}
        </View>

        <LinearGradient
          colors={["transparent", "rgba(0,0,0,0.9)"]}
          style={[styles.bottomOverlay, { paddingBottom: insets.bottom + Spacing.lg }]}
        >
          <View style={styles.progressContainer}>
            <View style={styles.progressBackground}>
              <Animated.View
                style={[
                  styles.progressFill,
                  {
                    width: `${((adDuration - countdown) / adDuration) * 100}%`,
                  },
                ]}
              />
            </View>
          </View>
          <ThemedText style={styles.sponsorText}>
            Video akan dimulai setelah iklan
          </ThemedText>
        </LinearGradient>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#000000",
  },
  topOverlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    zIndex: 10,
    paddingHorizontal: Spacing.lg,
    paddingBottom: Spacing.xl,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: Spacing.md,
  },
  adBadge: {
    backgroundColor: "rgba(255, 193, 7, 0.9)",
    paddingHorizontal: Spacing.sm,
    paddingVertical: 4,
    borderRadius: BorderRadius.sm,
  },
  adBadgeText: {
    fontSize: 10,
    fontWeight: "700",
    color: "#000000",
    letterSpacing: 1,
  },
  spacer: {
    flex: 1,
  },
  skipButton: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(255, 255, 255, 0.2)",
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.full,
    gap: 4,
  },
  skipButtonPressed: {
    backgroundColor: "rgba(255, 255, 255, 0.3)",
  },
  skipText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#FFFFFF",
  },
  countdownContainer: {
    backgroundColor: "rgba(0, 0, 0, 0.6)",
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.full,
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.2)",
  },
  countdownText: {
    fontSize: 13,
    fontWeight: "500",
    color: "rgba(255, 255, 255, 0.8)",
  },
  webviewContainer: {
    flex: 1,
    backgroundColor: "#000000",
  },
  webview: {
    flex: 1,
    backgroundColor: "transparent",
  },
  webAdContainer: {
    flex: 1,
    backgroundColor: "#000",
  },
  bottomOverlay: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    zIndex: 10,
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing["2xl"],
  },
  progressContainer: {
    marginBottom: Spacing.md,
  },
  progressBackground: {
    height: 4,
    backgroundColor: "rgba(255, 255, 255, 0.2)",
    borderRadius: 2,
    overflow: "hidden",
  },
  progressFill: {
    height: "100%",
    backgroundColor: Colors.dark.primary,
    borderRadius: 2,
  },
  sponsorText: {
    fontSize: 12,
    color: "rgba(255, 255, 255, 0.5)",
    textAlign: "center",
  },
});
