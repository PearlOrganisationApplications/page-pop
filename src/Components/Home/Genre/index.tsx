/**
 * Genre — Home screen "Top Categories"
 *
 * Category cards are the exact same dimensions as HomeBookCard:
 *   full width (width - 32), flexDirection row, same padding/radius.
 * 
 * Layout inside card:
 *   [icon circle]  |  category name + description + "Browse →" chip
 *
 * Scrolls horizontally, snaps one card at a time.
 * Max 5 categories. Dot indicators below.
 * Header identical to DigitalBooksSection.
 */

import React, {
  memo,
  useCallback,
  useRef,
  useState,
  useMemo,
} from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  Pressable,
  Animated,
  Dimensions,
  Image,
} from "react-native";
import { useNavigation } from "@react-navigation/native";
import { Ionicons } from "@expo/vector-icons";
import {
  BookOpen,
  Rocket,
  Heart,
  FlaskConical,
  Landmark,
  Leaf,
  Cpu,
  Globe,
  Brush,
  Baby,
  Scale,
  Dumbbell,
  ChefHat,
  Ghost,
  Compass,
  Sparkles,
  GraduationCap,
  BookMarked,
  Layers,
  ArrowRight,
} from "lucide-react-native";

const { width } = Dimensions.get("window");

// ── Card fills full screen width, no peeking, no gaps ────────────────────────
const H_PADDING  = 16;   // padding inside the card itself
const CARD_WIDTH = width;
const SNAP       = width;

// ─── Palette — 5 soft pastel sets ────────────────────────────────────────────

const PALETTE = [
  { bg: "#E8F4FD", tint: "#1565C0", circleBg: "#BBDEFB" },
  { bg: "#FFF3E0", tint: "#BF360C", circleBg: "#FFCCBC" },
  { bg: "#F3E5F5", tint: "#6A1B9A", circleBg: "#E1BEE7" },
  { bg: "#E8F5E9", tint: "#1B5E20", circleBg: "#C8E6C9" },
  { bg: "#FCE4EC", tint: "#880E4F", circleBg: "#F8BBD0" },
];

// ─── Icon map ─────────────────────────────────────────────────────────────────

const ICON_MAP: { kw: string[]; Icon: any }[] = [
  { kw: ["sci", "tech", "cpu", "ai", "digital"], Icon: Cpu },
  { kw: ["fantasy", "magic", "myth"],             Icon: Sparkles },
  { kw: ["romance", "love", "heart"],             Icon: Heart },
  { kw: ["history", "historical"],                Icon: Landmark },
  { kw: ["nature", "environment", "eco"],         Icon: Leaf },
  { kw: ["globe", "travel", "world"],             Icon: Globe },
  { kw: ["art", "design", "paint"],              Icon: Brush },
  { kw: ["child", "kid", "baby", "junior"],       Icon: Baby },
  { kw: ["law", "legal", "justice"],              Icon: Scale },
  { kw: ["sport", "fitness", "health", "gym"],    Icon: Dumbbell },
  { kw: ["cook", "food", "recipe", "chef"],       Icon: ChefHat },
  { kw: ["horror", "ghost", "thriller"],          Icon: Ghost },
  { kw: ["adventure", "explore", "quest"],        Icon: Compass },
  { kw: ["rocket", "space", "astro"],             Icon: Rocket },
  { kw: ["flask", "chem", "biology", "lab"],      Icon: FlaskConical },
  { kw: ["education", "learn", "school"],         Icon: GraduationCap },
  { kw: ["fiction", "novel", "story"],            Icon: BookMarked },
];

const getIcon = (name: string) => {
  const lower = name.toLowerCase();
  for (const { kw, Icon } of ICON_MAP) {
    if (kw.some((k) => lower.includes(k))) return Icon;
  }
  return BookOpen;
};

// ─── SectionHeader — identical to DigitalBooksSection ────────────────────────

