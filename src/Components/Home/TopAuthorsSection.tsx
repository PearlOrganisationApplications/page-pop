import React, { useCallback, useEffect, useState } from "react";
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  Image,
  TouchableOpacity,
  ActivityIndicator,
} from "react-native";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withSpring,
  Easing,
} from "react-native-reanimated";
import { useAppTheme } from "../../Constants/Colors/useAppTheme";
import { useThemeStore } from "../../Constants/Context/useThemeStore";
import { get__TopPublisher } from "../../API/EndPoint/TopPublisher";
import { useFocusEffect } from "@react-navigation/native";

const AuthorCard = ({ author, index }: any) => {
  const animatedScale = useSharedValue(1);
  const animatedOpacity = useSharedValue(0);
  const animatedTranslateY = useSharedValue(30);
  const shimmer = useSharedValue(0);

  const colors = useAppTheme();
  const { theme } = useThemeStore();

  useEffect(() => {
    // Staggered entrance animation
    animatedOpacity.value = withTiming(1, {
      duration: 600,
      easing: Easing.out(Easing.cubic),
    } as any);
    animatedTranslateY.value = withTiming(0, {
      duration: 600,
      easing: Easing.out(Easing.cubic),
    } as any);

    // Continuous shimmer effect
    shimmer.value = withTiming(1, {
      duration: 2000,
      easing: Easing.inOut(Easing.ease),
    } as any);
  }, []);

  const cardAnimatedStyle = useAnimatedStyle(() => {
    return {
      opacity: animatedOpacity.value,
      transform: [
        { scale: animatedScale.value },
        { translateY: animatedTranslateY.value },
      ],
    };
  });

  const handlePressIn = () => {
    animatedScale.value = withSpring(0.95, {
      damping: 10,
      stiffness: 100,
    });
  };

  const handlePressOut = () => {
    animatedScale.value = withSpring(1, {
      damping: 10,
      stiffness: 100,
    });
  };

  // Safe image URL with fallback
  const imageUrl = author?.image || "https://cdn-icons-png.flaticon.com/128/17561/17561717.png";
  
  return (
    <Animated.View style={[cardAnimatedStyle, { marginRight: 16 }]}>
      <TouchableOpacity
        onPress={() => console.log("Author pressed:", author?.name || "Unknown")}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        activeOpacity={0.9}
        style={[
          styles.authorCard,
          {
            backgroundColor: colors.surface,
            shadowColor: colors.shadow,
          },
        ]}
      >
        {/* Author Image with Decorative Elements */}
        <View style={styles.imageContainer}>
          <View
            style={[
              styles.imageBorder,
              {
                backgroundColor: colors.lightPrimary,
              },
            ]}
          >
            <Image 
              source={{ uri: imageUrl }} 
              style={styles.authorImage}
              onError={() => console.log("Image failed to load:", imageUrl)}
            />
          </View>

          {/* Badge Icon */}
          <View
            style={[styles.badgeContainer, { backgroundColor: colors.primary }]}
          >
            <Image
              source={require("../../assets/icons/star.png")}
              style={styles.badgeIcon}
            />
          </View>
        </View>

        {/* Author Info */}
        <View style={styles.infoContainer}>
          <Text
            style={[styles.authorName, { color: colors.text }]}
            numberOfLines={1}
          >
            {author?.name || "Unknown Publisher"}
          </Text>
          <Text style={[styles.bookCount, { color: colors.subText }]}>
            {author?.books || "0 Books"}
          </Text>
        </View>
      </TouchableOpacity>
    </Animated.View>
  );
};

