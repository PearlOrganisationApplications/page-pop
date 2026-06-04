import React from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  Dimensions,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useNavigation } from "@react-navigation/native";
import { LinearGradient } from "expo-linear-gradient";
import { useAppTheme } from "../../Constants/Colors/useAppTheme";
import { useThemeStore } from "../../Constants/Context/useThemeStore";

const { width } = Dimensions.get("window");

export default function OnboardingScreen({ navigation }: any) {
  const colors = useAppTheme();

  return (
    <SafeAreaView style={styles.container}>
      {/* Logo */}
      <View style={styles.logoContainer}>
        <Image
          source={{
            uri: "https://upload.wikimedia.org/wikipedia/commons/thumb/5/59/Logo_rotta.png/600px-Logo_rotta.png",
          }}
          style={styles.logo}
          resizeMode="contain"
        />
      </View>

      {/* Phone Image */}
      <View style={styles.imageWrapper}>
        <Image
          source={{
            uri: "https://99designs-start-attachments.imgix.net/alchemy-pictures/2016%2F11%2F11%2F20%2F58%2F05%2F158c04c2-7391-437a-a747-94078eff8e2e%2Febook.png?auto=format&ch=Width%2CDPR&crop=false&fm=png&w=800&h=750",
          }}
          style={styles.mockupImage}
          resizeMode="contain"
        />
        {/* Gradient effect at bottom of image */}
        <LinearGradient
          colors={["transparent", "#101010"]}
          style={styles.gradientOverlay}
        />
      </View>

      {/* Text content */}
      <Text style={styles.title}>
        Effortlessly Manage Your Tasks and Boost Productivity
      </Text>
      <Text style={styles.subtitle}>
        The ultimate task management app designed to streamline your workflow
        and supercharge your productivity.
      </Text>

      {/* Button */}
      <TouchableOpacity
        style={[styles.getStartedBtn, { backgroundColor: colors.primary }]}
        onPress={() => navigation.navigate("AuthScreen")}
      >
        <Text style={styles.btnText}>Get Started</Text>
      </TouchableOpacity>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#101010",
    justifyContent: "flex-end",
  },
  logoContainer: {
    position: "absolute",
    top: 50,
    width: "100%",
    alignItems: "center",
    zIndex: 20,
  },
  logo: {
    width: 90,
    height: 40,
  },
  imageWrapper: {
    alignItems: "center",
    justifyContent: "center",
    position: "relative",
    marginBottom: 20,
  },
  mockupImage: {
    width: width * 0.9,
    height: 300,
  },
  gradientOverlay: {
    position: "absolute",
    bottom: 0,
    height: 200,
    width: "100%",
  },
  title: {
    fontSize: 22,
    fontWeight: "bold",
    color: "#fff",
    marginBottom: 10,
    paddingHorizontal: 24,
  },
  subtitle: {
    color: "#aaa",
    fontSize: 14,
    marginBottom: 30,
    paddingHorizontal: 24,
  },
  getStartedBtn: {
    paddingVertical: 14,
    borderRadius: 30,
    alignItems: "center",
    marginHorizontal: 24,
    marginBottom: 24,
  },
  btnText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },
});
