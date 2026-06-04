import React from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Modal,
  Dimensions,
  TouchableWithoutFeedback,
} from "react-native";
import { MotiView } from "moti";
import { Sun, Moon, X } from "lucide-react-native";
import COLORS from "../../Constants/Colors/colors";
import { useThemeStore } from "../../Constants/Context/useThemeStore";
import { useAppTheme } from "../../Constants/Colors/useAppTheme";

const { height } = Dimensions.get("window");

interface ThemeModalProps {
  visible: boolean;
  onClose: () => void;
  selectedTheme: "Light" | "Dark";
  onSelectTheme: (theme: "Light" | "Dark") => void;
}
 
const ThemeModal: React.FC<ThemeModalProps> = ({
  visible,
  onClose,
  selectedTheme,
  onSelectTheme,
}) => {
  const colors = useAppTheme();
  const { theme } = useThemeStore();

const handleThemeSelect = (selectedTheme: "Light" | "Dark") => {
  onSelectTheme(selectedTheme); 
  setTimeout(() => {
    onClose(); 
  }, 250);
};


  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
      statusBarTranslucent
    >
      <TouchableWithoutFeedback onPress={onClose}>
        <View style={[styles.overlay, { backgroundColor: theme === "Dark" ? "rgba(255, 255, 255, 0.08)" : "rgba(0, 0, 0, 0.5)"
            }]}>
          <TouchableWithoutFeedback>
            <MotiView
              from={{ translateY: height }}
              animate={{ translateY: visible ? 0 : height }}
              transition={{
                type: "spring",
                damping: 30,
                stiffness: 300,
              }}
              style={[
                styles.modalContainer,
                { backgroundColor: colors.background },
              ]}
            >
              {/* Handle Bar */}
              <View
                style={[
                  styles.handleBar,
                  {
                    backgroundColor:
                      theme === "Dark" ? "#3A3A3A" : "#E5E7EB",
                  },
                ]}
              />

              {/* Header */}
              <View style={styles.header}>
                <Text style={[styles.title, { color: colors.text }]}>
                  Choose Theme
                </Text>
                <TouchableOpacity
                  onPress={onClose}
                  style={[
                    styles.closeButton,
                    { backgroundColor: colors.card },
                  ]}
                  activeOpacity={0.7}
                >
                  <X
                    size={24}
                    color={theme === "Dark" ? "#9CA3AF" : "#6B7280"}
                    strokeWidth={2}
                  />
                </TouchableOpacity>
              </View>

              <Text
                style={[
                  styles.subtitle,
                  {
                    color: theme === "Dark" ? "#9CA3AF" : "#6B7280",
                  },
                ]}
              >
                Select your preferred theme for the app
              </Text>

              {/* Theme Options */}
              <View style={styles.optionsContainer}>
                {/* Light Theme Option */}
                <MotiView
                  from={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ type: "spring", delay: 100 }}
                >
                  <TouchableOpacity
                    style={[
                      styles.themeOption,
                      {
                        backgroundColor: colors.card,
                        borderColor:
                          selectedTheme === "Light"
                            ? colors.primary
                            : colors.border,
                      },
                      selectedTheme === "Light" && {
                        shadowColor: colors.primary,
                        shadowOffset: { width: 0, height: 4 },
                        shadowOpacity: 0.15,
                        shadowRadius: 12,
                        elevation: 5,
                      },
                    ]}
                    onPress={() => handleThemeSelect("Light")}
                    activeOpacity={0.7}
                  >
                    <View
                      style={[
                        styles.iconWrapper,
                        {
                          backgroundColor:
                            selectedTheme === "Light"
                              ? theme === "Dark"
                                ? "#2A2A2A"
                                : "#E8EFFF"
                              : colors.background,
                        },
                      ]}
                    >
                      <Sun
                        size={32}
                        color={
                          selectedTheme === "Light"
                            ? colors.primary
                            : theme === "Dark"
                            ? "#6B7280"
                            : "#6B7280"
                        }
                        strokeWidth={2}
                      />
                    </View>

                    <View style={styles.themeContent}>
                      <Text
                        style={[
                          styles.themeName,
                          {
                            color:
                              selectedTheme === "Light"
                                ? colors.primary
                                : colors.text,
                          },
                        ]}
                      >
                        Light Theme
                      </Text>
                      <Text
                        style={[
                          styles.themeDescription,
                          {
                            color:
                              theme === "Dark" ? "#9CA3AF" : "#6B7280",
                          },
                        ]}
                      >
                        Bright and clean interface
                      </Text>
                    </View>

                    {/* Radio Button */}
                    <View
                      style={[
                        styles.radioOuter,
                        {
                          borderColor:
                            selectedTheme === "Light"
                              ? colors.primary
                              : theme === "Dark"
                              ? "#4B5563"
                              : "#D1D5DB",
                        },
                      ]}
                    >
                      {selectedTheme === "Light" && (
                        <MotiView
                          from={{ scale: 0 }}
                          animate={{ scale: 1 }}
                          transition={{ type: "spring", damping: 15 }}
                          style={[
                            styles.radioInner,
                            { backgroundColor: colors.primary },
                          ]}
                        />
                      )}
                    </View>
                  </TouchableOpacity>
                </MotiView>

                {/* Dark Theme Option */}
                <MotiView
                  from={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ type: "spring", delay: 200 }}
                >
                  <TouchableOpacity
                    style={[
                      styles.themeOption,
                      {
                        backgroundColor: colors.card,
                        borderColor:
                          selectedTheme === "Dark"
                            ? colors.primary
                            : colors.border,
                      },
                      selectedTheme === "Dark" && {
                        shadowColor: colors.primary,
                        shadowOffset: { width: 0, height: 4 },
                        shadowOpacity: 0.15,
                        shadowRadius: 12,
                        elevation: 5,
                      },
                    ]}
                    onPress={() => handleThemeSelect("Dark")}
                    activeOpacity={0.7}
                  >
                    <View
                      style={[
                        styles.iconWrapper,
                        {
                          backgroundColor:
                            selectedTheme === "Dark"
                              ? theme === "Dark"
                                ? "#2A2A2A"
                                : "#E8EFFF"
                              : colors.background,
                        },
                      ]}
                    >
                      <Moon
                        size={32}
                        color={
                          selectedTheme === "Dark"
                            ? colors.primary
                            : theme === "Dark"
                            ? "#6B7280"
                            : "#6B7280"
                        }
                        strokeWidth={2}
                      />
                    </View>

                    <View style={styles.themeContent}>
                      <Text
                        style={[
                          styles.themeName,
                          {
                            color:
                              selectedTheme === "Dark"
                                ? colors.primary
                                : colors.text,
                          },
                        ]}
                      >
                        Dark Theme
                      </Text>
                      <Text
                        style={[
                          styles.themeDescription,
                          {
                            color:
                              theme === "Dark" ? "#9CA3AF" : "#6B7280",
                          },
                        ]}
                      >
                        Easy on the eyes at night
                      </Text>
                    </View>

                    {/* Radio Button */}
                    <View
                      style={[
                        styles.radioOuter,
                        {
                          borderColor:
                            selectedTheme === "Dark"
                              ? colors.primary
                              : theme === "Dark"
                              ? "#4B5563"
                              : "#D1D5DB",
                        },
                      ]}
                    >
                      {selectedTheme === "Dark" && (
                        <MotiView
                          from={{ scale: 0 }}
                          animate={{ scale: 1 }}
                          transition={{ type: "spring", damping: 15 }}
                          style={[
                            styles.radioInner,
                            { backgroundColor: colors.primary },
                          ]}
                        />
                      )}
                    </View>
                  </TouchableOpacity>
                </MotiView>
              </View>

              {/* Apply Button */}
              <MotiView
                from={{ opacity: 0, translateY: 20 }}
                animate={{ opacity: 1, translateY: 0 }}
                transition={{ type: "spring", delay: 300 }}
              >
                {/* <TouchableOpacity
                  style={[
                    styles.applyButton,
                    {
                      backgroundColor: colors.primary,
                      shadowColor: colors.primary,
                    },
                  ]}
                  onPress={onClose}
                  activeOpacity={0.8}
                >
                  <Text style={styles.applyButtonText}>Apply Theme</Text>
                </TouchableOpacity> */}
              </MotiView>
            </MotiView>
          </TouchableWithoutFeedback>
        </View>
      </TouchableWithoutFeedback>
    </Modal>
  );
};

