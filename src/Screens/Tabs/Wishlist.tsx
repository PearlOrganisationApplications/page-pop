/**
 * Wishlist Screen
 * ─────────────────────────────────────────────────────────────
 * Reads directly from useWishlistStore — no polling, no local
 * transform, no manual sync. useWishlistService handles all
 * API interaction. This screen just renders and reacts.
 */

import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Dimensions,
  TextInput,
  StatusBar,
  ActivityIndicator,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { MotiView, AnimatePresence } from "moti";
import { SafeAreaView } from "react-native-safe-area-context";
import { useFocusEffect } from "@react-navigation/native";

import { WishlistCard } from "../../Components/Wishlist/WishlistCards";
import { useAppTheme } from "../../Constants/Colors/useAppTheme";
import { useThemeStore } from "../../Constants/Context/useThemeStore";
import { useWishlistStore } from "../../Constants/Context/useWishlistStore";
import { useWishlistService } from "../../Constants/Context/useWishlistService";
import { useSnackbar } from "../../Components/AppSnackbar/useSnackbar";
import { AppSnackbar } from "../../Components/AppSnackbar/AppSnackbar";

const { width } = Dimensions.get("window");

const GRADIENTS = [
  ["#dce9ffb0", "#dce9ffb0"],
  ["#ffd1c2", "#ffd1c2"],
  ["#fff7f3", "#fff7f3"],
  ["#e8ffb4", "#e8ffb4"],
  ["#d7fffe", "#d7fffe"],
  ["#cfe3ff", "#cfe3ff"],
];

