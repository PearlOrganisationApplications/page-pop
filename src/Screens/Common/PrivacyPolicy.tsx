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
  ShieldCheck,
  Info,
  Lock,
  FileText,
  LucideIcon,
} from "lucide-react-native";
import { useAppTheme } from "../../Constants/Colors/useAppTheme";
import { useThemeStore } from "../../Constants/Context/useThemeStore";
import { SafeAreaView } from "react-native-safe-area-context";

const { width } = Dimensions.get("window");

interface SectionItem {
  icon?: LucideIcon;
  title: string;
  content: string;
  color?: string;
}

const PrivacyPolicy: React.FC = () => {
  const navigation = useNavigation();
  const [sections, setSections] = useState<SectionItem[] | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const colors = useAppTheme();
  const { theme } = useThemeStore();

  // fallback content
  const fallbackSections: SectionItem[] = [
    {
      icon: ShieldCheck,
      title: "Data Protection",
      content:
        "We ensure your personal data is encrypted and securely stored. Your information will never be sold or shared without consent.",
      color: theme === "Light" ? "#E6F7EC" : colors.surfaceVariant,
    },
    {
      icon: Lock,
      title: "User Privacy",
      content:
        "We value your privacy. Only necessary permissions are requested, and your activities remain private at all times.",
      color: theme === "Light" ? "#E8F6FA" : colors.surfaceVariant,
    },
    {
      icon: FileText,
      title: "Information Collection",
      content:
        "We collect minimal information — only what’s required to improve user experience and ensure app functionality.",
      color: theme === "Light" ? "#FFF8E1" : colors.surfaceVariant,
    },
    {
      icon: Info,
      title: "Your Rights",
      content:
        "You can request data removal or access at any time. Transparency and control over your information are our top priorities.",
      color: theme === "Light" ? "#FFF2F2" : colors.surfaceVariant,
    },
  ];

  const fetchData = async () => {
    setSections(fallbackSections);
    setLoading(false);
  };

  useEffect(() => {
    fetchData();
  }, [theme]);

  if (loading) {
    return (
      <View
        style={[
          styles.container,
          styles.center,
          { backgroundColor: colors.background },
        ]}
      >
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={[styles.loadingText, { color: colors.subText }]}>
          Loading Privacy Policy...
        </Text>
      </View>
    );
  }

  return (
    <SafeAreaView
      style={[styles.container, { backgroundColor: colors.background }]}
    >
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <ArrowLeft color={colors.text} size={22} />
        </TouchableOpacity>
        <Text style={[styles.title, { color: colors.text }]}>
          Privacy Policy
        </Text>
        <View style={{ width: 30 }} />
      </View>

      {/* Scrollable Content */}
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
            Your Privacy Matters
          </Text>
          <Text style={[styles.introText, { color: colors.subText }]}>
            At RollinNotes, we’re committed to protecting your personal data and
            ensuring you understand how it’s used. Below is a transparent
            overview of our privacy practices.
          </Text>
        </MotiView>

        {Array.isArray(sections) && sections.length > 0 ? (
          sections.map((item, index) => {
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
                style={[
                  styles.card,
                  { backgroundColor: item.color || colors.surface },
                ]}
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
              No privacy data available.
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
            Last updated on October 2025.{"\n"}If you have questions, contact us
            at{" "}
            <Text style={{ color: colors.primary, fontWeight: "700" }}>
              support@rollinnotes.app
            </Text>
          </Text>
        </MotiView>
      </ScrollView>
    </SafeAreaView>
  );
};

export default PrivacyPolicy;

const styles = StyleSheet.create({
  container: {
    flex: 1,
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
