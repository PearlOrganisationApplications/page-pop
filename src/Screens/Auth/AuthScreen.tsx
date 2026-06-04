import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
  PanResponder,
} from "react-native";
import { MotiView } from "moti";
import { Easing } from "react-native-reanimated";
import Register from "../../Components/Auth/Register";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import Login from "../../Components/Auth/Login";

const { width } = Dimensions.get("window");
const SWIPE_THRESHOLD = width * 0.25;

export default function AuthScreen({ navigation }: any) {
  const [activeTab, setActiveTab] = useState<"login" | "register">("login");
  const [direction, setDirection] = useState<"left" | "right">("right");

  const handleTabSwitch = (tab: "login" | "register") => {
    if (tab === activeTab) return;

    // Determine animation direction
    if (tab === "login") {
      setDirection("right");
    } else {
      setDirection("left");
    }

    setActiveTab(tab);
  };

  // Pan Responder for swipe gestures
  const panResponder = PanResponder.create({
    onMoveShouldSetPanResponder: (_, gestureState) => {
      return Math.abs(gestureState.dx) > 10;
    },
    onPanResponderRelease: (_, gestureState) => {
      if (gestureState.dx > SWIPE_THRESHOLD && activeTab === "register") {
        // Swipe right to login
        handleTabSwitch("login");
      } else if (gestureState.dx < -SWIPE_THRESHOLD && activeTab === "login") {
        // Swipe left to register
        handleTabSwitch("register");
      }
    },
  });

  return (
    <SafeAreaView style={styles.container}>
      <View style={{ paddingHorizontal: 18, paddingVertical: 18 }}>
        <TouchableOpacity onPress={() => navigation.navigate("Onboarding")}>
          <Ionicons name="arrow-back" size={25} color="#fff" />
        </TouchableOpacity>
        <Text style={styles.header}>Go ahead and set up your account</Text>
      </View>

      <View style={styles.authContainer}>
        {/* Animated Tabs */}
        <View style={styles.tabContainer}>
          {/* Animated pill indicator */}
          <MotiView
            animate={{
              translateX: activeTab === "login" ? 7 : (width - 24) / 2,
            }}
            transition={{
              type: "spring",
              damping: 20,
              stiffness: 200,
            }}
            style={styles.pillIndicator}
          />

          <TouchableOpacity
            style={styles.tabBtn}
            onPress={() => handleTabSwitch("login")}
          >
            <MotiView
              animate={{
                scale: activeTab === "login" ? 1 : 0.95,
              }}
              transition={{
                type: "timing",
                duration: 200,
              }}
            >
              <Text
                style={[
                  styles.tabText,
                  activeTab === "login" && styles.activeText,
                ]}
              >
                Login
              </Text>
            </MotiView>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.tabBtn}
            onPress={() => handleTabSwitch("register")}
          >
            <MotiView
              animate={{
                scale: activeTab === "register" ? 1 : 0.95,
              }}
              transition={{
                type: "timing",
                duration: 200,
              }}
            >
              <Text
                style={[
                  styles.tabText,
                  activeTab === "register" && styles.activeText,
                ]}
              >
                Register
              </Text>
            </MotiView>
          </TouchableOpacity>
        </View>

        {/* Animated Content with Swipe Gesture */}
        <View style={styles.contentWrapper} {...panResponder.panHandlers}>
          {/* Login Screen */}
          {activeTab === "login" && (
            <MotiView
              from={{
                opacity: 0,
                translateX: direction === "right" ? width : -width,
              }}
              animate={{
                opacity: 1,
                translateX: 0,
              }}
              exit={{
                opacity: 0,
                translateX: direction === "left" ? -width : width,
              }}
              transition={{
                type: "spring",
                damping: 25,
                stiffness: 150,
                mass: 0.8,
              }}
              style={styles.screenContainer}
            >
              <Login />
            </MotiView>
          )}

          {/* Register Screen */}
          {activeTab === "register" && (
            <MotiView
              from={{
                opacity: 0,
                translateX: direction === "left" ? -width : width,
              }}
              animate={{
                opacity: 1,
                translateX: 0,
              }}
              exit={{
                opacity: 0,
                translateX: direction === "right" ? width : -width,
              }}
              transition={{
                type: "spring",
                damping: 25,
                stiffness: 150,
                mass: 0.8,
              }}
              style={styles.screenContainer}
            >
              <Register navigation={navigation} />
            </MotiView>
          )}
        </View>

        {/* Swipe Hint
        <MotiView
          from={{ opacity: 1 }}
          animate={{ opacity: 0.6 }}
          transition={{
            type: "timing",
            duration: 1500,
            loop: true,
            repeatReverse: true,
          }}
          style={styles.swipeHint}
        >
          <Text style={styles.swipeHintText}>← Swipe to switch →</Text>
        </MotiView> */}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#000" },
  header: { fontSize: 22, fontWeight: "bold", color: "#fff", marginTop: 32 },
  authContainer: {
    flex: 1,
    backgroundColor: "#fff",
    paddingHorizontal: 18,
    paddingVertical: 14,
    borderTopRightRadius: 30,
    borderTopLeftRadius: 30,
  },
  tabContainer: {
    flexDirection: "row",
    backgroundColor: "#e8e8e8",
    borderRadius: 30,
    marginBottom: 20,
    padding: 4,
    elevation: 0.5,
    position: "relative",
  },
  pillIndicator: {
    position: "absolute",
    left: 4,
    top: 4,
    bottom: 4,
    width: width / 2 - 40,
    backgroundColor: "#fff",
    borderRadius: 30,
    elevation: 2,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  tabBtn: {
    flex: 1,
    paddingVertical: 16,
    alignItems: "center",
    zIndex: 1,
  },
  tabText: {
    color: "#666",
    fontSize: 14,
    fontWeight: "600",
  },
  activeText: {
    color: "#000",
    fontWeight: "700",
  },
  contentWrapper: {
    flex: 1,
    position: "relative",
  },
  screenContainer: {
    width: "100%",
    position: "absolute",
    left: 0,
    right: 0,
    top: 0,
  },
  swipeHint: {
    alignItems: "center",
    paddingVertical: 8,
    marginTop: 8,
  },
  swipeHintText: {
    color: "#999",
    fontSize: 12,
    fontWeight: "500",
  },
});
