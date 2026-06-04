import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  Dimensions,
  TouchableOpacity,
  FlatList,
  ActivityIndicator,
} from "react-native";
import { useNavigation } from "@react-navigation/native";
import { MotiView, AnimatePresence } from "moti";
import {
  ArrowLeft,
  Send,
  Wallet,
  XCircle,
  CheckCircle,
} from "lucide-react-native";
import { useThemeStore } from "../../Constants/Context/useThemeStore";
import { useAppTheme } from "../../Constants/Colors/useAppTheme";
import { SafeAreaView } from "react-native-safe-area-context";

const { width, height } = Dimensions.get("window");

const DUMMY_NOTIFICATIONS = [
  {
    id: "1",
    title: "Donation Successful",
    message: "Your donation to the orphans in Libya is successful.",
    icon: Send,
    color: "#E6F7EC",
  },
  {
    id: "2",
    title: "USDT Deposit received",
    message: "You received $370 USDT from 0xDc9AE3AE3E8acA2786e1690D...",
    icon: Wallet,
    color: "#E8F6FA",
  },
  {
    id: "3",
    title: "Donation Cancelled",
    message: "Your donation to WHO is cancelled.",
    icon: XCircle,
    color: "#FFF2F2",
  },
  {
    id: "4",
    title: "Campaign Completed",
    message: "QTS foundation completes $57,000 fundraiser.",
    icon: CheckCircle,
    color: "#FFF8E1",
  },
];

export default function Notification() {
  const navigation = useNavigation();
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const colors = useAppTheme();
  const { theme } = useThemeStore();

  const API_URL = "https://yourapi.com/notifications";

  useEffect(() => {
    const fetchNotifications = async () => {
      try {
        const response = await fetch(API_URL);
        const text = await response.text();

        let data;
        try {
          data = JSON.parse(text);
        } catch {
          console.warn("⚠️ Invalid JSON, using dummy data instead.");
          setNotifications(DUMMY_NOTIFICATIONS as any);
          return;
        }

        const apiData = data?.notification || data?.data || [];

        if (!Array.isArray(apiData) || apiData.length === 0) {
          setNotifications(DUMMY_NOTIFICATIONS as any);
        } else {
          setNotifications(apiData as any);
        }
      } catch (error) {
        console.warn("Notification fetch error:", error);
        setNotifications(DUMMY_NOTIFICATIONS as any);
      } finally {
        setLoading(false);
      }
    };

    fetchNotifications();
  }, []);

  const clearAll = () => setNotifications([]);

  const themedStyles = styles(colors);

  return (
    <SafeAreaView style={themedStyles.container}>
      {/* Header */}
      <View style={themedStyles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <ArrowLeft color={colors.text} size={22} />
        </TouchableOpacity>

        <Text style={themedStyles.title}>Notification</Text>

        {notifications.length > 0 ? (
          <TouchableOpacity onPress={clearAll}>
            <Text style={themedStyles.clearAll}>Clear All</Text>
          </TouchableOpacity>
        ) : (
          <View style={{ width: 60 }} />
        )}
      </View>

      {/* Loader */}
      {loading ? (
        <View style={themedStyles.loader}>
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      ) : (
        <AnimatePresence>
          {notifications.length > 0 ? (
            <MotiView
              key="list"
              from={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 300 }}
              style={{ flex: 1 }}
            >
              <FlatList
                data={notifications}
                keyExtractor={(item: any, i) =>
                  item?.id?.toString() || i.toString()
                }
                showsVerticalScrollIndicator={false}
                contentContainerStyle={{ paddingBottom: 40 }}
                renderItem={({ item, index }) => {
                  const Icon = item.icon || Send;
                  return (
                    <MotiView
                      from={{ translateY: 20, opacity: 0 }}
                      animate={{ translateY: 0, opacity: 1 }}
                      transition={{
                        type: "timing",
                        duration: 400,
                        delay: index * 150,
                      }}
                      style={[
                        themedStyles.notificationCard,
                        {
                          backgroundColor:
                            theme === "Dark"
                              ? colors.surfaceVariant
                              : item.color || colors.surfaceVariant,
                        },
                      ]}
                    >
                      <View style={themedStyles.leftSection}>
                        <Icon color={colors.primary} size={20} />
                      </View>

                      <View style={themedStyles.rightSection}>
                        <Text style={themedStyles.notifTitle}>
                          {item.title || "New Notification"}
                        </Text>
                        <Text style={themedStyles.notifMessage}>
                          {item.message || "No message available."}
                        </Text>
                      </View>
                    </MotiView>
                  );
                }}
              />
            </MotiView>
          ) : (
            <MotiView
              key="empty"
              from={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 500 }}
              style={themedStyles.emptyWrapper}
            >
              {[Send, Wallet, CheckCircle].map((Icon, i) => (
                <MotiView
                  key={i}
                  from={{ translateY: 30, opacity: 0 }}
                  animate={{ translateY: 0, opacity: 1 }}
                  transition={{
                    type: "timing",
                    duration: 600,
                    delay: i * 300,
                  }}
                  style={themedStyles.card}
                >
                  <View style={themedStyles.iconCircle}>
                    <Icon color={colors.primary} size={18} />
                  </View>
                  <View style={themedStyles.textLine} />
                </MotiView>
              ))}
              <Text style={themedStyles.noNotificationText}>
                You have no notifications
              </Text>
            </MotiView>
          )}
        </AnimatePresence>
      )}
    </SafeAreaView>
  );
}

const styles = (colors: any) =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: colors.background,
      paddingTop: 10,
      paddingHorizontal: 20,
    },
    header: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      marginBottom: 25,
    },
    title: { fontSize: 20, fontWeight: "600", color: colors.text },
    clearAll: {
      fontSize: 15,
      color: colors.primary,
      fontWeight: "700",
    },
    notificationCard: {
      flexDirection: "row",
      alignItems: "center",
      borderRadius: 16,
      padding: 15,
      marginBottom: 12,
    },
    leftSection: {
      backgroundColor: colors.surface,
      padding: 10,
      borderRadius: 12,
      marginRight: 10,
    },
    rightSection: { flex: 1 },
    notifTitle: { fontSize: 16, fontWeight: "700", color: colors.text },
    notifMessage: { fontSize: 13, color: colors.subText, marginTop: 4 },
    emptyWrapper: {
      flex: 1,
      justifyContent: "center",
      alignItems: "center",
      height: height * 0.6,
    },
    card: {
      width: width * 0.7,
      height: 60,
      backgroundColor: colors.surface,
      borderRadius: 16,
      marginVertical: 10,
      shadowColor: colors.shadow,
      shadowOpacity: 0.05,
      shadowRadius: 8,
      elevation: 3,
      flexDirection: "row",
      alignItems: "center",
      paddingHorizontal: 15,
    },
    iconCircle: {
      backgroundColor: colors.lightPrimary,
      padding: 10,
      borderRadius: 12,
      marginRight: 10,
    },
    textLine: {
      width: "70%",
      height: 10,
      backgroundColor: colors.secondary,
      borderRadius: 10,
      opacity: 0.3,
    },
    noNotificationText: {
      marginTop: 30,
      fontSize: 15,
      color: colors.subText,
      textAlign: "center",
    },
    loader: { flex: 1, justifyContent: "center", alignItems: "center" },
  });
