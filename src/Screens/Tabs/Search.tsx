/**
 * SearchScreen.tsx
 * ─────────────────────────────────────────────────────────────
 * Search books by query with debounce.
 * Shows recent searches + top books when idle.
 * Wishlist toggle via useWishlistService — no local add/remove,
 * no editionId fetching, no stale closure.
 */

import React, {
  useState,
  useEffect,
  useRef,
  useCallback,
  useMemo,
  memo,
} from "react";
import {
  View,
  Text,
  TextInput,
  Pressable,
  FlatList,
  Image,
  StyleSheet,
  Dimensions,
  StatusBar,
  ActivityIndicator,
  Platform,
  Keyboard,
  Animated,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { MotiView, AnimatePresence } from "moti";
import Constants from "expo-constants";
import { SafeAreaView } from "react-native-safe-area-context";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useNavigation } from "@react-navigation/native";
import { Star, Tag, BookMarked } from "lucide-react-native";

import { useAppTheme }        from "../../Constants/Colors/useAppTheme";
import { useThemeStore }      from "../../Constants/Context/useThemeStore";
import { useWishlistStore }   from "../../Constants/Context/useWishlistStore";
import { useWishlistService } from "../../Constants/Context/useWishlistService";
import { useSnackbar }        from "../../Components/AppSnackbar/useSnackbar";
import { AppSnackbar }        from "../../Components/AppSnackbar/AppSnackbar";
import { searchBooksApi }     from "../../API/EndPoint/Search";
import { fetchTopBooks, TopBookApiResponseData } from "../../API/EndPoint/topBookapi";

const { height } = Dimensions.get("window");

// ─── Types ────────────────────────────────────────────────────────────────────

interface Book {
  id: string;
  title: string;
  author: string;
  image: string;
  rating: number;
  reviewCount: number;
  price: number | string;
}

const SEARCH_HISTORY_KEY      = "@search_history";
const MAX_RECENT_SEARCHES     = 10;
const DISPLAY_RECENT_SEARCHES = 5;
const DEBOUNCE_DELAY          = 400;
const FALLBACK_IMAGE =
  "https://rhodeislandspe.com/wp-content/uploads/2023/08/vertical-placeholder-image.jpg";

// ─── HeartButton ──────────────────────────────────────────────────────────────

const HeartButton = memo(({
  bookId, isWishlisted, onToggle,
}: {
  bookId: string;
  isWishlisted: boolean;
  onToggle: (id: string) => void;
}) => {
  const scale   = useRef(new Animated.Value(1)).current;
  const prevRef = useRef(isWishlisted);

  useEffect(() => {
    if (prevRef.current === isWishlisted) return;
    prevRef.current = isWishlisted;
    Animated.sequence([
      Animated.spring(scale, { toValue: 1.45, useNativeDriver: true, speed: 50, bounciness: 14 }),
      Animated.spring(scale, { toValue: 1,    useNativeDriver: true, speed: 30, bounciness: 6  }),
    ]).start();
  }, [isWishlisted]);

  return (
    <Pressable
      onPress={() => onToggle(bookId)}
      hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
      style={({ pressed }) => ({ opacity: pressed ? 0.6 : 1 })}
    >
      <Animated.View style={{ transform: [{ scale }] }}>
        <Ionicons
          name={isWishlisted ? "heart" : "heart-outline"}
          size={20}
          color={isWishlisted ? "#FF4458" : "#aaa"}
        />
      </Animated.View>
    </Pressable>
  );
});

// ─── BookCard ─────────────────────────────────────────────────────────────────

