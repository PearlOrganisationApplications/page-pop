import React, { useRef, useState } from "react";
import {
  Modal,
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
  Animated,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { VerifyOTP } from "../../API/EndPoint/Auth";

export default function VerificationScreen({
  visible,
  onClose,
  navigation,
  colors,
  userDetials,
  type,
}: {
  visible: boolean;
  onClose: () => void;
  navigation: any;
  colors: any;
  userDetials: any;
  type: string;
}) {
  const inputRefs = useRef<TextInput[]>([]);
  const [otp, setOtp] = useState<string[]>(["", "", "", "", ""]);
  const [loading, setLoading] = useState(false);
  const [isError, setIsError] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [isSuccess, setIsSuccess] = useState(false);

  // Animation values
  const scaleAnim = useRef(new Animated.Value(0)).current;
  const fadeAnim = useRef(new Animated.Value(0)).current;

  const handleChange = (text: string, index: number) => {
    // Only allow numbers
    if (text && !/^\d$/.test(text)) {
      return;
    }

    const newOtp = [...otp];
    newOtp[index] = text;
    setOtp(newOtp);

    // Clear error when user starts typing
    if (isError) {
      setIsError(false);
      setErrorMessage("");
    }

    // Auto-focus next input
    if (text && index < 4) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleKeyPress = ({ nativeEvent }: any, index: number) => {
    if (nativeEvent.key === "Backspace" && otp[index] === "" && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const validateOTP = () => {
    const otpString = otp.join("");
    
    if (otpString.length === 0) {
      setIsError(true);
      setErrorMessage("Please enter OTP");
      return false;
    }
    
    if (otpString.length < 4) {
      setIsError(true);
      setErrorMessage("Please enter all 4 digits");
      return false;
    }

    return true;
  };

  const showSuccessAnimation = () => {
    setIsSuccess(true);
    
    // Animate success icon and text
    Animated.parallel([
      Animated.spring(scaleAnim, {
        toValue: 1,
        friction: 5,
        tension: 100,
        useNativeDriver: true,
      }),
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 300,
        useNativeDriver: true,
      }),
    ]).start();

    // Close modal after 2 seconds
    setTimeout(() => {
      navigation.navigate("AuthScreen" as never);
      resetAndClose();
    }, 2000);
  };

  const resetAndClose = () => {
    setOtp(["", "", "", "", ""]);
    setIsError(false);
    setErrorMessage("");
    setIsSuccess(false);
    scaleAnim.setValue(0);
    fadeAnim.setValue(0);
    onClose();
  };

  const handleVerify = async () => {
    if (!validateOTP()) {
      return;
    }

    try {
      const payload = {
        email: userDetials,
        type: type,
        otp: otp.join(""),
      };
      setLoading(true);
      setIsError(false);
      setErrorMessage("");

      const response = await VerifyOTP(payload);
      console.log("Verify OTP Response:", response);

      if (response?.success) {
        showSuccessAnimation();
      } else {
        setIsError(true);
        setErrorMessage(response?.message || "Verification failed");
      }
    } catch (error: any) {
      console.error("Verify OTP Error:", error);
      setIsError(true);
      setErrorMessage(
        error?.response?.data?.message || "Something went wrong. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      statusBarTranslucent
    >
      <View style={styles.overlay}>
        <View style={styles.modal}>
          {!isSuccess ? (
            <>
              <Ionicons name="checkmark-circle" size={48} color={colors.primary} />
              <Text style={styles.title}>Verify your account</Text>
              <Text style={styles.desc}>
                Enter 4 digits verification code we have sent to
              </Text>
              <Text style={styles.email}>{userDetials || "your email"}</Text>

              <View style={styles.codeContainer}>
                <View style={styles.codeRow}>
                  {[...Array(4)].map((_, index) => (
                    <TextInput
                      key={index}
                      ref={(ref: any) => (inputRefs.current[index] = ref!)}
                      value={otp[index]}
                      onChangeText={(text) => handleChange(text, index)}
                      onKeyPress={(e) => handleKeyPress(e, index)}
                      maxLength={1}
                      keyboardType="number-pad"
                      style={[
                        styles.codeInput,
                        isError && styles.codeInputError,
                        otp[index] && styles.codeInputFilled,
                      ]}
                      autoFocus={index === 0}
                      selectionColor={colors.primary}
                      editable={!loading}
                    />
                  ))}
                </View>
                
                {isError && (
                  <View style={styles.errorContainer}>
                    <Ionicons name="alert-circle" size={16} color="#ef4444" />
                    <Text style={styles.errorText}>{errorMessage}</Text>
                  </View>
                )}
              </View>

              <TouchableOpacity
                style={[
                  styles.verifyBtn,
                  { backgroundColor: colors.primary },
                  loading && styles.verifyBtnDisabled,
                ]}
                onPress={handleVerify}
                activeOpacity={0.8}
                disabled={loading}
              >
                {loading ? (
                  <ActivityIndicator size="small" color="#fff" />
                ) : (
                  <Text style={styles.verifyText}>Verify</Text>
                )}
              </TouchableOpacity>

              <TouchableOpacity onPress={resetAndClose} style={styles.closeBtn}>
                <Text style={styles.closeText}>Close</Text>
              </TouchableOpacity>
            </>
          ) : (
            <Animated.View
              style={[
                styles.successContainer,
                {
                  opacity: fadeAnim,
                  transform: [{ scale: scaleAnim }],
                },
              ]}
            >
              <View style={[styles.successIconContainer, { backgroundColor: colors.primary + "20" }]}>
                <Ionicons name="checkmark-circle" size={80} color={colors.primary} />
              </View>
              <Text style={styles.successTitle}>Verification Successful!</Text>
              <Text style={styles.successDesc}>
                Your account has been verified successfully
              </Text>
            </Animated.View>
          )}
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "#000a",
    justifyContent: "center",
    alignItems: "center",
  },
  modal: {
    width: "85%",
    backgroundColor: "#fff",
    padding: 24,
    borderRadius: 24,
    alignItems: "center",
    minHeight: 380,
    justifyContent: "center",
  },
  title: {
    fontWeight: "bold",
    fontSize: 18,
    marginTop: 10,
    color: "#000",
  },
  desc: {
    color: "#666",
    textAlign: "center",
    fontSize: 14,
    marginTop: 8,
  },
  email: {
    color: "#000",
    marginTop: 5,
    fontWeight: "600",
    fontSize: 15,
  },
  codeContainer: {
    width: "100%",
    marginVertical: 20,
  },
  codeRow: {
    flexDirection: "row",
    justifyContent: "center",
    gap: 10,
  },
  codeInput: {
    width: 50,
    height: 55,
    borderWidth: 2,
    borderRadius: 12,
    borderColor: "#e5e5e5",
    textAlign: "center",
    fontSize: 20,
    fontWeight: "600",
    color: "#000",
    backgroundColor: "#f9fafb",
  },
  codeInputFilled: {
    borderColor: "#d1d5db",
    backgroundColor: "#fff",
  },
  codeInputError: {
    borderColor: "#ef4444",
    backgroundColor: "#fef2f2",
  },
  errorContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    marginTop: 12,
    gap: 6,
  },
  errorText: {
    color: "#ef4444",
    fontSize: 14,
    fontWeight: "500",
  },
  verifyBtn: {
    paddingVertical: 14,
    paddingHorizontal: 48,
    borderRadius: 30,
    marginTop: 10,
    minWidth: 140,
    alignItems: "center",
  },
  verifyBtnDisabled: {
    opacity: 0.7,
  },
  verifyText: {
    color: "#fff",
    fontWeight: "bold",
    fontSize: 16,
  },
  closeBtn: {
    marginTop: 16,
    paddingVertical: 8,
  },
  closeText: {
    color: "#9ca3af",
    fontSize: 15,
    fontWeight: "500",
  },
  successContainer: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 20,
  },
  successIconContainer: {
    width: 120,
    height: 120,
    borderRadius: 60,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 20,
  },
  successTitle: {
    fontSize: 22,
    fontWeight: "bold",
    color: "#000",
    marginBottom: 8,
  },
  successDesc: {
    fontSize: 15,
    color: "#666",
    textAlign: "center",
    paddingHorizontal: 20,
  },
});