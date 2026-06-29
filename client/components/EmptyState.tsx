import React from "react";
import { StyleSheet, View, Image } from "react-native";

import { ThemedText } from "@/components/ThemedText";
import { Colors, Spacing } from "@/constants/theme";

interface EmptyStateProps {
  title: string;
  message: string;
  type?: "search" | "default";
}

export function EmptyState({ title, message, type = "default" }: EmptyStateProps) {
  const imageSource = type === "search"
    ? require("../../assets/images/empty-search.png")
    : require("../../assets/images/placeholder-drama.png");

  return (
    <View style={styles.container}>
      <Image
        source={imageSource}
        style={styles.image}
        resizeMode="contain"
      />
      <ThemedText type="h4" style={styles.title}>
        {title}
      </ThemedText>
      <ThemedText style={styles.message}>
        {message}
      </ThemedText>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: Spacing["3xl"],
  },
  image: {
    width: 120,
    height: 120,
    marginBottom: Spacing.xl,
    opacity: 0.5,
  },
  title: {
    color: "#FFFFFF",
    textAlign: "center",
    marginBottom: Spacing.sm,
  },
  message: {
    color: Colors.dark.textSecondary,
    textAlign: "center",
    fontSize: 14,
  },
});
