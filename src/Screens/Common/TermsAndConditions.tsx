import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  Dimensions,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
} from "react-native";
import { useNavigation } from "@react-navigation/native";
import { MotiView } from "moti";
import {
  ArrowLeft,
  FileText,
  CheckCircle,
  Info,
  AlertTriangle,
  LucideIcon,
} from "lucide-react-native";
import { useAppTheme } from "../../Constants/Colors/useAppTheme";
import { useThemeStore } from "../../Constants/Context/useThemeStore";
import { SafeAreaView } from "react-native-safe-area-context";

const { width } = Dimensions.get("window");

interface TermItem {
  icon?: LucideIcon;
  title: string;
  content: string;
  color?: string;
}

const TermsAndCondition: React.FC = () => {
  const navigation = useNavigation();
  const [terms, setTerms] = useState<TermItem[] | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const colors = useAppTheme();
  const { theme } = useThemeStore();

  // fallback items using theme colors
  const fallbackTerms: TermItem[] = [
    {
      icon: FileText,
      title: "Acceptance of Terms",
      content:
        "By using RollinNotes, you agree to abide by these Terms and Conditions. Please read them carefully before continuing.",
      color: theme === "Light" ? "#E8F6FA" : colors.surfaceVariant,
    },
    {
      icon: CheckCircle,
      title: "Usage Guidelines",
      content:
        "Use the app responsibly and lawfully. Avoid uploading any harmful, misleading, or unauthorized content.",
      color: theme === "Light" ? "#E6F7EC" : colors.surfaceVariant,
    },
    {
      icon: Info,
      title: "Intellectual Property",
      content:
        "All app content, logos, and designs belong to RollinNotes. Reuse or redistribution without consent is prohibited.",
      color: theme === "Light" ? "#FFF8E1" : colors.surfaceVariant,
    },
    {
      icon: AlertTriangle,
      title: "Limitation of Liability",
      content:
        "RollinNotes is not responsible for any data loss or indirect damages. Use the app at your own discretion.",
      color: theme === "Light" ? "#FFF2F2" : colors.surfaceVariant,
    },
    {
      icon: FileText,
      title: "Changes to Terms",
      content:
        "We may update these Terms periodically. Continued use of the app implies acceptance of any changes.",
      color: theme === "Light" ? "#F1F1FF" : colors.surfaceVariant,
    },
  ];

  useEffect(() => {
    setTerms(fallbackTerms);
    const timer = setTimeout(() => {
      setLoading(false);
    }, 300);
    return () => clearTimeout(timer);
  }, [theme]);

  if (loading) {
    return (
      <View
        style={[styles.container, styles.center, { backgroundColor: colors.background }]}
      >
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={[styles.loadingText, { color: colors.subText }]}>
          Loading Terms & Conditions...
        </Text>
      </View>
    );
  }

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <ArrowLeft color={colors.text} size={22} />
        </TouchableOpacity>
        <Text style={[styles.title, { color: colors.text }]}>Terms & Conditions</Text>
        <View style={{ width: 30 }} />
      </View>

      {/* Scroll Content */}
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 40 }}
      >
        <MotiView
          from={{ opacity: 0, translateY: 20 }}
          animate={{ opacity: 1, translateY: 0 }}
          transition={{ type: "timing", duration: 600 }}
          style={[styles.introCard, { backgroundColor: colors.surface }]}
        >
          <Text style={[styles.introTitle, { color: colors.primary }]}>
            Before You Continue
          </Text>
          <Text style={[styles.introText, { color: colors.subText }]}>
            Welcome to RollinNotes! By using our app, you agree to our Terms and
            Conditions below. Please review them carefully to understand your
            rights and obligations.
          </Text>
        </MotiView>

        {Array.isArray(terms) && terms.length > 0 ? (
          terms.map((item, index) => {
            const Icon = item.icon || Info;
            return (
              <MotiView
                key={index}
                from={{ opacity: 0, translateY: 30 }}
                animate={{ opacity: 1, translateY: 0 }}
                transition={{
                  type: "timing",
                  duration: 500,
                  delay: index * 200,
                }}
                style={[styles.card, { backgroundColor: item.color || colors.surface }]}
              >
                <View
                  style={[
                    styles.iconContainer,
                    { backgroundColor: colors.card },
                  ]}
                >
                  <Icon color={colors.primary} size={22} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.cardTitle, { color: colors.text }]}>
                    {item.title}
                  </Text>
                  <Text style={[styles.cardText, { color: colors.subText }]}>
                    {item.content}
                  </Text>
                </View>
              </MotiView>
            );
          })
        ) : (
          <View
            style={[
              styles.emptyContainer,
              { backgroundColor: colors.surfaceVariant },
            ]}
          >
            <Text style={[styles.emptyText, { color: colors.subText }]}>
              No terms data available.
            </Text>
          </View>
        )}

        <MotiView
          from={{ opacity: 0, translateY: 40 }}
          animate={{ opacity: 1, translateY: 0 }}
          transition={{ type: "timing", duration: 700, delay: 800 }}
          style={[styles.footer, { backgroundColor: colors.surface }]}
        >
          <Text style={[styles.footerText, { color: colors.subText }]}>
            Last updated on October 2025.{"\n"}By continuing to use the app, you
            acknowledge that you’ve read and agree to these Terms & Conditions.
          </Text>
        </MotiView>
      </ScrollView>
    </SafeAreaView>
  );
};

export default TermsAndCondition;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingTop: 10,
    paddingHorizontal: 20,
  },
  center: {
    justifyContent: "center",
    alignItems: "center",
  },
  loadingText: {
    marginTop: 10,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 20,
  },
  title: {
    fontSize: 20,
    fontWeight: "600",
  },
  introCard: {
    borderRadius: 16,
    padding: 18,
    marginBottom: 20,
  },
  introTitle: {
    fontSize: 18,
    fontWeight: "700",
    marginBottom: 10,
  },
  introText: {
    fontSize: 14,
    lineHeight: 20,
  },
  card: {
    flexDirection: "row",
    alignItems: "flex-start",
    borderRadius: 16,
    padding: 15,
    marginBottom: 16,
  },
  iconContainer: {
    padding: 10,
    borderRadius: 12,
    marginRight: 10,
    justifyContent: "center",
    alignItems: "center",
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: "700",
    marginBottom: 4,
  },
  cardText: {
    fontSize: 13,
    lineHeight: 19,
  },
  emptyContainer: {
    padding: 20,
    borderRadius: 12,
    alignItems: "center",
  },
  emptyText: {
    fontSize: 14,
  },
  footer: {
    marginTop: 25,
    borderRadius: 16,
    padding: 16,
  },
  footerText: {
    fontSize: 13,
    textAlign: "center",
    lineHeight: 18,
  },
});
