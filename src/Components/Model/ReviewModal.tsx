import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  Modal,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  Dimensions,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Keyboard,
  TouchableWithoutFeedback,
} from "react-native";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withTiming,
  interpolate,
  Extrapolate,
  runOnJS,
} from "react-native-reanimated";
import { Ionicons } from "@expo/vector-icons";
import LottieView from "lottie-react-native";
import { useAppTheme } from "../../Constants/Colors/useAppTheme";
import { useThemeStore } from "../../Constants/Context/useThemeStore";

const { height, width } = Dimensions.get("window");

interface ReviewModalProps {
  visible: boolean;
  onClose: () => void;
  onSubmit?: (rating: number, review: string) => void;
  bookTitle?: string;
}

export default function ReviewModal({
  visible,
  onClose,
  bookTitle = "Book",
}: ReviewModalProps) {
  const colors = useAppTheme();
  const { theme } = useThemeStore();
  const [rating, setRating] = useState(0);
  const [review, setReview] = useState("");
  const [showSuccess, setShowSuccess] = useState(false);

  // Animation values
  const translateY = useSharedValue(height);
  const backdropOpacity = useSharedValue(0);
  const successScale = useSharedValue(0);

  useEffect(() => {
    if (visible) {
      // Animate in
      backdropOpacity.value = withTiming(1, { duration: 300 });
      translateY.value = withSpring(0, {
        damping: 20,
        stiffness: 90,
      });
    } else {
      // Animate out
      backdropOpacity.value = withTiming(0, { duration: 200 });
      translateY.value = withTiming(height, { duration: 250 });
      // Reset state
      setTimeout(() => {
        setRating(0);
        setReview("");
        setShowSuccess(false);
      }, 300);
    }
  }, [visible]);

  const backdropStyle = useAnimatedStyle(() => ({
    opacity: backdropOpacity.value,
  }));

  const modalStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: translateY.value }],
  }));

  const successStyle = useAnimatedStyle(() => ({
    transform: [{ scale: successScale.value }],
    opacity: successScale.value,
  }));

  const handleStarPress = (starIndex: number) => {
    setRating(starIndex);
  };

  const handleSubmit = () => {
    if (rating === 0) {
      return;
    }

    // Show success animation
    setShowSuccess(true);
    successScale.value = withSpring(1, {
      damping: 10,
      stiffness: 100,
    });

    // Close modal after animation
    setTimeout(() => {
      successScale.value = withTiming(0, { duration: 200 });
      setTimeout(() => {
        onClose();
      }, 100);
    }, 2000);
  };

  const handleClose = () => {
    Keyboard.dismiss();
    onClose();
  };

  if (!visible) return null;

  return (
    <Modal
      visible={visible}
      transparent
      animationType="none"
      onRequestClose={handleClose}
      statusBarTranslucent
    >
      <View style={styles.container}>
        
        {/* Backdrop */}
        <TouchableWithoutFeedback onPress={handleClose}>
          <Animated.View
            style={[
              styles.backdrop,
              backdropStyle,
              { backgroundColor: theme === "Dark" ? "#00000090" : "#00000050" },
            ]}
          />
        </TouchableWithoutFeedback>

        {/* Modal Content */}
        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : "height"}
          style={styles.keyboardView}
        >
          <Animated.View
            style={[
              styles.modalContainer,
              modalStyle,
              { backgroundColor: colors.background },
            ]}
          >
            {/* Handle Bar */}
            <View style={styles.handleContainer}>
              <View
                style={[styles.handle, { backgroundColor: colors.border }]}
              />
            </View>

            {/* Close Button */}
            <TouchableOpacity
              style={[styles.closeButton, { backgroundColor: colors.surface }]}
              onPress={handleClose}
              activeOpacity={0.7}
            >
              <Ionicons name="close" size={22} color={colors.text} />
            </TouchableOpacity>

            <ScrollView
              showsVerticalScrollIndicator={false}
              contentContainerStyle={styles.scrollContent}
              keyboardShouldPersistTaps="handled"
            >
              {/* Lottie Animation */}
              <View style={styles.lottieContainer}>
                <LottieView
                  source={require("../../assets/animations/books.json")}
                  autoPlay
                  loop
                  style={styles.lottie}
                />
              </View>

              {/* Title */}
              <Text style={[styles.title, { color: colors.text }]}>
                Rate Your Experience
              </Text>
              <Text style={[styles.subtitle, { color: colors.subText }]}>
                How would you rate {bookTitle}?
              </Text>

              {/* Star Rating */}
              <View style={styles.starsContainer}>
                {[1, 2, 3, 4, 5].map((star) => (
                  <TouchableOpacity
                    key={star}
                    onPress={() => handleStarPress(star)}
                    activeOpacity={0.7}
                    style={styles.starButton}
                  >
                    <Ionicons
                      name={star <= rating ? "star" : "star-outline"}
                      size={40}
                      color={star <= rating ? "#F59E0B" : colors.border}
                    />
                  </TouchableOpacity>
                ))}
              </View>

              {/* Rating Text */}
              {rating > 0 && (
                <Text style={[styles.ratingText, { color: colors.primary }]}>
                  {rating === 1 && "Poor"}
                  {rating === 2 && "Fair"}
                  {rating === 3 && "Good"}
                  {rating === 4 && "Very Good"}
                  {rating === 5 && "Excellent"}
                </Text>
              )}

              {/* Review Input */}
              <View style={styles.inputContainer}>
                <Text style={[styles.inputLabel, { color: colors.text }]}>
                  Write a Review
                  <Text style={{ color: colors.subText }}> (Optional)</Text>
                </Text>
                <View
                  style={[
                    styles.textInputWrapper,
                    {
                      backgroundColor: colors.surface,
                      borderColor: colors.border,
                    },
                  ]}
                >
                  <TextInput
                    style={[styles.textInput, { color: colors.text }]}
                    placeholder="Share your thoughts about this book..."
                    placeholderTextColor={colors.subText}
                    multiline
                    numberOfLines={4}
                    maxLength={500}
                    value={review}
                    onChangeText={setReview}
                    textAlignVertical="top"
                  />
                </View>
                <Text style={[styles.charCount, { color: colors.subText }]}>
                  {review.length}/500
                </Text>
              </View>

              {/* Submit Button */}
              <TouchableOpacity
                style={[
                  styles.submitButton,
                  {
                    backgroundColor:
                      rating > 0 ? colors.primary : colors.surface,
                  },
                ]}
                onPress={handleSubmit}
                disabled={rating === 0}
                activeOpacity={0.8}
              >
                <Text
                  style={[
                    styles.submitButtonText,
                    { color: rating > 0 ? "#FFFFFF" : colors.disabledText },
                  ]}
                >
                  Submit Review
                </Text>
                <Ionicons
                  name="checkmark-circle"
                  size={20}
                  color={rating > 0 ? "#FFFFFF" : colors.disabledText}
                />
              </TouchableOpacity>
            </ScrollView>

            {/* Success Overlay */}
            {showSuccess && (
              <Animated.View
                style={[
                  styles.successOverlay,
                  successStyle,
                  { backgroundColor: colors.background },
                ]}
              >
                <LottieView
                  source={require("../../assets/animations/Starrating.json")}
                  autoPlay
                  loop={false}
                  style={styles.successLottie}
                />
                <Text style={[styles.successText, { color: colors.text }]}>
                  Review Submitted!
                </Text>
                <Text
                  style={[styles.successSubtext, { color: colors.subText }]}
                >
                  Thank you for your feedback
                </Text>
              
              </Animated.View>
            )}
          </Animated.View>
        </KeyboardAvoidingView>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "flex-end",
  },
  backdrop: {
    ...StyleSheet.absoluteFillObject,
  },
  keyboardView: {
    justifyContent: "flex-end",
  },
  modalContainer: {
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    maxHeight: height * 0.85,
    minHeight: height * 0.6,
    paddingBottom: Platform.OS === "ios" ? 20 : 10,
  },
  handleContainer: {
    alignItems: "center",
    paddingTop: 12,
    paddingBottom: 8,
  },
  handle: {
    width: 40,
    height: 4,
    borderRadius: 2,
  },
  closeButton: {
    position: "absolute",
    top: 16,
    right: 16,
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
    zIndex: 10,
  },
  scrollContent: {
    paddingHorizontal: 24,
    paddingBottom: 20,
  },
  lottieContainer: {
    alignItems: "center",
    marginTop: 20,
    marginBottom: 16,
  },
  lottie: {
    width: width * 0.35,
    height: width * 0.35,
    maxWidth: 140,
    maxHeight: 140,
  },
  title: {
    fontSize: 24,
    fontWeight: "700",
    textAlign: "center",
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 15,
    fontWeight: "400",
    textAlign: "center",
    marginBottom: 24,
  },
  starsContainer: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 8,
    marginBottom: 16,
  },
  starButton: {
    padding: 4,
  },
  ratingText: {
    fontSize: 16,
    fontWeight: "600",
    textAlign: "center",
    marginBottom: 24,
  },
  inputContainer: {
    marginBottom: 24,
  },
  inputLabel: {
    fontSize: 15,
    fontWeight: "600",
    marginBottom: 10,
  },
  textInputWrapper: {
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 16,
    paddingVertical: 12,
    minHeight: 100,
  },
  textInput: {
    fontSize: 15,
    fontWeight: "400",
    minHeight: 80,
  },
  charCount: {
    fontSize: 12,
    fontWeight: "500",
    textAlign: "right",
    marginTop: 6,
  },
  submitButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 16,
    paddingHorizontal: 24,
    borderRadius: 12,
    gap: 8,
  },
  submitButtonText: {
    fontSize: 16,
    fontWeight: "700",
    letterSpacing: 0.3,
  },
  successOverlay: {
    ...StyleSheet.absoluteFillObject,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 24,
  },
  successLottie: {
    width: width * 0.6,
    height: width * 0.6,
    maxWidth: 160,
    maxHeight: 160,
  },
  successText: {
    fontSize: 22,
    fontWeight: "700",
    marginTop: 16,
    marginBottom: 8,
  },
  successSubtext: {
    fontSize: 15,
    fontWeight: "400",
  },
});
