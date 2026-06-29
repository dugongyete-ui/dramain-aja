import React, { useState, useEffect } from "react";
import { StyleSheet, View, ActivityIndicator, Platform } from "react-native";
import { NavigationContainer } from "@react-navigation/native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { KeyboardProvider } from "react-native-keyboard-controller";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";
import { useFonts } from "expo-font";
import { Feather, Ionicons } from "@expo/vector-icons";

import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "@/lib/query-client";

import RootStackNavigator from "@/navigation/RootStackNavigator";
import { ErrorBoundary } from "@/components/ErrorBoundary";
import { PlatformProvider } from "@/context/PlatformContext";
import { UpdateRequired } from "@/components/UpdateRequired";
import { checkAppVersion } from "@/lib/version-check";

interface UpdateState {
  needsUpdate: boolean;
  forceUpdate: boolean;
  message: string;
  downloadUrl: string;
  currentVersion: string;
  latestVersion: string;
}

export default function App() {
  const [updateState, setUpdateState] = useState<UpdateState | null>(null);
  const [fontTimeout, setFontTimeout] = useState(false);
  
  const [fontsLoaded, fontError] = useFonts({
    ...Feather.font,
    ...Ionicons.font,
  });

  useEffect(() => {
    const timer = setTimeout(() => {
      setFontTimeout(true);
    }, 3000);
    
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    checkAppVersion()
      .then((result) => {
        if (result.needsUpdate && result.forceUpdate) {
          setUpdateState({
            needsUpdate: result.needsUpdate,
            forceUpdate: result.forceUpdate,
            message: result.message,
            downloadUrl: result.downloadUrl,
            currentVersion: result.currentVersion,
            latestVersion: result.latestVersion,
          });
        }
      })
      .catch(() => {});
  }, []);

  const isReady = fontsLoaded || fontError || fontTimeout;
  
  if (!isReady) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator size="large" color="#E50914" />
      </View>
    );
  }

  if (updateState?.forceUpdate && updateState?.needsUpdate) {
    return (
      <SafeAreaProvider>
        <UpdateRequired
          message={updateState.message}
          downloadUrl={updateState.downloadUrl}
          currentVersion={updateState.currentVersion}
          latestVersion={updateState.latestVersion}
        />
        <StatusBar style="light" />
      </SafeAreaProvider>
    );
  }

  return (
    <ErrorBoundary>
      <QueryClientProvider client={queryClient}>
        <PlatformProvider>
          <SafeAreaProvider>
            <GestureHandlerRootView style={styles.root}>
              <KeyboardProvider>
                <NavigationContainer>
                  <RootStackNavigator />
                </NavigationContainer>
                <StatusBar style="light" />
              </KeyboardProvider>
            </GestureHandlerRootView>
          </SafeAreaProvider>
        </PlatformProvider>
      </QueryClientProvider>
    </ErrorBoundary>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: "#0F0F0F",
  },
  loading: {
    flex: 1,
    backgroundColor: "#0F0F0F",
    justifyContent: "center",
    alignItems: "center",
  },
});
