import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  StatusBar,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  ActivityIndicator,
} from "react-native";
import { MotiView, MotiText } from "moti";
import { Easing } from "react-native-reanimated";
import { useNavigation } from "@react-navigation/native";
import { MailCheck, LockKeyhole } from "lucide-react-native";
import LottieView from "lottie-react-native";
import { useSnackbar } from "../AppSnackbar/useSnackbar";
import { forgotPassword } from "../../API/EndPoint/Auth";
import { useAppTheme } from "../../Constants/Colors/useAppTheme";
import { AppSnackbar } from "../AppSnackbar/AppSnackbar";

export default function ForgotPassword({ onSubmit }: any) {
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const navigaiton = useNavigation();
  const { snackbar, showSnackbar, hideSnackbar } = useSnackbar();
  const colors = useAppTheme();

  const validateEmail = (email: any) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };

  const handleSubmit = async () => {
    setError("");

    if (!email.trim()) {
      setError("Email is required");
      return;
    }

    if (!validateEmail(email)) {
      setError("Please enter a valid email address");
      return;
    }

    setIsLoading(true);

    try {
      setIsLoading(true);
      const result = await forgotPassword({ email });
      

      if (result?.success || result?.message) {
        showSnackbar("OTP sent to your email!", "success");

        onSubmit(email);
      } else {
        setError(result?.message || "Unexpected response from server.");
        console.error("Errors during Forgot Password: ", result?.message);
      }
    } catch (err: any) {
      setError(err?.response?.data?.message || "Unable to send reset email. Try again.");
      console.error("Errors during Forgot Password: ", err?.response?.data?.message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      style={styles.container}
    >
      <StatusBar barStyle="dark-content" backgroundColor="#fff" />

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Animated Background Circles */}
        <MotiView
          from={{ scale: 0, opacity: 0 }}
          animate={{ scale: 1, opacity: 0.1 }}
          transition={{
            type: "timing",
            duration: 1000,
            easing: Easing.out(Easing.ease),
          }}
          style={styles.circle1}
        />
        <MotiView
          from={{ scale: 0, opacity: 0 }}
          animate={{ scale: 1, opacity: 0.1 }}
          transition={{
            type: "timing",
            duration: 1200,
            delay: 200,
            easing: Easing.out(Easing.ease),
          }}
          style={styles.circle2}
        />

        {/* Lottie Animation Placeholder */}
        <MotiView
          from={{ translateY: -50, opacity: 0 }}
          animate={{ translateY: 0, opacity: 1 }}
          transition={{
            type: "timing",
            duration: 800,
            easing: Easing.out(Easing.ease),
          }}
          style={styles.lottieContainer}
        >
          <View style={styles.lottiePlaceholder}>
            <LottieView
              source={require("../../assets/animations/EmailVerification.json")}
              autoPlay
              loop
              style={{ width: 140, height: 140 }}
            />
          </View>
        </MotiView>

        {/* Title */}
        <MotiText
          from={{ opacity: 0, translateY: 20 }}
          animate={{ opacity: 1, translateY: 0 }}
          transition={{
            type: "timing",
            duration: 600,
            delay: 300,
          }}
          style={styles.title}
        >
          Forgot Password?
        </MotiText>

        <MotiText
          from={{ opacity: 0, translateY: 20 }}
          animate={{ opacity: 1, translateY: 0 }}
          transition={{
            type: "timing",
            duration: 600,
            delay: 400,
          }}
          style={styles.subtitle}
        >
          Don't worry! Enter your email and we'll send you an OTP to reset your
          password
        </MotiText>

        {/* Email Input */}
        <MotiView
          from={{ opacity: 0, translateX: -50 }}
          animate={{ opacity: 1, translateX: 0 }}
          transition={{
            type: "timing",
            duration: 600,
            delay: 500,
          }}
          style={styles.inputContainer}
        >
          <Text style={styles.label}>Email Address</Text>
          <View
            style={[
              styles.inputWrapper,
              error ? styles.inputError : null,
              {
                borderColor: colors.red,
              },
            ]}
          >
            <MailCheck size={20} color="#444" />
            <TextInput
              style={styles.input}
              placeholder="Enter your email"
              placeholderTextColor="#999"
              value={email}
              onChangeText={(text) => {
                setEmail(text);
                setError("");
              }}
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
            />
          </View>
          {error ? (
            <MotiText
              from={{ opacity: 0, translateY: -10 }}
              animate={{ opacity: 1, translateY: 0 }}
              style={[styles.errorText, { color: colors.red }]}
            >
              {error}
            </MotiText>
          ) : null}
        </MotiView>

        {/* Submit Button */}
        <MotiView
          from={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{
            type: "timing",
            duration: 600,
            delay: 600,
          }}
        >
          <TouchableOpacity
            style={[styles.button, isLoading && styles.buttonDisabled]}
            onPress={handleSubmit}
            disabled={isLoading}
            activeOpacity={0.8}
          >
            {isLoading ? (
              <MotiView
                from={{ rotate: "0deg" }}
                animate={{ rotate: "360deg" }}
                transition={{
                  type: "timing",
                  duration: 1000,
                  loop: true,
                  easing: Easing.linear,
                }}
              >
                <ActivityIndicator size="small" color="#fff" />
              </MotiView>
            ) : (
              <Text style={styles.buttonText}>Reset Password</Text>
            )}
          </TouchableOpacity>
        </MotiView>

        {/* Back to Login */}
        <MotiView
          from={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{
            type: "timing",
            duration: 600,
            delay: 700,
          }}
        >
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => navigaiton.goBack()}
          >
            <Text style={styles.backButtonText}>← Back to Login</Text>
          </TouchableOpacity>
        </MotiView>
      </ScrollView>

      <AppSnackbar
        visible={snackbar.visible}
        message={snackbar.message}
        type={snackbar.type}
        onDismiss={hideSnackbar}
        screen={"forgotPassword"}
      />
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#FFFFFF",
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: 24,
    paddingTop: 60,
    paddingBottom: 40,
  },
  circle1: {
    position: "absolute",
    width: 300,
    height: 300,
    borderRadius: 150,
    backgroundColor: "#6C63FF20",
    top: -100,
    right: -100,
  },
  circle2: {
    position: "absolute",
    width: 200,
    height: 200,
    borderRadius: 100,
    backgroundColor: "#6C63FF15",
    bottom: -50,
    left: -50,
  },
  lottieContainer: {
    alignItems: "center",
    marginBottom: 30,
  },
  lottiePlaceholder: {
    width: 120,
    height: 120,
    backgroundColor: "rgba(108, 99, 255, 0.1)",
    borderRadius: 60,
    justifyContent: "center",
    alignItems: "center",
  },
  lockIcon: {
    fontSize: 50,
  },
  title: {
    fontSize: 32,
    fontWeight: "bold",
    color: "#000000",
    textAlign: "center",
    marginBottom: 12,
  },
  subtitle: {
    fontSize: 16,
    color: "#333333",
    textAlign: "center",
    marginBottom: 40,
    lineHeight: 24,
    paddingHorizontal: 10,
  },
  inputContainer: {
    marginBottom: 20,
  },
  label: {
    fontSize: 14,
    fontWeight: "600",
    color: "#000000",
    marginBottom: 8,
  },
  inputWrapper: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F6F6F6",
    borderRadius: 12,
    paddingHorizontal: 16,
    height: 56,
  },
  inputError: {
    borderWidth: 2,
  },
  input: {
    flex: 1,
    fontSize: 16,
    color: "#000000",
  },
  errorText: {
    fontSize: 13,
    marginTop: 6,
    marginLeft: 4,
  },
  button: {
    backgroundColor: "#5630B2",
    borderRadius: 12,
    height: 56,
    justifyContent: "center",
    alignItems: "center",
    marginTop: 10,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  buttonDisabled: {
    opacity: 0.7,
  },
  buttonText: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#FFFFFF",
  },
  backButton: {
    marginTop: 20,
    alignItems: "center",
    padding: 10,
  },
  backButtonText: {
    color: "#5630B2",
    fontSize: 16,
    fontWeight: "600",
  },
});
