import React from "react";
import {
  StyleSheet,
  View,
  Pressable,
  Linking,
  Platform,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import { Feather } from "@expo/vector-icons";
import Animated, { FadeIn, FadeInUp } from "react-native-reanimated";

import { ThemedText } from "@/components/ThemedText";
import { Colors, Spacing, BorderRadius } from "@/constants/theme";

interface UpdateRequiredProps {
  message: string;
  downloadUrl: string;
  currentVersion: string;
  latestVersion: string;
}

export function UpdateRequired({
  message,
  downloadUrl,
  currentVersion,
  latestVersion,
}: UpdateRequiredProps) {
  const insets = useSafeAreaInsets();

  const handleUpdate = () => {
    if (downloadUrl) {
      Linking.openURL(downloadUrl).catch(() => {});
    }
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top, paddingBottom: insets.bottom }]}>
      <Animated.View entering={FadeIn.duration(500)} style={styles.content}>
        <Animated.View entering={FadeInUp.duration(600).delay(200)} style={styles.iconContainer}>
          <LinearGradient
            colors={[Colors.dark.gradientStart, Colors.dark.gradientEnd]}
            style={styles.iconGradient}
          >
            <Feather name="download-cloud" size={60} color="#FFFFFF" />
          </LinearGradient>
        </Animated.View>

        <Animated.View entering={FadeInUp.duration(600).delay(400)}>
          <ThemedText style={styles.title}>Update Tersedia</ThemedText>
        </Animated.View>

        <Animated.View entering={FadeInUp.duration(600).delay(500)}>
          <ThemedText style={styles.message}>{message}</ThemedText>
        </Animated.View>

        <Animated.View entering={FadeInUp.duration(600).delay(600)} style={styles.versionInfo}>
          <View style={styles.versionRow}>
            <ThemedText style={styles.versionLabel}>Versi Anda:</ThemedText>
            <ThemedText style={styles.versionValue}>{currentVersion}</ThemedText>
          </View>
          <View style={styles.versionRow}>
            <ThemedText style={styles.versionLabel}>Versi Terbaru:</ThemedText>
            <ThemedText style={styles.versionValueNew}>{latestVersion}</ThemedText>
          </View>
        </Animated.View>

        <Animated.View entering={FadeInUp.duration(600).delay(700)} style={styles.buttonContainer}>
          <Pressable onPress={handleUpdate} style={styles.updateButton}>
            <LinearGradient
              colors={[Colors.dark.gradientStart, Colors.dark.gradientEnd]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.updateButtonGradient}
            >
              <Feather name="download" size={20} color="#FFFFFF" />
              <ThemedText style={styles.updateButtonText}>Download Update</ThemedText>
            </LinearGradient>
          </Pressable>
        </Animated.View>

        <Animated.View entering={FadeInUp.duration(600).delay(800)}>
          <ThemedText style={styles.note}>
            Aplikasi tidak dapat digunakan sampai Anda mengupdate ke versi terbaru.
          </ThemedText>
        </Animated.View>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.dark.backgroundRoot,
    justifyContent: "center",
    alignItems: "center",
  },
  content: {
    paddingHorizontal: Spacing["2xl"],
    alignItems: "center",
    maxWidth: 400,
  },
  iconContainer: {
    marginBottom: Spacing["2xl"],
  },
  iconGradient: {
    width: 120,
    height: 120,
    borderRadius: 60,
    justifyContent: "center",
    alignItems: "center",
  },
  title: {
    fontSize: 28,
    fontWeight: "700",
    color: "#FFFFFF",
    textAlign: "center",
    marginBottom: Spacing.md,
  },
  message: {
    fontSize: 16,
    color: Colors.dark.textSecondary,
    textAlign: "center",
    lineHeight: 24,
    marginBottom: Spacing.xl,
  },
  versionInfo: {
    backgroundColor: Colors.dark.backgroundSecondary,
    borderRadius: BorderRadius.lg,
    padding: Spacing.lg,
    width: "100%",
    marginBottom: Spacing.xl,
  },
  versionRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: Spacing.sm,
  },
  versionLabel: {
    fontSize: 14,
    color: Colors.dark.textSecondary,
  },
  versionValue: {
    fontSize: 14,
    fontWeight: "600",
    color: Colors.dark.textMuted,
  },
  versionValueNew: {
    fontSize: 14,
    fontWeight: "700",
    color: Colors.dark.primary,
  },
  buttonContainer: {
    width: "100%",
    marginBottom: Spacing.xl,
  },
  updateButton: {
    borderRadius: BorderRadius.lg,
    overflow: "hidden",
  },
  updateButtonGradient: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: Spacing.lg,
    gap: Spacing.sm,
  },
  updateButtonText: {
    fontSize: 16,
    fontWeight: "700",
    color: "#FFFFFF",
  },
  note: {
    fontSize: 12,
    color: Colors.dark.textMuted,
    textAlign: "center",
    fontStyle: "italic",
  },
});
