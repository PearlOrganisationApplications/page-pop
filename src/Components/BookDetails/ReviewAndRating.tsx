import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Platform,
  Dimensions,
} from "react-native";
import { Star } from "lucide-react-native";
import ReviewModal from "../Model/ReviewModal";

const { width, height } = Dimensions.get("window");

  const bookData = {
    title: "The Quantum Secret",
    overallReviewRating: 4.3,
    reviewBreakdown: {
      "5": 62,
      "4": 28,
      "3": 7,
      "2": 2,
      "1": 1,
    },
    reviews: [
      {
        id: "r1",
        user: "Aarav Sharma",
        rating: 5,
        comment: "Brilliant storytelling. The pacing was perfect.",
        date: "2025-01-12",
      },
      {
        id: "r2",
        user: "Sneha Kapoor",
        rating: 4,
        comment: "Loved the concept but the ending felt a bit rushed.",
        date: "2025-01-10",
      },
      {
        id: "r3",
        user: "Rahul Verma",
        rating: 5,
        comment: "One of the best sci-fi reads this year.",
        date: "2025-01-08",
      },
      {
        id: "r4",
        user: "Emily D’Souza",
        rating: 3,
        comment: "Good ideas but could have had deeper character arcs.",
        date: "2025-01-04",
      },
      {
        id: "r5",
        user: "Kabir Malik",
        rating: 4,
        comment: "Strong start, solid middle, slightly predictable climax.",
        date: "2024-12-30",
      },
    ],
  };

  const StarRating = ({ rating, size = 16, style, color = "#FFD700" }: any) => {
  const stars = [];
  for (let i = 1; i <= 5; i++) {
    const isFilled = rating >= i;
    const isHalf = rating >= i - 0.5 && rating < i;
    stars.push(
      <Star
        key={i}
        size={size}
        color={color}
        fill={isFilled || isHalf ? color : "none"} 
        strokeWidth={isFilled || isHalf ? 0 : 2}
        style={{ marginRight: 2 }}
      />
    );
  }
  return <View style={[{ flexDirection: "row" }, style]}>{stars}</View>;
};


const getReviewProgress = (starCount: any) => {
    const totalReviews = bookData.reviews.length;
    const count = bookData.reviews.filter((r) => r.rating === starCount).length;
    return totalReviews > 0 ? (count / totalReviews) * 100 : 0;
  };


