import React, { useState, memo, useCallback, useMemo } from "react";
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
  StatusBar,
} from "react-native";
import {
  ArrowLeft,
  Star,
  Book,
  Award,
  Eye,
  ShoppingCart,
  Calendar,
  Users,
  FileText,
  Package,
  Info,
} from "lucide-react-native";

const { width, height } = Dimensions.get("window");

export const AwardsSection = memo(({ awards, colors }: any) => {
  if (!awards || awards.length === 0) return null;

  return (
    <View
      style={[
        styles.sectionCard,
        { backgroundColor: colors.surface, borderColor: colors.border },
      ]}
    >
      <View style={styles.sectionHeader}>
        <Award size={20} color={colors.primary} />
        <Text style={[styles.sectionTitle, { color: colors.text }]}>
          Awards & Recognition ({awards.length})
        </Text>
      </View>
      {awards.map((award: any, index: number) => (
        <View
          key={index}
          style={[
            styles.awardCard,
            { backgroundColor: colors.background, borderColor: colors.border },
          ]}
        >
          <View style={styles.awardHeader}>
            <Award size={16} color={colors.primary} />
            <Text style={[styles.awardName, { color: colors.text }]}>
              {award.name}
            </Text>
          </View>
          {award.year && (
            <Text style={[styles.awardYear, { color: colors.subText }]}>
              Year: {award.year}
            </Text>
          )}
          {award.description && (
            <Text style={[styles.awardDescription, { color: colors.subText }]}>
              {award.description}
            </Text>
          )}
        </View>
      ))}
    </View>
  );
});


const styles = StyleSheet.create({
  container: { flex: 1 },
  scrollContent: { paddingBottom: 100 },
  backgroundSection: { position: "relative" },
  backgroundImage: {
    position: "absolute",
    width,
    height: height * 0.45,
    top: 0,
    left: 0,
  },
  overlayGradient: {
    position: "absolute",
    width,
    height: height * 0.45,
    top: 0,
    left: 0,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 12,
    paddingTop: 10,
    paddingBottom: 10,
    zIndex: 10,
  },
  headerButton: { padding: 8, borderRadius: 100 },
  headerTitleContainer: {
    flex: 1,
    alignItems: "center",
    paddingHorizontal: 18,
  },
  headerTitle: { fontSize: 18, fontWeight: "bold" },
  bookCoverSection: {
    alignItems: "center",
    paddingTop: 20,
    paddingBottom: 30,
    zIndex: 2,
  },
  bookCover: {
    width: width * 0.4,
    aspectRatio: 2 / 3,
    borderRadius: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  previewButton: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 10,
    paddingHorizontal: 24,
    borderRadius: 20,
    marginTop: 20,
    gap: 6,
  },
  previewButtonText: { fontSize: 15, fontWeight: "600", color: "#fff" },
  bookTitle: {
    fontSize: 24,
    fontWeight: "bold",
    marginTop: 16,
    textAlign: "center",
    paddingHorizontal: 20,
  },
  bookAlias: { fontSize: 14, marginTop: 4, textAlign: "center" },
  contentSection: { paddingHorizontal: 16 },
  authorsContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    marginBottom: 20,
  },
  authorsText: { fontSize: 15, fontWeight: "500" },
  statsRow: { flexDirection: "row", gap: 12, marginBottom: 20 },
  statCard: {
    flex: 1,
    borderRadius: 12,
    padding: 16,
    alignItems: "center",
    borderWidth: 1,
  },
  statValue: { fontSize: 20, fontWeight: "700", marginTop: 8 },
  statLabel: { fontSize: 12, marginTop: 4 },
  descriptionCard: {
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
  },
  descriptionText: { fontSize: 14, lineHeight: 22 },
  readMoreText: { fontSize: 14, fontWeight: "600", marginTop: 10 },
  tagsContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginBottom: 24,
  },
  tag: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 18,
    borderWidth: 1,
  },
  tagText: { fontSize: 13, fontWeight: "500" },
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
  mainSectionTitle: {
    fontSize: 22,
    fontWeight: "700",
    marginBottom: 16,
    marginTop: 8,
  },
  editionsMainSection: { marginTop: 8 },
  editionTabsContainer: { paddingBottom: 16, gap: 12 },
  editionTab: {
    width: 160,
    borderRadius: 12,
    padding: 12,
    marginRight: 12,
    borderWidth: 2,
  },
  editionTabImage: {
    width: "100%",
    aspectRatio: 2 / 2.8,
    borderRadius: 8,
    marginBottom: 10,
  },
  editionTabName: {
    fontSize: 13,
    fontWeight: "600",
    textAlign: "center",
    minHeight: 36,
  },
  primaryBadge: {
    marginTop: 8,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 10,
    alignSelf: "center",
  },
  primaryBadgeText: { fontSize: 11, fontWeight: "600", color: "#fff" },
  editionDetailsCard: {
    borderRadius: 12,
    padding: 16,
    marginTop: 16,
    borderWidth: 1,
  },
  editionDetailsTitle: { fontSize: 20, fontWeight: "700", marginBottom: 16 },
  editionBasicInfo: { flexDirection: "row", gap: 20, marginBottom: 16 },
  editionInfoItem: { flexDirection: "row", alignItems: "center", gap: 6 },
  editionInfoText: { fontSize: 13 },
  priceInfoSection: {
    borderRadius: 10,
    padding: 14,
    marginBottom: 16,
    borderWidth: 1,
  },
  priceRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  priceLabelText: { fontSize: 14, fontWeight: "500" },
  priceValues: { flexDirection: "row", alignItems: "center", gap: 10 },
  originalPrice: { fontSize: 14, textDecorationLine: "line-through" },
  currentPriceText: { fontSize: 18, fontWeight: "700" },
  hardcopyPrice: { fontSize: 16, fontWeight: "600" },
  summarySection: { marginTop: 8 },
  summaryLabel: { fontSize: 16, fontWeight: "600", marginBottom: 8 },
  summaryText: { fontSize: 14, lineHeight: 22 },
  gallerySection: { marginTop: 16 },
  galleryTitle: { fontSize: 16, fontWeight: "600", marginBottom: 12 },
  galleryContainer: { gap: 12 },
  galleryImage: { width: 110, height: 150, borderRadius: 10, marginRight: 12 },
  awardCard: {
    padding: 14,
    borderRadius: 10,
    marginBottom: 12,
    borderWidth: 1,
  },
  awardHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 6,
  },
  awardName: { fontSize: 15, fontWeight: "600" },
  awardYear: { fontSize: 13, marginBottom: 4 },
  awardDescription: { fontSize: 13, lineHeight: 20 },
  reviewSection: { marginTop: 8 },
  fixedBottomBar: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 16,
    paddingHorizontal: 20,
    borderTopWidth: 1,
  },
  priceContainer: { flex: 1 },
  priceLabel: { fontSize: 12, marginBottom: 4 },
  totalPrice: { fontSize: 24, fontWeight: "700" },
  buyNowButton: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 14,
    paddingHorizontal: 24,
    borderRadius: 12,
    gap: 8,
  },
  buyNowButtonText: { fontSize: 16, fontWeight: "700", color: "#fff" },
});