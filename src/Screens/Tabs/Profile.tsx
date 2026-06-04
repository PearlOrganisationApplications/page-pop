import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Modal,
  Image,
} from "react-native";
import React, { useState } from "react";
import { MotiView } from "moti";
import {
  Heart,
  FileText,
  Bell,
  Sun,
  Moon,
  FileCheck,
  ShoppingCart,
  MessagesSquare,
  Library,
  UserCircle,
  KeyRound,
} from "lucide-react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withTiming,
  interpolateColor,
  FadeIn,
  FadeOut,
} from "react-native-reanimated";
import { useNavigation } from "@react-navigation/native";
import ThemeModal from "../../Components/Model/ThemeModel";
import ConfirmationModel from "../../Components/Model/ConfirmationModel";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useThemeStore } from "../../Constants/Context/useThemeStore";
import { useAppTheme } from "../../Constants/Colors/useAppTheme";
import MenuItem from "../../Components/Profile/MenuItem";
import LottieView from "lottie-react-native";
import { useUserProfileStore } from "../../Constants/Context/useUserProfileStore";

// Animated Theme Toggle Component
const ThemeToggle = ({ theme, onToggle, colors }: any) => {
  const translateX = useSharedValue(0);
  const iconRotate = useSharedValue(0);

  React.useEffect(() => {
    translateX.value = withSpring(theme === "Dark" ? 24 : 0);
    iconRotate.value = withSpring(theme === "Dark" ? 180 : 0);
  }, [theme]);

  const thumbAnimatedStyle = useAnimatedStyle(() => {
    const backgroundColor = interpolateColor(
      translateX.value,
      [0, 24],
      ["#5630B2", "#F59E0B"]
    );
    return {
      transform: [{ translateX: translateX.value }],
      backgroundColor,
    };
  });

  const iconAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${iconRotate.value}deg` }],
  }));

  const containerAnimatedStyle = useAnimatedStyle(() => {
    const backgroundColor = interpolateColor(
      translateX.value,
      [0, 24],
      [
        theme === "Dark" ? "#1E1E1E" : "#E5E7EB",
        theme === "Dark" ? "#2A2A2A" : "#FEF3C7",
      ]
    );
    return { backgroundColor };
  });

  return (
    <TouchableOpacity
      onPress={onToggle}
      activeOpacity={0.8}
      style={styles.toggleContainer}
    >
      <Animated.View style={[styles.toggleTrack, containerAnimatedStyle]}>
        <Animated.View style={[styles.toggleThumb, thumbAnimatedStyle]}>
          <Animated.View style={iconAnimatedStyle}>
            {theme === "Light" ? (
              <Sun size={16} color="#FFFFFF" strokeWidth={2.5} />
            ) : (
              <Moon size={16} color="#FFFFFF" strokeWidth={2.5} />
            )}
          </Animated.View>
        </Animated.View>
        <View style={styles.toggleIcons}>
          <Sun
            size={14}
            color={theme === "Light" ? "#5630B2" : "#6B7280"}
            strokeWidth={2}
            style={styles.toggleIconLeft}
          />
          <Moon
            size={14}
            color={theme === "Dark" ? "#F59E0B" : "#6B7280"}
            strokeWidth={2}
            style={styles.toggleIconRight}
          />
        </View>
      </Animated.View>
      <Text style={[styles.toggleLabel, { color: colors.text }]}>
        {theme === "Light" ? "Light Mode" : "Dark Mode"}
      </Text>
    </TouchableOpacity>
  );
};

// Theme Change Animation Overlay
const ThemeChangeOverlay = ({
  visible,
  theme,
}: {
  visible: boolean;
  theme: string;
}) => {
  if (!visible) return null;
  return (
    <Modal transparent visible={visible} animationType="none">
      <Animated.View
        entering={FadeIn.duration(200)}
        exiting={FadeOut.duration(200)}
        style={styles.overlayContainer}
      >
        <View style={styles.lottieContainer}>
          <LottieView
            source={require("../../assets/animations/Theme.json")}
            autoPlay
            loop={false}
            style={styles.lottie}
          />
        </View>
      </Animated.View>
    </Modal>
  );
};

export default function Profile() {
  const [isThemeModalVisible, setIsThemeModalVisible] = useState(false);
  const [isThemeChanging, setIsThemeChanging] = useState(false);
  const navigation = useNavigation();
  const [isLogoutModalVisible, setIsLogoutModalVisible] = useState(false);
  const colors = useAppTheme();
  const { theme, setTheme } = useThemeStore();
  const { userProfile } = useUserProfileStore();

  const handleThemeToggle = async () => {
    const newTheme = theme === "Light" ? "Dark" : "Light";
    setIsThemeChanging(true);
    setTimeout(() => {
      setTheme(newTheme);
      setTimeout(() => {
        setIsThemeChanging(false);
      }, 1200);
    }, 100);
  };

  const menuItems = [
    {
      icon: UserCircle,
      label: "My Profile",
      action: () => navigation.navigate("EditProfile" as never),
    },
    {
      icon: KeyRound,
      label: "Change Password",
      action: () => navigation.navigate("ChangePasswordScreen" as never),
    },
    {
      icon: Library,
      label: "My Library",
      action: () => navigation.navigate("MyBooks" as never),
    },
    {
      icon: ShoppingCart,
      label: "Cart",
      action: () => navigation.navigate("CartScreen" as never),
    },
    {
      icon: Bell,
      label: "Notification",
      action: () => navigation.navigate("NotificationScreen" as never),
    },
    {
      icon: Heart,
      label: "Wishlist",
      action: () => navigation.navigate("WishlistScreen" as never),
    },
    {
      icon: MessagesSquare,
      label: "Chat Us",
      action: () => navigation.navigate("SupportChatScreen" as never),
    },
    {
      icon: FileText,
      label: "Privacy Policy",
      action: () => navigation.navigate("PrivacyPolicyScreen" as never),
    },
    {
      icon: FileCheck,
      label: "Terms & Conditions",
      action: () => navigation.navigate("TermsAndConditions" as never),
    },
  ];

  const handleLogout = async () => {
    await AsyncStorage.removeItem("user__token");
    (navigation as any).replace("AuthScreen");
    setIsLogoutModalVisible(false);
  };

  // Resolve profile picture and name safely
  const profilePicture =
    (Array.isArray(userProfile)
      ? userProfile[0]?.profilePicture?.url
      : (userProfile as any)?.profilePicture?.url) ||
    "https://cdn-icons-png.flaticon.com/128/4322/4322991.png";

const profileName = Array.isArray(userProfile)
  ? userProfile[0]?.name ?? ""
  : (userProfile as any)?.name ?? "";

const profileEmail = Array.isArray(userProfile)
  ? userProfile[0]?.email ?? ""
  : (userProfile as any)?.email ?? "";

  return (
    <SafeAreaView
      style={[styles.container, { backgroundColor: colors.background }]}
    >
      {/* Header */}
      <View style={[styles.header, { backgroundColor: colors.background }]}>
        <Text style={[styles.headerTitle, { color: colors.text }]}>
          Profile
        </Text>
        <TouchableOpacity onPress={() => setIsLogoutModalVisible(true)}>
          <Text style={styles.logoutText}>Logout</Text>
        </TouchableOpacity>
      </View>

      <ScrollView
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Profile Section — avatar only, no edit button here */}
        <MotiView
          from={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ type: "spring", damping: 15, stiffness: 100, delay: 100 }}
          style={styles.profileSection}
        >
          <View style={styles.avatarContainer}>
            <MotiView
              animate={{ scale: [1, 1.08, 1] }}
              transition={{ type: "timing", duration: 2000, loop: true }}
            >
              <View
                style={[
                  styles.avatarRing,
                  { borderColor: colors.primary + "40" },
                ]}
              >
                <Image
                  source={{ uri: profilePicture }}
                  style={styles.avatarImage}
                />
              </View>
            </MotiView>
          </View>

          <MotiView
            from={{ opacity: 0, translateY: 10 }}
            animate={{ opacity: 1, translateY: 0 }}
            transition={{ type: "timing", duration: 500, delay: 300 }}
          >
            <Text style={[styles.profileName, { color: colors.text }]}>
              {profileName}
            </Text>
            <Text
              style={[
                styles.profileId,
                { color: theme === "Dark" ? "#9CA3AF" : "#6B7280" },
              ]}
            >
              {profileEmail}
            </Text>
          </MotiView>
        </MotiView>

        {/* Theme Toggle Card */}
        <MotiView
          from={{ opacity: 0, translateY: 20 }}
          animate={{ opacity: 1, translateY: 0 }}
          transition={{ type: "timing", duration: 500, delay: 350 }}
        >
          <View
            style={[
              styles.themeCard,
              { backgroundColor: colors.card, borderColor: colors.border },
            ]}
          >
            <View style={styles.themeCardHeader}>
              <View style={styles.themeCardLeft}>
                <View
                  style={[
                    styles.themeIconContainer,
                    { backgroundColor: colors.lightPrimary },
                  ]}
                >
                  {theme === "Light" ? (
                    <Sun size={20} color={colors.primary} strokeWidth={2} />
                  ) : (
                    <Moon size={20} color={colors.primary} strokeWidth={2} />
                  )}
                </View>
                <View>
                  <Text style={[styles.themeCardTitle, { color: colors.text }]}>
                    Appearance
                  </Text>
                  <Text
                    style={[styles.themeCardSubtitle, { color: colors.subText }]}
                  >
                    Customize your theme
                  </Text>
                </View>
              </View>
              <ThemeToggle theme={theme} onToggle={handleThemeToggle} colors={colors} />
            </View>
          </View>
        </MotiView>

        {/* Settings Section */}
        <MotiView
          from={{ opacity: 0, translateY: 20 }}
          animate={{ opacity: 1, translateY: 0 }}
          transition={{ type: "timing", duration: 500, delay: 400 }}
        >
          <Text style={[styles.sectionTitle, { color: colors.text }]}>
            Settings
          </Text>
        </MotiView>

        {/* Menu Items */}
        <View
          style={[
            styles.menuContainer,
            { backgroundColor: colors.card, borderColor: colors.border },
          ]}
        >
          {menuItems.map((item, index) => (
            <MenuItem
              key={item.label}
              icon={item.icon}
              label={item.label}
              index={index}
              action={item.action}
              menuItems={menuItems}
              colors={colors}
              theme={theme}
            />
          ))}
        </View>

        <View style={{ height: 100 }} />
      </ScrollView>

      <ThemeChangeOverlay
        visible={isThemeChanging}
        theme={theme === "Light" ? "Dark" : "Light"}
      />

      <ThemeModal
        visible={isThemeModalVisible}
        onClose={() => setIsThemeModalVisible(false)}
        selectedTheme={theme}
        onSelectTheme={(selected) => setTheme(selected)}
      />

      <ConfirmationModel
        visible={isLogoutModalVisible}
        heading="Logout"
        description="Are you sure you want to logout?"
        onCancel={() => setIsLogoutModalVisible(false)}
        onConfirm={handleLogout}
        cancelText="Cancel"
        confirmText="Yes, Logout"
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingBottom: 10,
  },
  headerTitle: { fontSize: 24, fontWeight: "700" },
  logoutText: { fontSize: 16, color: "#EF4444", fontWeight: "500" },
  scrollView: { flex: 1 },
  scrollContent: { paddingHorizontal: 20 },
  profileSection: {
    alignItems: "center",
    paddingVertical: 20,
    marginBottom: 10,
  },
  avatarContainer: { marginBottom: 15 },
  avatarRing: {
    width: 104,
    height: 104,
    borderRadius: 52,
    borderWidth: 3,
    justifyContent: "center",
    alignItems: "center",
  },
  avatarImage: {
    width: 96,
    height: 96,
    borderRadius: 48,
  },
  profileName: {
    fontSize: 22,
    fontWeight: "700",
    textAlign: "center",
    marginBottom: 5,
  },
  profileId: { fontSize: 13, textAlign: "center", marginBottom: 12 },
  themeCard: {
    borderRadius: 16,
    borderWidth: 1.2,
    padding: 16,
    marginBottom: 20,
  },
  themeCardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  themeCardLeft: { flexDirection: "row", alignItems: "center", flex: 1 },
  themeIconContainer: {
    width: 44,
    height: 44,
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },
  themeCardTitle: { fontSize: 16, fontWeight: "600", marginBottom: 2 },
  themeCardSubtitle: { fontSize: 13, fontWeight: "400" },
  toggleContainer: { alignItems: "center", gap: 8 },
  toggleTrack: {
    width: 52,
    height: 28,
    borderRadius: 14,
    padding: 2,
    justifyContent: "center",
    position: "relative",
  },
  toggleThumb: {
    width: 24,
    height: 24,
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 3,
    elevation: 3,
  },
  toggleIcons: {
    position: "absolute",
    width: "100%",
    flexDirection: "row",
    justifyContent: "space-between",
    paddingHorizontal: 6,
    pointerEvents: "none",
  },
  toggleIconLeft: { marginLeft: 2 },
  toggleIconRight: { marginRight: 2 },
  toggleLabel: { fontSize: 11, fontWeight: "600", marginTop: -4 },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "700",
    marginBottom: 15,
    marginTop: 10,
  },
  menuContainer: {
    borderRadius: 16,
    paddingVertical: 8,
    borderWidth: 1.2,
  },
  overlayContainer: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.85)",
    justifyContent: "center",
    alignItems: "center",
  },
  lottieContainer: { alignItems: "center", justifyContent: "center" },
  lottie: { width: 200, height: 200 },
});