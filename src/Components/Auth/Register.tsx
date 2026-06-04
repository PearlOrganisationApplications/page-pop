import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  TouchableWithoutFeedback,
  Keyboard,
} from "react-native";
import { Ionicons, MaterialIcons } from "@expo/vector-icons";
import { MailCheck, LockKeyhole, Phone, UserRound } from "lucide-react-native";
import VerificationScreen from "../../Screens/Auth/Verification";
import { useAppTheme } from "../../Constants/Colors/useAppTheme";
import { UserRegister } from "../../API/EndPoint/Auth";
import { AppSnackbar } from "../AppSnackbar/AppSnackbar";
import { useSnackbar } from "../AppSnackbar/useSnackbar";

export default function Register({ navigation }: any) {
  const colors = useAppTheme();
  const { snackbar, showSnackbar, hideSnackbar } = useSnackbar();
  const [loading, setLoading] = useState(false);

  const [showPassword, setShowPassword] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phoneNumber: "",
    role: "USER",
    password: "",
  });

  const handleChange = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleRegister = async () => {
    if (
      !formData.name ||
      !formData.email ||
      !formData.phoneNumber ||
      !formData.password
    ) {
      showSnackbar("Please fill all fields", "error");
      return;
    }

    try {
      setLoading(true);
      const response = await UserRegister(formData);
      

      if (response?.success) {
        showSnackbar("Registration successful!", "success");
        setShowModal(true);
      } else {
        showSnackbar(response?.message || "Registration failed", "error");
      }
    } catch (error: any) {
      console.error("Register Error:", error?.response?.data);
      showSnackbar(
        error?.response?.data?.message || "Something went wrong",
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
        contentContainerStyle={{ flexGrow: 1, paddingBottom: 120 }}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        bounces={false}
      >
        <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
          <View style={styles.container}>
            <View style={styles.inputWrapper}>
              <View style={styles.inputIconRow}>
                <UserRound size={20} color={colors.primary} />
                <TextInput
                  placeholder="Full Name"
                  placeholderTextColor="#999"
                  style={styles.input}
                  value={formData.name}
                  onChangeText={(text) => handleChange("name", text)}
                />
              </View>

              <View style={styles.inputIconRow}>
                <MailCheck size={20} color={colors.primary} />
                <TextInput
                  placeholder="Email Address"
                  placeholderTextColor="#999"
                  style={styles.input}
                  value={formData.email}
                  onChangeText={(text) => handleChange("email", text)}
                  keyboardType="email-address"
                  autoCapitalize="none"
                />
              </View>

              <View style={styles.inputIconRow}>
                <Phone size={20} color={colors.primary} />
                <TextInput
                  placeholder="Phone Number"
                  placeholderTextColor="#999"
                  style={styles.input}
                  value={formData.phoneNumber}
                  onChangeText={(text) => handleChange("phoneNumber", text)}
                  keyboardType="phone-pad"
                />
              </View>

              <View style={styles.inputIconRow}>
                <LockKeyhole size={20} color={colors.primary} />
                <TextInput
                  placeholder="Password"
                  placeholderTextColor="#999"
                  style={styles.input}
                  secureTextEntry={!showPassword}
                  value={formData.password}
                  onChangeText={(text) => handleChange("password", text)}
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
              style={[
                styles.registerBtn,
                { backgroundColor: colors.primary, opacity: loading ? 0.6 : 1 },
              ]}
              onPress={handleRegister}
              disabled={loading}
            >
              <Text style={styles.registerBtnText}>
                {loading ? <ActivityIndicator size={20} color="#fff" /> : "Register"}
              </Text>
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

      <VerificationScreen
        visible={showModal}
        onClose={() => setShowModal(false)}
        navigation={navigation}
        userDetials={formData.email}
        type={"REGISTER"}
        colors={colors}
      />

      <AppSnackbar
        visible={snackbar.visible}
        message={snackbar.message}
        type={snackbar.type}
        onDismiss={hideSnackbar}
        screen={"Register"}
      />
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  inputWrapper: { gap: 16 },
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
    color: "#000",
  },
  registerBtn: {
    paddingVertical: 15,
    borderRadius: 30,
    alignItems: "center",
    marginTop: 20,
  },
  registerBtnText: { color: "#fff", fontWeight: "bold", fontSize: 16 },
  socialRow: {
    flexDirection: "row",
    justifyContent: "space-around",
  },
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