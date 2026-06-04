/**
 * DigitalLibrary Screen
 * ─────────────────────────────────────────────────────────────
 * - Real server-side pagination: GET /api/v1/book?page=N&limit=12
 * - "Load More" appends next page results
 * - Client-side search filters on loaded data (title / author / price)
 * - Same HomeBookCard as Home/Search/Category screens
 * - Wishlist via useWishlistService — no local add/remove logic
 */

import React, {
  useState,
  useMemo,
  useCallback,
  useRef,
  useEffect,
  memo,
} from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  Pressable,
  TextInput,
  Animated,
  ActivityIndicator,
  Keyboard,
  StatusBar,
} from "react-native";
import { SafeAreaView }      from "react-native-safe-area-context";
import { useNavigation }     from "@react-navigation/native";
import { Ionicons }          from "@expo/vector-icons";
import { MotiView }          from "moti";
import {
  ArrowLeft, Search, X, BookMarked,
  SlidersHorizontal, User, Tag, BookOpen,
} from "lucide-react-native";

import { useAppTheme }        from "../../Constants/Colors/useAppTheme";
import { useThemeStore }      from "../../Constants/Context/useThemeStore";
import { useWishlistStore }   from "../../Constants/Context/useWishlistStore";
import { useWishlistService } from "../../Constants/Context/useWishlistService";
import { useSnackbar }        from "../../Components/AppSnackbar/useSnackbar";
import { AppSnackbar }        from "../../Components/AppSnackbar/AppSnackbar";
import { fetchBooksPage }     from "../../API/EndPoint/Books";
import { logError }           from "../../../firebaseSetup";
import HomeBookCard, { HomeBook } from "../../Components/Home/HomeBookCard";

// ─── Constants ────────────────────────────────────────────────────────────────

const PAGE_LIMIT = 12;
const FALLBACK =
  "https://rhodeislandspe.com/wp-content/uploads/2023/08/vertical-placeholder-image.jpg";

// ─── Filter types ─────────────────────────────────────────────────────────────

type FilterKey = "title" | "author" | "price";

const FILTERS: { key: FilterKey; label: string; Icon: any }[] = [
  { key: "title",  label: "Title",  Icon: BookOpen },
  { key: "author", label: "Author", Icon: User },
  { key: "price",  label: "Price",  Icon: Tag },
];

// ─── Transform ────────────────────────────────────────────────────────────────

const toHomeBook = (book: any): HomeBook | null => {
  if (!book?._id || !book?.title?.trim()) return null;

  const image = book.mainImage?.secure_url || FALLBACK;

  let author = "Unknown Author";
  if (Array.isArray(book.authors) && book.authors.length > 0) {
    const first = book.authors[0];
    author =
      typeof first === "string"
        ? book.authors.filter(Boolean).join(", ")
        : book.authors.map((a: any) => a?.name).filter(Boolean).join(", ") ||
          "Unknown Author";
  }

  return {
    id:          book._id,
    title:       book.title.trim(),
    author,
    image,
    rating:      typeof book.averageRating === "number" ? book.averageRating : 4.0,
    reviewCount: typeof book.reviewCount   === "number" ? book.reviewCount   : 0,
    price:       book.currentPrice ?? "N/A",
  };
};

// ─── FilterChip ───────────────────────────────────────────────────────────────

const FilterChip = memo(({
  filterKey, label, Icon, isActive, onPress, colors,
}: {
  filterKey: FilterKey; label: string; Icon: any;
  isActive: boolean; onPress: (k: FilterKey) => void; colors: any;
}) => {
  const scale = useRef(new Animated.Value(1)).current;
  return (
    <Animated.View style={{ transform: [{ scale }] }}>
      <Pressable
        onPress={() => onPress(filterKey)}
        onPressIn={() =>
          Animated.spring(scale, { toValue: 0.91, speed: 50, bounciness: 6, useNativeDriver: true }).start()
        }
        onPressOut={() =>
          Animated.spring(scale, { toValue: 1, speed: 40, bounciness: 5, useNativeDriver: true }).start()
        }
        style={[
          styles.filterChip,
          {
            backgroundColor: isActive ? colors.primary : colors.surface,
            borderColor:     isActive ? colors.primary : colors.border,
          },
        ]}
      >
        <Icon size={12} color={isActive ? "#fff" : colors.subText} strokeWidth={2} />
        <Text style={[styles.filterChipText, { color: isActive ? "#fff" : colors.subText }]}>
          {label}
        </Text>
      </Pressable>
    </Animated.View>
  );
});

// ─── Empty state ──────────────────────────────────────────────────────────────