export default function TopAuthorsSection({ colors, theme }: any) {
  const [publishers, setPublishers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const transformPublisherData = (data: any) => {
    try {
      // Validate input
      if (!data || !Array.isArray(data)) {
        console.warn("Invalid data format:", data);
        return [];
      }

      return data
        .filter((publisher: any) => {
          return publisher && typeof publisher === "object" && publisher._id;
        })
        .map((publisher: any, index: number) => {
          try {
            return {
              id: publisher?._id || `publisher-${index}`,
              name: publisher?.name || "Unknown Publisher",
              books: "0 Books", // You can update this based on your data structure
              image: publisher?.profilePicture?.url || "https://cdn-icons-png.flaticon.com/128/17561/17561717.png",
            };
          } catch (err) {
            console.error("Error transforming publisher:", err);
            return {
              id: `publisher-${index}`,
              name: "Unknown Publisher",
              books: "0 Books",
              image: "https://cdn-icons-png.flaticon.com/128/17561/17561717.png",
            };
          }
        });
    } catch (err) {
      console.error("Error in transformPublisherData:", err);
      return [];
    }
  };

  const handleTopAuthor = async () => {
    try {
      setLoading(true);
      const res = await get__TopPublisher();
      
      if (res?.data) {
        const transformedData = transformPublisherData(res.data);
        setPublishers(transformedData);
      } else {
        setPublishers([]);
      }
    } catch (error: any) {
      const errDetails =
        error?.response?.data?.message || error?.message || "Unknown error";
      console.error("Error fetching top author:", errDetails);
      setPublishers([]);
    } finally {
      setLoading(false);
    }
  };

  // Top Author API Call
  useFocusEffect(
    useCallback(() => {
      handleTopAuthor();
    }, [])
  );

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Section Header */}
      <View style={styles.header}>
        <View>
          <Text style={[styles.title, { color: colors.text }]}>
            Top Publisher
          </Text>
          <Text style={[styles.subtitle, { color: colors.subText }]}>
            Discover popular writers
          </Text>
        </View>
      </View>

      {/* Loading State */}
      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="small" color={colors.primary} />
        </View>
      ) : publishers.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Text style={[styles.emptyText, { color: colors.subText }]}>
            No publishers available
          </Text>
        </View>
      ) : (
        /* Authors List */
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.scrollViewContent}
        >
          {publishers.map((author, index) => (
            <AuthorCard key={author?.id || `author-${index}`} author={author} index={index} />
          ))}
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingTop: 24,
    paddingBottom: 16,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 16,
    marginBottom: 20,
  },
  title: {
    fontSize: 22,
    fontWeight: "700",
    letterSpacing: -0.5,
    fontFamily: "OpenSans_700Bold",
  },
  subtitle: {
    fontSize: 13,
    marginTop: 2,
    fontFamily: "OpenSans_400Regular",
  },
  scrollViewContent: {
    paddingHorizontal: 16,
    paddingVertical: 4,
  },
  authorCard: {
    width: 140,
    borderRadius: 16,
    padding: 16,
    alignItems: "center",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  imageContainer: {
    position: "relative",
    marginBottom: 12,
  },
  imageBorder: {
    width: 88,
    height: 88,
    borderRadius: 44,
    justifyContent: "center",
    alignItems: "center",
    padding: 4,
  },
  authorImage: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: "#f0f0f0",
  },
  badgeContainer: {
    position: "absolute",
    bottom: -4,
    right: -4,
    width: 28,
    height: 28,
    borderRadius: 14,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 3,
    borderColor: "#fff",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    elevation: 4,
  },
  badgeIcon: {
    width: 14,
    height: 14,
    tintColor: "#fff",
  },
  infoContainer: {
    alignItems: "center",
    marginBottom: 12,
    width: "100%",
  },
  authorName: {
    fontSize: 15,
    fontWeight: "600",
    textAlign: "center",
    fontFamily: "OpenSans_600SemiBold",
    marginBottom: 3,
  },
  bookCount: {
    fontSize: 12,
    textAlign: "center",
    fontFamily: "OpenSans_400Regular",
  },
  loadingContainer: {
    paddingHorizontal: 16,
    paddingVertical: 20,
    alignItems: "center",
  },
  emptyContainer: {
    paddingHorizontal: 16,
    paddingVertical: 20,
    alignItems: "center",
  },
  emptyText: {
    fontSize: 14,
    textAlign: "center",
    fontFamily: "OpenSans_400Regular",
  },
});