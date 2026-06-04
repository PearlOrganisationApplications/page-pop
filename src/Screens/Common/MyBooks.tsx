import React, { useState, useCallback, useRef, useMemo } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
  FlatList,
  Image,
  Animated,
  ActivityIndicator,
  Platform,
  StatusBar,
  TextInput,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import {
  ArrowLeft,
  Star,
  Languages,
  FileText,
  BookOpen,
  ShoppingBag,
  BookMarked,
  ChevronRight,
  Search,
  X,
} from "lucide-react-native";
import { useNavigation, useFocusEffect } from "@react-navigation/native";
import { getPurchases } from "../../utility/purchaseStorage";
import { get__BookDetails } from "../../API/EndPoint/Books";
import { useAppTheme } from "../../Constants/Colors/useAppTheme";

const AnimatedFlatList = Animated.createAnimatedComponent(FlatList);

const { width, height } = Dimensions.get("window");

const ITEM_WIDTH  = width * 0.62;
const ITEM_HEIGHT = ITEM_WIDTH * 1.52;
const SPACING     = 14;

const BOOK_COLORS = [
  "#5630B2", "#4ECDC4", "#8B5CF6", "#F59E0B",
  "#AA96DA", "#6BCB77", "#FF6B6B", "#3B82F6",
];

// ─── Carousel Item ────────────────────────────────────────────────

interface CarouselItemProps {
  item: any;
  index: number;
  scrollX: Animated.Value;
  onPress: (item: any) => void;
}

const CarouselItem = React.memo<CarouselItemProps>(({ item, index, scrollX, onPress }) => {
  const inputRange = [
    (index - 1) * (ITEM_WIDTH + SPACING),
    index       * (ITEM_WIDTH + SPACING),
    (index + 1) * (ITEM_WIDTH + SPACING),
  ];

  const scale      = scrollX.interpolate({ inputRange, outputRange: [0.8, 1, 0.8],              extrapolate: "clamp" });
  const opacity    = scrollX.interpolate({ inputRange, outputRange: [0.5, 1, 0.5],              extrapolate: "clamp" });
  const rotateY    = scrollX.interpolate({ inputRange, outputRange: ["20deg", "0deg", "-20deg"], extrapolate: "clamp" });
  const translateY = scrollX.interpolate({ inputRange, outputRange: [20, 0, 20],               extrapolate: "clamp" });
  const translateX = scrollX.interpolate({ inputRange, outputRange: [36, 0, -36],              extrapolate: "clamp" });

  return (
    <Animated.View
      style={[
        styles.carouselItemContainer,
        {
          transform: [
            { scale },
            { translateY },
            { translateX },
            { perspective: 1000 },
            { rotateY },
          ],
          opacity,
        },
      ]}
    >
      <TouchableOpacity
        activeOpacity={0.92}
        onPress={() => onPress(item)}
        style={[styles.bookCard, { shadowColor: item.color }]}
      >
        {item.cover ? (
          <Image
            source={{ uri: item.cover }}
            style={styles.bookImage}
            resizeMode="cover"
          />
        ) : (
          <View style={[styles.bookFallback, { backgroundColor: item.color }]}>
            <BookMarked size={52} color="rgba(255,255,255,0.85)" />
            <Text style={styles.fallbackTitle} numberOfLines={3}>{item.title}</Text>
          </View>
        )}
        <View style={[styles.bookSpine, { backgroundColor: item.color }]} />
        <LinearGradient
          colors={["transparent", "rgba(0,0,0,0.52)"]}
          style={styles.bookGradient}
        />
      </TouchableOpacity>
    </Animated.View>
  );
});

CarouselItem.displayName = "CarouselItem";

// ─── Simple circle dot — no animated width ─────────────────────────
// Uses opacity animation only (native driver safe)
// Active dot is larger via a fixed selected style, not animated

const Dot = ({
  isActive,
  color,
  borderColor,
}: {
  isActive: boolean;
  color: string;
  borderColor: string;
}) => (
  <View
    style={[
      styles.dot,
      isActive
        ? [styles.dotActive, { backgroundColor: color }]
        : [styles.dotInactive, { backgroundColor: borderColor }],
    ]}
  />
);

