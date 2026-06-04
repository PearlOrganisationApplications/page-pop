/**
 * CategoryBooksScreen.tsx
 * ─────────────────────────────────────────────────────────────
 * Books filtered by category with a collapsible sidebar tree.
 * Wishlist toggle via useWishlistService — no local add/remove,
 * no editionId fetching, no stale closure.
 */

import React, {
  useState,
  useEffect,
  useCallback,
  useRef,
  useMemo,
  memo,
} from "react";
import {
  View,
  Text,
  FlatList,
  Pressable,
  StyleSheet,
  StatusBar,
  Animated,
  ScrollView,
  Image,
  Dimensions,
  ActivityIndicator,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useNavigation, useRoute } from "@react-navigation/native";
import { Ionicons } from "@expo/vector-icons";
import { MotiView } from "moti";
import {
  Star,
  BookOpen,
  BookMarked,
  Tag,
  Languages,
  Users,
} from "lucide-react-native";

import { useAppTheme }        from "../../Constants/Colors/useAppTheme";
import { useThemeStore }      from "../../Constants/Context/useThemeStore";
import { useWishlistStore }   from "../../Constants/Context/useWishlistStore";
import { useWishlistService } from "../../Constants/Context/useWishlistService";
import { useSnackbar }        from "../../Components/AppSnackbar/useSnackbar";
import { AppSnackbar }        from "../../Components/AppSnackbar/AppSnackbar";
import {
  getBooksByCategory,
  CategoryBookResult,
} from "../../API/EndPoint/Bookbycategory";
import { get__AllCategories } from "../../API/EndPoint/Categories";

const { width } = Dimensions.get("window");

// ─── Types ────────────────────────────────────────────────────────────────────

interface SubCategory {
  _id: string;
  name: string;
  children?: SubCategory[];
}

// ─── Tree helpers ─────────────────────────────────────────────────────────────

const flattenIds = (node: SubCategory): string[] => {
  const ids = [node._id];
  node.children?.forEach((c) => ids.push(...flattenIds(c)));
  return ids;
};

const findNode = (nodes: SubCategory[], id: string): SubCategory | null => {
  for (const node of nodes) {
    if (node._id === id) return node;
    const found = node.children ? findNode(node.children, id) : null;
    if (found) return found;
  }
  return null;
};

// ─── Depth config ─────────────────────────────────────────────────────────────

const DEPTH_CFG = [
  { fontSize: 14, fontWeight: "700" as const, dot: 0, indent: 12 },
  { fontSize: 13, fontWeight: "600" as const, dot: 5, indent: 28 },
  { fontSize: 12, fontWeight: "500" as const, dot: 4, indent: 44 },
  { fontSize: 11, fontWeight: "400" as const, dot: 3, indent: 56 },
];
const cfg = (d: number) => DEPTH_CFG[Math.min(d, DEPTH_CFG.length - 1)];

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
      Animated.spring(scale, { toValue: 1.4,  useNativeDriver: true, speed: 50, bounciness: 14 }),
      Animated.spring(scale, { toValue: 1,    useNativeDriver: true, speed: 30, bounciness: 6  }),
    ]).start();
  }, [isWishlisted]);

  return (
    <Pressable
      onPress={() => onToggle(bookId)}
      hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
      style={({ pressed }) => [styles.heartBtn, { opacity: pressed ? 0.7 : 1 }]}
    >
      <Animated.View style={{ transform: [{ scale }] }}>
        <Ionicons
          name={isWishlisted ? "heart" : "heart-outline"}
          size={22}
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
  item: CategoryBookResult;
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
        borderColor:     colors.border,
        transform:       [{ scale: pressed ? 0.985 : 1 }],
      },
    ]}
  >
    <Image
      source={{
        uri: item.image ||
          "https://rhodeislandspe.com/wp-content/uploads/2023/08/vertical-placeholder-image.jpg",
      }}
      style={styles.bookImage}
    />

    <View style={styles.bookInfo}>
      <Text style={[styles.bookTitle,  { color: colors.text }]}    numberOfLines={2}>{item.title}</Text>
      <Text style={[styles.bookAuthor, { color: colors.subText }]} numberOfLines={1}>
        <Users size={11} color={colors.subText} /> {item.author}
      </Text>

      <View style={styles.metaRow}>
        <View style={styles.ratingPill}>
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

        {item.primaryLanguage && (
          <View style={[styles.langPill, { borderColor: colors.border }]}>
            <Languages size={10} color={colors.subText} />
            <Text style={[styles.langText, { color: colors.subText }]}>
              {item.primaryLanguage}
            </Text>
          </View>
        )}
      </View>

      <View style={styles.priceRow}>
        <Tag size={12} color={colors.primary} />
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
      <Ionicons name="chevron-forward" size={14} color={colors.subText} style={{ opacity: 0.4 }} />
    </View>
  </Pressable>
));

