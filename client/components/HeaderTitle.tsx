import React from "react";
import { View, StyleSheet } from "react-native";
import { Image } from "expo-image";

import { ThemedText } from "@/components/ThemedText";
import { Colors, Spacing } from "@/constants/theme";

import logoImage from "../../assets/images/icon.png";

interface HeaderTitleProps {
  title: string;
}

export function HeaderTitle({ title }: HeaderTitleProps) {
  return (
    <View style={styles.container}>
      <ThemedText style={styles.title}>{title}</ThemedText>
    </View>
  );
}

export function BrandTitle() {
  return (
    <View style={styles.brandContainer}>
      <Image source={logoImage} style={styles.logo} contentFit="contain" />
      <View style={styles.textContainer}>
        <ThemedText style={styles.brandTitle}>Dramain Aja</ThemedText>
        <ThemedText style={styles.brandSubtitle}>by Dzeck</ThemedText>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
  },
  title: {
    fontSize: 17,
    fontWeight: "600",
    color: "#FFFFFF",
  },
  brandContainer: {
    flexDirection: "row",
    alignItems: "center",
  },
  textContainer: {
    flexDirection: "row",
    alignItems: "baseline",
  },
  logo: {
    width: 32,
    height: 32,
    marginRight: Spacing.sm,
    borderRadius: 6,
  },
  brandTitle: {
    fontSize: 20,
    fontWeight: "800",
    color: "#FFFFFF",
  },
  brandSubtitle: {
    fontSize: 12,
    fontWeight: "600",
    color: Colors.dark.primary,
    marginLeft: Spacing.xs,
  },
});
