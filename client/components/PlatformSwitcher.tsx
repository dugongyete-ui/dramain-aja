import React from "react";
import { StyleSheet, View, Pressable, ScrollView } from "react-native";
import * as Haptics from "expo-haptics";

import { ThemedText } from "@/components/ThemedText";
import { Colors, Spacing, BorderRadius } from "@/constants/theme";
import { usePlatform, Platform } from "@/context/PlatformContext";

interface PlatformButtonProps {
  platform: Platform;
  label: string;
  isActive: boolean;
  onPress: () => void;
}

function PlatformButton({ platform, label, isActive, onPress }: PlatformButtonProps) {
  const handlePress = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    onPress();
  };

  return (
    <Pressable
      onPress={handlePress}
      style={[
        styles.platformButton,
        isActive ? styles.platformButtonActive : styles.platformButtonInactive,
      ]}
    >
      <ThemedText
        style={[
          styles.platformButtonText,
          isActive && styles.platformButtonTextActive,
        ]}
      >
        {label}
      </ThemedText>
    </Pressable>
  );
}

export function PlatformSwitcher() {
  const { platform, setPlatform } = usePlatform();

  return (
    <View style={styles.container}>
      <ScrollView 
        horizontal 
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        <View style={styles.switcherContainer}>
          <PlatformButton
            platform="freereels"
            label="FreeReels"
            isActive={platform === "freereels"}
            onPress={() => setPlatform("freereels")}
          />
          <PlatformButton
            platform="dramabox"
            label="Dramabox"
            isActive={platform === "dramabox"}
            onPress={() => setPlatform("dramabox")}
          />
          <PlatformButton
            platform="radreel"
            label="RadReel"
            isActive={platform === "radreel"}
            onPress={() => setPlatform("radreel")}
          />
          <PlatformButton
            platform="dotdrama"
            label="DotDrama"
            isActive={platform === "dotdrama"}
            onPress={() => setPlatform("dotdrama")}
          />
          <PlatformButton
            platform="dramadash"
            label="DramaDash"
            isActive={platform === "dramadash"}
            onPress={() => setPlatform("dramadash")}
          />
          <PlatformButton
            platform="flickreels"
            label="FlickReels"
            isActive={platform === "flickreels"}
            onPress={() => setPlatform("flickreels")}
          />
          <PlatformButton
            platform="melolo"
            label="Melolo"
            isActive={platform === "melolo"}
            onPress={() => setPlatform("melolo")}
          />
          <PlatformButton
            platform="netshort"
            label="NetShort"
            isActive={platform === "netshort"}
            onPress={() => setPlatform("netshort")}
          />
          <PlatformButton
            platform="meloshort"
            label="MeloShort"
            isActive={platform === "meloshort"}
            onPress={() => setPlatform("meloshort")}
          />
          <PlatformButton
            platform="reelshort"
            label="ReelShort"
            isActive={platform === "reelshort"}
            onPress={() => setPlatform("reelshort")}
          />
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.sm,
  },
  scrollContent: {
    flexGrow: 1,
  },
  switcherContainer: {
    flexDirection: "row",
    backgroundColor: Colors.dark.backgroundSecondary,
    borderRadius: BorderRadius.lg,
    padding: Spacing.xs,
    gap: Spacing.xs,
  },
  platformButton: {
    flex: 1,
    minWidth: 90,
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.lg,
    borderRadius: BorderRadius.md,
    alignItems: "center",
    justifyContent: "center",
  },
  platformButtonActive: {
    backgroundColor: Colors.dark.primary,
  },
  platformButtonInactive: {
    backgroundColor: "transparent",
  },
  platformButtonText: {
    fontSize: 13,
    fontWeight: "600",
    color: Colors.dark.textSecondary,
  },
  platformButtonTextActive: {
    color: "#FFFFFF",
  },
});
