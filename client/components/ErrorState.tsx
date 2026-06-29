import React from "react";
import { StyleSheet, View, Pressable } from "react-native";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";

import { ThemedText } from "@/components/ThemedText";
import { Colors, Spacing, BorderRadius } from "@/constants/theme";

interface ErrorStateProps {
  message?: string;
  onRetry?: () => void;
}

export function ErrorState({
  message = "Gagal memuat data. Cek koneksi internet.",
  onRetry,
}: ErrorStateProps) {
  const handleRetry = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    onRetry?.();
  };

  return (
    <View style={styles.container}>
      <Feather name="wifi-off" size={48} color={Colors.dark.textSecondary} />
      <ThemedText style={styles.message}>{message}</ThemedText>
      {onRetry ? (
        <Pressable onPress={handleRetry} style={styles.retryButton}>
          <Feather name="refresh-cw" size={16} color="#FFFFFF" />
          <ThemedText style={styles.retryText}>Coba Lagi</ThemedText>
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: Spacing["3xl"],
    gap: Spacing.lg,
  },
  message: {
    color: Colors.dark.textSecondary,
    textAlign: "center",
    fontSize: 14,
  },
  retryButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.sm,
    backgroundColor: Colors.dark.primary,
    paddingHorizontal: Spacing.xl,
    paddingVertical: Spacing.md,
    borderRadius: BorderRadius.lg,
    marginTop: Spacing.md,
  },
  retryText: {
    color: "#FFFFFF",
    fontWeight: "600",
    fontSize: 14,
  },
});
