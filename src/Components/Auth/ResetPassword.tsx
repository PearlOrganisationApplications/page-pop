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
import ForgotPassword from "../../Components/Auth/ForgotPassword";
import {
  RectangleEllipsis,
  LockKeyhole,
  Eye,
  EyeOff,
} from "lucide-react-native";
import LottieView from "lottie-react-native";
import { useAppTheme } from "../../Constants/Colors/useAppTheme";
import { resetPassword } from "../../API/EndPoint/Auth";
import { useSnackbar } from "../AppSnackbar/useSnackbar";
import { AppSnackbar } from "../AppSnackbar/AppSnackbar";
import { SafeAreaView } from "react-native-safe-area-context";

export default function ResetPassword({ email, onSubmit }: any) {
  const [otp, setOtp] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [errors, setErrors] = useState<{
    otp?: string;
    password?: string;
    confirmPassword?: string;
  }>({});
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const { snackbar, showSnackbar, hideSnackbar } = useSnackbar();
  const colors = useAppTheme();

  const validateForm = () => {
    const newErrors: {
      otp?: string;
      password?: string;
      confirmPassword?: string;
    } = {};

    if (!otp.trim()) {
      newErrors.otp = "OTP is required";
    } else if (otp.length !== 4) {
      newErrors.otp = "OTP must be 4 digits";
    }

    if (!newPassword.trim()) {
      newErrors.password = "Password is required";
    } else if (newPassword.length < 6) {
      newErrors.password = "Password must be at least 6 characters";
    }

    if (newPassword !== confirmPassword) {
      newErrors.confirmPassword = "Passwords do not match";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async () => {
    if (!validateForm()) return;

    setIsLoading(true);

    try {
      const payload = {
        email,
        otp,
        password: newPassword,
      };

      const response = await resetPassword(payload);

      showSnackbar("Password reset successful!", "success");
      onSubmit({ email, otp, password: newPassword });
    } catch (error: any) {
      console.error("Reset password error:", error?.response?.data);
      showSnackbar(
        error?.response?.data?.message || "Something Went Wrong!",
        "error"
      );

      setErrors(
        error?.response?.data?.message ||
          "Unable to send reset email. Try again."
      );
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

        {/* Success Animation */}
        <MotiView
          from={{ scale: 0, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{
            type: "spring",
            delay: 200,
          }}
          style={styles.lottieContainer}
        >
          <View style={styles.lottiePlaceholder}>
            <MotiView
              from={{ scale: 1 }}
              animate={{ scale: [1, 1.2, 1] }}
              transition={{
                type: "timing",
                duration: 2000,
                loop: true,
              }}
            >
              <LottieView
                source={require("../../assets/animations/ResetPassword.json")}
                autoPlay
                loop
                style={{ width: 140, height: 140 }}
              />
            </MotiView>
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
          Reset Password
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
          We've sent an OTP to {email}
        </MotiText>

        {/* OTP Input */}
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
          <Text style={styles.label}>Enter OTP</Text>
          <View
            style={[
              styles.inputWrapper,
              errors.otp ? styles.inputError : null,
              { borderColor: colors.red },
            ]}
          >
            <RectangleEllipsis size={24} color="#444" />
            <TextInput
              style={styles.input}
              placeholder="Enter 4-digit OTP"
              placeholderTextColor="#999"
              value={otp}
              onChangeText={(text) => {
                setOtp(text.replace(/[^0-9]/g, ""));
                setErrors({ ...errors, otp: "" });
              }}
              keyboardType="number-pad"
              maxLength={4}
            />
          </View>
          {errors.otp ? (
            <MotiText
              from={{ opacity: 0, translateY: -10 }}
              animate={{ opacity: 1, translateY: 0 }}
              style={[styles.errorText, { color: colors.red }]}
            >
              {errors.otp}
            </MotiText>
          ) : null}
        </MotiView>

        {/* New Password Input */}
        <MotiView
          from={{ opacity: 0, translateX: -50 }}
          animate={{ opacity: 1, translateX: 0 }}
          transition={{
            type: "timing",
            duration: 600,
            delay: 600,
          }}
          style={styles.inputContainer}
        >
          <Text style={styles.label}>New Password</Text>
          <View
            style={[
              styles.inputWrapper,
              errors.password ? styles.inputError : null,
              { borderColor: colors.red },
            ]}
          >
            <LockKeyhole size={24} color="#444" />
            <TextInput
              style={styles.input}
              placeholder="Enter new password"
              placeholderTextColor="#999"
              value={newPassword}
              onChangeText={(text) => {
                setNewPassword(text);
                setErrors({ ...errors, password: "" });
              }}
              secureTextEntry={!showPassword}
              autoCapitalize="none"
            />
            <TouchableOpacity onPress={() => setShowPassword(!showPassword)}>
              <Text style={styles.eyeIcon}>
                {showPassword ? (
                  <EyeOff size={24} color="#444" />
                ) : (
                  <Eye size={24} color="#444" />
                )}
              </Text>
            </TouchableOpacity>
          </View>
          {errors.password ? (
            <MotiText
              from={{ opacity: 0, translateY: -10 }}
              animate={{ opacity: 1, translateY: 0 }}
              style={[styles.errorText, { color: colors.red }]}
            >
              {errors.password}
            </MotiText>
          ) : null}
        </MotiView>

        {/* Confirm Password Input */}
        <MotiView
          from={{ opacity: 0, translateX: -50 }}
          animate={{ opacity: 1, translateX: 0 }}
          transition={{
            type: "timing",
            duration: 600,
            delay: 700,
          }}
          style={styles.inputContainer}
        >
          <Text style={styles.label}>Confirm Password</Text>
          <View
            style={[
              styles.inputWrapper,
              errors.confirmPassword ? styles.inputError : null,
              { borderColor: colors.red },
            ]}
          >
            <LockKeyhole size={24} color="#444" />

            <TextInput
              style={styles.input}
              placeholder="Confirm new password"
              placeholderTextColor="#999"
              value={confirmPassword}
              onChangeText={(text) => {
                setConfirmPassword(text);
                setErrors({ ...errors, confirmPassword: "" });
              }}
              secureTextEntry={!showPassword}
              autoCapitalize="none"
            />
          </View>
          {errors.confirmPassword ? (
            <MotiText
              from={{ opacity: 0, translateY: -10 }}
              animate={{ opacity: 1, translateY: 0 }}
              style={[styles.errorText, { color: colors.red }]}
            >
              {errors.confirmPassword}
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
            delay: 800,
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
              <Text style={styles.buttonText}>Confirm Reset</Text>
            )}
          </TouchableOpacity>
        </MotiView>

        {/* Resend OTP */}
        <MotiView
          from={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{
            type: "timing",
            duration: 600,
            delay: 900,
          }}
        >
          {/* <TouchableOpacity style={styles.backButton}>
            <Text style={styles.backButtonText}>Resend OTP</Text>
          </TouchableOpacity> */}
        </MotiView>
      </ScrollView>

      <View style={{ marginBottom: 40 }}>
        <AppSnackbar
          visible={snackbar.visible}
          message={snackbar.message}
          type={snackbar.type}
          onDismiss={hideSnackbar}
          screen={"ResetPassword"}
        />
      </View>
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
  eyeIcon: {
    fontSize: 20,
    paddingLeft: 10,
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
