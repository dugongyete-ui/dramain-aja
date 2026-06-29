import React from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";

import MainTabNavigator from "@/navigation/MainTabNavigator";
import CategoryScreen from "@/screens/CategoryScreen";
import DramaDetailScreen from "@/screens/DramaDetailScreen";
import SearchScreen from "@/screens/SearchScreen";
import WatchScreen from "@/screens/WatchScreen";
import DramaboxDetailScreen from "@/screens/DramaboxDetailScreen";
import DramaboxWatchScreen from "@/screens/DramaboxWatchScreen";
import DramaboxSearchScreen from "@/screens/DramaboxSearchScreen";
import DramaboxCategoryScreen from "@/screens/DramaboxCategoryScreen";
import RadreelDetailScreen from "@/screens/RadreelDetailScreen";
import RadreelWatchScreen from "@/screens/RadreelWatchScreen";
import RadreelSearchScreen from "@/screens/RadreelSearchScreen";
import RadreelCategoryScreen from "@/screens/RadreelCategoryScreen";
import DotdramaDetailScreen from "@/screens/DotdramaDetailScreen";
import DotdramaWatchScreen from "@/screens/DotdramaWatchScreen";
import DotdramaSearchScreen from "@/screens/DotdramaSearchScreen";
import DotdramaCategoryScreen from "@/screens/DotdramaCategoryScreen";
import DramadashHomeScreen from "@/screens/DramadashHomeScreen";
import DramadashDetailScreen from "@/screens/DramadashDetailScreen";
import DramadashWatchScreen from "@/screens/DramadashWatchScreen";
import DramadashSearchScreen from "@/screens/DramadashSearchScreen";
import DramadashCategoryScreen from "@/screens/DramadashCategoryScreen";
import FlickreelsDetailScreen from "@/screens/FlickreelsDetailScreen";
import FlickreelsWatchScreen from "@/screens/FlickreelsWatchScreen";
import FlickreelsSearchScreen from "@/screens/FlickreelsSearchScreen";
import FlickreelsCategoryScreen from "@/screens/FlickreelsCategoryScreen";
import MeloloDetailScreen from "@/screens/MeloloDetailScreen";
import MeloloWatchScreen from "@/screens/MeloloWatchScreen";
import MeloloSearchScreen from "@/screens/MeloloSearchScreen";
import MeloloCategoryScreen from "@/screens/MeloloCategoryScreen";
import NetshortDetailScreen from "@/screens/NetshortDetailScreen";
import NetshortWatchScreen from "@/screens/NetshortWatchScreen";
import NetshortSearchScreen from "@/screens/NetshortSearchScreen";
import NetshortCategoryScreen from "@/screens/NetshortCategoryScreen";
import MeloshortDetailScreen from "@/screens/MeloshortDetailScreen";
import MeloshortWatchScreen from "@/screens/MeloshortWatchScreen";
import MeloshortSearchScreen from "@/screens/MeloshortSearchScreen";
import MeloshortCategoryScreen from "@/screens/MeloshortCategoryScreen";
import ReelshortDetailScreen from "@/screens/ReelshortDetailScreen";
import ReelshortWatchScreen from "@/screens/ReelshortWatchScreen";
import ReelshortSearchScreen from "@/screens/ReelshortSearchScreen";
import ReelshortCategoryScreen from "@/screens/ReelshortCategoryScreen";
import GoodshortDetailScreen from "@/screens/GoodshortDetailScreen";
import GoodshortWatchScreen from "@/screens/GoodshortWatchScreen";
import GoodshortCategoryScreen from "@/screens/GoodshortCategoryScreen";
import { useScreenOptions } from "@/hooks/useScreenOptions";
import { Colors } from "@/constants/theme";