// ─── TreeItem ─────────────────────────────────────────────────────────────────

const TreeItem = memo(({
  node, depth, activeId, onSelect, colors,
}: {
  node: SubCategory;
  depth: number;
  activeId: string;
  onSelect: (id: string) => void;
  colors: any;
}) => {
  const hasChildren = !!node.children?.length;
  const isActive    = activeId === node._id;

  const isDescendantActive = useMemo(
    () => (hasChildren ? flattenIds(node).includes(activeId) : false),
    [node, activeId, hasChildren]
  );

  const [expanded,  setExpanded]  = useState(isDescendantActive || isActive);
  const rotateAnim = useRef(new Animated.Value(isDescendantActive || isActive ? 1 : 0)).current;

  useEffect(() => {
    if (isDescendantActive && !expanded) setExpanded(true);
  }, [isDescendantActive]);

  const toggleExpand = useCallback(() => {
    const next = !expanded;
    setExpanded(next);
    Animated.spring(rotateAnim, {
      toValue: next ? 1 : 0,
      useNativeDriver: true,
      speed: 40,
      bounciness: 8,
    }).start();
  }, [expanded, rotateAnim]);

  const d = cfg(depth);
  const chevronRotate = rotateAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ["0deg", "90deg"],
  });

  return (
    <View>
      <View
        style={[
          styles.treeRow,
          {
            paddingLeft:     d.indent,
            backgroundColor: isActive ? `${colors.primary}12` : "transparent",
            borderLeftWidth: isActive ? 3 : 0,
            borderLeftColor: colors.primary,
          },
        ]}
      >
        {d.dot > 0 && (
          <View
            style={[
              styles.dot,
              {
                width:           d.dot,
                height:          d.dot,
                borderRadius:    d.dot / 2,
                backgroundColor: isActive ? colors.primary : colors.subText,
                opacity:         isActive ? 0.9 : 0.35,
              },
            ]}
          />
        )}

        <Pressable
          onPress={() => onSelect(node._id)}
          android_ripple={{ color: `${colors.primary}15`, borderless: false }}
          style={styles.treeNameArea}
        >
          <Text
            style={[
              styles.treeLabel,
              {
                color:      isActive ? colors.primary : colors.text,
                fontWeight: d.fontWeight,
                fontSize:   d.fontSize,
                opacity:    isActive ? 1 : depth === 0 ? 0.9 : 0.75,
              },
            ]}
            numberOfLines={2}
          >
            {node.name}
          </Text>
        </Pressable>

        {hasChildren && (
          <Pressable
            onPress={toggleExpand}
            hitSlop={{ top: 12, bottom: 12, left: 8, right: 8 }}
            style={styles.chevronArea}
          >
            <Animated.View style={{ transform: [{ rotate: chevronRotate }] }}>
              <Ionicons
                name="chevron-forward"
                size={15}
                color={isActive || isDescendantActive ? colors.primary : colors.subText}
                style={{ opacity: isActive || isDescendantActive ? 1 : 0.5 }}
              />
            </Animated.View>
          </Pressable>
        )}
      </View>

      {hasChildren && expanded && (
        <View style={{
          borderLeftWidth:  1,
          borderLeftColor:  `${colors.border}50`,
          marginLeft:       d.indent + (d.dot > 0 ? d.dot + 8 : 0),
        }}>
          {node.children!.map((child) => (
            <TreeItem
              key={child._id}
              node={child}
              depth={depth + 1}
              activeId={activeId}
              onSelect={onSelect}
              colors={colors}
            />
          ))}
        </View>
      )}
    </View>
  );
});

// ─── Empty state ──────────────────────────────────────────────────────────────

const EmptyState = memo(({ colors }: { colors: any }) => (
  <MotiView
    from={{ opacity: 0, scale: 0.9 }}
    animate={{ opacity: 1, scale: 1 }}
    transition={{ type: "spring", damping: 15 }}
    style={styles.emptyWrap}
  >
    <BookOpen size={56} color={colors.subText} strokeWidth={1} />
    <Text style={[styles.emptyTitle, { color: colors.text }]}>No Books Here</Text>
    <Text style={[styles.emptySub,   { color: colors.subText }]}>
      This category has no books yet.
    </Text>
  </MotiView>
));

