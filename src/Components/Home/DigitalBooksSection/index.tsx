/**
 * DigitalBooksSection — Home screen
 * ─────────────────────────────────────────────────────────────
 * Shows 3 books from allBooks store.
 * Wishlist toggle handled entirely by useWishlistService —
 * no local add/remove logic, no stale closure risk, no editionId
 * fetching here. Service handles it all.
 */

import React, {
  memo,
  useCallback,
  useMemo,
  useEffect,
  useState,
} from "react";
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  ActivityIndicator,
  InteractionManager,
} from "react-native";
import { useNavigation } from "@react-navigation/native";
import { Ionicons } from "@expo/vector-icons";
import { BookMarked } from "lucide-react-native";
import LottieView from "lottie-react-native";

import HomeBookCard, { HomeBook } from "../HomeBookCard";
import { useWishlistStore }   from "../../../Constants/Context/useWishlistStore";
import { useWishlistService } from "../../../Constants/Context/useWishlistService";
import { useSnackbar }        from "../../AppSnackbar/useSnackbar";
import { AppSnackbar }        from "../../AppSnackbar/AppSnackbar";

// ─── Transform ────────────────────────────────────────────────────────────────

const FALLBACK =
  "https://rhodeislandspe.com/wp-content/uploads/2023/08/vertical-placeholder-image.jpg";

const toHomeBook = (book: any): HomeBook | null => {
  if (!book?._id || !book?.title?.trim()) return null;

  const primaryEdition =
    Array.isArray(book.editions) && book.editions.length > 0
      ? book.editions.find((e: any) => e?.isPrimary) ?? book.editions[0]
      : null;

  const image =
    primaryEdition?.mainImage?.secure_url ||
    book.mainImage?.secure_url ||
    FALLBACK;

  const price =
    primaryEdition?.currentPrice ??
    primaryEdition?.price ??
    book.currentPrice ??
    "N/A";

  return {
    id:          book._id,
    title:       book.title.trim(),
    author:      Array.isArray(book.authors)
      ? book.authors.map((a: any) => a?.name).filter(Boolean).join(", ") || "Unknown Author"
      : "Unknown Author",
    image,
    rating:      typeof book.averageRating === "number" ? book.averageRating : 4.0,
    reviewCount: typeof book.reviewCount   === "number" ? book.reviewCount   : 0,
    price,
  };
};

// ─── Section Header ───────────────────────────────────────────────────────────

const SectionHeader = memo(({
  title, subtitle, icon, onViewAll, colors,
}: {
  title: string; subtitle: string; icon: any;
  onViewAll: () => void; colors: any;
}) => (
  <View style={styles.header}>
    <View style={styles.headerLeft}>
      <View style={[styles.headerIconWrap, { backgroundColor: `${colors.primary}14` }]}>
        {icon}
      </View>
      <View>
        <Text style={[styles.headerTitle, { color: colors.text }]}>{title}</Text>
        <Text style={[styles.headerSub,   { color: colors.subText }]}>{subtitle}</Text>
      </View>
    </View>

    <Pressable
      onPress={onViewAll}
      android_ripple={{ color: `${colors.primary}20` }}
      style={({ pressed }) => [
        styles.viewAllBtn,
        { backgroundColor: colors.primary, opacity: pressed ? 0.8 : 1 },
      ]}
    >
      <Text style={styles.viewAllText}>View All</Text>
      <Ionicons name="arrow-forward" size={13} color="#fff" />
    </Pressable>
  </View>
));

// ─── Main ─────────────────────────────────────────────────────────────────────

function DigitalBooksSection({ colors, theme, booksData }: any) {
  const navigation = useNavigation<any>();
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const task = InteractionManager.runAfterInteractions(() => setReady(true));
    return () => task.cancel();
  }, []);

  // ── Wishlist — read from store, write via service ─────────────
  const wishlistEntries = useWishlistStore((s) => s.wishlistEntries);
  const { toggleWishlist } = useWishlistService();
  const { showSnackbar } = useSnackbar();

  // O(1) lookup set — bookId based
  const wishlistSet = useMemo(
    () => new Set(wishlistEntries.map((e) => e.bookId)),
    [wishlistEntries]
  );

  // ── Books ─────────────────────────────────────────────────────
  const books: HomeBook[] = useMemo(() => {
    if (!Array.isArray(booksData)) return [];
    return booksData
      .map(toHomeBook)
      .filter((b): b is HomeBook => b !== null)
      .slice(0, 3);
  }, [booksData]);

  // ── Handlers ─────────────────────────────────────────────────
  const handleViewAll = useCallback(
    () => navigation.navigate("DigitalLibrary"),
    [navigation]
  );

  const handleBookPress = useCallback(
    (bookId: string) => navigation.navigate("BookDetailsScreen", { bookId }),
    [navigation]
  );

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

  // ── Render ────────────────────────────────────────────────────
  return (
    <View style={styles.container}>
      <SectionHeader
        title="Digital Library"
        subtitle="Explore trending books"
        icon={<BookMarked size={18} color={colors.primary} strokeWidth={1.8} />}
        onViewAll={handleViewAll}
        colors={colors}
      />

      {!ready ? (
        <ActivityIndicator
          size="small"
          color={colors.primary}
          style={{ marginVertical: 24 }}
        />
      ) : books.length === 0 ? (
        <View style={styles.emptyWrap}>
          <LottieView
            source={require("../../../assets/animations/EmptyList.json")}
            autoPlay
            loop
            style={styles.emptyLottie}
          />
          <Text style={[styles.emptyText, { color: colors.subText }]}>
            No books available
          </Text>
        </View>
      ) : (
        <View style={styles.list}>
          {books.map((book) => (
            <HomeBookCard
              key={book.id}
              item={book}
              colors={colors}
              onPress={() => handleBookPress(book.id)}
              isWishlisted={wishlistSet.has(book.id)}
              onToggleWishlist={handleToggleWishlist}
            />
          ))}
        </View>
      )}
    </View>
  );
}

// ── Memo — include wishlistEntries implicitly via store selector,
//    so we don't need to pass it as a prop or bust memo manually
export default memo(DigitalBooksSection, (prev, next) =>
  prev.colors   === next.colors &&
  prev.theme    === next.theme  &&
  prev.booksData === next.booksData
);

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  container:  { paddingTop: 28, paddingBottom: 8 },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    marginBottom: 14,
  },
  headerLeft:     { flexDirection: "row", alignItems: "center", gap: 10 },
  headerIconWrap: { width: 36, height: 36, borderRadius: 10, alignItems: "center", justifyContent: "center" },
  headerTitle:    { fontSize: 17, fontWeight: "700", letterSpacing: -0.2 },
  headerSub:      { fontSize: 11, marginTop: 1 },
  viewAllBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingVertical: 7,
    paddingHorizontal: 13,
    borderRadius: 20,
  },
  viewAllText: { fontSize: 12, fontWeight: "700", color: "#fff" },
  list:        { paddingHorizontal: 16, gap: 10 },
  emptyWrap:   { alignItems: "center", paddingVertical: 32 },
  emptyLottie: { width: 160, height: 160 },
  emptyText:   { fontSize: 14, marginTop: 8 },
});