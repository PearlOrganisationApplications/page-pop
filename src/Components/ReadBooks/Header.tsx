import React, { useState, useRef, useEffect } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Animated,
  Platform,
} from "react-native";
import { FileText, BookOpen, Info } from "lucide-react-native";
import { useAppTheme } from "../../Constants/Colors/useAppTheme";
import BookInfoBottomSheet from "./Information";

export default function Header({ SetShowDocument }: any) {
  const colors = useAppTheme();
  const [selectedFormat, setSelectedFormat] = useState("PDF");
  const slideAnim = useRef(new Animated.Value(0)).current;
  const [isModalVisible, setIsModalVisible] = useState(false);

  useEffect(() => {
    Animated.timing(slideAnim, {
      toValue: selectedFormat === "EPUB" ? 1 : 0,
      duration: 200,
      useNativeDriver: true,
    }).start();
  }, [selectedFormat]);

  const toggleFormat = () => {
    setSelectedFormat((prev) => {
      const next = prev === "PDF" ? "EPUB" : "PDF";
      SetShowDocument(next);
      return next;
    });
  };

  const slideTranslateX = slideAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, 79], // Exactly half width
  });

  const handleInfoPress = () => {
    setIsModalVisible(true);
  };

  const handleCloseModal = () => {
    setIsModalVisible(false);
  };

  return (
    <View style={styles.container}>
      {/* Header Toggle Section */}
      <View style={[styles.header, { backgroundColor: colors.background }]}>
        {/* Toggle Button - Left Side - Swiggy Style */}
        <TouchableOpacity
          style={[
            styles.toggleContainer,
            {
              backgroundColor: colors.lightSecondary,
            },
          ]}
          onPress={toggleFormat}
          activeOpacity={0.95}
        >
          {/* Sliding White Pill Background */}
          <Animated.View
            style={[
              styles.toggleSlider,
              {
                backgroundColor: colors.white,
                transform: [{ translateX: slideTranslateX }],
              },
            ]}
          />

          {/* PDF Option */}
          <View style={styles.toggleOption}>
            <FileText
              size={18}
              color={
                selectedFormat === "PDF" ? colors.subText : colors.secondary
              }
              strokeWidth={2.2}
            />
            <Text
              style={[
                styles.toggleText,
                {
                  color:
                    selectedFormat === "PDF"
                      ? colors.subText
                      : colors.secondary,
                },
              ]}
            >
              PDF
            </Text>
          </View>

          {/* EPUB Option */}
          <View style={styles.toggleOption}>
            <BookOpen
              size={18}
              color={
                selectedFormat === "EPUB" ? colors.subText : colors.secondary
              }
              strokeWidth={2.2}
            />
            <Text
              style={[
                styles.toggleText,
                {
                  color:
                    selectedFormat === "EPUB"
                      ? colors.subText
                      : colors.secondary,
                },
              ]}
            >
              EPUB
            </Text>
          </View>
        </TouchableOpacity>

        {/* Info Icon - Right Side - Simple */}
        <TouchableOpacity
          style={styles.infoButton}
          onPress={handleInfoPress}
          activeOpacity={0.6}
        >
          <Info size={24} color={colors.secondary} strokeWidth={2} />
        </TouchableOpacity>
        <BookInfoBottomSheet
          visible={isModalVisible}
          onClose={handleCloseModal}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: "#fff",
    paddingHorizontal: 12,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    // paddingHorizontal: 16,
    paddingTop: Platform.OS === "ios" ? 60 : 16,
    paddingBottom: 16,
  },
  toggleContainer: {
    flexDirection: "row",
    borderRadius: 25,
    padding: 3,
    position: "relative",
    height: 46,
    width: 170, // 79 * 2 + 6 (3px padding each side)
    overflow: "hidden",
  },
  toggleSlider: {
    position: "absolute",
    width: 85,
    height: 40,
    borderRadius: 22, // Round pill
    top: 3,
    left: 3,
    ...Platform.select({
      ios: {
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.1,
        shadowRadius: 2,
      },
      android: {
        elevation: 2,
      },
    }),
  },
  toggleOption: {
    flex: 1,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 6,
    zIndex: 1,
  },
  toggleText: {
    fontSize: 14,
    fontWeight: "700",
    letterSpacing: 0.3,
  },
  infoButton: {
    width: 40,
    height: 40,
    justifyContent: "center",
    alignItems: "center",
  },
});