const BookCard = memo(({
  item, colors, onPress, isWishlisted, onToggleWishlist,
}: {
  item: Book;
  colors: any;
  onPress: () => void;
  isWishlisted: boolean;
  onToggleWishlist: (id: string) => void;
}) => (
  <Pressable
    onPress={onPress}
    android_ripple={{ color: `${colors.primary}12` }}
    style={({ pressed }) => [
      styles.bookCard,
      {
        backgroundColor: colors.surface,
        transform: [{ scale: pressed ? 0.987 : 1 }],
      },
    ]}
  >
    <Image
      source={{ uri: item.image || FALLBACK_IMAGE }}
      style={styles.bookImage}
    />

    <View style={styles.bookInfo}>
      <Text style={[styles.bookTitle, { color: colors.text }]} numberOfLines={2}>
        {item.title}
      </Text>
      <Text style={[styles.bookAuthor, { color: colors.subText }]} numberOfLines={1}>
        {item.author}
      </Text>

      <View style={styles.metaRow}>
        <Star size={11} color="#F59E0B" fill="#F59E0B" />
        <Text style={styles.ratingVal}>
          {typeof item.rating === "number" ? item.rating.toFixed(1) : item.rating}
        </Text>
        {item.reviewCount > 0 && (
          <Text style={[styles.ratingCount, { color: colors.subText }]}>
            ({item.reviewCount})
          </Text>
        )}
      </View>

      <View style={styles.priceRow}>
        <Tag size={11} color={colors.primary} />
        <Text style={[styles.bookPrice, { color: colors.primary }]}>
          {item.price !== "N/A" ? `₹ ${item.price}` : "Price N/A"}
        </Text>
      </View>
    </View>

    <View style={styles.cardActions}>
      <HeartButton
        bookId={item.id}
        isWishlisted={isWishlisted}
        onToggle={onToggleWishlist}
      />
      <Ionicons
        name="chevron-forward"
        size={14}
        color={colors.subText}
        style={{ opacity: 0.4 }}
      />
    </View>
  </Pressable>
));

// ─── Screen ───────────────────────────────────────────────────────────────────

