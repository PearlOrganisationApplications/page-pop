/**
 * WishlistCard
 * ─────────────────────────────────────────────────────────────
 * Displays a single wishlist book card.
 * - Tapping card → BookDetailsScreen
 * - Tapping heart → removes from wishlist (stopPropagation so
 *   card tap doesn't also fire)
 * - Animated entrance + press scale via Moti
 */

import React, { memo, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
  Image,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { MotiView } from "moti";
import { LinearGradient } from "expo-linear-gradient";
import { LibraryBig } from "lucide-react-native";
import { useNavigation } from "@react-navigation/native";
import COLORS from "../../Constants/Colors/colors";

const { width } = Dimensions.get("window");
const CARD_WIDTH = (width - 42) / 2;

const FALLBACK_IMAGE =
  "https://rhodeislandspe.com/wp-content/uploads/2023/08/vertical-placeholder-image.jpg";

// ─── Types ────────────────────────────────────────────────────────────────────

export interface WishlistBookItem {
  id: string;       // wishlist entry _id — used for removal
  bookId: string;   // actual book _id — used for navigation
  title: string;
  author: string;
  price: number;
  image: string;
  gradient: string[];
}

interface WishlistCardProps {
  book: WishlistBookItem;
  index: number;
  onRemove: (wishlistId: string) => void;
  colors: any;
  theme: string;
}

// ─── Component ────────────────────────────────────────────────────────────────

const WishlistCard = memo(({ book, index, onRemove, colors, theme }: WishlistCardProps) => {
  const [isPressed, setIsPressed] = useState(false);
  const navigation = useNavigation<any>();

  const handleCardPress = () => {
    if (book.bookId) {
      navigation.navigate("BookDetailsScreen", { bookId: book.bookId });
    }
  };

  const handleRemovePress = (e: any) => {
    e.stopPropagation(); // prevent card navigation from firing
    onRemove(book.id);   // book.id = wishlist entry _id
  };

  return (
    <MotiView
      from={{ opacity: 0, translateY: 40, scale: 0.92 }}
      animate={{ opacity: 1, translateY: 0, scale: 1 }}
      transition={{
        type: "spring",
        delay: index * 80,
        damping: 16,
        stiffness: 120,
      }}
      style={styles.wrapper}
    >
      <TouchableOpacity
        activeOpacity={1}
        onPress={handleCardPress}
        onPressIn={() => setIsPressed(true)}
        onPressOut={() => setIsPressed(false)}
      >
        <MotiView
          animate={{ scale: isPressed ? 0.96 : 1 }}
          transition={{ type: "spring", damping: 18, stiffness: 320 }}
        >
          <LinearGradient
            colors={book.gradient as [string, string]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.card}
          >
            {/* ── Badge ── */}
            <View
              style={[
                styles.badge,
                {
                  backgroundColor:
                    theme === "Dark"
                      ? "rgba(17,17,17,0.45)"
                      : "rgba(255,255,255,0.88)",
                },
              ]}
            >
              <LibraryBig size={12} color={COLORS.red} />
            </View>

            {/* ── Cover image ── */}
            <MotiView
              from={{ scale: 0.82, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{
                type: "spring",
                delay: index * 80 + 120,
                damping: 14,
              }}
              style={styles.imageWrap}
            >
              <Image
                source={{ uri: book.image || FALLBACK_IMAGE }}
                style={styles.image}
                resizeMode="cover"
              />
            </MotiView>

            {/* ── Info ── */}
            <View style={styles.info}>
              <Text style={styles.title} numberOfLines={1}>
                {book.title}
              </Text>
              <Text style={styles.author} numberOfLines={1}>
                {book.author}
              </Text>

              {/* ── Price + remove heart ── */}
              <View
                style={[
                  styles.priceRow,
                  {
                    backgroundColor:
                      theme === "Dark"
                        ? "rgba(37,37,37,0.45)"
                        : "rgba(255,255,255,0.7)",
                  },
                ]}
              >
                <Text style={[styles.price, { color: colors.text }]}>
                  ₹{book.price}
                </Text>

                <TouchableOpacity
                  style={styles.heartBtn}
                  onPress={handleRemovePress}
                  hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                >
                  <MotiView
                    from={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{
                      type: "spring",
                      delay: index * 80 + 180,
                    }}
                  >
                    <Ionicons name="heart" size={18} color={COLORS.red} />
                  </MotiView>
                </TouchableOpacity>
              </View>
            </View>
          </LinearGradient>
        </MotiView>
      </TouchableOpacity>
    </MotiView>
  );
});

export { WishlistCard };

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  wrapper: {
    width: CARD_WIDTH,
    marginBottom: 16,
  },
  card: {
    width: CARD_WIDTH,
    borderRadius: 20,
    padding: 12,
    minHeight: 240,
  },

  // Badge
  badge: {
    position: "absolute",
    top: 10,
    right: 10,
    width: 30,
    height: 30,
    borderRadius: 15,
    alignItems: "center",
    justifyContent: "center",
    zIndex: 1,
  },

  // Cover
  imageWrap: {
    width: "100%",
    height: 140,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 24,
  },
  image: {
    width: "70%",
    height: "100%",
    borderRadius: 8,
    elevation: 6,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
  },

  // Info
  info: {
    marginTop: 12,
  },
  title: {
    fontSize: 13,
    fontWeight: "700",
    color: "#111",
    textAlign: "center",
    marginBottom: 2,
  },
  author: {
    fontSize: 11,
    color: "#666",
    textAlign: "center",
    marginBottom: 8,
  },

  // Price row
  priceRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderRadius: 20,
  },
  price: {
    fontSize: 15,
    fontWeight: "700",
  },
  heartBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: "#fff",
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 2,
  },
});