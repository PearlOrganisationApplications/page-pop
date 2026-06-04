import React, { useState, useRef } from "react";
import {
  View,
  TextInput,
  TouchableOpacity,
  Image,
  Text,
  StyleSheet,
  Animated,
  Easing,
  Platform,
  StatusBar, // Good practice for shadow styles
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { SafeAreaView } from "react-native-safe-area-context";
import COLORS from "../../../Constants/Colors/colors";
import { Bell, ShoppingCart } from "lucide-react-native";
import { useNavigation } from "@react-navigation/native";
import { useThemeStore } from "../../../Constants/Context/useThemeStore";
import { useAppTheme } from "../../../Constants/Colors/useAppTheme";
import { useUserProfileStore } from "../../../Constants/Context/useUserProfileStore";

export default function Header({ colors, theme }: any) {
  const navigation = useNavigation();
  const [isSearchActive, setIsSearchActive] = useState(false);
  const animation = useRef(new Animated.Value(0)).current;

  const { userProfile, setUserProfile } = useUserProfileStore();


  const toggleSearch = () => {
    const toValue = isSearchActive ? 0 : 1;
    Animated.timing(animation, {
      toValue,
      duration: 350,
      easing: Easing.bezier(0.25, 0.1, 0.25, 1),
      useNativeDriver: true,
    }).start();
    setIsSearchActive(!isSearchActive);
  };

  const defaultHeaderOpacity = animation.interpolate({
    inputRange: [0, 0.5],
    outputRange: [1, 0],
    extrapolate: "clamp",
  });

  const searchHeaderOpacity = animation.interpolate({
    inputRange: [0.5, 1],
    outputRange: [0, 1],
    extrapolate: "clamp",
  });

  const defaultHeaderTranslateY = animation.interpolate({
    inputRange: [0, 0.5],
    outputRange: [0, -20],
    extrapolate: "clamp",
  });

  const searchHeaderTranslateY = animation.interpolate({
    inputRange: [0.5, 1],
    outputRange: [20, 0],
    extrapolate: "clamp",
  });

  return (
    <View style={[styles.headerBox, { backgroundColor: colors.background }]}>
      <Animated.View
        style={[
          styles.headerRow,
          {
            opacity: defaultHeaderOpacity,
            transform: [{ translateY: defaultHeaderTranslateY }],
          },
        ]}
        pointerEvents={isSearchActive ? "none" : "auto"}
      >
        <View style={styles.userInfo}>
          <Image
            source={{
              uri:
                (Array.isArray(userProfile)
                  ? userProfile[0]?.profilePicture?.url
                  : (userProfile as any)?.profilePicture?.url) ||
                "https://cdn-icons-png.flaticon.com/128/4322/4322991.png",
            }}
            style={styles.profileImage}
          />
          <View>
            <Text style={[styles.greetingText, { color: colors.text }]}>
              {/* @ts-ignore */}
              Hello, {userProfile?.name}!
            </Text>
            <Text style={[styles.subText, { color: colors.subText }]}>
              What book are you looking for?
            </Text>
          </View>
        </View>

        <View style={styles.iconGroup}>
          {/* Search Option */}
          {/* <TouchableOpacity onPress={toggleSearch} style={styles.iconBtn}>
              <Ionicons name="search" size={20} color={COLORS.text} />
            </TouchableOpacity> */}

          {/* Cart Option */}
          <TouchableOpacity
            style={[styles.iconBtn, styles.filterBtn]}
            onPress={() => navigation.navigate("CartScreen" as never)}
          >
            <ShoppingCart color={"#fff"} size={20} />
          </TouchableOpacity>

          {/* Notificaiton Option */}
          <TouchableOpacity
            style={[styles.iconBtn, styles.filterBtn]}
            onPress={() => navigation.navigate("NotificationScreen" as never)}
          >
            <Bell color={"#fff"} size={20} />
          </TouchableOpacity>
        </View>
      </Animated.View>

      <Animated.View
        style={[
          styles.searchOverlay,
          {
            opacity: searchHeaderOpacity,
            transform: [{ translateY: searchHeaderTranslateY }],
          },
        ]}
        pointerEvents={isSearchActive ? "auto" : "none"}
      >
        <View style={styles.searchInputContainer}>
          <Ionicons name="search" size={20} color={COLORS.primary} />
          <TextInput
            placeholder="Search title, author, or ISBN"
            placeholderTextColor={COLORS.textSecondary}
            style={styles.textInput}
            autoFocus={isSearchActive}
          />
        </View>
        <TouchableOpacity onPress={toggleSearch}>
          <Text style={styles.cancelText}>Cancel</Text>
        </TouchableOpacity>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  headerBox: {
    borderRadius: 20,
    height: 18,
    paddingHorizontal: 12,
    justifyContent: "center",
  },
  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    width: "100%",
  },
  userInfo: {
    flexDirection: "row",
    alignItems: "center",
  },
  profileImage: {
    width: 48,
    height: 48,
    borderRadius: 24, // Perfect circle
    marginRight: 12,
  },
  greetingText: {
    fontSize: 16,
    fontWeight: "bold",
    color: COLORS.text,
  },
  subText: {
    fontSize: 12,
    color: COLORS.textSecondary,
  },
  iconGroup: {
    flexDirection: "row",
    alignItems: "center",
  },
  iconBtn: {
    marginLeft: 10,
    padding: 10,
    borderRadius: 14, // Softer corners
    backgroundColor: COLORS.lightGrey,
  },
  filterBtn: {
    backgroundColor: COLORS.primary,
  },
  // --- Search Styles ---
  searchOverlay: {
    position: "absolute", // This is the key to the morphing effect
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    flexDirection: "row",
    paddingHorizontal: 10,
    alignItems: "center",
  },
  searchInputContainer: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COLORS.lightGrey,
    borderRadius: 16,
    paddingHorizontal: 12,
    height: 48,
  },
  textInput: {
    flex: 1,
    paddingHorizontal: 10,
    fontSize: 16,
    color: COLORS.text,
  },
  cancelText: {
    marginLeft: 12,
    fontSize: 16,
    color: COLORS.primary,
    fontWeight: "600",
  },
});