const SectionHeader = memo(({ onViewAll, colors }: { onViewAll: () => void; colors: any }) => (
  <View style={styles.header}>
    <View style={styles.headerLeft}>
      <View style={[styles.headerIconWrap, { backgroundColor: `${colors.primary}14` }]}>
        <Layers size={18} color={colors.primary} strokeWidth={1.8} />
      </View>
      <View>
        <Text style={[styles.headerTitle, { color: colors.text }]}>
          Top Categories
        </Text>
        <Text style={[styles.headerSub, { color: colors.subText }]}>
          Jump into a genre
        </Text>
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

// ─── CategoryCard — same outer dimensions as HomeBookCard ────────────────────

const CategoryCard = memo(({
  item,
  index,
  colors,
  onPress,
}: {
  item: any;
  index: number;
  colors: any;
  onPress: (item: any) => void;
}) => {
  const name: string    = item?.name ?? "Category";
  const desc: string    = item?.description ?? "Explore books in this category";
  const remoteIcon: string | undefined = item?.icon;
  const { bg, tint, circleBg } = PALETTE[index % PALETTE.length];
  const LucideIcon = useMemo(() => getIcon(name), [name]);

  const scale = useRef(new Animated.Value(1)).current;

  const onPressIn  = () => Animated.spring(scale, { toValue: 0.97, speed: 50, bounciness: 4, useNativeDriver: true }).start();
  const onPressOut = () => Animated.spring(scale, { toValue: 1,    speed: 40, bounciness: 4, useNativeDriver: true }).start();

  return (
    <Pressable
      onPress={() => onPress(item)}
      onPressIn={onPressIn}
      onPressOut={onPressOut}
      android_ripple={{ color: `${tint}18` }}
    >
      <Animated.View
        style={[
          styles.card,
          {
            backgroundColor: bg,
            borderColor: circleBg,
            transform: [{ scale }],
          },
        ]}
      >
        {/* Left: icon circle — same width/height ratio as HomeBookCard cover (72×104 → use 72×72 circle) */}
        <View style={[styles.iconCircle, { backgroundColor: circleBg }]}>
          {remoteIcon ? (
            <Image
              source={{ uri: remoteIcon }}
              style={styles.remoteIcon}
              resizeMode="contain"
            />
          ) : (
            <LucideIcon size={34} color={tint} strokeWidth={1.6} />
          )}
        </View>

        {/* Right: info — same flex:1 + marginLeft as HomeBookCard info */}
        <View style={styles.cardInfo}>
          <Text style={[styles.cardName, { color: tint }]} numberOfLines={1}>
            {name}
          </Text>
          <Text
            style={[styles.cardDesc, { color: `${tint}BB` }]}
            numberOfLines={2}
          >
            {desc.replace(/<[^>]*>/g, "").trim() || "Explore books in this category"}
          </Text>

          {/* Browse chip */}
          <View style={styles.browseRow}>
            <View style={[styles.browseChip, { backgroundColor: tint }]}>
              <Text style={styles.browseText}>Browse</Text>
              <ArrowRight size={11} color="#fff" strokeWidth={2.5} />
            </View>
          </View>
        </View>

        {/* Ghost icon watermark top-right */}
        <View style={styles.ghost} pointerEvents="none">
          <LucideIcon size={90} color={tint} strokeWidth={0.8} />
        </View>
      </Animated.View>
    </Pressable>
  );
});

// ─── Dot indicators ───────────────────────────────────────────────────────────

const Dots = memo(({ count, activeIndex, colors }: { count: number; activeIndex: number; colors: any }) => (
  <View style={styles.dotsRow}>
    {Array.from({ length: count }).map((_, i) => (
      <View
        key={i}
        style={[
          styles.dot,
          {
            width: i === activeIndex ? 20 : 7,
            backgroundColor: i === activeIndex ? colors.primary : `${colors.primary}30`,
          },
        ]}
      />
    ))}
  </View>
));

// ─── Genre ────────────────────────────────────────────────────────────────────

function Genre({ categories, colors, theme }: any) {
  const navigation    = useNavigation<any>();
  const flatListRef   = useRef<FlatList>(null);
  const [activeIndex, setActiveIndex] = useState(0);

  const items: any[] = Array.isArray(categories) ? categories.slice(0, 5) : [];

  const handlePress = useCallback((item: any) => {
    const name = item?.name ?? "Category";
    const id   = item?._id;
    if (!id) { navigation.navigate("CategoriesTab"); return; }
    navigation.navigate("CategoryBooksScreen", { title: name, categoryId: id });
  }, [navigation]);

  const handleViewAll = useCallback(() => navigation.navigate("CategoriesTab"), [navigation]);

  const onMomentumScrollEnd = useCallback((e: any) => {
    const idx = Math.round(e.nativeEvent.contentOffset.x / width);
    setActiveIndex(Math.min(Math.max(idx, 0), items.length - 1));
  }, [items.length]);

  const renderItem = useCallback(
    ({ item, index }: any) => (
      <View style={styles.itemWrap}>
        <CategoryCard item={item} index={index} colors={colors} onPress={handlePress} />
      </View>
    ),
    [colors, handlePress]
  );

  const keyExtractor = useCallback((item: any, i: number) => item?._id ?? `cat-${i}`, []);

  const getItemLayout = useCallback(
    (_: any, index: number) => ({ length: width, offset: width * index, index }),
    []
  );

  if (items.length === 0) return null;

  return (
    <View style={styles.container}>
      <SectionHeader onViewAll={handleViewAll} colors={colors} />

      <View style={{ width, overflow: "hidden" }}>
        <FlatList
          ref={flatListRef}
          data={items}
          renderItem={renderItem}
          keyExtractor={keyExtractor}
          getItemLayout={getItemLayout}
          horizontal
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          decelerationRate="fast"
          onMomentumScrollEnd={onMomentumScrollEnd}
          scrollEventThrottle={16}
          removeClippedSubviews
          initialNumToRender={2}
          maxToRenderPerBatch={2}
          windowSize={3}
        />
      </View>

      <Dots count={items.length} activeIndex={activeIndex} colors={colors} />
    </View>
  );
}

export default memo(Genre);

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  container: {
    paddingTop: 28,
    paddingBottom: 8,
  },

  // ── Header (matches DigitalBooksSection exactly) ──────────────────────────
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    marginBottom: 14,
  },
  headerLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  headerIconWrap: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  headerTitle: {
    fontSize: 17,
    fontWeight: "700",
    letterSpacing: -0.2,
  },
  headerSub: {
    fontSize: 11,
    marginTop: 1,
  },
  viewAllBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingVertical: 7,
    paddingHorizontal: 13,
    borderRadius: 20,
  },
  viewAllText: {
    fontSize: 12,
    fontWeight: "700",
    color: "#fff",
  },

  // ── FlatList item wrapper — full screen width, zero gap ─────────────────
  itemWrap: {
    width: CARD_WIDTH,
  },

  // ── Card — same shape as HomeBookCard, horizontal padding built in ──────
  card: {
    flexDirection: "row",
    borderRadius: 14,
    padding: 12,
    marginHorizontal: 16,   // keeps card from touching screen edges
    alignItems: "center",
    borderWidth: 1,
    overflow: "hidden",
    position: "relative",
  },

  // Icon circle — same width as HomeBookCard cover (72px), taller to fill card
  iconCircle: {
    width: 72,
    height: 72,
    borderRadius: 36,
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },
  remoteIcon: {
    width: 40,
    height: 40,
  },

  // Info — same flex:1 + marginLeft as HomeBookCard info
  cardInfo: {
    flex: 1,
    marginLeft: 12,
    gap: 5,
  },
  cardName: {
    fontSize: 16,
    fontWeight: "700",
    letterSpacing: -0.2,
  },
  cardDesc: {
    fontSize: 12,
    lineHeight: 17,
  },
  browseRow: {
    flexDirection: "row",
    marginTop: 6,
  },
  browseChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingVertical: 5,
    paddingHorizontal: 12,
    borderRadius: 20,
  },
  browseText: {
    fontSize: 11,
    fontWeight: "700",
    color: "#fff",
  },

  // Ghost watermark
  ghost: {
    position: "absolute",
    right: -16,
    top: -10,
    opacity: 0.06,
  },

  // Dots
  dotsRow: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 5,
    marginTop: 14,
  },
  dot: {
    height: 7,
    borderRadius: 4,
  },
});