const SearchScreen = () => {
  const colors = useAppTheme();
  const { theme } = useThemeStore();
  const navigation = useNavigation<any>();

  const [query,         setQuery]         = useState("");
  const [searchResults, setSearchResults] = useState<Book[]>([]);
  const [loading,       setLoading]       = useState(false);
  const [recentSearches, setRecentSearches] = useState<string[]>([]);
  const [topBooks,      setTopBooks]      = useState<Book[]>([]);
  const [loadingTop,    setLoadingTop]    = useState(false);

  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // ── Wishlist — store selector + service ───────────────────────
  const wishlistEntries = useWishlistStore((s) => s.wishlistEntries);
  const { toggleWishlist } = useWishlistService();
  const { snackbar, showSnackbar, hideSnackbar } = useSnackbar();

  const wishlistSet = useMemo(
    () => new Set(wishlistEntries.map((e) => e.bookId)),
    [wishlistEntries]
  );

  // ── Recent searches ───────────────────────────────────────────
  const loadRecent = useCallback(async () => {
    try {
      const stored = await AsyncStorage.getItem(SEARCH_HISTORY_KEY);
      if (stored) setRecentSearches(JSON.parse(stored));
    } catch {}
  }, []);

  const saveRecent = useCallback(async (searches: string[]) => {
    try {
      await AsyncStorage.setItem(SEARCH_HISTORY_KEY, JSON.stringify(searches));
    } catch {}
  }, []);

  const addRecent = useCallback((term: string) => {
    if (!term.trim()) return;
    setRecentSearches((prev) => {
      const next = [
        term.trim(),
        ...prev.filter((i) => i.trim() !== term.trim()),
      ].slice(0, MAX_RECENT_SEARCHES);
      saveRecent(next);
      return next;
    });
  }, [saveRecent]);

  const removeRecent = useCallback((item: string) => {
    setRecentSearches((prev) => {
      const next = prev.filter((i) => i !== item);
      saveRecent(next);
      return next;
    });
  }, [saveRecent]);

  const clearAll = useCallback(async () => {
    setRecentSearches([]);
    await AsyncStorage.removeItem(SEARCH_HISTORY_KEY);
  }, []);

  // ── Search ────────────────────────────────────────────────────
  const performSearch = useCallback(async (q: string) => {
    if (!q.trim()) { setSearchResults([]); return; }
    setLoading(true);
    try {
      const results = await searchBooksApi(q);
      setSearchResults(results as Book[]);
    } catch {
      setSearchResults([]);
    } finally {
      setLoading(false);
    }
  }, []);

  const handleSubmitSearch = useCallback((term: string) => {
    if (!term.trim()) return;
    setQuery(term);
    addRecent(term);
    performSearch(term);
    Keyboard.dismiss();
  }, [addRecent, performSearch]);

  // ── Top Books ─────────────────────────────────────────────────
  const loadTopBooks = useCallback(async () => {
    setLoadingTop(true);
    try {
      const apiData = await fetchTopBooks();
      if (apiData?.length) {
        setTopBooks(
          apiData.map((item: TopBookApiResponseData) => ({
            id:          item._id,
            title:       item.title || "Unknown Title",
            author:      item.authors?.length
              ? item.authors.map((a: any) => a.name).filter(Boolean).join(", ")
              : "Unknown Author",
            image:       item.mainImage?.secure_url || FALLBACK_IMAGE,
            rating:      item.averageRating ?? 4.0,
            reviewCount: item.reviewCount   ?? 0,
            price:       item.currentPrice  ?? "N/A",
          }))
        );
      } else {
        setTopBooks([]);
      }
    } catch {
      setTopBooks([]);
    } finally {
      setLoadingTop(false);
    }
  }, []);

  // ── Effects ───────────────────────────────────────────────────
  useEffect(() => {
    loadRecent();
    loadTopBooks();
  }, []);

  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    if (query.length > 0) {
      debounceRef.current = setTimeout(() => performSearch(query), DEBOUNCE_DELAY);
    } else {
      setSearchResults([]);
    }
    return () => { if (debounceRef.current) clearTimeout(debounceRef.current); };
  }, [query]);

  // ── Wishlist toggle ───────────────────────────────────────────
  const handleToggleWishlist = useCallback(
    async (bookId: string) => {
      const allBooks = [...searchResults, ...topBooks];
      const book     = allBooks.find((b) => b.id === bookId);
      const already  = wishlistSet.has(bookId);
      try {
        await toggleWishlist(bookId, {
          title:    book?.title,
          imageUrl: book?.image,
          price:    typeof book?.price === "number" ? book.price : undefined,
        });
        showSnackbar(
          already ? "Removed from wishlist" : "Added to wishlist!",
          already ? "error" : "success"
        );
      } catch {
        showSnackbar("Something went wrong. Please try again.", "error");
      }
    },
    [searchResults, topBooks, wishlistSet, toggleWishlist, showSnackbar]
  );

  // ── Navigation ────────────────────────────────────────────────
  const handleBookPress = useCallback(
    (bookId: string) => navigation.navigate("BookDetailsScreen", { bookId }),
    [navigation]
  );

  // ── Render helpers ────────────────────────────────────────────
  const renderBook = useCallback(
    ({ item }: { item: Book }) => (
      <BookCard
        item={item}
        colors={colors}
        onPress={() => handleBookPress(item.id)}
        isWishlisted={wishlistSet.has(item.id)}
        onToggleWishlist={handleToggleWishlist}
      />
    ),
    [colors, handleBookPress, wishlistSet, handleToggleWishlist]
  );

  const keyExtractor = useCallback((item: Book) => item.id, []);

  const DROPDOWN_TOP =
    Constants.statusBarHeight + (Platform.OS === "ios" ? 40 : 30);

  // ── Render ────────────────────────────────────────────────────
  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.background }]}>
      <StatusBar
        barStyle={theme === "Dark" ? "light-content" : "dark-content"}
        backgroundColor={colors.background}
      />
      <View style={[styles.container, { backgroundColor: colors.background }]}>

        {/* ── Search bar ── */}
        <MotiView
          from={{ opacity: 0, translateY: -18 }}
          animate={{ opacity: 1, translateY: 0 }}
          transition={{ type: "spring", damping: 16 }}
          style={[
            styles.searchBar,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}
        >
          <Ionicons name="search-outline" size={20} color="#999" />
          <TextInput
            style={[styles.input, { color: colors.text }]}
            placeholder="Search titles, topics, or authors"
            value={query}
            onChangeText={setQuery}
            placeholderTextColor="#aaa"
            onSubmitEditing={() => handleSubmitSearch(query)}
            returnKeyType="search"
          />
          {query.length > 0 && (
            <Pressable onPress={() => setQuery("")}>
              <Ionicons name="close-circle" size={20} color="#aaa" />
            </Pressable>
          )}
        </MotiView>

        {/* ── Search results dropdown ── */}
        <AnimatePresence>
          {query.length > 0 && (
            <MotiView
              from={{ opacity: 0, translateY: -8 }}
              animate={{ opacity: 1, translateY: 0 }}
              exit={{ opacity: 0, translateY: -8 }}
              transition={{ type: "timing", duration: 200 }}
              style={[
                styles.dropdown,
                { top: DROPDOWN_TOP, backgroundColor: colors.background },
              ]}
            >
              {loading ? (
                <ActivityIndicator
                  size="large"
                  color={colors.primary}
                  style={{ margin: 24 }}
                />
              ) : searchResults.length > 0 ? (
                <FlatList
                  data={searchResults}
                  keyExtractor={keyExtractor}
                  renderItem={renderBook}
                  showsVerticalScrollIndicator={false}
                  contentContainerStyle={{ paddingBottom: 80, gap: 10 }}
                  keyboardShouldPersistTaps="handled"
                  removeClippedSubviews
                  maxToRenderPerBatch={8}
                  initialNumToRender={6}
                />
              ) : (
                <View style={styles.noResultsWrap}>
                  <Ionicons name="book-outline" size={40} color={colors.subText} />
                  <Text style={[styles.noResults, { color: colors.subText }]}>
                    No books found.
                  </Text>
                </View>
              )}
            </MotiView>
          )}
        </AnimatePresence>

        {/* ── Recent + Top Books ── */}
        {query.length === 0 && (
          <MotiView
            from={{ opacity: 0, translateY: 8 }}
            animate={{ opacity: 1, translateY: 0 }}
            transition={{ type: "spring", damping: 16 }}
            style={{ flex: 1 }}
          >
            {/* Recent Searches */}
            {recentSearches.length > 0 && (
              <View style={styles.recentContainer}>
                <View style={styles.recentHeader}>
                  <Text style={[styles.sectionTitle, { color: colors.text }]}>
                    Recent Searches
                  </Text>
                  <Pressable onPress={clearAll}>
                    <Text style={[styles.clearAll, { color: colors.primary }]}>
                      Clear All
                    </Text>
                  </Pressable>
                </View>
                <View style={styles.tagContainer}>
                  {recentSearches.slice(0, DISPLAY_RECENT_SEARCHES).map((item, index) => (
                    <MotiView
                      key={item}
                      from={{ opacity: 0, scale: 0.88 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ duration: 250, delay: index * 50 }}
                      style={[styles.tag, { backgroundColor: colors.surfaceVariant }]}
                    >
                      <Pressable
                        onPress={() => handleSubmitSearch(item)}
                        style={{ paddingVertical: 3 }}
                      >
                        <Text style={[styles.tagText, { color: colors.subText }]}>
                          {item}
                        </Text>
                      </Pressable>
                      <Pressable
                        onPress={() => removeRecent(item)}
                        style={{ paddingLeft: 4, paddingVertical: 3 }}
                        hitSlop={{ top: 6, bottom: 6, left: 4, right: 4 }}
                      >
                        <Ionicons name="close" size={13} color={colors.subText} />
                      </Pressable>
                    </MotiView>
                  ))}
                </View>
              </View>
            )}

            {/* Top Books */}
            <View style={styles.topSection}>
              <View style={styles.topSectionHeader}>
                <BookMarked size={16} color={colors.primary} />
                <Text style={[styles.sectionTitle, { color: colors.text }]}>
                  Top Book Searches
                </Text>
              </View>

              {loadingTop ? (
                <ActivityIndicator
                  size="large"
                  color={colors.primary}
                  style={{ marginVertical: 24 }}
                />
              ) : topBooks.length === 0 ? (
                <View style={styles.noResultsWrap}>
                  <Ionicons name="book-outline" size={38} color={colors.subText} />
                  <Text style={[styles.noResults, { color: colors.subText }]}>
                    No top books right now.
                  </Text>
                </View>
              ) : (
                <FlatList
                  data={topBooks}
                  keyExtractor={keyExtractor}
                  renderItem={renderBook}
                  showsVerticalScrollIndicator={false}
                  contentContainerStyle={{ paddingBottom: 24, gap: 10 }}
                  keyboardShouldPersistTaps="handled"
                  removeClippedSubviews
                  maxToRenderPerBatch={8}
                  initialNumToRender={6}
                />
              )}
            </View>
          </MotiView>
        )}
      </View>

      <AppSnackbar
        visible={snackbar.visible}
        message={snackbar.message}
        type={snackbar.type}
        onDismiss={hideSnackbar}
        screen="Search"
      />
    </SafeAreaView>
  );
};