export type RootStackParamList = {
  MainTabs: undefined;
  Home: undefined;
  Category: { categoryKey: string; title: string };
  DramaDetail: { dramaKey: string; title: string };
  Search: undefined;
  Watch: { dramaKey: string; episodeNumber: number; title: string };
  DramaboxDetail: { bookId: string; title: string; cover?: string; introduction?: string };
  DramaboxWatch: { bookId: string; chapterIndex: number; title: string };
  DramaboxSearch: undefined;
  DramaboxCategory: { categoryKey: string; title: string };
  RadreelDetail: { dramaId: string; title: string; cover?: string; description?: string };
  RadreelWatch: { dramaId: string; episodeSeq: number; title: string };
  RadreelSearch: undefined;
  RadreelCategory: { categoryKey: string; title: string };
  DotdramaDetail: { dramaId: string; title: string; cover?: string; description?: string };
  DotdramaWatch: { dramaId: string; episodeNumber: number; title: string; totalEpisodes?: number };
  DotdramaSearch: undefined;
  DotdramaCategory: { categoryKey: string; title: string };
  DramadashHome: undefined;
  DramadashDetail: { dramaId: number; title: string; poster?: string };
  DramadashCategory: { categoryKey: string; title: string };
  DramadashWatch: { dramaId: number; episodeNumber: number; title: string; totalEpisodes?: number };
  DramadashSearch: undefined;
  FlickreelsDetail: { dramaId: number; title: string; poster?: string };
  FlickreelsCategory: { categoryKey: string; title: string };
  FlickreelsWatch: { dramaId: number; episodeNum: number; title: string };
  FlickreelsSearch: undefined;
  MeloloDetail: { dramaId: string; title: string; cover?: string };
  MeloloCategory: { categoryKey: string; title: string };
  MeloloWatch: { dramaId: string; videoId: string; episodeNumber: number; title: string };
  MeloloSearch: undefined;
  NetshortDetail: { dramaId: string; title: string; cover?: string };
  NetshortCategory: { categoryKey: string; title: string };
  NetshortWatch: { dramaId: string; episodeNumber: number; title: string; totalEpisodes?: number };
  NetshortSearch: undefined;
  MeloshortDetail: { dramaId: string; title: string; cover?: string; description?: string };
  MeloshortCategory: { categoryKey: string; title: string };
  MeloshortWatch: { dramaId: string; episodeNumber: number; title: string; totalEpisodes?: number };
  MeloshortSearch: undefined;
  ReelshortDetail: { bookId: string; title: string; cover?: string };
  ReelshortCategory: { categoryKey: string; title: string };
  ReelshortWatch: { bookId: string; episodeNumber: number; title: string; totalEpisodes?: number };
  ReelshortSearch: undefined;
  GoodshortDetail: { bookId: string; title: string; cover: string; chapterCount: number };
  GoodshortWatch: { bookId: string; episodeNumber: number; title: string; totalEpisodes: number };
  GoodshortCategory: { categoryKey: string; title: string };
};

const Stack = createNativeStackNavigator<RootStackParamList>();

