import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { MotiView } from "moti";
import { useNavigation } from "@react-navigation/native";
import { ArrowLeft } from "lucide-react-native";
import { useAppTheme } from "../../Constants/Colors/useAppTheme";
import { useThemeStore } from "../../Constants/Context/useThemeStore";
import ForgotPassword from "../../Components/Auth/ForgotPassword";
import ResetPassword from "../../Components/Auth/ResetPassword";
import { useNavigation as useNav } from "@react-navigation/native";

// Step indicator component
const StepIndicator = ({
  step,
  colors,
  theme,
}: {
  step: number;
  colors: any;
  theme: string;
}) => {
  const steps = ["Verify Email", "Reset Password"];
  return (
    <View style={stepStyles.container}>
      {steps.map((label, idx) => {
        const stepNum = idx + 1;
        const isCompleted = step > stepNum;
        const isActive = step === stepNum;
        return (
          <React.Fragment key={label}>
            <View style={stepStyles.stepWrapper}>
              <View
                style={[
                  stepStyles.circle,
                  {
                    backgroundColor: isActive
                      ? colors.primary
                      : isCompleted
                      ? colors.primary
                      : theme === "Dark"
                      ? "#2A2A2A"
                      : "#E5E7EB",
                    borderColor: isActive || isCompleted ? colors.primary : "transparent",
                  },
                ]}
              >
                {isCompleted ? (
                  <Text style={stepStyles.checkmark}>✓</Text>
                ) : (
                  <Text
                    style={[
                      stepStyles.stepNum,
                      {
                        color: isActive
                          ? "#fff"
                          : theme === "Dark"
                          ? "#6B7280"
                          : "#9CA3AF",
                      },
                    ]}
                  >
                    {stepNum}
                  </Text>
                )}
              </View>
              <Text
                style={[
                  stepStyles.label,
                  {
                    color: isActive
                      ? colors.primary
                      : isCompleted
                      ? colors.primary
                      : theme === "Dark"
                      ? "#6B7280"
                      : "#9CA3AF",
                    fontWeight: isActive ? "700" : "500",
                  },
                ]}
              >
                {label}
              </Text>
            </View>
            {idx < steps.length - 1 && (
              <View
                style={[
                  stepStyles.connector,
                  {
                    backgroundColor:
                      isCompleted
                        ? colors.primary
                        : theme === "Dark"
                        ? "#2A2A2A"
                        : "#E5E7EB",
                  },
                ]}
              />
            )}
          </React.Fragment>
        );
      })}
    </View>
  );
};

const stepStyles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 24,
    marginBottom: 8,
  },
  stepWrapper: { alignItems: "center", gap: 6 },
  circle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    borderWidth: 2,
    justifyContent: "center",
    alignItems: "center",
  },
  stepNum: { fontSize: 14, fontWeight: "700" },
  checkmark: { fontSize: 14, color: "#fff", fontWeight: "700" },
  label: { fontSize: 12 },
  connector: {
    flex: 1,
    height: 2,
    marginHorizontal: 8,
    marginBottom: 22, // align with circle vertically
    borderRadius: 2,
  },
});

type Step = "email" | "reset";

export default function ChangePasswordScreen() {
  const navigation = useNavigation();
  const colors = useAppTheme();
  const { theme } = useThemeStore();

  const [step, setStep] = useState<Step>("email");
  const [verifiedEmail, setVerifiedEmail] = useState<string>("");

  const handleEmailSubmit = (email: string) => {
    // ForgotPassword calls onSubmit(email) after OTP is sent successfully
    setVerifiedEmail(email);
    setStep("reset");
  };

  const handlePasswordReset = () => {
    // After successful reset, go back to profile
    setTimeout(() => {
      navigation.goBack();
    }, 1600);
  };

  const stepNumber = step === "email" ? 1 : 2;

  return (
    <SafeAreaView
      style={[styles.container, { backgroundColor: colors.background }]}
    >
      {/* Header */}
      <View style={[styles.header, { borderBottomColor: colors.border }]}>
        <TouchableOpacity
          onPress={() => {
            if (step === "reset") {
              setStep("email");
            } else {
              navigation.goBack();
            }
          }}
          style={[styles.backBtn, { backgroundColor: colors.card }]}
          activeOpacity={0.7}
        >
          <ArrowLeft size={20} color={colors.text} strokeWidth={2.5} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: colors.text }]}>
          Change Password
        </Text>
        <View style={{ width: 40 }} />
      </View>

      {/* Step Indicator */}
      <MotiView
        from={{ opacity: 0, translateY: -8 }}
        animate={{ opacity: 1, translateY: 0 }}
        transition={{ type: "timing", duration: 400 }}
        style={styles.stepContainer}
      >
        <StepIndicator step={stepNumber} colors={colors} theme={theme} />
      </MotiView>

      {/* Step Content — reuse existing auth components */}
      <MotiView
        key={step}
        from={{ opacity: 0, translateX: step === "email" ? -30 : 30 }}
        animate={{ opacity: 1, translateX: 0 }}
        transition={{ type: "timing", duration: 380 }}
        style={styles.content}
      >
        {step === "email" ? (
          <ForgotPassword onSubmit={handleEmailSubmit} />
        ) : (
          <ResetPassword
            email={verifiedEmail}
            onSubmit={handlePasswordReset}
          />
        )}
      </MotiView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingVertical: 14,
    borderBottomWidth: 1,
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
  },
  headerTitle: { fontSize: 18, fontWeight: "700" },
  stepContainer: {
    paddingTop: 24,
    paddingBottom: 8,
  },
  content: { flex: 1 },
});