// ─── Screen ───────────────────────────────────────────────────────────────────

export default function CategoryBooksScreen() {
  const colors     = useAppTheme();
  const { theme }  = useThemeStore();
  const navigation = useNavigation<any>();
  const route      = useRoute();
  const { title: categoryName, categoryId } = (route.params as any) || {};

  const [activeId,     setActiveId]     = useState<string>(categoryId ?? "");
  const [books,        setBooks]        = useState<CategoryBookResult[]>([]);
  const [loadingBooks, setLoadingBooks] = useState(false);
  const [rootNode,     setRootNode]     = useState<SubCategory | null>(null);
  const [loadingTree,  setLoadingTree]  = useState(false);
  const [sidebarOpen,  setSidebarOpen]  = useState(false);

  const sidebarAnim = useRef(new Animated.Value(0)).current;
  const headerAnim  = useRef(new Animated.Value(0)).current;

  // ── Wishlist — store selector + service ───────────────────────
  const wishlistEntries = useWishlistStore((s) => s.wishlistEntries);
  const { toggleWishlist } = useWishlistService();
  const { snackbar, showSnackbar, hideSnackbar } = useSnackbar();

  const wishlistSet = useMemo(
    () => new Set(wishlistEntries.map((e) => e.bookId)),
    [wishlistEntries]
  );

  // ── Header entrance ───────────────────────────────────────────
  useEffect(() => {
    Animated.timing(headerAnim, {
      toValue: 1, duration: 280, useNativeDriver: true,
    }).start();
  }, []);

  // ── Sidebar ───────────────────────────────────────────────────
  const SIDEBAR_W = Math.min(width * 0.72, 280);

  const closeSidebar = useCallback(() => {
    Animated.spring(sidebarAnim, {
      toValue: 0, damping: 22, stiffness: 220, useNativeDriver: true,
    }).start(() => setSidebarOpen(false));
  }, [sidebarAnim]);

  const openSidebar = useCallback(() => {
    setSidebarOpen(true);
    Animated.spring(sidebarAnim, {
      toValue: 1, damping: 20, stiffness: 200, useNativeDriver: true,
    }).start();
  }, [sidebarAnim]);

  const toggleSidebar = useCallback(
    () => (sidebarOpen ? closeSidebar() : openSidebar()),
    [sidebarOpen, closeSidebar, openSidebar]
  );

  // ── Load category tree ────────────────────────────────────────
  useEffect(() => {
    if (!categoryId) return;
    setLoadingTree(true);
    get__AllCategories()
      .then((res) => {
        const tree: SubCategory[] = res?.data || [];
        setRootNode(findNode(tree, categoryId));
      })
      .catch(console.error)
      .finally(() => setLoadingTree(false));
  }, [categoryId]);

  // ── Load books ────────────────────────────────────────────────
  useEffect(() => {
    if (!activeId) return;
    setLoadingBooks(true);
    setBooks([]);

    const target = rootNode
      ? findNode([rootNode], activeId) ?? { _id: activeId }
      : { _id: activeId };
    const ids = flattenIds(target as SubCategory);

    Promise.all(ids.map((id) => getBooksByCategory(id)))
      .then((results) => {
        const seen   = new Set<string>();
        const merged: CategoryBookResult[] = [];
        results.forEach((arr) =>
          arr.forEach((b) => {
            if (!seen.has(b.id)) { seen.add(b.id); merged.push(b); }
          })
        );
        setBooks(merged);
      })
      .catch(console.error)
      .finally(() => setLoadingBooks(false));
  }, [activeId, rootNode]);

  // ── Category select ───────────────────────────────────────────
  const handleSelect = useCallback((id: string) => {
    setActiveId(id);
    closeSidebar();
  }, [closeSidebar]);

  // ── Book navigation ───────────────────────────────────────────
  const handleBookPress = useCallback(
    (id: string) => navigation.navigate("BookDetailsScreen", { bookId: id }),
    [navigation]
  );

  // ── Wishlist toggle — one line, service handles everything ────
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

  // ── Render helpers ────────────────────────────────────────────
  const renderBook = useCallback(
    ({ item }: { item: CategoryBookResult }) => (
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

  const keyExtractor = useCallback((item: CategoryBookResult) => item.id, []);

  const hasChildren = !!rootNode?.children?.length;

  const activeName = useMemo(() => {
    if (!rootNode || activeId === categoryId) return categoryName;
    return findNode([rootNode], activeId)?.name ?? categoryName;
  }, [activeId, rootNode, categoryId, categoryName]);

  const sidebarX = sidebarAnim.interpolate({
    inputRange:  [0, 1],
    outputRange: [-SIDEBAR_W, 0],
  });
  const overlayOp = sidebarAnim.interpolate({
    inputRange:  [0, 1],
    outputRange: [0, 0.38],
  });

  // ── Render ────────────────────────────────────────────────────
  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.background }]}>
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
        <Pressable
          onPress={() => navigation.goBack()}
          style={({ pressed }) => [
            styles.iconBtn,
            { backgroundColor: colors.surface, opacity: pressed ? 0.65 : 1 },
          ]}
        >
          <Ionicons name="arrow-back" size={22} color={colors.text} />
        </Pressable>

        <View style={styles.headerCenter}>
          <View style={styles.headerTitleRow}>
            <BookMarked size={16} color={colors.primary} />
            <Text style={[styles.headerTitle, { color: colors.text }]} numberOfLines={1}>
              {activeName}
            </Text>
          </View>
          {!loadingBooks && (
            <Text style={[styles.headerSub, { color: colors.subText }]}>
              {books.length} {books.length === 1 ? "book" : "books"}
            </Text>
          )}
        </View>

        {hasChildren && (
          <Pressable
            onPress={toggleSidebar}
            style={({ pressed }) => [
              styles.iconBtn,
              {
                backgroundColor: sidebarOpen ? `${colors.primary}18` : colors.surface,
                borderWidth:     sidebarOpen ? 1.5 : 0,
                borderColor:     colors.primary,
                opacity:         pressed ? 0.7 : 1,
              },
            ]}
          >
            <Ionicons
              name={sidebarOpen ? "close" : "filter"}
              size={20}
              color={sidebarOpen ? colors.primary : colors.text}
            />
          </Pressable>
        )}
      </Animated.View>

      {/* ── Body ── */}
      <View style={{ flex: 1 }}>
        {loadingBooks ? (
          <View style={styles.centered}>
            <ActivityIndicator size="large" color={colors.primary} />
          </View>
        ) : books.length === 0 ? (
          <EmptyState colors={colors} />
        ) : (
          <FlatList
            data={books}
            keyExtractor={keyExtractor}
            renderItem={renderBook}
            contentContainerStyle={styles.listContent}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
            removeClippedSubviews
            maxToRenderPerBatch={8}
            windowSize={10}
            initialNumToRender={6}
          />
        )}

        {/* Overlay */}
        {sidebarOpen && (
          <Animated.View
            pointerEvents="auto"
            style={[styles.overlay, { opacity: overlayOp }]}
          >
            <Pressable style={StyleSheet.absoluteFill} onPress={closeSidebar} />
          </Animated.View>
        )}

        {/* Sidebar */}
        {hasChildren && (
          <Animated.View
            pointerEvents={sidebarOpen ? "auto" : "none"}
            style={[
              styles.sidebar,
              {
                width:            SIDEBAR_W,
                backgroundColor:  colors.background,
                borderRightColor: colors.border,
                transform:        [{ translateX: sidebarX }],
              },
            ]}
          >
            <View style={[styles.sidebarHdr, { borderBottomColor: colors.border }]}>
              <Ionicons name="layers-outline" size={18} color={colors.primary} />
              <Text style={[styles.sidebarTitle, { color: colors.text }]}>Categories</Text>
            </View>

            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 48 }}>
              {/* All root row */}
              <Pressable
                onPress={() => handleSelect(categoryId)}
                android_ripple={{ color: `${colors.primary}18` }}
                style={[
                  styles.treeRow,
                  {
                    paddingLeft:     16,
                    backgroundColor: activeId === categoryId ? `${colors.primary}12` : "transparent",
                    borderLeftWidth: activeId === categoryId ? 3 : 0,
                    borderLeftColor: colors.primary,
                  },
                ]}
              >
                <Ionicons
                  name="albums-outline"
                  size={15}
                  color={activeId === categoryId ? colors.primary : colors.subText}
                  style={{ marginRight: 8, opacity: 0.8 }}
                />
                <Text
                  style={[
                    styles.treeLabel,
                    {
                      color:      activeId === categoryId ? colors.primary : colors.text,
                      fontWeight: "700",
                      fontSize:   14,
                      flex:       1,
                    },
                  ]}
                >
                  All in {categoryName}
                </Text>
              </Pressable>

              <View style={[styles.divider, { backgroundColor: colors.border }]} />

              {loadingTree ? (
                <ActivityIndicator size="small" color={colors.primary} style={{ marginTop: 20 }} />
              ) : (
                rootNode?.children?.map((child) => (
                  <TreeItem
                    key={child._id}
                    node={child}
                    depth={0}
                    activeId={activeId}
                    onSelect={handleSelect}
                    colors={colors}
                  />
                ))
              )}
            </ScrollView>
          </Animated.View>
        )}
      </View>

      <AppSnackbar
        visible={snackbar.visible}
        message={snackbar.message}
        type={snackbar.type}
        onDismiss={hideSnackbar}
        screen="CategoryBooks"
      />
    </SafeAreaView>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  safeArea: { flex: 1 },

  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 10,
    gap: 10,
  },
  iconBtn: {
    width: 40, height: 40, borderRadius: 20,
    alignItems: "center", justifyContent: "center",
  },
  headerCenter:   { flex: 1 },
  headerTitleRow: { flexDirection: "row", alignItems: "center", gap: 6 },
  headerTitle:    { fontSize: 18, fontWeight: "700", letterSpacing: -0.3, flex: 1 },
  headerSub:      { fontSize: 12, marginTop: 2, marginLeft: 22 },

  listContent: {
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 110,
    gap: 10,
  },
  centered: { flex: 1, alignItems: "center", justifyContent: "center" },

  emptyWrap: {
    flex: 1, alignItems: "center", justifyContent: "center",
    gap: 12, paddingHorizontal: 32,
  },
  emptyTitle: { fontSize: 18, fontWeight: "700", textAlign: "center" },
  emptySub:   { fontSize: 14, textAlign: "center", lineHeight: 20 },

  bookCard: {
    flexDirection: "row", borderRadius: 14,
    padding: 14, alignItems: "center", borderWidth: 1,
  },
  bookImage:  { width: 78, height: 112, borderRadius: 10 },
  bookInfo:   { flex: 1, marginLeft: 14, gap: 3 },
  bookTitle:  { fontSize: 15, fontWeight: "600" },
  bookAuthor: { fontSize: 12 },
  metaRow:    { flexDirection: "row", alignItems: "center", gap: 6, marginTop: 2 },
  ratingPill: { flexDirection: "row", alignItems: "center", gap: 3 },
  ratingVal:  { fontSize: 12, fontWeight: "700", color: "#F59E0B" },
  ratingCount:{ fontSize: 11 },
  langPill: {
    flexDirection: "row", alignItems: "center", gap: 3,
    borderWidth: 0.8, borderRadius: 8, paddingHorizontal: 6, paddingVertical: 2,
  },
  langText:  { fontSize: 10 },
  priceRow:  { flexDirection: "row", alignItems: "center", gap: 4, marginTop: 4 },
  bookPrice: { fontSize: 15, fontWeight: "700" },
  cardActions: {
    alignItems: "center", justifyContent: "space-between",
    height: 68, paddingLeft: 4,
  },
  heartBtn: {
    width: 36, height: 36,
    alignItems: "center", justifyContent: "center",
  },

  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "#000",
    zIndex: 10,
  },
  sidebar: {
    position: "absolute", top: 0, left: 0, bottom: 0,
    zIndex: 20, borderRightWidth: 1,
    shadowColor: "#000", shadowOffset: { width: 4, height: 0 },
    shadowOpacity: 0.1, shadowRadius: 12, elevation: 12,
  },
  sidebarHdr: {
    flexDirection: "row", alignItems: "center", gap: 8,
    paddingHorizontal: 16, paddingVertical: 14, borderBottomWidth: 1,
  },
  sidebarTitle: { fontSize: 15, fontWeight: "700" },
  divider: { height: 1, marginHorizontal: 12, marginVertical: 4, opacity: 0.4 },

  treeRow: {
    flexDirection: "row", alignItems: "center",
    paddingVertical: 10, paddingRight: 8, minHeight: 44,
  },
  dot:          { marginRight: 8, flexShrink: 0 },
  treeNameArea: { flex: 1, paddingVertical: 2 },
  treeLabel:    { lineHeight: 19 },
  chevronArea: {
    width: 32, height: 32,
    alignItems: "center", justifyContent: "center", flexShrink: 0,
  },
});