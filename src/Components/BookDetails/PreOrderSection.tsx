import React, { memo } from "react";
import { View, Text, StyleSheet, TouchableOpacity } from "react-native";
import { useAppTheme } from "../../Constants/Colors/useAppTheme";
import { Calendar, Tag } from "lucide-react-native";
import { formatDate } from "../../utility/formatDate"; // Assuming you have this utility

interface PreOrderDetails {
  enabled: boolean;
  preOrderPrice: number;
  releaseDate: string; // ISO date string
}

interface PreOrderSectionProps {
  preOrderDetails: PreOrderDetails | undefined | null;
}

const PreOrderSection = memo(({ preOrderDetails }: PreOrderSectionProps) => {
  const colors = useAppTheme();

  // Guard clause: if preOrderDetails is not enabled or not present, don't render
  if (!preOrderDetails || !preOrderDetails.enabled) {
    return null;
  }

  // Defensive checks for data
  const price = preOrderDetails.preOrderPrice;
  const releaseDate = preOrderDetails.releaseDate
    ? formatDate(preOrderDetails.releaseDate)
    : "TBD";

  return (
    <View
      style={[
        styles.preOrderCard,
        {
          backgroundColor: colors.surface,
          borderColor: colors.border,
        },
      ]}
    >
      <View style={styles.sectionHeader}>
        <Tag size={20} color={colors.secondary} />
        <Text style={[styles.sectionTitle, { color: colors.text }]}>
          Pre-Order Available!
        </Text>
      </View>

      <Text style={[styles.preOrderMessage, { color: colors.subText }]}>
        Be among the first to get this book! Pre-order now at a special price.
      </Text>

      <View style={styles.preOrderInfo}>
        <View style={styles.infoRow}>
          <Calendar size={18} color={colors.primary} />
          <Text style={[styles.infoLabel, { color: colors.subText }]}>
            Release Date:
          </Text>
          <Text style={[styles.infoValue, { color: colors.text }]}>
            {releaseDate}
          </Text>
        </View>
        <View style={styles.infoRow}>
          <Tag size={18} color={colors.primary} />
          <Text style={[styles.infoLabel, { color: colors.subText }]}>
            Pre-Order Price:
          </Text>
          <Text style={[styles.preOrderPrice, { color: colors.primary }]}>
            ₹{price ? price.toFixed(2) : "N/A"}
          </Text>
        </View>
      </View>

      {/* <TouchableOpacity
        style={[styles.preOrderButton, { backgroundColor: colors.secondary }]}
        activeOpacity={0.8}
      >
        <Text style={styles.preOrderButtonText}>Pre-Order Now</Text>
      </TouchableOpacity> */}
    </View>
  );
});

const styles = StyleSheet.create({
  preOrderCard: {
    borderRadius: 12,
    padding: 18,
    marginVertical: 10,
    borderWidth: 1,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 0.5 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 0.5,
  },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 12,
    gap: 8,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "700",
  },
  preOrderMessage: {
    fontSize: 14,
    lineHeight: 22,
    marginBottom: 16,
  },
  preOrderInfo: {
    marginBottom: 20,
    gap: 10,
  },
  infoRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  infoLabel: {
    fontSize: 14,
    fontWeight: "500",
    flex: 1,
  },
  infoValue: {
    fontSize: 14,
    fontWeight: "600",
    textAlign: "right",
    flex: 1.5,
  },
  preOrderPrice: {
    fontSize: 18,
    fontWeight: "700",
    textAlign: "right",
    flex: 1.5,
  },
  preOrderButton: {
    paddingVertical: 14,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  preOrderButtonText: {
    fontSize: 16,
    fontWeight: "700",
    color: "#FFFFFF", // White text for contrast
  },
});

export default PreOrderSection;