export default SearchScreen;

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  safeArea:  { flex: 1 },
  container: { flex: 1, paddingHorizontal: 16 },

  // Search bar
  searchBar: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 14,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginBottom: 10,
    borderWidth: 0.8,
  },
  input: { flex: 1, marginLeft: 8, fontSize: 16 },

  // Dropdown
  dropdown: {
    position: "absolute",
    left: 16,
    right: 16,
    borderRadius: 12,
    paddingVertical: 6,
    zIndex: 100,
    maxHeight: height * 0.72,
    ...Platform.select({
      ios:     { shadowColor: "#000", shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.08, shadowRadius: 6 },
      android: { elevation: 2 },
    }),
  },

  // Empty
  noResultsWrap: { alignItems: "center", paddingVertical: 36, gap: 10 },
  noResults:     { fontSize: 15, textAlign: "center" },

  // Recent
  recentContainer: { marginTop: 14 },
  recentHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 10,
  },
  sectionTitle: { fontSize: 17, fontWeight: "600" },
  clearAll:     { fontSize: 13, fontWeight: "500" },
  tagContainer: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  tag: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 20,
    paddingRight: 8,
    paddingLeft: 12,
  },
  tagText: { fontSize: 13 },

  // Top section
  topSection:       { marginTop: 22, flex: 1 },
  topSectionHeader: { flexDirection: "row", alignItems: "center", gap: 6, marginBottom: 12 },

  // Book card
  bookCard: {
    flexDirection: "row",
    borderRadius: 14,
    padding: 14,
    alignItems: "center",
  },
  bookImage:  { width: 78, height: 112, borderRadius: 10 },
  bookInfo:   { flex: 1, marginLeft: 14, gap: 3 },
  bookTitle:  { fontSize: 15, fontWeight: "600" },
  bookAuthor: { fontSize: 12 },
  metaRow:    { flexDirection: "row", alignItems: "center", gap: 3, marginTop: 2 },
  ratingVal:  { fontSize: 12, fontWeight: "700", color: "#F59E0B" },
  ratingCount:{ fontSize: 11 },
  priceRow:   { flexDirection: "row", alignItems: "center", gap: 4, marginTop: 4 },
  bookPrice:  { fontSize: 14, fontWeight: "700" },
  cardActions:{
    alignItems: "center",
    justifyContent: "space-between",
    height: 68,
    paddingLeft: 4,
  },
});