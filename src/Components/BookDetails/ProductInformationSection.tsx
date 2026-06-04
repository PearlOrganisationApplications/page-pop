import React, { useState, memo } from "react";
import { View, Text, StyleSheet, TouchableOpacity } from "react-native";
import { Package, ShieldCheck } from "lucide-react-native";
import { formatDate } from "../../utility/formatDate";

const InfoRow = memo(({ label, value, colors }: any) => (
  <View style={styles.infoRow}>
    <Text style={[styles.infoLabel, { color: colors.subText }]}>{label}</Text>
    <Text style={[styles.infoValue, { color: colors.text }]} numberOfLines={3}>
      {value || "N/A"}
    </Text>
  </View>
));

export const ProductInformationSection = memo(
  ({ bookData, selectedEdition, colors }: any) => {
    const [expanded, setExpanded] = useState(false);

    // Base product info
    const infoItems = [
      { label: "SKU", value: bookData.sku },
      { label: "Common ISBN", value: bookData.commonISBN },
      { label: "PDF ISBN", value: selectedEdition?.files?.pdf?.isbn },
      { label: "EPUB ISBN", value: selectedEdition?.files?.epub?.isbn },
      { label: "Publication", value: bookData.publication },
      { label: "Brand Name", value: bookData.brandName },
      { label: "Primary Language", value: bookData.primaryLanguage },
      {
        label: "Number of Pages",
        value: `${selectedEdition?.numberOfPages} pages`,
      },
      {
        label: "Edition Date",
        value: formatDate(selectedEdition?.editionDate),
      },
      { label: "Editors", value: selectedEdition?.editors?.join(", ") },
      { label: "Illustrators", value: selectedEdition?.illustrators?.join(", ") },
      { label: "Copyright Holder", value: bookData.copyrightHolder },
      { label: "Copyright Year", value: bookData.copyrightYear?.toString() },
      { label: "License Type", value: bookData.licenseType },
      { label: "Distribution Rights", value: bookData.distributionRights },
      ...(bookData.gstApplicable
        ? [
            { label: "GST Rate", value: `${bookData.gstRate}%` },
            { label: "SAC/HSN Code", value: bookData.sacHsnCode },
          ]
        : []),
      {
        label: "Territorial Rights",
        value: bookData.territorialRights?.join(", "),
      },
    ];

    // Add custom attributes (inside See More)
    const customAttributes =
      bookData?.customAttributes?.map((attr: any) => ({
        label: attr.key,
        value: attr.value,
        isCustom: true,
      })) || [];

    // Compliance info
    const compliance = bookData?.compliance || {};

    const complianceItems = [
      { key: "selfCertification", label: "Self-Certified" },
      { key: "contentOwnership", label: "Content Ownership Verified" },
      { key: "digitalDRMConsent", label: "Digital DRM Consent" },
      { key: "institutionalAccessAllowed", label: "Institutional Access Allowed" },
      { key: "libraryLendingLicense", label: "Library Lending License" },
    ].filter((item) => compliance[item.key]);

    // Combine all info
    const combinedItems = [
      ...infoItems,
      ...(customAttributes.length > 0
        ? [{ label: "—Additional Attributes—", value: "" }, ...customAttributes]
        : []),
      ...(complianceItems.length > 0
        ? [{ label: "—Compliance Section—", value: "" }]
        : []),
    ];

    const visibleItems = expanded ? combinedItems : combinedItems.slice(0, 6);

    return (
      <View
        style={[
          styles.sectionCard,
          { backgroundColor: colors.surface, borderColor: colors.border },
        ]}
      >
        {/* Header */}
        <View style={styles.sectionHeader}>
          <Package size={20} color={colors.primary} />
          <Text style={[styles.sectionTitle, { color: colors.text }]}>
            Product Information
          </Text>
        </View>

        {/* Info Rows */}
        <View style={styles.infoContainer}>
          {visibleItems.map((item, idx) => {
            if (item.label === "—Additional Attributes—") {
              return (
                <Text
                  key={`custom-header-${idx}`}
                  style={[
                    styles.sectionTitle,
                    {
                      color: colors.text,
                      marginTop: 16,
                      marginBottom: 8,
                      fontSize: 16,
                    },
                  ]}
                >
                  Additional Attributes
                </Text>
              );
            }

            if (item.label === "—Compliance Section—") {
              return (
                <View
                  key={`compliance-card-${idx}`}
                  style={[
                    styles.complianceCard,
                    { borderColor: colors.primary + "40", backgroundColor: colors.primary + "08" },
                  ]}
                >
                  <View style={styles.complianceHeader}>
                    <ShieldCheck size={18} color={colors.primary} />
                    <Text
                      style={[
                        styles.complianceTitle,
                        { color: colors.primary },
                      ]}
                    >
                      Compliance & Certifications
                    </Text>
                  </View>

                  {complianceItems.map((comp, i) => (
                    <View key={i} style={styles.complianceRow}>
                      <Text style={[styles.checkmark, { color: colors.primary }]}>
                        ✓
                      </Text>
                      <Text
                        style={[
                          styles.complianceText,
                          { color: colors.text },
                        ]}
                      >
                        {comp.label}
                      </Text>
                    </View>
                  ))}
                </View>
              );
            }

            return (
              <InfoRow
                key={idx}
                label={item.label}
                value={item.value}
                colors={colors}
              />
            );
          })}
        </View>

        {/* See More / See Less */}
        {combinedItems.length > 6 && (
          <TouchableOpacity
            onPress={() => setExpanded(!expanded)}
            activeOpacity={0.7}
          >
            <Text style={[styles.readMoreText, { color: colors.primary }]}>
              {expanded ? "See Less" : "See More"}
            </Text>
          </TouchableOpacity>
        )}
      </View>
    );
  }
);

const styles = StyleSheet.create({
  sectionCard: {
    borderRadius: 12,
    padding: 16,
    marginBottom: 20,
    borderWidth: 1,
  },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginBottom: 16,
  },
  sectionTitle: { fontSize: 18, fontWeight: "700" },
  infoContainer: { gap: 0 },
  infoRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 10,
    borderBottomWidth: 0.5,
    borderBottomColor: "rgba(150,150,150,0.2)",
    gap: 12,
  },
  infoLabel: { fontSize: 13, fontWeight: "500", flex: 1 },
  infoValue: { fontSize: 13, flex: 1.5, textAlign: "right" },
  readMoreText: {
    fontSize: 14,
    fontWeight: "600",
    textAlign: "center",
    marginTop: 10,
  },

  // Compliance section
  complianceCard: {
    borderWidth: 1,
    borderRadius: 10,
    padding: 14,
    marginTop: 20,
  },
  complianceHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 8,
  },
  complianceTitle: {
    fontSize: 15,
    fontWeight: "700",
  },
  complianceRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginVertical: 2,
  },
  complianceText: {
    fontSize: 13.5,
    flexShrink: 1,
  },
  checkmark: {
    fontSize: 14,
  },
});
