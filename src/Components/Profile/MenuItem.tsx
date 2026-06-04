import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
} from "react-native";
import React, { useState } from "react";
import { MotiView } from "moti";
import {
  Heart,
  User,
  ChevronRight,
  FileText,
  SquarePen,
  Bell,
  Sun,
  FileCheck,
  ShoppingCart,
} from "lucide-react-native";
import { useNavigation, useTheme } from "@react-navigation/native";
import { useThemeStore } from "../../Constants/Context/useThemeStore";
import { useAppTheme } from "../../Constants/Colors/useAppTheme";


export default function MenuItem({
  icon: Icon,
  label,
  rightText,
  index,
  action,
  menuItems,
  colors,
  theme
}: any) {
  const [isThemeModalVisible, setIsThemeModalVisible] = useState(false);
  const navigation = useNavigation();
  

  return (
    <MotiView
      from={{ opacity: 0, translateX: -20 }}
      animate={{ opacity: 1, translateX: 0 }}
      transition={{
        type: "timing",
        duration: 400,
        delay: index * 80,
      }}
    >
      <TouchableOpacity
        style={[
          styles.menuItem,
          { borderBottomColor: colors.border },
          index === menuItems.length - 1 && { borderBottomWidth: 0 },
        ]}
        activeOpacity={0.7}
        onPress={action}
      >
        <View style={styles.menuItemLeft}>
          <View
            style={[styles.iconContainer, { backgroundColor: colors.surface }]}
          >
            <Icon size={20} color={colors.text} strokeWidth={2} />
          </View>
          <Text style={[styles.menuItemText, { color: colors.text }]}>
            {label}
          </Text>
        </View>
        <View style={styles.menuItemRight}>
          {rightText && (
            <Text style={[styles.rightText, { color: colors.text }]}>
              {rightText}
            </Text>
          )}
          <ChevronRight
            size={20}
            color={theme === "Dark" ? "#9CA3AF" : "#9CA3AF"}
            strokeWidth={2}
          />
        </View>
      </TouchableOpacity>
    </MotiView>
  );
}

const styles = StyleSheet.create({
  
  menuItem: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 16,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
  },
  menuItemLeft: {
    flexDirection: "row",
    alignItems: "center",
  },
  iconContainer: {

    width: 36,
    height: 36,
    borderRadius: 8,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },
  menuItemText: {
    fontSize: 16,
    fontWeight: "500",
  },
  menuItemRight: {
    flexDirection: "row",
    alignItems: "center",
  },
  rightText: {
    fontSize: 15,
    marginRight: 8,
  },
});