const EmptyState = memo(({ query, colors }: { query: string; colors: any }) => (
  <MotiView
    from={{ opacity: 0, scale: 0.92 }}
    animate={{ opacity: 1, scale: 1 }}
    transition={{ type: "spring", damping: 14 }}
    style={styles.emptyWrap}
  >
    <View style={[styles.emptyCircle, { backgroundColor: colors.surface }]}>
      <Ionicons
        name={query ? "search-outline" : "book-outline"}
        size={52}
        color={colors.primary}
      />
    </View>
    <Text style={[styles.emptyTitle, { color: colors.text }]}>
      {query ? "No Books Found" : "Library is Empty"}
    </Text>
    <Text style={[styles.emptySub, { color: colors.subText }]}>
      {query ? "Try a different keyword or filter" : "No books available right now"}
    </Text>
  </MotiView>
));

// ─── Screen ───────────────────────────────────────────────────────────────────

export default function DigitalLibrary() {
  const navigation = useNavigation<any>();
  const colors     = useAppTheme();
  const { theme }  = useThemeStore();

  // ── Pagination ────────────────────────────────────────────────
  const [books,       setBooks]       = useState<HomeBook[]>([]);
  const [loading,     setLoading]     = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [hasNextPage, setHasNextPage] = useState(false);
  const [totalDocs,   setTotalDocs]   = useState(0);
  const loadingMoreRef = useRef(false);

  // ── Search ────────────────────────────────────────────────────
  const [searchOpen,   setSearchOpen]   = useState(false);
  const [searchQuery,  setSearchQuery]  = useState("");
  const [activeFilter, setActiveFilter] = useState<FilterKey>("title");

  const headerAnim = useRef(new Animated.Value(0)).current;
  const inputRef   = useRef<TextInput>(null);

  useEffect(() => {
    Animated.timing(headerAnim, {
      toValue: 1, duration: 320, useNativeDriver: true,
    }).start();
  }, []);

  // ── Wishlist — store selector + service ───────────────────────
  const wishlistEntries = useWishlistStore((s) => s.wishlistEntries);
  const { toggleWishlist } = useWishlistService();
  const { snackbar, showSnackbar, hideSnackbar } = useSnackbar();

  const wishlistSet = useMemo(
    () => new Set(wishlistEntries.map((e) => e.bookId)),
    [wishlistEntries]
  );

  // ── Fetch page ────────────────────────────────────────────────
  const fetchPage = useCallback(async (page: number, append: boolean) => {
    if (!append) setLoading(true);
    else         setLoadingMore(true);

    try {
      const res = await fetchBooksPage(page, PAGE_LIMIT);
      if (!res?.success) return;

      const newBooks = (res.data || [])
        .map(toHomeBook)
        .filter((b): b is HomeBook => b !== null);

      setBooks((prev) => append ? [...prev, ...newBooks] : newBooks);
      setCurrentPage(res.paginate.page);
      setHasNextPage(res.paginate.hasNextPage);
      setTotalDocs(res.paginate.totalDocs);
    } catch (e: any) {
      logError({ message: e?.message }, "Fatal");
    } finally {
      setLoading(false);
      setLoadingMore(false);
      loadingMoreRef.current = false;
    }
  }, []);

  useEffect(() => { fetchPage(1, false); }, [fetchPage]);

  // ── Load more ─────────────────────────────────────────────────
  const handleLoadMore = useCallback(() => {
    if (loadingMoreRef.current || !hasNextPage || searchQuery.trim()) return;
    loadingMoreRef.current = true;
    fetchPage(currentPage + 1, true);
  }, [hasNextPage, currentPage, searchQuery, fetchPage]);

  // ── Client-side filter ────────────────────────────────────────
  const filteredBooks: HomeBook[] = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return books;
    return books.filter((book) => {
      switch (activeFilter) {
        case "title":  return book.title.toLowerCase().includes(q);
        case "author": return book.author.toLowerCase().includes(q);
        case "price": {
          const parsed    = parseFloat(q.replace(/[<>₹\s]/g, ""));
          if (isNaN(parsed)) return true;
          const bookPrice = typeof book.price === "number"
            ? book.price : parseFloat(String(book.price));
          return !isNaN(bookPrice) && bookPrice <= parsed;
        }
        default: return true;
      }
    });
  }, [books, searchQuery, activeFilter]);

  // ── Search open / close ───────────────────────────────────────
  const openSearch = useCallback(() => {
    setSearchOpen(true);
    setTimeout(() => inputRef.current?.focus(), 50);
  }, []);

  const closeSearch = useCallback(() => {
    Keyboard.dismiss();
    setSearchQuery("");
    setSearchOpen(false);
  }, []);

  // ── Wishlist toggle — service handles everything ──────────────
  const handleToggleWishlist = useCallback(
    async (bookId: string) => {
      const book    = books.find((b) => b.id === bookId);
      const already = wishlistSet.has(bookId);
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
    [books, wishlistSet, toggleWishlist, showSnackbar]
  );

  // ── Render item ───────────────────────────────────────────────
  const renderItem = useCallback(
    ({ item, index }: { item: HomeBook; index: number }) => (
      <MotiView
        from={{ opacity: 0, translateY: 16 }}
        animate={{ opacity: 1, translateY: 0 }}
        transition={{
          type: "timing",
          duration: 280,
          delay: Math.min(index % PAGE_LIMIT, 7) * 35,
        }}
      >
        <HomeBookCard
          item={item}
          colors={colors}
          onPress={() => navigation.navigate("BookDetailsScreen", { bookId: item.id })}
          isWishlisted={wishlistSet.has(item.id)}
          onToggleWishlist={handleToggleWishlist}
        />
      </MotiView>
    ),
    [colors, navigation, wishlistSet, handleToggleWishlist]
  );

  const keyExtractor = useCallback((item: HomeBook) => item.id, []);

  // ── Footer ────────────────────────────────────────────────────
  const ListFooter = useCallback(() => {
    if (searchQuery.trim() || !hasNextPage) return <View style={{ height: 40 }} />;
    return (
      <View style={styles.footerWrap}>
        {loadingMore ? (
          <ActivityIndicator size="small" color={colors.primary} />
        ) : (
          <Pressable
            onPress={handleLoadMore}
            style={({ pressed }) => [
              styles.loadMoreBtn,
              { borderColor: colors.primary, opacity: pressed ? 0.75 : 1 },
            ]}
          >
            <Text style={[styles.loadMoreText, { color: colors.primary }]}>
              Load More
            </Text>
            <Ionicons name="chevron-down" size={14} color={colors.primary} />
          </Pressable>
        )}
      </View>
    );
  }, [hasNextPage, loadingMore, searchQuery, colors, handleLoadMore]);

  // ── Count label ───────────────────────────────────────────────
  const countLabel = useMemo(() => {
    if (searchQuery.trim())
      return `${filteredBooks.length} result${filteredBooks.length !== 1 ? "s" : ""}`;
    return `${books.length} of ${totalDocs}`;
  }, [searchQuery, filteredBooks.length, books.length, totalDocs]);

  // ── Render ────────────────────────────────────────────────────
  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <StatusBar
        barStyle={theme === "Dark" ? "light-content" : "dark-content"}
        backgroundColor={colors.background}
      />

      {/* ── Header ── */}
      <Animated.View
        style={[
          styles.header,
          {
            opacity: headerAnim,
            transform: [{
              translateY: headerAnim.interpolate({
                inputRange:  [0, 1],
                outputRange: [-10, 0],
              }),
            }],
          },
        ]}
      >
        {searchOpen ? (
          <>
            <View style={[styles.searchRow, { backgroundColor: colors.surface, borderColor: colors.primary }]}>
              <Search size={15} color={colors.primary} strokeWidth={2} />
              <TextInput
                ref={inputRef}
                style={[styles.searchInput, { color: colors.text }]}
                placeholder={
                  activeFilter === "title"  ? "Search by title…"  :
                  activeFilter === "author" ? "Search by author…" :
                  "Max price e.g. 500"
                }
                placeholderTextColor={colors.subText}
                value={searchQuery}
                onChangeText={setSearchQuery}
                returnKeyType="search"
                onSubmitEditing={Keyboard.dismiss}
              />
            </View>
            <Pressable
              onPress={closeSearch}
              style={[
                styles.iconBtn,
                { backgroundColor: `${colors.primary}18`, borderWidth: 1, borderColor: colors.primary },
              ]}
            >
              <X size={17} color={colors.primary} strokeWidth={2.5} />
            </Pressable>
          </>
        ) : (
          <>
            <Pressable
              onPress={() => navigation.goBack()}
              style={({ pressed }) => [
                styles.iconBtn,
                { backgroundColor: colors.surface, opacity: pressed ? 0.7 : 1 },
              ]}
            >
              <ArrowLeft size={20} color={colors.text} strokeWidth={2} />
            </Pressable>

            <View style={[styles.titleIconWrap, { backgroundColor: `${colors.primary}14` }]}>
              <BookMarked size={15} color={colors.primary} strokeWidth={1.8} />
            </View>

            <Text style={[styles.headerTitle, { color: colors.text }]} numberOfLines={1}>
              Digital Library
            </Text>

            <View style={[styles.countBadge, { backgroundColor: colors.surface, borderColor: colors.border }]}>
              <Text style={[styles.countBadgeText, { color: colors.subText }]}>
                {countLabel}
              </Text>
            </View>

            <View style={{ flex: 1 }} />

            <Pressable
              onPress={openSearch}
              style={({ pressed }) => [
                styles.iconBtn,
                { backgroundColor: colors.surface, opacity: pressed ? 0.7 : 1 },
              ]}
            >
              <Search size={18} color={colors.text} strokeWidth={2} />
            </Pressable>
          </>
        )}
      </Animated.View>

      {/* ── Filter chips ── */}
      {searchOpen && (
        <MotiView
          from={{ opacity: 0, translateY: -6 }}
          animate={{ opacity: 1, translateY: 0 }}
          transition={{ type: "timing", duration: 180 }}
          style={styles.filtersRow}
        >
          <SlidersHorizontal size={13} color={colors.subText} strokeWidth={1.8} />
          <Text style={[styles.filterLabel, { color: colors.subText }]}>Search by:</Text>
          {FILTERS.map(({ key, label, Icon }) => (
            <FilterChip
              key={key}
              filterKey={key}
              label={label}
              Icon={Icon}
              isActive={activeFilter === key}
              onPress={setActiveFilter}
              colors={colors}
            />
          ))}
        </MotiView>
      )}

      {/* ── Content ── */}
      {loading ? (
        <View style={styles.centered}>
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      ) : filteredBooks.length === 0 ? (
        <EmptyState query={searchQuery} colors={colors} />
      ) : (
        <FlatList
          data={filteredBooks}
          keyExtractor={keyExtractor}
          renderItem={renderItem}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          onEndReached={handleLoadMore}
          onEndReachedThreshold={0.4}
          ListFooterComponent={ListFooter}
          keyboardShouldPersistTaps="handled"
          removeClippedSubviews
          maxToRenderPerBatch={8}
          windowSize={8}
          initialNumToRender={8}
        />
      )}

      <AppSnackbar
        visible={snackbar.visible}
        message={snackbar.message}
        type={snackbar.type}
        onDismiss={hideSnackbar}
        screen="DigitalLibrary"
      />
    </SafeAreaView>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  container: { flex: 1 },

  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 10,
    gap: 8,
  },
  iconBtn: {
    width: 38, height: 38, borderRadius: 19,
    alignItems: "center", justifyContent: "center", flexShrink: 0,
  },
  titleIconWrap: {
    width: 30, height: 30, borderRadius: 8,
    alignItems: "center", justifyContent: "center", flexShrink: 0,
  },
  headerTitle: {
    fontSize: 17, fontWeight: "700", letterSpacing: -0.3, flexShrink: 1,
  },
  countBadge: {
    paddingHorizontal: 8, paddingVertical: 3,
    borderRadius: 10, borderWidth: 1, flexShrink: 0,
  },
  countBadgeText: { fontSize: 11, fontWeight: "600" },

  searchRow: {
    flex: 1, flexDirection: "row", alignItems: "center",
    borderRadius: 12, borderWidth: 1.5,
    paddingHorizontal: 10, height: 40, gap: 7,
  },
  searchInput: { flex: 1, fontSize: 14, paddingVertical: 0 },

  filtersRow: {
    flexDirection: "row", alignItems: "center",
    paddingHorizontal: 16, paddingBottom: 8, gap: 8, flexWrap: "nowrap",
  },
  filterLabel:    { fontSize: 12, fontWeight: "500" },
  filterChip: {
    flexDirection: "row", alignItems: "center", gap: 4,
    paddingVertical: 5, paddingHorizontal: 10, borderRadius: 16, borderWidth: 1,
  },
  filterChipText: { fontSize: 12, fontWeight: "600" },

  listContent: {
    paddingHorizontal: 16, paddingTop: 4, paddingBottom: 100, gap: 10,
  },
  centered: { flex: 1, alignItems: "center", justifyContent: "center" },

  footerWrap:    { alignItems: "center", paddingVertical: 20 },
  loadMoreBtn: {
    flexDirection: "row", alignItems: "center", gap: 6,
    paddingVertical: 9, paddingHorizontal: 22, borderRadius: 20, borderWidth: 1,
  },
  loadMoreText: { fontSize: 13, fontWeight: "600" },

  emptyWrap: {
    flex: 1, alignItems: "center", justifyContent: "center",
    gap: 12, paddingHorizontal: 32,
  },
  emptyCircle: {
    width: 110, height: 110, borderRadius: 55,
    alignItems: "center", justifyContent: "center",
  },
  emptyTitle: { fontSize: 18, fontWeight: "700", textAlign: "center" },
  emptySub:   { fontSize: 13, textAlign: "center", lineHeight: 19 },
});