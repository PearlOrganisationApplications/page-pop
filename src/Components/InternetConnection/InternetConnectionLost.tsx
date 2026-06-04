import React, { useEffect, useState } from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import NetInfo from "@react-native-community/netinfo";
import LottieView from "lottie-react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { MotiView } from "moti";
import { WifiOff, RefreshCw } from "lucide-react-native";
import { LinearGradient } from "expo-linear-gradient";

export default function InternetConnectionLost() {
  const [isConnected, setIsConnected] = useState(true);
  const [isRetrying, setIsRetrying] = useState(false);

  useEffect(() => {
    const unsubscribe = NetInfo.addEventListener((state) => {
      setIsConnected(state.isConnected ?? false);
      if (state.isConnected) {
        setIsRetrying(false);
      }
    });
    return () => unsubscribe();
  }, []);

  const handleRetry = async () => {
    setIsRetrying(true);
    const state = await NetInfo.fetch();
    setIsConnected(state.isConnected ?? false);
    setTimeout(() => setIsRetrying(false), 2000);
  };

  return (
    <LinearGradient
      colors={["#ffffff", "#f9fafb", "#ffffff"]}
      style={styles.container}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
    >
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.content}>
          {/* Lottie Animation */}
          <MotiView
            from={{ opacity: 0, translateY: 20 }}
            animate={{ opacity: 1, translateY: 0 }}
            transition={{ type: "timing", duration: 600, delay: 400 }}
          >
            <LottieView
              source={require("../../assets/animations/NoInternetConnection.json")}
              autoPlay
              loop
              style={styles.lottie}
            />
          </MotiView>

          {/* Title */}
          <MotiView
            from={{ opacity: 0, translateY: 20 }}
            animate={{ opacity: 1, translateY: 0 }}
            transition={{ type: "timing", duration: 600, delay: 600 }}
          >
            <Text style={styles.title}>No Internet Connection</Text>
          </MotiView>

          {/* Subtitle */}
          <MotiView
            from={{ opacity: 0, translateY: 20 }}
            animate={{ opacity: 1, translateY: 0 }}
            transition={{ type: "timing", duration: 600, delay: 700 }}
          >
            <Text style={styles.subtitle}>
              Oops! It seems you're offline.{"\n"}Check your connection and try again.
            </Text>
          </MotiView>

          {/* Status Indicators */}
          <MotiView
            from={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ type: "spring", damping: 15, delay: 800 }}
            style={styles.statusContainer}
          >
            <View style={styles.statusItem}>
              <View style={[styles.statusDot, styles.statusDotRed]} />
              <Text style={styles.statusText}>Wi-Fi Disconnected</Text>
            </View>
            <View style={styles.statusDivider} />
            <View style={styles.statusItem}>
              <View style={[styles.statusDot, styles.statusDotRed]} />
              <Text style={styles.statusText}>Mobile Data Off</Text>
            </View>
          </MotiView>

          {/* Retry Button */}
          <MotiView
            from={{ opacity: 0, scale: 0.9, translateY: 20 }}
            animate={{ opacity: 1, scale: 1, translateY: 0 }}
            transition={{
              type: "spring",
              damping: 12,
              stiffness: 100,
              delay: 900,
            }}
          >
            <TouchableOpacity
              style={styles.button}
              onPress={handleRetry}
              activeOpacity={0.8}
              disabled={isRetrying}
            >
              <LinearGradient
                colors={isRetrying ? ["#9CA3AF", "#6B7280"] : ["#6b3dd8", "#5630B2"]}
                style={styles.buttonGradient}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
              >
                <MotiView
                  animate={{
                    rotate: isRetrying ? "360deg" : "0deg",
                  }}
                  transition={{
                    type: "timing",
                    duration: 1000,
                    loop: isRetrying,
                  }}
                >
                  <RefreshCw size={20} color="#FFFFFF" strokeWidth={2.5} style={{ marginRight: 8 }} />
                </MotiView>
                <Text style={styles.buttonText}>
                  {isRetrying ? "Checking..." : "Try Again"}
                </Text>
              </LinearGradient>
            </TouchableOpacity>
          </MotiView>

          {/* Help Text */}
          <MotiView
            from={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ type: "timing", duration: 600, delay: 1000 }}
          >
            <Text style={styles.helpText}>
              Having trouble? Check your router or contact your provider.
            </Text>
          </MotiView>
        </View>
      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  safeArea: { flex: 1 },
  content: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 24,
  },
  // Icon Container
  iconContainer: {
    width: 140,
    height: 140,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: -20,
    position: "relative",
  },
  iconInnerCircle: {
    width: 100,
    height: 100,
    borderRadius: 50,
    overflow: "hidden",
    shadowColor: "#EF4444",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.4,
    shadowRadius: 20,
    elevation: 10,
  },
  iconGradient: {
    width: "100%",
    height: "100%",
    justifyContent: "center",
    alignItems: "center",
  },
  pulseRing: {
    position: "absolute",
    width: 100,
    height: 100,
    borderRadius: 50,
    borderWidth: 2,
    borderColor: "#EF4444",
  },
  lottie: {
    width: 300,
    height: 300,
    marginTop: -10,
  },
  // Text colors changed for white background
  title: {
    fontSize: 28,
    fontWeight: "800",
    color: "#111827", // dark text
    marginTop: -20,
    marginBottom: 12,
    textAlign: "center",
    letterSpacing: 0.5,
  },
  subtitle: {
    fontSize: 16,
    color: "#374151", // darker gray
    textAlign: "center",
    lineHeight: 24,
    marginBottom: 24,
    paddingHorizontal: 10,
  },
  statusContainer: {
    flexDirection: "row",
    backgroundColor: "rgba(0, 0, 0, 0.03)",
    borderRadius: 16,
    padding: 16,
    marginBottom: 32,
    borderWidth: 1,
    borderColor: "rgba(0, 0, 0, 0.05)",
    alignItems: "center",
  },
  statusItem: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 8,
  },
  statusDotRed: {
    backgroundColor: "#EF4444",
  },
  statusText: {
    fontSize: 13,
    color: "#111827",
    fontWeight: "500",
  },
  statusDivider: {
    width: 1,
    height: 30,
    backgroundColor: "rgba(0, 0, 0, 0.1)",
    marginHorizontal: 12,
  },
  button: {
    width: "100%",
    maxWidth: 280,
    borderRadius: 16,
    overflow: "hidden",
    shadowColor: "#5630B2",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 16,
    elevation: 8,
  },
  buttonGradient: {
    flexDirection: "row",
    paddingVertical: 16,
    paddingHorizontal: 32,
    alignItems: "center",
    justifyContent: "center",
  },
  buttonText: {
    color: "#FFFFFF",
    fontWeight: "700",
    fontSize: 17,
    letterSpacing: 0.5,
  },
  helpText: {
    fontSize: 13,
    color: "#4B5563",
    textAlign: "center",
    marginTop: 24,
    lineHeight: 20,
    paddingHorizontal: 20,
  },
});
