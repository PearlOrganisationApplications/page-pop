import React, { useState, useCallback, useMemo } from "react";
import {
  View,
  StyleSheet,
  Dimensions,
  TouchableWithoutFeedback,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { MotiView } from "moti";
import { TabView, SceneMap } from "react-native-tab-view";

import HomeScreen from "../Screens/Tabs";
import Search from "../Screens/Tabs/Search";
import Wishlist from "../Screens/Tabs/Wishlist";
import Profile from "../Screens/Tabs/Profile";
import COLORS from "../Constants/Colors/colors";
import CategoriesScreen from "../Screens/Tabs/CategoriesScreen";
import { useAppTheme } from "../Constants/Colors/useAppTheme";

const { width } = Dimensions.get("window");

const TABS = [
  { key: "home", name: "Home", icon: "home", outline: "home-outline" },
  { key: "search", name: "Search", icon: "search", outline: "search-outline" },
  { key: "categories", name: "Categories", icon: "apps", outline: "apps-outline" },
  { key: "cart", name: "Cart", icon: "heart", outline: "heart-outline" },
  { key: "profile", name: "Profile", icon: "person", outline: "person-outline" },
];

// Lazy rendering for better performance
const renderScene = SceneMap({
  home: HomeScreen,
  search: Search,
  categories: CategoriesScreen,
  cart: Wishlist,
  profile: Profile,
});

// Memoized Tab Item Component
const TabItem = React.memo(({ 
  tab, 
  isFocused, 
  onPress 
}: { 
  tab: typeof TABS[0]; 
  isFocused: boolean; 
  onPress: () => void;
}) => {
  return (
    <TouchableWithoutFeedback onPress={onPress}>
      <View style={styles.tabItem}>
        {isFocused && (
          <MotiView
            from={{ scale: 0.7, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ type: "timing", duration: 300 }}
            style={[styles.pill, { backgroundColor: COLORS.white }]}
          />
        )}
        <Ionicons
          name={isFocused ? (tab.icon as any) : (tab.outline as any)}
          size={22}
          color={isFocused ? COLORS.primary : COLORS.white}
        />
      </View>
    </TouchableWithoutFeedback>
  );
});

TabItem.displayName = 'TabItem';

// Memoized Custom Tab Bar
const CustomTabBar = React.memo(({ navigationState, jumpTo }: any) => {
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.tabBarWrapper, { paddingBottom: insets.bottom }]}>
      <View style={[styles.tabBar, { backgroundColor: COLORS.primary }]}>
        {TABS.map((tab, index) => {
          const isFocused = navigationState.index === index;

          return (
            <TabItem
              key={tab.key}
              tab={tab}
              isFocused={isFocused}
              onPress={() => jumpTo(tab.key)}
            />
          );
        })}
      </View>
    </View>
  );
});

CustomTabBar.displayName = 'CustomTabBar';

export default function AppTabs() {
  const [index, setIndex] = useState(0);
  const colors = useAppTheme();

  // Memoize routes to prevent recreation
  const routes = useMemo(
    () => TABS.map(tab => ({ key: tab.key, title: tab.name })),
    []
  );

  // Memoize callback to prevent recreation
  const handleIndexChange = useCallback((newIndex: number) => {
    setIndex(newIndex);
  }, []);

  // Memoize renderTabBar to prevent recreation
  const renderTabBar = useCallback(
    (props: any) => (
      <CustomTabBar
        navigationState={props.navigationState}
        jumpTo={props.jumpTo}
      />
    ),
    []
  );

  return (
    <View style={styles.container}>
      <TabView
        navigationState={{ index, routes }}
        renderScene={renderScene}
        onIndexChange={handleIndexChange}
        initialLayout={{ width }}
        renderTabBar={renderTabBar}
        swipeEnabled={true}
        lazy={true} 
        lazyPreloadDistance={1} 
        animationEnabled={true}
        removeClippedSubviews={true} 
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  tabBarWrapper: {
    position: "absolute",
    left: 15,
    right: 15,
    bottom: 10,
    zIndex: 1,
  },
  tabBar: {
    height: 70,
    borderRadius: 35,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 10,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 8,
  },
  tabItem: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    position: "relative",
  },
  pill: {
    position: "absolute",
    width: 50,
    height: 50,
    borderRadius: 25,
    top: -13,
    shadowColor: COLORS.shadow,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    zIndex: -1,
  },
});