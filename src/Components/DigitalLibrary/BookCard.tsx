interface BookCardItemProps {
  id: string;
  title: string;
  author: string;
  image?: string;
  price: number;
  description?: string;
  rating?: number;
  reviews?: number;
  soldCount?: number;
  totalStock?: number;
  originalPrice?: number;
}

interface BookCardsProps {
  item: BookCardItemProps;
  index: number;
  isFavorite: boolean;
  toggleFavorite: (id: string) => void;
  colors: any;
  theme: any;
}

const getSafeImageUrl = (imageUrl?: string): string => {
  const fallbackImage =
    "https://via.placeholder.com/110x160/5630B2/FFFFFF?text=No+Cover";

  if (!imageUrl || typeof imageUrl !== "string") {
    return fallbackImage;
  }

  const trimmedUrl = imageUrl.trim();

  // Check if it's a valid URL
  if (trimmedUrl.length === 0) {
    return fallbackImage;
  }

  // Basic URL validation
  if (!trimmedUrl.startsWith("http://") && !trimmedUrl.startsWith("https://")) {
    return fallbackImage;
  }

  return trimmedUrl;
};

const safeNumber = (value?: number, fallback: number = 0): number => {
  if (typeof value !== "number" || isNaN(value)) {
    return fallback;
  }
  return value;
};

const truncateText = (text: string, maxLength: number): string => {
  if (text.length <= maxLength) return text;
  return text.substring(0, maxLength).trim() + "...";
};

import React from "react";
import { View, Text, StyleSheet, Image, TouchableOpacity } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  FadeInUp,
  FadeInRight,
  Layout,
} from "react-native-reanimated";
import { MotiView, MotiText } from "moti";
import { useNavigation } from "@react-navigation/native";
import { LibraryBig, MoveRight } from "lucide-react-native";

const AnimatedTouchable = Animated.createAnimatedComponent(TouchableOpacity);

