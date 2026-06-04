/**
 * Payment.tsx  (PaymentWebView screen)
 *
 * Flow:
 *  1. Create Razorpay order  → Create__Orders
 *  2. Open Razorpay checkout → RazorpayCheckout.open
 *  3. Verify payment         → Verify__Payment
 *  4. Navigate               → PaymentSuccess
 */

import React, { useEffect, useState, useCallback, useRef } from "react";
import {
  Text,
  ActivityIndicator,
  Alert,
  StyleSheet,
  TouchableOpacity,
} from "react-native";
import RazorpayCheckout from "react-native-razorpay";
import { useAppTheme } from "../../Constants/Colors/useAppTheme";
import { logError } from "../../../firebaseSetup";
import { Create__Orders, Verify__Payment } from "../../API/EndPoint/Payment";
import { SafeAreaView } from "react-native-safe-area-context";
import { AlertCircle } from "lucide-react-native";

type Step = "creating_order" | "razorpay" | "verifying" | "error";

export default function PaymentScreen({ route, navigation }: any) {
  const colors = useAppTheme();

  const {
    bookId, editionId, title, hasPdf, hasEpub, email, phone, name,
    amount,
  } = route.params || {};

  const [step, setStep] = useState<Step>("creating_order");
  const [errorMessage, setErrorMessage] = useState<string>("");

  // ── Use a ref so retry always calls the latest version of startFlow ──
  const startFlowRef = useRef<(() => Promise<void>) | undefined>(undefined);

  const startFlow = useCallback(async () => {
    // ── Guard ────────────────────────────────────────────────────
    if (!bookId || !editionId) {
      setErrorMessage("Missing book or edition info. Please go back and try again.");
      setStep("error");
      return;
    }
    console.log("=== Sending to create-Order:", {
      productId: bookId,
      editionId: editionId,
      quantity: 1,
    });

    // ── Step 1: Create order ──────────────────────────────────────
    setStep("creating_order");
    let order: any;
    try {
      console.log("=== Creating order for bookId:", bookId, "editionId:", editionId);
      const orderResponse = await Create__Orders(bookId, 1, editionId, amount);

      // Log the FULL response so we can see exactly what backend returns
      console.log("=== Create Order FULL Response:", JSON.stringify(orderResponse, null, 2));

      // API returns { success: true, message, data: { razorpayOrder: { id, amount, currency } } }
      // ✅ NEW — matches actual response { success, order }
      if (!orderResponse?.success) {
        throw new Error(orderResponse?.message || "Order creation failed.");
      }
      if (!orderResponse?.order?.id) {
        throw new Error(`Order ID missing. Got: ${JSON.stringify(orderResponse)}`);
      }
      order = orderResponse.order;
      console.log("=== Order created successfully:", order.id, "Amount:", order.amount);

    } catch (err: any) {
      console.log("=== 400 full error:", {
        status: err?.response?.status,
        data: JSON.stringify(err?.response?.data),
        sent: err?.config?.data,
      });
      const msg =
        err?.response?.data?.message ||
        err?.message ||
        "Could not create order. Please try again.";
      console.error("=== Create Order ERROR:", err);
      logError({ step: "create_order", msg, err }, "Fatal");
      setErrorMessage(msg);
      setStep("error");
      return;
    }

    // ── Step 2: Open Razorpay ─────────────────────────────────────
    setStep("razorpay");
    let razorpayData: any;
    try {
      const options = {
        description: "Book Purchase",
        image: "https://cdn.iconscout.com/icon/free/png-256/free-razorpay-logo-icon-svg-download-png-1399875.png?f=webp",
        currency: order.currency || "INR",
        key: "rzp_test_4E2UXslaNJhc9s",
        amount: order.amount.toString(),
        name: "The PagePoP",
        order_id: order.id,
        prefill: {
          email: email || "user@example.com",
          contact: phone || "9999999999",
          name: name || "User",
        },
        theme: { color: "#5630B2" },
        // ── Add these for Android stability ──────────────
        retry: { enabled: true, max_count: 1 },
        timeout: 300,
        remember_customer: false,
      };

      console.log("=== Opening Razorpay with options:", JSON.stringify(options, null, 2));
      razorpayData = await RazorpayCheckout.open(options as any);
      console.log("=== Razorpay Success Data:", JSON.stringify(razorpayData, null, 2));

    } catch (err: any) {
      // User dismissed or card failed → just go back quietly
      console.log("=== Razorpay cancelled/failed:", JSON.stringify(err, null, 2));
      let msg = "Payment was not completed.";
      try {
        const parsed = JSON.parse(err?.description || "{}");
        msg = parsed?.error?.description || msg;
      } catch {
        msg = err?.error?.description || err?.description || msg;
      }
      Alert.alert("Payment Cancelled", msg, [
        { text: "OK", onPress: () => navigation.goBack() },
      ]);
      return;
    }

    // ── Step 3: Verify payment ────────────────────────────────────
    setStep("verifying");
    console.log("startubg verify payment with data:")
    try {
      console.log("=== Verifying payment:", razorpayData.razorpay_order_id);
      const verifyResponse = await Verify__Payment(
        razorpayData.razorpay_order_id,
        razorpayData.razorpay_payment_id,
        razorpayData.razorpay_signature
      );
      console.log("=== Verify FULL Response:", JSON.stringify(verifyResponse, null, 2));

      if (!verifyResponse?.success) {
        throw new Error(verifyResponse?.message || "Payment verification failed.");
      }

      // ── Step 4: Navigate to success ───────────────────────────
      navigation.replace("PaymentSuccess", {
        razorpay_payment_id: razorpayData.razorpay_payment_id,
        razorpay_order_id: razorpayData.razorpay_order_id,
        signedPdfUrl: verifyResponse?.data?.signedPdfUrl ?? null,
        signedEpubUrl: verifyResponse?.data?.signedEpubUrl ?? null,
        bookId,
        editionId,
        title,
        hasPdf,
        hasEpub,
      });

    } catch (err: any) {
      const msg =
        err?.response?.data?.message ||
        err?.message ||
        "Payment verification failed. Please contact support.";
      console.error("=== Verify Payment ERROR:", err);
      logError({ step: "verify_payment", msg, err }, "Fatal");
      setErrorMessage(msg);
      setStep("error");
    }
  }, [bookId, editionId, title, hasPdf, hasEpub, email, phone, name, navigation]);

  // Keep ref always up to date
  startFlowRef.current = startFlow;

  // Run once on mount
  useEffect(() => {
    startFlowRef.current?.();
  }, []); // ← empty deps: runs once, always calls latest via ref

  const handleRetry = useCallback(() => {
    setErrorMessage("");
    setStep("creating_order");
    // Small delay so state updates before flow starts
    setTimeout(() => {
      startFlowRef.current?.();
    }, 100);
  }, []);

  const stepLabel: Record<Step, string> = {
    creating_order: "Creating your order…",
    razorpay: "Opening payment…",
    verifying: "Verifying payment…",
    error: "",
  };

  // ── Error UI ──────────────────────────────────────────────────────
  if (step === "error") {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
        <AlertCircle size={52} color={colors.error ?? "#DC2626"} />
        <Text style={[styles.errorTitle, { color: colors.error ?? "#DC2626" }]}>
          Something went wrong
        </Text>
        <Text style={[styles.errorMsg, { color: colors.subText }]}>
          {errorMessage}
        </Text>
        <TouchableOpacity
          style={[styles.retryBtn, { backgroundColor: colors.primary }]}
          activeOpacity={0.8}
          onPress={handleRetry}
        >
          <Text style={styles.retryBtnText}>Try Again</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.goBackLink}
          onPress={() => navigation.goBack()}
          activeOpacity={0.7}
        >
          <Text style={[styles.goBackText, { color: colors.subText }]}>Go Back</Text>
        </TouchableOpacity>
      </SafeAreaView>
    );
  }

  // ── Loading UI ────────────────────────────────────────────────────
  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <ActivityIndicator size="large" color={colors.primary} />
      <Text style={[styles.stepText, { color: colors.text }]}>
        {stepLabel[step]}
      </Text>
      <Text style={[styles.stepSub, { color: colors.subText }]}>
        Please don't close this screen
      </Text>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 24,
    gap: 14,
  },
  stepText: { fontSize: 17, fontWeight: "600", marginTop: 8 },
  stepSub: { fontSize: 13 },
  errorTitle: { fontSize: 20, fontWeight: "700" },
  errorMsg: { fontSize: 14, textAlign: "center", lineHeight: 22 },
  retryBtn: { paddingHorizontal: 32, paddingVertical: 14, borderRadius: 14, marginTop: 8 },
  retryBtnText: { color: "#fff", fontWeight: "700", fontSize: 15 },
  goBackLink: { padding: 8 },
  goBackText: { fontSize: 14 },
});