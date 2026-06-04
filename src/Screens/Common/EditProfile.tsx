import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Image,
  ActivityIndicator,
  Alert,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { MotiView, MotiText } from "moti";
import { useNavigation } from "@react-navigation/native";
import { ArrowLeft, Camera, User, CheckCircle2 } from "lucide-react-native";
import * as ImagePicker from "expo-image-picker";
import { useAppTheme } from "../../Constants/Colors/useAppTheme";
import { useThemeStore } from "../../Constants/Context/useThemeStore";
import { useUserProfileStore } from "../../Constants/Context/useUserProfileStore";
import { get__UserProfile, editUserProfile } from "../../API/EndPoint/User";
import { useSnackbar } from "../../Components/AppSnackbar/useSnackbar";
import { AppSnackbar } from "../../Components/AppSnackbar/AppSnackbar";

export default function EditProfile() {
  const navigation = useNavigation();
  const colors = useAppTheme();
  const { theme } = useThemeStore();
  const { userProfile, setUserProfile } = useUserProfileStore();
  const { snackbar, showSnackbar, hideSnackbar } = useSnackbar();

  // The store holds an array — always read index 0
  const currentProfile = Array.isArray(userProfile)
    ? userProfile[0]
    : (userProfile as any);

  const [name, setName] = useState<string>(currentProfile?.name ?? "");
  const [selectedImage, setSelectedImage] = useState<{
    uri: string;
    type: string;
    name: string;
  } | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isFetching, setIsFetching] = useState(false);
  const [nameError, setNameError] = useState("");

  // Always fetch fresh profile from server on mount
  useEffect(() => {
    const fetchProfile = async () => {
      setIsFetching(true);
      try {
        const data = await get__UserProfile();
        if (data?.user) {
          // Store expects an array — wrap the single user object
          setUserProfile([data.user]);
          setName(data.user?.name ?? "");
        }
      } catch (error) {
        console.log("Failed to fetch profile:", error);
      } finally {
        setIsFetching(false);
      }
    };
    fetchProfile();
  }, []);

  const currentAvatar =
    currentProfile?.profilePicture?.url ||
    "https://cdn-icons-png.flaticon.com/128/4322/4322991.png";

  const handlePickImage = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== "granted") {
      Alert.alert(
        "Permission Required",
        "Please allow access to your photo library to update your profile picture."
      );
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });

    if (!result.canceled && result.assets.length > 0) {
      const asset = result.assets[0];
      const fileName = asset.uri.split("/").pop() ?? "profile.jpg";
      const mimeType = asset.mimeType ?? "image/jpeg";
      setSelectedImage({ uri: asset.uri, type: mimeType, name: fileName });
    }
  };

  const validate = () => {
    if (!name.trim()) {
      setNameError("Name is required");
      return false;
    }
    if (name.trim().length < 2) {
      setNameError("Name must be at least 2 characters");
      return false;
    }
    setNameError("");
    return true;
  };

  const handleSave = async () => {
    if (!validate()) return;

    const userId = currentProfile?._id ?? currentProfile?.id;
    if (!userId) {
      showSnackbar("User ID not found. Please re-login.", "error");
      return;
    }

    setIsLoading(true);

    try {
      const formData = new FormData();
      formData.append("name", name.trim());

      if (selectedImage) {
        formData.append("image", {
          uri: selectedImage.uri,
          type: selectedImage.type,
          name: selectedImage.name,
        } as any);
      }
       console.log("Submitting form data:");
      const response = await editUserProfile(userId, formData);

      if (response?.success) {
        const updatedUser = response.user;

        // Update store — keep as array, merge updated fields
        setUserProfile([
          {
            ...currentProfile,
            name: updatedUser.name,
            ...(selectedImage && {
              profilePicture: { url: selectedImage.uri },
            }),
          },
        ]);

        showSnackbar("Profile updated successfully!", "success");
        setTimeout(() => navigation.goBack(), 1400);
      }
    } catch (error: any) {
      showSnackbar(
        error?.response?.data?.message || "Failed to update profile. Try again.",
        "error"
      );
    } finally {
      setIsLoading(false);
    }
  };

  const avatarSource = selectedImage
    ? { uri: selectedImage.uri }
    : { uri: currentAvatar };

  // Loading state while fetching fresh profile
  if (isFetching) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
        <View style={[styles.header, { borderBottomColor: colors.border }]}>
          <TouchableOpacity
            onPress={() => navigation.goBack()}
            style={[styles.backBtn, { backgroundColor: colors.card }]}
            activeOpacity={0.7}
          >
            <ArrowLeft size={20} color={colors.text} strokeWidth={2.5} />
          </TouchableOpacity>
          <Text style={[styles.headerTitle, { color: colors.text }]}>My Profile</Text>
          <View style={{ width: 40 }} />
        </View>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={colors.primary} />
          <Text style={[styles.loadingText, { color: colors.subText }]}>
            Loading profile...
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Header */}
      <View style={[styles.header, { borderBottomColor: colors.border }]}>
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={[styles.backBtn, { backgroundColor: colors.card }]}
          activeOpacity={0.7}
        >
          <ArrowLeft size={20} color={colors.text} strokeWidth={2.5} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: colors.text }]}>
          My Profile
        </Text>
        <View style={{ width: 40 }} />
      </View>

      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={{ flex: 1 }}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {/* Avatar Section */}
          <MotiView
            from={{ opacity: 0, scale: 0.85 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ type: "spring", damping: 14, stiffness: 100, delay: 80 }}
            style={styles.avatarSection}
          >
            <View style={styles.avatarWrapper}>
              <View
                style={[styles.avatarRing, { borderColor: colors.primary + "50" }]}
              >
                <Image source={avatarSource} style={styles.avatar} />
              </View>

              {/* Camera button */}
              <TouchableOpacity
                onPress={handlePickImage}
                activeOpacity={0.85}
                style={[styles.cameraBtn, { backgroundColor: colors.primary }]}
              >
                <Camera size={18} color="#fff" strokeWidth={2.2} />
              </TouchableOpacity>
            </View>

            <MotiText
              from={{ opacity: 0, translateY: 8 }}
              animate={{ opacity: 1, translateY: 0 }}
              transition={{ type: "timing", duration: 400, delay: 200 }}
              style={[styles.changePhotoText, { color: colors.primary }]}
            >
              {selectedImage ? "Photo selected ✓" : "Tap camera to change photo"}
            </MotiText>
          </MotiView>

          {/* Info Card */}
          <MotiView
            from={{ opacity: 0, translateY: 20 }}
            animate={{ opacity: 1, translateY: 0 }}
            transition={{ type: "timing", duration: 450, delay: 200 }}
            style={[
              styles.card,
              { backgroundColor: colors.card, borderColor: colors.border },
            ]}
          >
            <Text style={[styles.cardTitle, { color: colors.text }]}>
              Personal Information
            </Text>

            {/* Name Field */}
            <View style={styles.fieldGroup}>
              <Text style={[styles.label, { color: colors.subText }]}>
                Full Name
              </Text>
              <View
                style={[
                  styles.inputRow,
                  {
                    backgroundColor: theme === "Dark" ? "#1E1E1E" : "#F6F6F8",
                    borderColor: nameError
                      ? "#EF4444"
                      : name.length > 0
                      ? colors.primary + "80"
                      : colors.border,
                  },
                ]}
              >
                <User
                  size={18}
                  color={nameError ? "#EF4444" : colors.primary}
                  strokeWidth={2}
                />
                <TextInput
                  value={name}
                  onChangeText={(t) => {
                    setName(t);
                    if (nameError) setNameError("");
                  }}
                  placeholder="Enter your full name"
                  placeholderTextColor={theme === "Dark" ? "#555" : "#ADADAD"}
                  style={[styles.input, { color: colors.text }]}
                  autoCapitalize="words"
                />
                {name.length > 1 && !nameError && (
                  <CheckCircle2 size={18} color={colors.primary} strokeWidth={2} />
                )}
              </View>
              {nameError ? (
                <MotiText
                  from={{ opacity: 0, translateY: -6 }}
                  animate={{ opacity: 1, translateY: 0 }}
                  style={styles.errorText}
                >
                  {nameError}
                </MotiText>
              ) : null}
            </View>

            {/* Read-only Email */}
            <View style={styles.fieldGroup}>
              <Text style={[styles.label, { color: colors.subText }]}>
                Email Address
              </Text>
              <View
                style={[
                  styles.inputRow,
                  styles.readOnlyRow,
                  {
                    backgroundColor: theme === "Dark" ? "#181818" : "#F0F0F5",
                    borderColor: colors.border,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.readOnlyText,
                    { color: theme === "Dark" ? "#6B7280" : "#9CA3AF" },
                  ]}
                >
                  {currentProfile?.email ?? ""}
                </Text>
                <View style={styles.readOnlyBadge}>
                  <Text style={styles.readOnlyBadgeText}>Read-only</Text>
                </View>
              </View>
            </View>
          </MotiView>

          {/* Save Button */}
          <MotiView
            from={{ opacity: 0, translateY: 20 }}
            animate={{ opacity: 1, translateY: 0 }}
            transition={{ type: "timing", duration: 450, delay: 350 }}
          >
            <TouchableOpacity
              onPress={handleSave}
              disabled={isLoading}
              activeOpacity={0.85}
              style={[
                styles.saveBtn,
                { backgroundColor: colors.primary, opacity: isLoading ? 0.72 : 1 },
              ]}
            >
              {isLoading ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Text style={styles.saveBtnText}>Save Changes</Text>
              )}
            </TouchableOpacity>
          </MotiView>
        </ScrollView>
      </KeyboardAvoidingView>

      <AppSnackbar
        visible={snackbar.visible}
        message={snackbar.message}
        type={snackbar.type}
        onDismiss={hideSnackbar}
        screen="EditProfile"
      />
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
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 28,
    paddingBottom: 60,
    gap: 20,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    gap: 14,
  },
  loadingText: { fontSize: 14, fontWeight: "500" },
  avatarSection: { alignItems: "center", marginBottom: 4 },
  avatarWrapper: { position: "relative", marginBottom: 12 },
  avatarRing: {
    width: 108,
    height: 108,
    borderRadius: 54,
    borderWidth: 3,
    justifyContent: "center",
    alignItems: "center",
  },
  avatar: { width: 100, height: 100, borderRadius: 50 },
  cameraBtn: {
    position: "absolute",
    bottom: 2,
    right: 2,
    width: 34,
    height: 34,
    borderRadius: 17,
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
  },
  changePhotoText: { fontSize: 13, fontWeight: "500" },
  card: {
    borderRadius: 16,
    borderWidth: 1.2,
    padding: 20,
    gap: 18,
  },
  cardTitle: { fontSize: 16, fontWeight: "700", marginBottom: 2 },
  fieldGroup: { gap: 8 },
  label: { fontSize: 13, fontWeight: "600", marginLeft: 2 },
  inputRow: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1.5,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 13,
    gap: 10,
  },
  readOnlyRow: { borderStyle: "dashed" },
  input: { flex: 1, fontSize: 15, fontWeight: "500" },
  readOnlyText: { flex: 1, fontSize: 15, fontWeight: "500" },
  readOnlyBadge: {
    backgroundColor: "#E5E7EB",
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  readOnlyBadgeText: { fontSize: 11, color: "#6B7280", fontWeight: "600" },
  errorText: { fontSize: 12, color: "#EF4444", marginLeft: 4 },
  saveBtn: {
    borderRadius: 14,
    paddingVertical: 16,
    alignItems: "center",
    shadowColor: "#5630B2",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 10,
    elevation: 6,
  },
  saveBtnText: { color: "#fff", fontSize: 16, fontWeight: "700" },
});