export default function BookCards({
  item,
  index,
  isFavorite,
  toggleFavorite,
  colors,
  theme,
}: BookCardsProps) {
  const favoriteScale = useSharedValue(1);
  const addScale = useSharedValue(1);
  const navigation = useNavigation();

  const handleFavoritePress = () => {
    favoriteScale.value = withSpring(1.5, {}, () => {
      favoriteScale.value = withSpring(1);
    });
    toggleFavorite(item.id);
  };

  const ViewBook = () => {
    addScale.value = withSpring(0.9, {}, () => {
      addScale.value = withSpring(1);
    });

    (navigation as any).navigate("BookDetailsScreen", { bookId: item.id });
  };

  const favoriteAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: favoriteScale.value }],
  }));

  const addAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: addScale.value }],
  }));

  // Safe values with fallbacks
  const imageUrl = getSafeImageUrl(item.image);
  const rating = safeNumber(item.rating, 4.5);
  const price = safeNumber(item.price, 0);
  const reviews = safeNumber(item.reviews, 0);
  const soldCount = safeNumber(item.soldCount, 0);
  const totalStock = safeNumber(item.totalStock, 100);
  const progressPercentage =
    totalStock > 0 ? (soldCount / totalStock) * 100 : 0;

  // Safe text values
  const safeTitle = item.title || "Untitled Book";
  const safeAuthor = item.author || "Unknown Author";

  return (
    <Animated.View
      entering={FadeInUp.delay(index * 120)
        .springify()
        .damping(12)}
      layout={Layout.springify()}
      style={styles.cardWrapper}
    >
      <View
        style={[
          styles.bookCard,
          { backgroundColor: colors.card, borderColor: colors.border },
        ]}
      >
        {/* Left Image Section */}
        <MotiView
          from={{ rotateY: "90deg", opacity: 0 }}
          animate={{ rotateY: "0deg", opacity: 1 }}
          transition={{ type: "spring", delay: index * 120 }}
          style={styles.imageSection}
        >
          <Image
            source={{ uri: imageUrl }}
            style={styles.cover_image}
            defaultSource={require("../../assets/images/no-image.png")}
            onError={(error) => {
              console.warn("Image load error:", error.nativeEvent.error);
            }}
          />
          {/* <View
            style={[styles.ratingBadge, { backgroundColor: colors.surface }]}
          >
            <Ionicons name="star" size={14} color={colors.secondary} />
            <Text style={[styles.ratingText, { color: colors.text }]}>
              {rating.toFixed(1)}
            </Text>
          </View> */}

          <View
            style={[
              styles.ratingBadge,
              {
                backgroundColor:
                  theme === "Dark" ? "#1111114c" : "rgba(255, 255, 255, 0.89)",
              },
            ]}
          >
            <LibraryBig size={15} color={colors.secondary} />
          </View>
        </MotiView>

        {/* Right Details Section */}
        <View style={styles.detailsSection}>
          {/* Favorite Button */}
          <AnimatedTouchable
            style={[
              styles.wishlistButton,
              favoriteAnimatedStyle,
              { backgroundColor: colors.surface },
            ]}
            onPress={handleFavoritePress}
            activeOpacity={0.7}
          >
            <Ionicons
              name={isFavorite ? "heart" : "heart-outline"}
              size={24}
              color={isFavorite ? colors.red : colors.subText}
            />
          </AnimatedTouchable>

          {/* Text Content */}
          <View style={styles.textContainer}>
            <MotiText
              style={[styles.authorText, { color: colors.subText }]}
              numberOfLines={1}
            >
              By {truncateText(safeAuthor, 25)}
            </MotiText>
            <MotiText
              style={[styles.titleText, { color: colors.text }]}
              numberOfLines={2}
            >
              {safeTitle}
            </MotiText>
            {/* Price Row */}
            <MotiView style={styles.priceRow}>
              <Text style={[styles.priceText, { color: colors.text }]}>
                ₹{price.toFixed(2)}
              </Text>
              {item.originalPrice && item.originalPrice > price && (
                <Text style={[styles.originalPrice, { color: colors.subText }]}>
                  ₹{item.originalPrice.toFixed(2)}
                </Text>
              )}
            </MotiView>
            {/* Reviews Row */}
            <MotiView style={styles.reviewRow}>
              {/* <Ionicons name="star" size={14} color={colors.secondary} />
              <Text style={[styles.reviewText, { color: colors.text }]}>
                {rating.toFixed(1)}
              </Text>
              <Text style={[styles.reviewCount, { color: colors.subText }]}>
                ({reviews} {reviews === 1 ? "Review" : "Reviews"})
              </Text> */}

            </MotiView>

            {/* Stock Progress Bar */}
            {/* {totalStock > 0 && (
              <MotiView style={styles.soldContainer}>
                <Text style={[styles.soldText, { color: colors.subText }]}>
                  Sold: {soldCount}/{totalStock}
                </Text>
                <View
                  style={[
                    styles.progressBar,
                    { backgroundColor: colors.surfaceVariant },
                  ]}
                >
                  <Animated.View
                    entering={FadeInRight.springify()}
                    style={[
                      styles.progressFill,
                      {
                        width: `${Math.min(progressPercentage, 100)}%`,
                        backgroundColor: colors.secondary,
                      },
                    ]}
                  />
                </View>
              </MotiView>
            )} */}

          </View>

          {/* Add to Cart Button */}
          <AnimatedTouchable
            onPress={ViewBook}
            style={[
              styles.addButton,
              addAnimatedStyle,
              { backgroundColor: colors.primary },
            ]}
            activeOpacity={0.8}
          >
            <Text style={styles.addButtonText}>View Details</Text>
            <MoveRight size={18} color="#FFF" />
          </AnimatedTouchable>
        </View>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  cardWrapper: {
    width: "100%",
  },
  bookCard: {
    flexDirection: "row",
    borderWidth: 1.5,
    borderRadius: 16,
    padding: 16,
    gap: 16,
  },
  imageSection: {
    position: "relative",
    width: 110,
    height: 160,
    borderRadius: 12,
    overflow: "hidden",
    backgroundColor: "#F9FAFB",
  },
  cover_image: {
    width: "100%",
    height: "100%",
    resizeMode: "cover",
  },
  ratingBadge: {
    position: "absolute",
    top: 8,
    left: 8,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    gap: 3,
  },
  ratingText: {
    fontSize: 12,
    fontWeight: "700",
  },
  detailsSection: {
    flex: 1,
    justifyContent: "space-between",
  },
  wishlistButton: {
    position: "absolute",
    top: 0,
    right: 0,
    width: 40,
    height: 40,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 20,
    zIndex: 10,
  },
  textContainer: {
    flex: 1,
    paddingRight: 40,
    gap: 4,
  },
  authorText: {
    fontSize: 11,
    fontWeight: "600",
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  titleText: {
    fontSize: 16,
    fontWeight: "700",
    marginBottom: 4,
  },
  priceRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginVertical: 4,
  },
  priceText: {
    fontSize: 18,
    fontWeight: "800",
  },
  originalPrice: {
    fontSize: 14,
    fontWeight: "500",
    textDecorationLine: "line-through",
  },
  reviewRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    marginBottom: 8,
  },
  reviewText: {
    fontSize: 13,
    fontWeight: "700",
  },
  reviewCount: {
    fontSize: 12,
  },
  soldContainer: {
    marginBottom: 12,
  },
  soldText: {
    fontSize: 11,
    marginBottom: 6,
  },
  progressBar: {
    width: "100%",
    height: 5,
    borderRadius: 3,
    overflow: "hidden",
  },
  progressFill: {
    height: "100%",
    borderRadius: 3,
  },
  addButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 12,
    gap: 8,
  },
  addButtonText: {
    color: "#FFF",
    fontSize: 14,
    fontWeight: "700",
  },
});