export default function RootStackNavigator() {
  const screenOptions = useScreenOptions();

  return (
    <Stack.Navigator
      screenOptions={{
        ...screenOptions,
        headerStyle: {
          backgroundColor: Colors.dark.backgroundRoot,
        },
        headerTintColor: "#FFFFFF",
      }}
    >
      <Stack.Screen
        name="MainTabs"
        component={MainTabNavigator}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="Category"
        component={CategoryScreen}
        options={({ route }) => ({
          headerTitle: route.params.title,
          headerTransparent: true,
          headerBlurEffect: "dark",
        })}
      />
      <Stack.Screen
        name="DramaDetail"
        component={DramaDetailScreen}
        options={{
          headerTitle: "",
          headerTransparent: true,
        }}
      />
      <Stack.Screen
        name="Search"
        component={SearchScreen}
        options={{
          headerTitle: "Pencarian",
          headerTransparent: true,
          headerBlurEffect: "dark",
        }}
      />
      <Stack.Screen
        name="Watch"
        component={WatchScreen}
        options={{
          headerShown: false,
          orientation: "all",
        }}
      />
      <Stack.Screen
        name="DramaboxDetail"
        component={DramaboxDetailScreen}
        options={{
          headerTitle: "",
          headerTransparent: true,
        }}
      />
      <Stack.Screen
        name="DramaboxWatch"
        component={DramaboxWatchScreen}
        options={{
          headerShown: false,
          orientation: "all",
        }}
      />
      <Stack.Screen
        name="DramaboxSearch"
        component={DramaboxSearchScreen}
        options={{
          headerShown: false,
        }}
      />
      <Stack.Screen
        name="DramaboxCategory"
        component={DramaboxCategoryScreen}
        options={({ route }) => ({
          headerTitle: route.params.title,
          headerTransparent: true,
          headerBlurEffect: "dark",
        })}
      />
      <Stack.Screen
        name="RadreelDetail"
        component={RadreelDetailScreen}
        options={{
          headerTitle: "",
          headerTransparent: true,
        }}
      />
      <Stack.Screen
        name="RadreelWatch"
        component={RadreelWatchScreen}
        options={{
          headerShown: false,
          orientation: "all",
        }}
      />
      <Stack.Screen
        name="RadreelSearch"
        component={RadreelSearchScreen}
        options={{
          headerShown: false,
        }}
      />
      <Stack.Screen
        name="RadreelCategory"
        component={RadreelCategoryScreen}
        options={({ route }) => ({
          headerTitle: route.params.title,
          headerTransparent: true,
          headerBlurEffect: "dark",
        })}
      />
      <Stack.Screen
        name="DotdramaDetail"
        component={DotdramaDetailScreen}
        options={{
          headerTitle: "",
          headerTransparent: true,
        }}
      />
      <Stack.Screen
        name="DotdramaWatch"
        component={DotdramaWatchScreen}
        options={{
          headerShown: false,
          orientation: "all",
        }}
      />
      <Stack.Screen
        name="DotdramaSearch"
        component={DotdramaSearchScreen}
        options={{
          headerShown: false,
        }}
      />
      <Stack.Screen
        name="DotdramaCategory"
        component={DotdramaCategoryScreen}
        options={({ route }) => ({
          headerTitle: route.params.title,
          headerTransparent: true,
          headerBlurEffect: "dark",
        })}
      />
      <Stack.Screen
        name="DramadashHome"
        component={DramadashHomeScreen}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="DramadashDetail"
        component={DramadashDetailScreen}
        options={{
          headerTitle: "",
          headerTransparent: true,
        }}
      />
      <Stack.Screen
        name="DramadashWatch"
        component={DramadashWatchScreen}
        options={{
          headerShown: false,
          orientation: "all",
        }}
      />
      <Stack.Screen
        name="DramadashSearch"
        component={DramadashSearchScreen}
        options={{
          headerShown: false,
        }}
      />
      <Stack.Screen
        name="DramadashCategory"
        component={DramadashCategoryScreen}
        options={({ route }) => ({
          headerTitle: route.params.title,
          headerTransparent: true,
          headerBlurEffect: "dark",
        })}
      />
      <Stack.Screen
        name="FlickreelsDetail"
        component={FlickreelsDetailScreen}
        options={{
          headerTitle: "",
          headerTransparent: true,
        }}
      />
      <Stack.Screen
        name="FlickreelsWatch"
        component={FlickreelsWatchScreen}
        options={{
          headerShown: false,
          orientation: "all",
        }}
      />
      <Stack.Screen
        name="FlickreelsSearch"
        component={FlickreelsSearchScreen}
        options={{
          headerShown: false,
        }}
      />
      <Stack.Screen
        name="FlickreelsCategory"
        component={FlickreelsCategoryScreen}
        options={({ route }) => ({
          headerTitle: route.params.title,
          headerTransparent: true,
          headerBlurEffect: "dark",
        })}
      />
      <Stack.Screen
        name="MeloloDetail"
        component={MeloloDetailScreen}
        options={{
          headerTitle: "",
          headerTransparent: true,
        }}
      />
      <Stack.Screen
        name="MeloloWatch"
        component={MeloloWatchScreen}
        options={{
          headerShown: false,
          orientation: "all",
        }}
      />
      <Stack.Screen
        name="MeloloSearch"
        component={MeloloSearchScreen}
        options={{
          headerShown: false,
        }}
      />
      <Stack.Screen
        name="MeloloCategory"
        component={MeloloCategoryScreen}
        options={({ route }) => ({
          headerTitle: route.params.title,
          headerTransparent: true,
          headerBlurEffect: "dark",
        })}
      />
      <Stack.Screen
        name="NetshortDetail"
        component={NetshortDetailScreen}
        options={{
          headerTitle: "",
          headerTransparent: true,
        }}
      />
      <Stack.Screen
        name="NetshortWatch"
        component={NetshortWatchScreen}
        options={{
          headerShown: false,
          orientation: "all",
        }}
      />
      <Stack.Screen
        name="NetshortSearch"
        component={NetshortSearchScreen}
        options={{
          headerShown: false,
        }}
      />
      <Stack.Screen
        name="NetshortCategory"
        component={NetshortCategoryScreen}
        options={({ route }) => ({
          headerTitle: route.params.title,
          headerTransparent: true,
          headerBlurEffect: "dark",
        })}
      />
      <Stack.Screen
        name="MeloshortDetail"
        component={MeloshortDetailScreen}
        options={{
          headerTitle: "",
          headerTransparent: true,
        }}
      />
      <Stack.Screen
        name="MeloshortWatch"
        component={MeloshortWatchScreen}
        options={{
          headerShown: false,
          orientation: "all",
        }}
      />
      <Stack.Screen
        name="MeloshortSearch"
        component={MeloshortSearchScreen}
        options={{
          headerShown: false,
        }}
      />
      <Stack.Screen
        name="MeloshortCategory"
        component={MeloshortCategoryScreen}
        options={({ route }) => ({
          headerTitle: route.params.title,
          headerTransparent: true,
          headerBlurEffect: "dark",
        })}
      />
      <Stack.Screen
        name="ReelshortDetail"
        component={ReelshortDetailScreen}
        options={{
          headerTitle: "",
          headerTransparent: true,
        }}
      />
      <Stack.Screen
        name="ReelshortWatch"
        component={ReelshortWatchScreen}
        options={{
          headerShown: false,
          orientation: "all",
        }}
      />
      <Stack.Screen
        name="ReelshortSearch"
        component={ReelshortSearchScreen}
        options={{
          headerShown: false,
        }}
      />
      <Stack.Screen
        name="ReelshortCategory"
        component={ReelshortCategoryScreen}
        options={({ route }) => ({
          headerTitle: route.params.title,
          headerTransparent: true,
          headerBlurEffect: "dark",
        })}
      />
      <Stack.Screen
        name="GoodshortDetail"
        component={GoodshortDetailScreen}
        options={{
          headerTitle: "",
          headerTransparent: true,
        }}
      />
      <Stack.Screen
        name="GoodshortWatch"
        component={GoodshortWatchScreen}
        options={{
          headerShown: false,
          orientation: "all",
        }}
      />
      <Stack.Screen
        name="GoodshortCategory"
        component={GoodshortCategoryScreen}
        options={({ route }) => ({
          headerTitle: route.params.title,
          headerTransparent: true,
          headerBlurEffect: "dark",
        })}
      />
    </Stack.Navigator>
  );
}
