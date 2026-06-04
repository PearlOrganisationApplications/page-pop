/**
 * PaymentSuccess.tsx
 * After payment verified → saves purchase locally → shows read buttons
 */

import React, { useCallback, useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useAppTheme } from "../../Constants/Colors/useAppTheme";
import { BookOpen, FileText, CheckCircle } from "lucide-react-native";
import LottieView from "lottie-react-native";
import { savePurchase } from "../../utility/purchaseStorage";

export default function PaymentSuccess({ route, navigation }: any) {
  const colors = useAppTheme();

  const {
    razorpay_payment_id,
    razorpay_order_id,
    signedPdfUrl,
    signedEpubUrl,
    bookId,
    editionId,
    title,
    hasPdf,
    hasEpub,
  } = route.params || {};

  const [fileLoading, setFileLoading] = useState<"pdf" | "epub" | null>(null);

  // ── Save purchase to AsyncStorage on mount ────────────────────
  useEffect(() => {
    savePurchase({
      bookId,
      editionId,
      title:        title ?? "",
      purchasedAt:  new Date().toISOString(),
      signedPdfUrl:  signedPdfUrl  ?? null,
      signedEpubUrl: signedEpubUrl ?? null,
    });
  }, []);

  const handleOpenFile = useCallback(
    (type: "pdf" | "epub") => {
      setFileLoading(type);
      const url = type === "pdf" ? signedPdfUrl : signedEpubUrl;

      if (type === "pdf") {
        navigation.navigate("PDFAnnotator", {
          bookId, editionId, pdfUrl: url, title,
        });
      } else {
        navigation.navigate("EPubReader", {
          bookId, editionId, epubUrl: url, title,
        });
      }
      setFileLoading(null);
    },
    [signedPdfUrl, signedEpubUrl, bookId, editionId, title, navigation]
  );

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <LottieView
        source={require("../../assets/animations/Loading.json")}
        style={{ width: 160, height: 160 }}
        autoPlay
        loop={false}
      />

      <Text style={[styles.title, { color: colors.text }]}>
        Payment Successful 🎉
      </Text>
      <Text style={[styles.subtitle, { color: colors.subText }]}>
        {title || "Your book"} is ready to read
      </Text>

      {/* Payment info */}
      <View style={[styles.infoCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
        <View style={styles.infoRow}>
          <Text style={[styles.infoLabel, { color: colors.subText }]}>Payment ID</Text>
          <Text style={[styles.infoValue, { color: colors.text }]} numberOfLines={1}>
            {razorpay_payment_id}
          </Text>
        </View>
        <View style={[styles.divider, { backgroundColor: colors.border }]} />
        <View style={styles.infoRow}>
          <Text style={[styles.infoLabel, { color: colors.subText }]}>Order ID</Text>
          <Text style={[styles.infoValue, { color: colors.text }]} numberOfLines={1}>
            {razorpay_order_id}
          </Text>
        </View>
      </View>

      <Text style={[styles.readLabel, { color: colors.subText }]}>
        Open your book
      </Text>

      <View style={styles.btnsRow}>
        {hasPdf && (
          <TouchableOpacity
            style={[styles.readBtn, { backgroundColor: colors.primary }]}
            activeOpacity={0.8}
            disabled={fileLoading !== null}
            onPress={() => handleOpenFile("pdf")}
          >
            {fileLoading === "pdf"
              ? <ActivityIndicator size="small" color="#fff" />
              : <><FileText size={20} color="#fff" /><Text style={styles.readBtnText}>Read PDF</Text></>
            }
          </TouchableOpacity>
        )}

        {hasEpub && (
          <TouchableOpacity
            style={[styles.readBtn, { backgroundColor: `${colors.primary}15`, borderWidth: 1.5, borderColor: colors.primary }]}
            activeOpacity={0.8}
            disabled={fileLoading !== null}
            onPress={() => handleOpenFile("epub")}
          >
            {fileLoading === "epub"
              ? <ActivityIndicator size="small" color={colors.primary} />
              : <><BookOpen size={20} color={colors.primary} /><Text style={[styles.readBtnText, { color: colors.primary }]}>Read ePub</Text></>
            }
          </TouchableOpacity>
        )}
      </View>

      <TouchableOpacity
        style={styles.homeLink}
        onPress={() => navigation.navigate("BottomTab")}
        activeOpacity={0.7}
      >
        <Text style={[styles.homeLinkText, { color: colors.subText }]}>Go to Home</Text>
      </TouchableOpacity>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container:    { flex: 1, alignItems: "center", justifyContent: "center", paddingHorizontal: 24, gap: 14 },
  title:        { fontSize: 24, fontWeight: "800", textAlign: "center" },
  subtitle:     { fontSize: 15, textAlign: "center" },
  infoCard:     { width: "100%", borderRadius: 14, padding: 16, borderWidth: 1, marginTop: 4 },
  infoRow:      { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  divider:      { height: 1, marginVertical: 10 },
  infoLabel:    { fontSize: 12, fontWeight: "500" },
  infoValue:    { fontSize: 13, fontWeight: "600", maxWidth: "65%", textAlign: "right" },
  readLabel:    { fontSize: 13, marginTop: 8 },
  btnsRow:      { flexDirection: "row", gap: 12, width: "100%" },
  readBtn:      { flex: 1, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8, paddingVertical: 14, borderRadius: 14 },
  readBtnText:  { fontSize: 15, fontWeight: "700", color: "#fff" },
  homeLink:     { padding: 8, marginTop: 4 },
  homeLinkText: { fontSize: 14 },
});