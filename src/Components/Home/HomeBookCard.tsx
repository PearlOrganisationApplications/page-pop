/**
 * HomeBookCard — shared card used by Genre, DigitalLibrary, TopPicks sections.
 * Exact same design as SearchScreen / CategoryBooksScreen card:
 *   cover image | title, author, rating, price | heart + chevron
 * Full card is pressable → BookDetailsScreen
 */

import React, { memo, useRef, useEffect } from "react";
import {
  View,
  Text,
  Image,
  StyleSheet,
  Pressable,
  Animated,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { Star, Tag } from "lucide-react-native";

const FALLBACK =
  "https://rhodeislandspe.com/wp-content/uploads/2023/08/vertical-placeholder-image.jpg";

// ─── HeartButton — no local state, purely from isWishlisted prop ─────────────

export const HeartButton = memo(
  ({
    bookId,
    isWishlisted,
    onToggle,
  }: {
    bookId: string;
    isWishlisted: boolean;
    onToggle: (id: string) => void;
  }) => {
    const scale = useRef(new Animated.Value(1)).current;
    const prevRef = useRef(isWishlisted);

    useEffect(() => {
      if (prevRef.current === isWishlisted) return;
      prevRef.current = isWishlisted;
      Animated.sequence([
        Animated.spring(scale, {
          toValue: 1.45,
          useNativeDriver: true,
          speed: 50,
          bounciness: 14,
        }),
        Animated.spring(scale, {
          toValue: 1,
          useNativeDriver: true,
          speed: 30,
          bounciness: 6,
        }),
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
  }
);

// ─── HomeBookCard ─────────────────────────────────────────────────────────────

export interface HomeBook {
  id: string;
  title: string;
  author: string;
  image: string;
  rating: number;
  reviewCount: number;
  price: number | string;
}

const HomeBookCard = memo(
  ({
    item,
    colors,
    onPress,
    isWishlisted,
    onToggleWishlist,
  }: {
    item: HomeBook;
    colors: any;
    onPress: () => void;
    isWishlisted: boolean;
    onToggleWishlist: (id: string) => void;
  }) => (
    <Pressable
      onPress={onPress}
      android_ripple={{ color: `${colors.primary}12` }}
      style={({ pressed }) => [
        styles.card,
        {
          backgroundColor: colors.surface,
          borderColor: colors.border,
          transform: [{ scale: pressed ? 0.987 : 1 }],
        },
      ]}
    >
      {/* Cover */}
      <Image
        source={{ uri: item.image || FALLBACK }}
        style={styles.cover}
        defaultSource={{ uri: FALLBACK }}
      />

      {/* Info */}
      <View style={styles.info}>
        <Text
          style={[styles.title, { color: colors.text }]}
          numberOfLines={2}
        >
          {item.title}
        </Text>
        <Text
          style={[styles.author, { color: colors.subText }]}
          numberOfLines={1}
        >
          {item.author}
        </Text>

        {/* Rating */}
        <View style={styles.metaRow}>
          <Star size={11} color="#F59E0B" fill="#F59E0B" />
          <Text style={styles.ratingVal}>
            {typeof item.rating === "number"
              ? item.rating.toFixed(1)
              : "—"}
          </Text>
          {item.reviewCount > 0 && (
            <Text style={[styles.ratingCount, { color: colors.subText }]}>
              ({item.reviewCount})
            </Text>
          )}
        </View>

        {/* Price */}
        <View style={styles.priceRow}>
          <Tag size={11} color={colors.primary} />
          <Text style={[styles.price, { color: colors.primary }]}>
            {item.price !== "N/A" && item.price !== 0
              ? `₹ ${item.price}`
              : "Free"}
          </Text>
        </View>
      </View>

      {/* Actions */}
      <View style={styles.actions}>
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
  ),
  (prev, next) =>
    prev.item.id === next.item.id &&
    prev.isWishlisted === next.isWishlisted &&
    prev.colors === next.colors
);

export default HomeBookCard;

// ─── Styles ───────────────────────────────────────────────────────────────────

export const cardStyles = StyleSheet.create({
  card: {
    flexDirection: "row",
    borderRadius: 14,
    padding: 12,
    alignItems: "center",
    borderWidth: 1,
  },
  cover: { width: 72, height: 104, borderRadius: 10 },
  info: { flex: 1, marginLeft: 12, gap: 3 },
  title: { fontSize: 14, fontWeight: "600" },
  author: { fontSize: 12 },
  metaRow: { flexDirection: "row", alignItems: "center", gap: 3 },
  ratingVal: { fontSize: 12, fontWeight: "700", color: "#F59E0B" },
  ratingCount: { fontSize: 11 },
  priceRow: { flexDirection: "row", alignItems: "center", gap: 4, marginTop: 2 },
  price: { fontSize: 13, fontWeight: "700" },
  actions: {
    alignItems: "center",
    justifyContent: "space-between",
    height: 60,
    paddingLeft: 4,
  },
});

const styles = StyleSheet.create({
  card: {
    flexDirection: "row",
    borderRadius: 14,
    padding: 12,
    alignItems: "center",
    borderWidth: 1,
  },
  cover: { width: 72, height: 104, borderRadius: 10 },
  info: { flex: 1, marginLeft: 12, gap: 3 },
  title: { fontSize: 14, fontWeight: "600" },
  author: { fontSize: 12 },
  metaRow: { flexDirection: "row", alignItems: "center", gap: 3 },
  ratingVal: { fontSize: 12, fontWeight: "700", color: "#F59E0B" },
  ratingCount: { fontSize: 11 },
  priceRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    marginTop: 2,
  },
  price: { fontSize: 13, fontWeight: "700" },
  actions: {
    alignItems: "center",
    justifyContent: "space-between",
    height: 60,
    paddingLeft: 4,
  },
});