export default function WishlistScreen() {
  const [searchText,   setSearchText]   = useState("");
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [loading,      setLoading]      = useState(false);

  const colors = useAppTheme();
  const { theme } = useThemeStore();
  const { snackbar, showSnackbar, hideSnackbar } = useSnackbar();

  // ── Store & Service ───────────────────────────────────────────
  const wishlistEntries = useWishlistStore((s) => s.wishlistEntries);
  const isLoaded        = useWishlistStore((s) => s.isLoaded);
  const { loadWishlist, toggleWishlist } = useWishlistService();

  // ── Load on screen focus (once if already loaded, always on first) ──
  useFocusEffect(
    useCallback(() => {
      const fetch = async () => {
        // Show loader only on first load
        if (!isLoaded) setLoading(true);
        await loadWishlist();
        setLoading(false);
      };
      fetch();
    }, [loadWishlist, isLoaded])
  );

  // ── Derived list ──────────────────────────────────────────────
 // Replace your current displayItems useMemo with this
const displayItems = useMemo(() => {
  const confirmed = wishlistEntries.filter((e) => !!e.wishlistId); // ✅ skip optimistic

  const filtered = searchText.trim()
    ? confirmed.filter(
        (e) =>
          e.title?.toLowerCase().includes(searchText.toLowerCase()) ||
          e.authors?.toLowerCase().includes(searchText.toLowerCase())
      )
    : confirmed;

  return filtered.map((entry, index) => ({
    id:       entry.wishlistId,
    bookId:   entry.bookId,
    title:    entry.title  || "Unknown Title",
    author:   entry.authors || "THE PAGE POP",
    price:    entry.price  ?? 0,
    image:    entry.imageUrl || "https://rhodeislandspe.com/wp-content/uploads/2023/08/vertical-placeholder-image.jpg",
    gradient: GRADIENTS[index % GRADIENTS.length],
  }));
}, [wishlistEntries, searchText]);

  // ── Remove ────────────────────────────────────────────────────
  const handleRemove = useCallback(
    async (wishlistId: string) => {
      // Find the bookId for this wishlist entry
      const entry = wishlistEntries.find((e) => e.wishlistId === wishlistId);
      if (!entry) return;

      try {
        await toggleWishlist(entry.bookId);
        showSnackbar("Removed from wishlist", "error"); // red = removal
      } catch {
        showSnackbar("Failed to remove. Please try again.", "error");
      }
    },
    [wishlistEntries, toggleWishlist, showSnackbar]
  );

  // ── Search toggle ─────────────────────────────────────────────
  const toggleSearch = useCallback(() => {
    setIsSearchOpen((prev) => {
      if (prev) setSearchText("");
      return !prev;
    });
  }, []);

  // ── Render ────────────────────────────────────────────────────
  return (
    <SafeAreaView
      style={[
        styles.container,
        {
          backgroundColor:
            theme === "Dark" ? "#222831" : colors.background,
        },
      ]}
    >
      <StatusBar
        barStyle={theme === "Dark" ? "light-content" : "dark-content"}
        backgroundColor={theme === "Dark" ? "#222831" : colors.background}
      />

      {/* ── Header ── */}
      <View style={styles.header}>
        <MotiView
          from={{ opacity: 0, translateX: -20 }}
          animate={{ opacity: 1, translateX: 0 }}
          transition={{ type: "spring", damping: 15 }}
          style={styles.headerLeft}
        >
          <View
            style={[
              styles.headerIcon,
              { backgroundColor: colors.surfaceVariant },
            ]}
          >
            <Ionicons name="heart" size={24} color="#FF4458" />
          </View>
          <Text style={[styles.headerTitle, { color: colors.text }]}>
            Wishlist
          </Text>
        </MotiView>

        <View style={styles.headerRight}>
          <AnimatePresence>
            {isSearchOpen && (
              <MotiView
                from={{ opacity: 0, translateX: 100, scale: 0.8 }}
                animate={{ opacity: 1, translateX: 0, scale: 1 }}
                exit={{ opacity: 0, translateX: 100, scale: 0.8 }}
                transition={{ type: "spring", damping: 18, stiffness: 150 }}
                style={[
                  styles.searchBar,
                  { backgroundColor: colors.surfaceVariant },
                ]}
              >
                <Ionicons name="search" size={18} color="#999" />
                <TextInput
                  style={[styles.searchInput, { color: colors.text }]}
                  placeholder="Search wishlist..."
                  placeholderTextColor="#999"
                  value={searchText}
                  onChangeText={setSearchText}
                  autoFocus
                />
              </MotiView>
            )}
          </AnimatePresence>

          <MotiView
            animate={{ rotate: isSearchOpen ? "90deg" : "0deg" }}
            transition={{ type: "spring", damping: 15, stiffness: 200 }}
          >
            <TouchableOpacity
              style={[
                styles.iconBtn,
                { backgroundColor: colors.surfaceVariant },
              ]}
              onPress={toggleSearch}
            >
              <Ionicons
                name={isSearchOpen ? "close" : "search"}
                size={20}
                color={colors.text}
              />
            </TouchableOpacity>
          </MotiView>
        </View>
      </View>

      {/* ── Count badge ── */}
      {!loading && wishlistEntries.length > 0 && (
        <MotiView
          from={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          style={styles.countRow}
        >
          <Text style={[styles.countText, { color: colors.subText }]}>
            {wishlistEntries.length}{" "}
            {wishlistEntries.length === 1 ? "book" : "books"} saved
          </Text>
        </MotiView>
      )}

      {/* ── Content ── */}
      {loading ? (
        <View style={styles.centered}>
          <ActivityIndicator size="large" color={colors.primary} />
          <Text style={[styles.centeredText, { color: colors.subText }]}>
            Loading your wishlist...
          </Text>
        </View>
      ) : displayItems.length === 0 ? (
        <View style={styles.centered}>
          <Ionicons
            name={searchText ? "search-outline" : "heart-dislike-outline"}
            size={52}
            color={`${colors.text}40`}
          />
          <Text style={[styles.emptyTitle, { color: colors.text }]}>
            {searchText ? "No results found" : "Your wishlist is empty"}
          </Text>
          <Text style={[styles.emptySubtitle, { color: colors.subText }]}>
            {searchText
              ? `No books match "${searchText}"`
              : "Tap the heart on any book to save it here"}
          </Text>
          {searchText ? (
            <TouchableOpacity
              onPress={() => setSearchText("")}
              style={[styles.clearBtn, { borderColor: colors.primary }]}
            >
              <Text style={[styles.clearBtnText, { color: colors.primary }]}>
                Clear search
              </Text>
            </TouchableOpacity>
          ) : null}
        </View>
      ) : (
        <ScrollView
          contentContainerStyle={styles.grid}
          showsVerticalScrollIndicator={false}
        >
      {displayItems.map((book, index) => (
  <WishlistCard
    key={book.id || book.bookId || index.toString()}  // ✅ never empty
    book={book}
    index={index}
    onRemove={handleRemove}
    colors={colors}
    theme={theme}
  />
))}
        </ScrollView>
      )}

      {/* ── Snackbar ── */}
      <View style={styles.snackbarWrap}>
        <AppSnackbar
          visible={snackbar.visible}
          message={snackbar.message}
          type={snackbar.type}
          onDismiss={hideSnackbar}
          screen="Wishlist"
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, paddingHorizontal: 16 },

  // Header
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 12,
  },
  headerLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    flex: 1,
  },
  headerIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: "700",
    letterSpacing: -0.3,
  },
  headerRight: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  searchBar: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 12,
    paddingHorizontal: 12,
    height: 40,
    gap: 8,
    width: width - 130,
  },
  searchInput: { flex: 1, fontSize: 14 },
  iconBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
  },

  // Count
  countRow: { marginBottom: 12 },
  countText: { fontSize: 13, fontWeight: "500" },

  // Grid
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    paddingBottom: 120,
  },

  // Empty / loading
  centered: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 32,
    gap: 10,
  },
  centeredText: { fontSize: 14, marginTop: 8 },
  emptyTitle: { fontSize: 18, fontWeight: "700", textAlign: "center" },
  emptySubtitle: { fontSize: 14, textAlign: "center", lineHeight: 20 },
  clearBtn: {
    marginTop: 8,
    paddingVertical: 9,
    paddingHorizontal: 20,
    borderRadius: 20,
    borderWidth: 1.5,
  },
  clearBtnText: { fontSize: 13, fontWeight: "600" },

  // Snackbar
  snackbarWrap: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 40,
    zIndex: 999,
  },
});