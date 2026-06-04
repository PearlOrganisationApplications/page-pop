fallback no image -  https://rhodeislandspe.com/wp-content/uploads/2023/08/vertical-placeholder-image.jpg
profile image fallback - "https://cdn-icons-png.flaticon.com/128/4322/4322991.png"





// MyBooks.tsx
import React from "react";
import {  StyleSheet, StatusBar, Platform } from "react-native";
import DocumentViewer from "../../Components/MyBooks/DocumentViewer";
import { SafeAreaView } from "react-native-safe-area-context";

export default function MyBooks() {
   const bookFiles = {
    pdf: {
      fileUrl: {
        secure_url: null,
        public_id: "documents/0dd343e0-d1c2-42ac-9eb5-c74d127d2dae-Vue_JS_Optimization_Explanation.pdf"
      },
      isbn: "Maiores quam nisi es"
    },
    epub: {
      fileUrl: {
        secure_url: null,
        public_id: "documents/b06e4943-4a90-40dd-8c7e-9e7fc02796d5-Around the World in 28 Languages (1).epub"
      },
      isbn: "Alias molestiae quia"
    }
  };

  const filePath = bookFiles.pdf?.fileUrl?.public_id || bookFiles.epub?.fileUrl?.public_id;

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar
        translucent
        backgroundColor="transparent"
        barStyle="light-content"
      />
      <DocumentViewer filePath={filePath} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#2e2d2d", 
    paddingTop: Platform.OS === "android" ? StatusBar.currentHeight : 0,
  },
});













<!-- My Library Code  -->


// MyBooks.tsx
import React, { useState, useCallback, useRef, useEffect, memo } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
  FlatList,
  Platform,
  Image,
  Animated,
  Easing,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useAppTheme } from "../../Constants/Colors/useAppTheme";
import { ArrowLeft, Languages,ClockPlus, Star  } from "lucide-react-native";

const { width } = Dimensions.get("window");

const dummyBooks = [
  {
    id: 1,
    title: "Thanks a lot, Universe",
    author: "Chad Lucas",
    rating: 4.5,
    duration: "45 min",
    cover:
      "https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=400&h=600&fit=crop",
    color: "#4ECDC4",
  },
  {
    id: 2,
    title: "Before the ruins",
    author: "Victoria Gosling",
    rating: 4.8,
    duration: "32 min",
    cover:
      "https://images.unsplash.com/photo-1543002588-bfa74002ed7e?w=400&h=600&fit=crop",
    color: "#8B5CF6",
  },
  {
    id: 3,
    title: "We could be heroes",
    author: "Mike Finnegan",
    rating: 4.2,
    duration: "25 min",
    cover:
      "https://images.unsplash.com/photo-1532012197267-da84d127e765?w=400&h=600&fit=crop",
    color: "#F59E0B",
  },
  {
    id: 4,
    title: "The spider dance",
    author: "Nick Setchfield",
    rating: 4.3,
    duration: "44 min",
    cover:
      "https://images.unsplash.com/photo-1512820790803-83ca734da794?w=400&h=600&fit=crop",
    color: "#AA96DA",
  },
  {
    id: 5,
    title: "Midnight library",
    author: "Matt Haig",
    rating: 4.7,
    duration: "38 min",
    cover:
      "https://images.unsplash.com/photo-1481627834876-b7833e8f5570?w=400&h=600&fit=crop",
    color: "#FFD93D",
  },
  {
    id: 6,
    title: "The silent patient",
    author: "Alex Michaelides",
    rating: 4.6,
    duration: "52 min",
    cover:
      "https://images.unsplash.com/photo-1589829085413-56de8ae18c73?w=400&h=600&fit=crop",
    color: "#6BCB77",
  },
];

interface BookCardProps {
  book: typeof dummyBooks[0];
  index: number;
}