// ─── Empty State ──────────────────────────────────────────────────

const EmptyLibrary = ({
  colors,
  onBrowse,
}: {
  colors: any;
  onBrowse: () => void;
}) => (
  <View style={styles.emptyContainer}>
    <View style={[styles.emptyIconWrap, { backgroundColor: `${colors.primary}15` }]}>
      <ShoppingBag size={52} color={colors.primary} />
    </View>
    <Text style={[styles.emptyTitle, { color: colors.text }]}>Your Library is Empty</Text>
    <Text style={[styles.emptySubtitle, { color: colors.subText }]}>
      Books you purchase will appear here.{"\n"}Start exploring and buy your first book!
    </Text>
    <TouchableOpacity
      style={[styles.browseBtn, { backgroundColor: colors.primary }]}
      onPress={onBrowse}
      activeOpacity={0.8}
    >
      <Text style={styles.browseBtnText}>Browse Books</Text>
    </TouchableOpacity>
  </View>
);

// ─── No Search Results ────────────────────────────────────────────

const NoResults = ({ query, colors }: { query: string; colors: any }) => (
  <View style={styles.emptyContainer}>
    <View style={[styles.emptyIconWrap, { backgroundColor: `${colors.primary}15` }]}>
      <Search size={40} color={colors.primary} />
    </View>
    <Text style={[styles.emptyTitle, { color: colors.text }]}>No results for "{query}"</Text>
    <Text style={[styles.emptySubtitle, { color: colors.subText }]}>
      Try searching by title or author name.
    </Text>
  </View>
);

// ─── Main Screen ──────────────────────────────────────────────────