export default function ReviewAndRating({
  colors,
}: any) {
  const [modalVisible, setModalVisible] = useState(false);
  const [bookTitle, setBookTitle] = useState("");
  const [showAll, setShowAll] = useState(false);


  // Determine how many reviews to show
  const reviewsToShow = showAll
    ? bookData.reviews
    : bookData.reviews.slice(0, 3);

  return (
    <View
      style={[
        styles.section,
        { backgroundColor: colors.surface, borderColor: colors.border },
      ]}
    >
      <Text style={[styles.sectionTitle, { color: colors.text }]}>
        Ratings & Reviews
      </Text>

      <View style={styles.overallRatingContainer}>
        <Text style={[styles.overallRatingText, { color: colors.text }]}>
          {bookData.overallReviewRating.toFixed(1)}
        </Text>
        <View>
          <StarRating
            rating={bookData.overallReviewRating}
            size={24}
            style={{ marginBottom: 5 }}
            color="#FFD700"
          />
          <Text style={[styles.reviewCountText, { color: colors.subText }]}>
            {bookData.reviews.length} reviews
          </Text>
        </View>
      </View>

      {Object.keys(bookData.reviewBreakdown)
        .sort((a: any, b: any) => b - a)
        .map((starCount) => (
          <View key={starCount} style={styles.ratingBarContainer}>
            <Text style={[styles.ratingBarLabel, { color: colors.subText }]}>
              {starCount} <Star size={12} color={colors.subText} />
            </Text>
            <View
              style={[
                styles.progressBarBackground,
                { backgroundColor: colors.surfaceVariant },
              ]}
            >
              <View
                style={[
                  styles.progressBarFill,
                  {
                    width: `${getReviewProgress(parseInt(starCount))}%`,
                    backgroundColor: colors.secondary,
                  },
                ]}
              />
            </View>
            <Text
              style={[styles.ratingBarPercentage, { color: colors.subText }]}
            >
              {getReviewProgress(parseInt(starCount)).toFixed(0)}%
            </Text>
          </View>
        ))}

      <TouchableOpacity
        style={[
          styles.writeReviewButton,
          {
            backgroundColor: colors.lightPrimary,
            borderColor: colors.primary,
          },
        ]}
        onPress={() => {
          setModalVisible(true);
          setBookTitle(bookData.title);
        }}
      >
        <Text style={[styles.writeReviewButtonText, { color: colors.primary }]}>
          Write a Review
        </Text>
      </TouchableOpacity>

      {/* Individual Reviews */}
      {reviewsToShow.map((review: any) => (
        <View
          key={review.id}
          style={[
            styles.reviewItem,
            {
              backgroundColor: colors.background,
              borderColor: colors.border,
            },
          ]}
        >
          <View style={styles.reviewHeader}>
            <Text style={[styles.reviewUser, { color: colors.text }]}>
              {review.user}
            </Text>
            <StarRating rating={review.rating} size={14} color="#FFD700" />
          </View>
          <Text style={[styles.reviewComment, { color: colors.subText }]}>
            {review.comment}
          </Text>
          <Text style={[styles.reviewDate, { color: colors.disabledText }]}>
            {review.date}
          </Text>
        </View>
      ))}

      {/* Show All Reviews Option */}
      {bookData.reviews.length > 3 && (
        <TouchableOpacity
          style={[
            styles.showAllReviewsButton,
            { backgroundColor: colors.surfaceVariant },
          ]}
          onPress={() => setShowAll(!showAll)} // <-- toggle reviews
        >
          <Text
            style={[styles.showAllReviewsButtonText, { color: colors.primary }]}
          >
            {showAll ? "Show Less" : "Show All Reviews"}
          </Text>
        </TouchableOpacity>
      )}

      <ReviewModal
        visible={modalVisible}
        onClose={() => setModalVisible(false)}
        bookTitle={bookTitle}
      />
    </View>
  );
}
0;

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 80,
  },
  backgroundImage: {
    position: "absolute",
    width: width,
    height: height * 0.4, // Adjust height as needed
    top: 0,
    left: 0,
  },
  overlayGradient: {
    position: "absolute",
    width: width,
    height: height * 0.4,
    top: 0,
    left: 0,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingHorizontal: 15,
    paddingTop: Platform.OS === "ios" ? 30 : 20,
    paddingBottom: 10,
    backgroundColor: "transparent",
    zIndex: 10, // Ensure header is above gradient
  },
  headerButton: {
    paddingHorizontal: 10,
    borderRadius: 100,
    alignItems: "center",
    justifyContent: "center",
  },
  headerTitleContainer: {
    alignItems: "center",
    flex: 1, // Allows title to take available space
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: "bold",
  },
  headerSubtitle: {
    fontSize: 12,
    marginTop: 2,
  },
  headerRightButtons: {
    flexDirection: "row",
    paddingHorizontal: 25,
  },

  bookCoverSection: {
    alignItems: "center",
    marginTop: 10,
    marginBottom: 20,
    zIndex: 2,
  },
  bookCover: {
    width: width * 0.4,
    height: width * 0.4 * 1.5, // Aspect ratio for book covers (approx 2:3)
    borderRadius: 8,
    // Removed shadows as per request
  },
  previewButton: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 8,
    paddingHorizontal: 20,
    borderRadius: 20,
    marginTop: 20, // Space below cover
  },
  previewButtonText: {
    fontSize: 15,
    fontWeight: "600",
    marginLeft: 5,
  },
  bookTitleCentered: {
    fontSize: 22,
    fontWeight: "bold",
    marginTop: 15,
    textAlign: "center",
    paddingHorizontal: 20,
  },
  bookReleaseDateCentered: {
    fontSize: 14,
    marginTop: 5,
    textAlign: "center",
  },
  statsContainer: {
    flexDirection: "row",
    justifyContent: "space-around",
    borderRadius: 12,
    marginHorizontal: 20,
    paddingVertical: 15,
    marginTop: 20,
    borderWidth: 1, // Added border for subtle separation
    // Removed shadows
  },
  statItem: {
    alignItems: "center",
  },
  statValue: {
    fontSize: 14,
    fontWeight: "500",
    marginTop: 5,
  },
  section: {
    paddingHorizontal: 20,
    paddingVertical: 15,
    marginTop: 15,
    borderRadius: 12,
    marginHorizontal: 20,
    borderWidth: 1, // Added border for subtle separation
    // Removed shadows
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "bold",
    marginBottom: 10,
  },
  synopsisText: {
    fontSize: 15,
    lineHeight: 24,
  },
  showMoreButtonText: {
    marginTop: 8,
    fontWeight: "600",
  },
  overallRatingContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 15,
  },
  overallRatingText: {
    fontSize: 48,
    fontWeight: "300",
    marginRight: 15,
  },
  reviewCountText: {
    fontSize: 14,
    marginTop: 2,
  },
  ratingBarContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 8,
  },
  ratingBarLabel: {
    width: 30,
    fontSize: 13,
  },
  progressBarBackground: {
    flex: 1,
    height: 8,
    borderRadius: 4,
    marginHorizontal: 10,
  },
  progressBarFill: {
    height: "100%",
    borderRadius: 4,
  },
  ratingBarPercentage: {
    width: 35,
    fontSize: 13,
    textAlign: "right",
  },
  writeReviewButton: {
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: "center",
    marginTop: 20,
    marginBottom: 20,
    borderWidth: 1,
  },
  writeReviewButtonText: {
    fontSize: 16,
    fontWeight: "bold",
  },
  reviewItem: {
    borderRadius: 8,
    padding: 15,
    marginBottom: 10,
    borderWidth: 1,
  },
  reviewHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 5,
  },
  reviewUser: {
    fontSize: 15,
    fontWeight: "bold",
  },
  reviewComment: {
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 8,
  },
  reviewDate: {
    fontSize: 12,
    textAlign: "right",
  },
  showAllReviewsButton: {
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: "center",
    marginTop: 10,
  },
  showAllReviewsButtonText: {
    fontSize: 16,
    fontWeight: "bold",
  },
  fixedBottomBar: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    paddingVertical: 15,
    paddingHorizontal: 20,
    borderTopWidth: 1,
  },
  priceLabel: {
    fontSize: 13,
  },
  bookPrice: {
    fontSize: 22,
    fontWeight: "bold",
  },
  buyNowButton: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 12,
    paddingHorizontal: 25,
    borderRadius: 10,
  },
  buyNowButtonText: {
    fontSize: 16,
    fontWeight: "bold",
    marginLeft: 8,
  },
});