const BookCard: React.FC<BookCardProps> = memo(({ book, index }) => {
  const [pressed, setPressed] = useState(false);
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const colors = useAppTheme();

  useEffect(() => {
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 350,
      delay: index * 70,
      useNativeDriver: true,
      easing: Easing.out(Easing.ease),
    }).start();
  }, []);

  const handlePressIn = () => setPressed(true);
  const handlePressOut = () => setPressed(false);

  return (
    <Animated.View
      style={[
        styles.cardContainer,
        {
          opacity: fadeAnim,
          transform: [
            {
              translateY: fadeAnim.interpolate({
                inputRange: [0, 1],
                outputRange: [20, 0],
              }),
            },
          ],
        },
      ]}
    >
      <TouchableOpacity
        activeOpacity={0.9}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        style={styles.card}
      >
        <Animated.View
          style={[
            styles.cardInner,
            {
              transform: [{ scale: pressed ? 0.98 : 1 }],
              backgroundColor: colors.card,
              shadowColor: colors.shadow,
            },
          ]}
        >
          <View style={[styles.coverContainer, { backgroundColor: book.color }]}>
            <Image
              source={{ uri: book.cover, cache: "force-cache" }}
              style={styles.cover}
              resizeMode="cover"
            />
          </View>

          <View style={styles.detailsContainer}>
            <Text style={[styles.title, { color: colors.text }]} numberOfLines={2}>
              {book.title}
            </Text>
            <Text style={[styles.author, { color: colors.subText }]} numberOfLines={1}>
              by {book.author}
            </Text>

            <View style={styles.ratingContainer}>
              <Star size={16} color={colors.secondary} />
              <Text style={[styles.rating, { color: colors.secondary }]}>
                {book.rating}
              </Text>
            </View>

            <View style={styles.infoRow}>
              <View
                style={[
                  styles.language,
                  { backgroundColor: colors.surfaceVariant },
                ]}
              >
                <Languages size={12} color={colors.subText  } />
                <Text style={[styles.languageText, { color: colors.text }]}>
                  English
                </Text>
              </View>
              <View
                style={[
                  styles.durationTag,
                  { backgroundColor: colors.surfaceVariant },
                ]}
              >
                <ClockPlus size={12} color={colors.subText}  />
                <Text style={[styles.durationText, { color: colors.text }]}>
                  {book.duration}
                </Text>
              </View>
            </View>
          </View>
        </Animated.View>
      </TouchableOpacity>
    </Animated.View>
  );
});

BookCard.displayName = "BookCard";

export default function MyBooks() {
  const colors = useAppTheme();

  const renderItem = useCallback(
    ({ item, index }: { item: typeof dummyBooks[0]; index: number }) => (
      <BookCard book={item} index={index} />
    ),
    []
  );

  const keyExtractor = useCallback((item: typeof dummyBooks[0]) => item.id.toString(), []);

  const getItemLayout = useCallback(
    (_: any, index: number) => ({
      length: 148,
      offset: 148 * index,
      index,
    }),
    []
  );

  return (
    <SafeAreaView
      style={[styles.safeArea, { backgroundColor: colors.background }]}
    >
      <View style={[styles.header, { backgroundColor: colors.background }]}>
        <TouchableOpacity
          style={[styles.backButton, { backgroundColor: colors.surface }]}
        >
          <ArrowLeft size={22} color={colors.subText} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: colors.text }]}>My Library</Text>
        <View style={styles.menuButton} />
      </View>

      <FlatList
        data={dummyBooks}
        renderItem={renderItem}
        keyExtractor={keyExtractor}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        removeClippedSubviews
        maxToRenderPerBatch={3}
        updateCellsBatchingPeriod={20}
        initialNumToRender={4}
        windowSize={5}
        getItemLayout={getItemLayout}
        scrollEventThrottle={16}
        decelerationRate={Platform.OS === "ios" ? "fast" : 0.9}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1 },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: "600",
  },
  menuButton: { width: 40, height: 40 },
  scrollContent: { padding: 16, paddingBottom: 32 },
  cardContainer: { marginBottom: 16 },
  card: { width: "100%" },
  cardInner: {
    flexDirection: "row",
    borderRadius: 16,
    padding: 12,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    elevation: 3,
  },
  coverContainer: {
    width: 80,
    height: 120,
    borderRadius: 12,
    overflow: "hidden",
  },
  cover: { width: "100%", height: "100%" },
  detailsContainer: {
    flex: 1,
    marginLeft: 12,
    justifyContent: "space-between",
  },
  title: { fontSize: 16, fontWeight: "700", marginBottom: 4 },
  author: { fontSize: 13, marginBottom: 8 },
  ratingContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    marginBottom: 8,
  },
  star: { fontSize: 14, marginRight: 4 },
  rating: { fontSize: 14, fontWeight: "600" },
  infoRow: { flexDirection: "row", alignItems: "center", flexWrap: "wrap" },
  language: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    marginRight: 8,
  },
  languageIcon: { fontSize: 12, marginRight: 4 },
  languageText: { fontSize: 11 },
  durationTag: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  clockIcon: { fontSize: 12, marginRight: 4 },
  durationText: { fontSize: 11 },
});