export default function MyBooks() {
  const navigation = useNavigation();
  const colors     = useAppTheme();

  const [allBooks,    setAllBooks]    = useState<any[]>([]);
  const [loading,     setLoading]     = useState(true);
  const [activeIndex, setActiveIndex] = useState(0);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchFocus, setSearchFocus] = useState(false);

  const scrollX     = useRef(new Animated.Value(0)).current;
  const flatListRef = useRef<FlatList>(null);
  const searchRef   = useRef<TextInput>(null);

  // ── Filter books by search query ──────────────────────────────
  const filteredBooks = useMemo(() => {
    if (!searchQuery.trim()) return allBooks;
    const q = searchQuery.toLowerCase();
    return allBooks.filter(
      (b) =>
        b.title.toLowerCase().includes(q) ||
        b.author.toLowerCase().includes(q)
    );
  }, [allBooks, searchQuery]);

  // ── When search changes reset active index ────────────────────
  const books = filteredBooks;

  useFocusEffect(
    useCallback(() => {
      loadPurchasedBooks();
    }, [])
  );

  const loadPurchasedBooks = async () => {
    setLoading(true);
    try {
      const purchases = await getPurchases();
      if (purchases.length === 0) { setAllBooks([]); setLoading(false); return; }

      const results = await Promise.allSettled(
        purchases.map((p) => get__BookDetails(p.bookId))
      );

      const enriched = results
        .map((result, idx) => {
          if (result.status === "rejected") return null;
          const detail   = result.value;
          const purchase = purchases[idx];
          const edition  = detail?.editions?.find((e: any) => e._id === purchase.editionId)
                        || detail?.editions?.[0];

          return {
            id:            purchase.bookId,
            bookId:        purchase.bookId,
            editionId:     purchase.editionId,
            title:         detail?.title ?? purchase.title ?? "Unknown",
            author:        detail?.authors?.map((a: any) => a.name).join(", ") ?? "Unknown Author",
            rating:        detail?.averageRating ?? 0,
            language:      detail?.primaryLanguage ?? "English",
            pages:         edition?.numberOfPages ?? 0,
            cover:         edition?.mainImage?.secure_url ?? "",
            color:         BOOK_COLORS[idx % BOOK_COLORS.length],
            hasPdf:        !!edition?.files?.pdf?.fileUrl?.public_id,
            hasEpub:       !!edition?.files?.epub?.fileUrl?.public_id,
            signedPdfUrl:  purchase.signedPdfUrl,
            signedEpubUrl: purchase.signedEpubUrl,
            rawBookId:     purchase.bookId,
          };
        })
        .filter(Boolean);

      setAllBooks(enriched as any[]);
    } catch (err) {
      console.error("loadPurchasedBooks error:", err);
    } finally {
      setLoading(false);
    }
  };

  const selectedBook = useMemo(
    () => books[Math.min(activeIndex, books.length - 1)],
    [books, activeIndex]
  );

  const onScroll = useMemo(
    () =>
      Animated.event(
        [{ nativeEvent: { contentOffset: { x: scrollX } } }],
        { useNativeDriver: true }
      ),
    [scrollX]
  );

  const onViewableItemsChanged = useRef(({ viewableItems }: any) => {
    if (viewableItems.length > 0) setActiveIndex(viewableItems[0].index ?? 0);
  }).current;

  const viewabilityConfig = useRef({ itemVisiblePercentThreshold: 50 }).current;

  const handleBookPress = useCallback(
    (item: any) => {
      (navigation as any).navigate("BookDetailsScreen", { bookId: item.rawBookId });
    },
    [navigation]
  );

  const renderItem = useCallback(
    ({ item, index }: { item: any; index: number }) => (
      <CarouselItem
        item={item}
        index={index}
        scrollX={scrollX}
        onPress={handleBookPress}
      />
    ),
    [scrollX, handleBookPress]
  );

  const keyExtractor  = useCallback((item: any) => item.id.toString(), []);
  const getItemLayout = useCallback(
    (_: any, index: number) => ({
      length: ITEM_WIDTH + SPACING,
      offset: (ITEM_WIDTH + SPACING) * index,
      index,
    }),
    []
  );

  const handleOpenPdf = useCallback(() => {
    if (!selectedBook) return;
    (navigation as any).navigate("PDFAnnotator", {
      bookId: selectedBook.bookId, editionId: selectedBook.editionId,
      pdfUrl: selectedBook.signedPdfUrl, title: selectedBook.title,
    });
  }, [selectedBook, navigation]);

  const handleOpenEpub = useCallback(() => {
    if (!selectedBook) return;
    (navigation as any).navigate("EPubReader", {
      bookId: selectedBook.bookId, editionId: selectedBook.editionId,
      epubUrl: selectedBook.signedEpubUrl, title: selectedBook.title,
    });
  }, [selectedBook, navigation]);

  const clearSearch = useCallback(() => {
    setSearchQuery("");
    searchRef.current?.blur();
  }, []);

  // ─── Shared Header ────────────────────────────────────────────
  const renderHeader = () => (
    <View style={[styles.header, { borderBottomColor: colors.border }]}>
      <TouchableOpacity
        style={[styles.backBtn, { backgroundColor: colors.surface }]}
        onPress={() => navigation.goBack()}
      >
        <ArrowLeft size={22} color={colors.text} />
      </TouchableOpacity>

      <View style={styles.headerCenter}>
        <Text style={[styles.headerTitle, { color: colors.text }]}>My Library</Text>
        {allBooks.length > 0 && (
          <View
            style={[
              styles.countPill,
              {
                backgroundColor: `${colors.primary}18`,
                borderColor: `${colors.primary}40`,
              },
            ]}
          >
            <Text style={[styles.countText, { color: colors.primary }]}>
              {allBooks.length} {allBooks.length === 1 ? "Book" : "Books"}
            </Text>
          </View>
        )}
      </View>

      <View style={{ width: 40 }} />
    </View>
  );

  // ─── Search Bar ───────────────────────────────────────────────
  const renderSearch = () => (
    <View style={styles.searchWrapper}>
      <View
        style={[
          styles.searchBar,
          {
            backgroundColor: colors.surface,
            borderColor: searchFocus ? colors.primary : colors.border,
          },
        ]}
      >
        <Search size={17} color={searchFocus ? colors.primary : colors.subText} />
        <TextInput
          ref={searchRef}
          style={[styles.searchInput, { color: colors.text }]}
          placeholder="Search by title or author…"
          placeholderTextColor={colors.subText}
          value={searchQuery}
          onChangeText={(t) => { setSearchQuery(t); setActiveIndex(0); }}
          onFocus={() => setSearchFocus(true)}
          onBlur={() => setSearchFocus(false)}
          returnKeyType="search"
          autoCorrect={false}
        />
        {searchQuery.length > 0 && (
          <TouchableOpacity onPress={clearSearch} activeOpacity={0.7}>
            <X size={16} color={colors.subText} />
          </TouchableOpacity>
        )}
      </View>
    </View>
  );

  // ─── Loading ──────────────────────────────────────────────────
  if (loading) {
    return (
      <SafeAreaView
        style={[styles.container, { backgroundColor: colors.background }]}
        edges={["top"]}
      >
        <StatusBar barStyle="dark-content" />
        {renderHeader()}
        <View style={styles.centerFill}>
          <ActivityIndicator size="large" color={colors.primary} />
          <Text style={[styles.loadingText, { color: colors.subText }]}>
            Loading your books…
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  // ─── Empty library ────────────────────────────────────────────
  if (allBooks.length === 0) {
    return (
      <SafeAreaView
        style={[styles.container, { backgroundColor: colors.background }]}
        edges={["top"]}
      >
        <StatusBar barStyle="dark-content" />
        {renderHeader()}
        <EmptyLibrary
          colors={colors}
          onBrowse={() => (navigation as any).navigate("BottomTab")}
        />
      </SafeAreaView>
    );
  }

  // ─── Main ─────────────────────────────────────────────────────
  return (
    <SafeAreaView
      style={[styles.container, { backgroundColor: colors.background }]}
      edges={["top", "bottom"]}
    >
      <StatusBar barStyle="dark-content" />

      {renderHeader()}
      {renderSearch()}

      {/* No search results */}
      {books.length === 0 ? (
        <NoResults query={searchQuery} colors={colors} />
      ) : (
        <>
          {/* Carousel */}
          <View style={styles.carouselSection}>
            <Text style={[styles.swipeHint, { color: colors.subText }]}>
              ← Swipe to explore →
            </Text>

            <AnimatedFlatList
              ref={flatListRef}
              data={books}
              renderItem={renderItem as any}
              keyExtractor={keyExtractor}
              horizontal
              showsHorizontalScrollIndicator={false}
              onScroll={onScroll}
              scrollEventThrottle={16}
              decelerationRate="fast"
              snapToInterval={ITEM_WIDTH + SPACING}
              contentContainerStyle={styles.flatListContent}
              onViewableItemsChanged={onViewableItemsChanged}
              viewabilityConfig={viewabilityConfig}
              getItemLayout={getItemLayout}
              removeClippedSubviews={Platform.OS === "android"}
              maxToRenderPerBatch={3}
              windowSize={5}
              initialNumToRender={3}
            />

            {/* Simple circle dots — no animated width, no native driver issues */}
            <View style={styles.dotsRow}>
              {books.map((book, i) => (
                <Dot
                  key={book.id}
                  isActive={i === activeIndex}
                  color={book.color}
                  borderColor={colors.border}
                />
              ))}
            </View>
          </View>

          {/* Details card */}
          {selectedBook && (
            <View
              style={[
                styles.detailsCard,
                {
                  backgroundColor: colors.surface,
                  borderColor: colors.border,
                },
              ]}
            >
              {/* Accent bar */}
              <View style={[styles.accentBar, { backgroundColor: selectedBook.color }]} />

              <View style={styles.detailsInner}>
                {/* Title + rating */}
                <View style={styles.titleRow}>
                  <View style={styles.titleBlock}>
                    <Text
                      style={[styles.bookTitle, { color: colors.text }]}
                      numberOfLines={1}
                    >
                      {selectedBook.title}
                    </Text>
                    <Text
                      style={[styles.bookAuthor, { color: colors.subText }]}
                      numberOfLines={1}
                    >
                      {selectedBook.author}
                    </Text>
                  </View>
                  {selectedBook.rating > 0 && (
                    <View
                      style={[
                        styles.ratingPill,
                        { backgroundColor: selectedBook.color },
                      ]}
                    >
                      <Star size={12} color="#fff" fill="#fff" />
                      <Text style={styles.ratingText}>
                        {selectedBook.rating.toFixed(1)}
                      </Text>
                    </View>
                  )}
                </View>

                {/* Meta chips */}
                <View style={styles.metaRow}>
                  <View
                    style={[
                      styles.metaChip,
                      {
                        backgroundColor: `${colors.primary}10`,
                        borderColor: colors.border,
                      },
                    ]}
                  >
                    <Languages size={12} color={colors.subText} />
                    <Text style={[styles.metaChipText, { color: colors.subText }]}>
                      {selectedBook.language}
                    </Text>
                  </View>
                  {selectedBook.pages > 0 && (
                    <View
                      style={[
                        styles.metaChip,
                        {
                          backgroundColor: `${colors.primary}10`,
                          borderColor: colors.border,
                        },
                      ]}
                    >
                      <FileText size={12} color={colors.subText} />
                      <Text style={[styles.metaChipText, { color: colors.subText }]}>
                        {selectedBook.pages} pages
                      </Text>
                    </View>
                  )}
                </View>

                {/* Read buttons — flex:1 = always same width */}
                <View style={styles.readBtnsRow}>
                  {selectedBook.hasPdf && (
                    <TouchableOpacity
                      style={[styles.readBtn, { backgroundColor: colors.primary }]}
                      activeOpacity={0.8}
                      onPress={handleOpenPdf}
                    >
                      <FileText size={16} color="#fff" />
                      <Text style={styles.readBtnText}>Read PDF</Text>
                    </TouchableOpacity>
                  )}
                  {selectedBook.hasEpub && (
                    <TouchableOpacity
                      style={[
                        styles.readBtn,
                        {
                          backgroundColor: `${colors.primary}12`,
                          borderWidth: 1.5,
                          borderColor: colors.primary,
                        },
                      ]}
                      activeOpacity={0.8}
                      onPress={handleOpenEpub}
                    >
                      <BookOpen size={16} color={colors.primary} />
                      <Text style={[styles.readBtnText, { color: colors.primary }]}>
                        Read ePub
                      </Text>
                    </TouchableOpacity>
                  )}
                </View>

                {/* View details */}
                <TouchableOpacity
                  style={styles.detailsLink}
                  activeOpacity={0.7}
                  onPress={() => handleBookPress(selectedBook)}
                >
                  <Text style={[styles.detailsLinkText, { color: colors.subText }]}>
                    View book details
                  </Text>
                  <ChevronRight size={13} color={colors.subText} />
                </TouchableOpacity>
              </View>
            </View>
          )}
        </>
      )}
    </SafeAreaView>
  );
}

// ─── Styles ───────────────────────────────────────────────────────

const styles = StyleSheet.create({
  container: { flex: 1 },

  // Header
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 18,
    paddingVertical: 12,
    borderBottomWidth: 1,
  },
  backBtn:      { width: 40, height: 40, borderRadius: 20, alignItems: "center", justifyContent: "center" },
  headerCenter: { flexDirection: "row", alignItems: "center", gap: 8 },
  headerTitle:  { fontSize: 18, fontWeight: "700" },
  countPill:    { paddingHorizontal: 10, paddingVertical: 3, borderRadius: 20, borderWidth: 1 },
  countText:    { fontSize: 11, fontWeight: "700" },

  // Search
  searchWrapper: { paddingHorizontal: 16, paddingVertical: 12 },
  searchBar: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingHorizontal: 14,
    paddingVertical: 11,
    borderRadius: 14,
    borderWidth: 1.5,
  },
  searchInput: { flex: 1, fontSize: 14, padding: 0 },

  // Loading / Empty
  centerFill:    { flex: 1, alignItems: "center", justifyContent: "center", gap: 14 },
  loadingText:   { fontSize: 14 },
  emptyContainer:{ flex: 1, alignItems: "center", justifyContent: "center", paddingHorizontal: 32, gap: 16 },
  emptyIconWrap: { width: 100, height: 100, borderRadius: 50, alignItems: "center", justifyContent: "center" },
  emptyTitle:    { fontSize: 20, fontWeight: "700", textAlign: "center" },
  emptySubtitle: { fontSize: 14, textAlign: "center", lineHeight: 22 },
  browseBtn:     { paddingHorizontal: 32, paddingVertical: 14, borderRadius: 14, marginTop: 6 },
  browseBtnText: { color: "#fff", fontWeight: "700", fontSize: 15 },

  // Carousel
  carouselSection: { flex: 1, justifyContent: "center" },
  swipeHint:       { fontSize: 12, fontWeight: "500", textAlign: "center", marginBottom: 14, letterSpacing: 0.4 },
  flatListContent: { paddingHorizontal: (width - ITEM_WIDTH) / 2, gap: SPACING },

  carouselItemContainer: { width: ITEM_WIDTH, alignItems: "center", justifyContent: "center" },
  bookCard: {
    width: ITEM_WIDTH,
    height: ITEM_HEIGHT,
    borderRadius: 12,
    overflow: "hidden",
    backgroundColor: "#ddd",
    shadowOffset: { width: 0, height: 14 },
    shadowOpacity: 0.38,
    shadowRadius: 20,
    elevation: 14,
  },
  bookImage:    { width: "100%", height: "100%" },
  bookFallback: { width: "100%", height: "100%", alignItems: "center", justifyContent: "center", gap: 14, padding: 20 },
  fallbackTitle:{ color: "rgba(255,255,255,0.9)", fontSize: 15, fontWeight: "700", textAlign: "center" },
  bookSpine:    { position: "absolute", left: 0, top: 0, bottom: 0, width: 6, opacity: 0.75 },
  bookGradient: { position: "absolute", bottom: 0, left: 0, right: 0, height: "38%" },

  // Dots — simple circles, no animation on width/scaleX
  dotsRow: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    marginTop: 14,
    marginBottom: 12,
    gap: 7,
  },
  dot:         { borderRadius: 6 },
  dotActive:   { width: 10, height: 10 },
  dotInactive: { width: 7, height: 7, opacity: 0.45 },

  // Details card
  detailsCard: {
    marginHorizontal: 16,
    marginBottom: 12,
    borderRadius: 20,
    borderWidth: 1,
    overflow: "hidden",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.06,
    shadowRadius: 10,
    elevation: 3,
  },
  accentBar:    { height: 4 },
  detailsInner: { padding: 14, gap: 10 },

  // Title row
  titleRow:   { flexDirection: "row", alignItems: "flex-start", justifyContent: "space-between", gap: 10 },
  titleBlock: { flex: 1 },
  bookTitle:  { fontSize: 16, fontWeight: "800", marginBottom: 2 },
  bookAuthor: { fontSize: 13, fontWeight: "500" },
  ratingPill: { flexDirection: "row", alignItems: "center", gap: 4, paddingHorizontal: 9, paddingVertical: 5, borderRadius: 10 },
  ratingText: { fontSize: 12, fontWeight: "700", color: "#fff" },

  // Meta
  metaRow:      { flexDirection: "row", gap: 8 },
  metaChip:     { flexDirection: "row", alignItems: "center", gap: 5, paddingHorizontal: 10, paddingVertical: 5, borderRadius: 10, borderWidth: 1 },
  metaChipText: { fontSize: 11, fontWeight: "600" },

  // Read buttons
  readBtnsRow: { flexDirection: "row", gap: 10 },
  readBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 7,
    paddingVertical: 13,
    borderRadius: 12,
  },
  readBtnText: { fontSize: 14, fontWeight: "700", color: "#fff" },

  // Details link
  detailsLink:     { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 3 },
  detailsLinkText: { fontSize: 12 },
});