export default ThemeModal;

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: "flex-end",
  },
  modalContainer: {
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
    paddingHorizontal: 24,
    paddingTop: 12,
    paddingBottom: 34,
    maxHeight: height * 0.7,
  },
  handleBar: {
    width: 40,
    height: 5,
    borderRadius: 3,
    alignSelf: "center",
    marginBottom: 20,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  title: {
    fontSize: 26,
    fontWeight: "800",
    letterSpacing: -0.5,
  },
  closeButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: "center",
    alignItems: "center",
  },
  subtitle: {
    fontSize: 15,
    marginBottom: 24,
    lineHeight: 22,
  },
  optionsContainer: {
    gap: 16,
    marginBottom: 24,
  },
  themeOption: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 20,
    padding: 18,
    borderWidth: 2,
  },
  iconWrapper: {
    width: 60,
    height: 60,
    borderRadius: 16,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 16,
  },
  themeContent: {
    flex: 1,
  },
  themeName: {
    fontSize: 18,
    fontWeight: "700",
    marginBottom: 4,
    letterSpacing: -0.3,
  },
  themeDescription: {
    fontSize: 14,
    lineHeight: 20,
  },
  radioOuter: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    justifyContent: "center",
    alignItems: "center",
  },
  radioInner: {
    width: 14,
    height: 14,
    borderRadius: 7,
  },
  applyButton: {
    borderRadius: 16,
    paddingVertical: 16,
    alignItems: "center",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 6,
  },
  applyButtonText: {
    color: "#FFFFFF",
    fontSize: 17,
    fontWeight: "800",
    letterSpacing: 0.5,
  },
});