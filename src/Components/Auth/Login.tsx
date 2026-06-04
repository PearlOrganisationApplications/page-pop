import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  TouchableWithoutFeedback,
  Keyboard,
} from "react-native";
import { Ionicons, MaterialIcons } from "@expo/vector-icons";
import { MailCheck, LockKeyhole } from "lucide-react-native";
import { useAppTheme } from "../../Constants/Colors/useAppTheme";
import { UserLogin } from "../../API/EndPoint/Auth";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useNavigation } from "@react-navigation/native";
import { AppSnackbar } from "../AppSnackbar/AppSnackbar";
import { useSnackbar } from "../AppSnackbar/useSnackbar";


export default function Login() {
  const colors = useAppTheme();
  const navigation = useNavigation();
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [credentials, setCredentials] = useState({
    email: "",
    password: "",
  });
  const { snackbar, showSnackbar, hideSnackbar } = useSnackbar();

  const handleChange = (key: string, value: string) => {
    setCredentials((prev) => ({ ...prev, [key]: value }));
  };

  const handleLogin = async () => {
    const { email, password } = credentials;

    if (!email || !password) {
      showSnackbar("Please enter both email and password", "error");
      return;
    }

    try {
      setLoading(true);
      const data = await UserLogin(email, password);


      await AsyncStorage.setItem("user__token", data?.user?.refreshToken);

      showSnackbar("Login successful!", "success");

      setTimeout(() => {
        navigation.navigate("BottomTab" as never);
      }, 1500);
    } catch (error: any) {
      showSnackbar(
        error?.response?.data?.message || "Login failed. Please try again.",
        "error"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      style={{ flex: 1 }}
      keyboardVerticalOffset={Platform.OS === "ios" ? 0 : 20}
    >
      <ScrollView
        contentContainerStyle={{ flexGrow: 1 }}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        bounces={false}
      >
        <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
          <View style={styles.container}>
            <View style={styles.inputWrapper}>
              <View style={styles.inputIconRow}>
                <MailCheck size={20} color={colors.primary} />
                <TextInput
                  value={credentials.email}
                  onChangeText={(text) => handleChange("email", text)}
                  placeholder="Email Address"
                  placeholderTextColor="#999"
                  style={styles.input}
                  keyboardType="email-address"
                  autoCapitalize="none"
                />
              </View>

              <View style={styles.inputIconRow}>
                <LockKeyhole size={20} color={colors.primary} />
                <TextInput
                  value={credentials.password}
                  onChangeText={(text) => handleChange("password", text)}
                  secureTextEntry={!showPassword}
                  placeholder="Password"
                  placeholderTextColor="#999"
                  style={styles.input}
                />
                <TouchableOpacity
                  onPress={() => setShowPassword(!showPassword)}
                  style={{ padding: 8 }}
                >
                  <MaterialIcons
                    name={showPassword ? "visibility-off" : "visibility"}
                    size={20}
                    color="#999"
                  />
                </TouchableOpacity>
              </View>
            </View>

            <TouchableOpacity
              style={styles.optionsRow}
              onPress={() => navigation.navigate("ResetPassword" as never)}
            >
              <Text style={[styles.optionText, { color: colors.primary }]}>
                Forgot Password?
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              disabled={loading}
              style={[
                styles.loginBtn,
                { backgroundColor: colors.primary, opacity: loading ? 0.7 : 1 },
              ]}
              onPress={handleLogin}
            >
              {loading ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Text style={styles.loginBtnText}>Login</Text>
              )}
            </TouchableOpacity>

            <View style={styles.orRow}>
              <View style={styles.line} />
              <Text style={styles.orText}>Or login with</Text>
              <View style={styles.line} />
            </View>

            <View style={styles.socialRow}>
              <TouchableOpacity style={styles.socialBtn}>
                <Ionicons name="logo-google" size={28} color={"#000"} />
              </TouchableOpacity>
            </View>
          </View>
        </TouchableWithoutFeedback>
      </ScrollView>

      <View
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          bottom: -180,
          zIndex: 999,
        }}
      >
        <AppSnackbar
          visible={snackbar.visible}
          message={snackbar.message}
          type={snackbar.type}
          onDismiss={hideSnackbar}
          screen={"DigitalLibrary"}
        />
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  inputWrapper: {
    gap: 16,
  },
  inputIconRow: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1.8,
    borderColor: "#e8e8e8",
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  input: {
    flex: 1,
    marginLeft: 10,
    color: "#222",
  },
  optionsRow: {
    flexDirection: "row",
    marginVertical: 12,
    justifyContent: "flex-end",
    paddingEnd: 8,
  },
  optionText: { fontSize: 14, fontWeight: "600" },
  loginBtn: {
    paddingVertical: 14,
    borderRadius: 30,
    alignItems: "center",
    marginTop: 5,
  },
  loginBtnText: { color: "#fff", fontWeight: "bold", fontSize: 16 },
  orRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 12,
  },
  line: {
    flex: 1,
    height: 1,
    backgroundColor: "#e8e8e8",
  },
  orText: {
    textAlign: "center",
    color: "#666",
    fontWeight: "600",
    marginVertical: 16,
    fontSize: 14,
  },
  socialRow: {
    flexDirection: "row",
    justifyContent: "space-around",
  },
  socialBtn: {
    backgroundColor: "#fff",
    padding: 14,
    borderRadius: 100,
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 0.2,
    borderColor: "#e8e8e8",
    elevation: 1.8,
  },
});
