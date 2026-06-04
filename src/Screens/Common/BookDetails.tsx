/**
 * BookDetailsScreen.tsx
 * ─────────────────────────────────────────────────────────────
 * ✅ Fetches book + editions in parallel
 * ✅ Edition tabs with primary/purchased badges
 * ✅ Wishlist heart in hero header via useWishlistService
 * ✅ Cart + Buy Now / PDF + ePub bottom bar
 * ✅ Purchase state per edition
 * ✅ Smooth entrance animations
 * ✅ Clean single hero header — no duplicates
 */

import React, {
  useState, memo, useCallback, useMemo, useEffect, useRef,
} from "react";
import {
  View, Text, ScrollView, StyleSheet, TouchableOpacity,
  Dimensions, StatusBar, ActivityIndicator, Animated,
} from "react-native";
import {
  ArrowLeft, Star, Book, Award, Eye, ShoppingCart,
  Calendar, Users, FileText, Info, LibraryBig, Languages,
  CheckCircle, BookOpen, Layers, BadgeCheck, ChevronRight,
  Sparkles,
} from "lucide-react-native";
import { Ionicons } from "@expo/vector-icons";
import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import { SafeAreaView } from "react-native-safe-area-context";
import { useNavigation, useRoute } from "@react-navigation/native";
import LottieView from "lottie-react-native";

import { useAppTheme }           from "../../Constants/Colors/useAppTheme";
import { useWishlistStore }      from "../../Constants/Context/useWishlistStore";
import { useWishlistService }    from "../../Constants/Context/useWishlistService";
import { useSnackbar }           from "../../Components/AppSnackbar/useSnackbar";
import { AppSnackbar }           from "../../Components/AppSnackbar/AppSnackbar";
import { ProductInformationSection } from "../../Components/BookDetails/ProductInformationSection";
import { GalleryItem }           from "../../Components/BookDetails/GalleryItem";
import PreOrderSection           from "../../Components/BookDetails/PreOrderSection";
import { get__BookDetails, get__BookEditions } from "../../API/EndPoint/Books";
import { AddTo__Cart }           from "../../API/EndPoint/Cart";
import { formatDate }            from "../../utility/formatDate";
import { decodeHtmlEntities }    from "../../utility/decodeHtmlEntities";
import { isPurchased }           from "../../utility/purchaseStorage";
import { logError }              from "../../../firebaseSetup";

const { width, height } = Dimensions.get("window");

const stripHtml = (html?: string) => {
  if (!html) return "";
  return html
    .replace(/<[^>]*>/g, "")
    .replace(/&quot;/g, '"')
    .replace(/&nbsp;/g, " ")
    .trim();
};

// ─── Edition Tab ──────────────────────────────────────────────────────────────

const EditionTab = memo(({ edition, isSelected, isPurchasedEdition, onPress, colors }: any) => {
  const imageUrl = edition?.mainImage?.secure_url;
  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={0.8}
      style={[
        styles.editionTab,
        {
          backgroundColor: isSelected ? `${colors.primary}20` : colors.surface,
          borderColor:     isSelected ? colors.primary : colors.border,
        },
      ]}
    >
      {imageUrl ? (
        <Image
          source={{ uri: imageUrl }}
          style={styles.editionTabImage}
          contentFit="cover"
          cachePolicy="memory-disk"
        />
      ) : (
        <View style={[
          styles.editionTabImage,
          {
            backgroundColor: isSelected ? `${colors.primary}25` : `${colors.primary}12`,
            alignItems: "center", justifyContent: "center",
          },
        ]}>
          <Book size={26} color={colors.primary} strokeWidth={1.5} />
        </View>
      )}

      <Text
        style={[styles.editionTabName, { color: isSelected ? colors.primary : colors.text }]}
        numberOfLines={2}
      >
        {edition.editionName || "Edition"}
      </Text>

      <Text style={[styles.editionTabPrice, { color: colors.primary }]}>
        ₹{edition.currentPrice ?? edition.price ?? "N/A"}
      </Text>

      {isPurchasedEdition && (
        <View style={[styles.editionBadge, { backgroundColor: "#16A34A" }]}>
          <CheckCircle size={11} color="#fff" strokeWidth={2.5} />
        </View>
      )}
      {edition.isPrimary && !isPurchasedEdition && (
        <View style={[styles.editionBadge, { backgroundColor: colors.primary }]}>
          <Sparkles size={9} color="#fff" />
        </View>
      )}
    </TouchableOpacity>
  );
});

// ─── All Editions Section ─────────────────────────────────────────────────────

const AllEditionsSection = memo(({
  editions, selectedEdition, onEditionSelect, purchaseCache, colors,
}: any) => {
  const [showFullSummary, setShowFullSummary] = useState(false);
  if (!editions?.length) return null;

  const ed      = selectedEdition || editions[0];
  const summary = stripHtml(decodeHtmlEntities(ed?.summary || ""));

  return (
    <View style={styles.editionsSection}>
      <View style={styles.editionsSectionHeader}>
        <Layers size={17} color={colors.primary} />
        <Text style={[styles.editionsSectionTitle, { color: colors.text }]}>All Editions</Text>
        <View style={[styles.editionsCountBadge, { backgroundColor: `${colors.primary}18` }]}>
          <Text style={[styles.editionsCountText, { color: colors.primary }]}>{editions.length}</Text>
        </View>
      </View>

      <Text style={[styles.editionHint, { color: colors.subText }]}>
        Select an edition to buy or read • Each edition purchased separately
      </Text>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.editionTabsScroll}>
        {editions.map((edition: any) => (
          <EditionTab
            key={edition._id}
            edition={edition}
            isSelected={ed._id === edition._id}
            isPurchasedEdition={!!purchaseCache[edition._id]}
            onPress={() => onEditionSelect(edition)}
            colors={colors}
          />
        ))}
      </ScrollView>

      <View style={[styles.editionDetailCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
        <View style={styles.editionDetailTop}>
          <Text style={[styles.editionDetailTitle, { color: colors.text }]}>
            {ed.editionName || "Edition Details"}
          </Text>
          {ed.isPrimary && (
            <View style={[styles.primaryTag, { backgroundColor: `${colors.primary}18`, borderColor: `${colors.primary}35` }]}>
              <Sparkles size={10} color={colors.primary} />
              <Text style={[styles.primaryTagText, { color: colors.primary }]}>Primary</Text>
            </View>
          )}
        </View>

        <View style={styles.editionMeta}>
          {ed.editionDate && (
            <View style={[styles.editionMetaChip, { backgroundColor: colors.background, borderColor: colors.border }]}>
              <Calendar size={12} color={colors.primary} />
              <Text style={[styles.editionMetaText, { color: colors.subText }]}>{formatDate(ed.editionDate)}</Text>
            </View>
          )}
          {ed.numberOfPages && (
            <View style={[styles.editionMetaChip, { backgroundColor: colors.background, borderColor: colors.border }]}>
              <FileText size={12} color={colors.primary} />
              <Text style={[styles.editionMetaText, { color: colors.subText }]}>{ed.numberOfPages} pages</Text>
            </View>
          )}
        </View>

        <View style={[styles.priceBox, { backgroundColor: colors.background, borderColor: colors.border }]}>
          {(ed.hardcopyMRP ?? 0) > 0 && (
            <View style={styles.priceRow}>
              <Text style={[styles.priceLabel,  { color: colors.subText }]}>Hardcopy MRP</Text>
              <Text style={[styles.priceValue,  { color: colors.text }]}>₹{ed.hardcopyMRP}</Text>
            </View>
          )}
          <View style={styles.priceRow}>
            <Text style={[styles.priceLabel, { color: colors.subText }]}>Digital Price</Text>
            <Text style={[styles.priceValue, { color: colors.text }]}>₹{ed.price ?? "N/A"}</Text>
          </View>
          <View style={[styles.priceDivider, { backgroundColor: colors.border }]} />
          <View style={styles.priceRow}>
            <Text style={[styles.priceLabelBold, { color: colors.text }]}>Total</Text>
            <Text style={[styles.priceTotal,     { color: colors.primary }]}>
              ₹{ed.currentPrice ?? ed.price ?? "N/A"}
            </Text>
          </View>
        </View>

        {summary ? (
          <View style={{ marginTop: 14 }}>
            <Text style={[styles.editionSummaryLabel, { color: colors.text }]}>About this edition</Text>
            <Text style={[styles.editionSummaryText,  { color: colors.subText }]}>
              {showFullSummary ? summary : `${summary.slice(0, 150)}${summary.length > 150 ? "…" : ""}`}
            </Text>
            {summary.length > 150 && (
              <TouchableOpacity onPress={() => setShowFullSummary(!showFullSummary)} activeOpacity={0.7}>
                <Text style={[styles.readMore, { color: colors.primary }]}>
                  {showFullSummary ? "Show Less" : "Read More"}
                </Text>
              </TouchableOpacity>
            )}
          </View>
        ) : null}

        {ed?.galleryImages?.length > 0 && (
          <View style={{ marginTop: 14 }}>
            <Text style={[styles.editionSummaryLabel, { color: colors.text }]}>Gallery</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 10, paddingTop: 10 }}>
              {ed.galleryImages.map((img: any, idx: number) =>
                img?.secure_url ? <GalleryItem key={idx} uri={img.secure_url} /> : null
              )}
            </ScrollView>
          </View>
        )}
      </View>
    </View>
  );
});

// ─── Awards Section ───────────────────────────────────────────────────────────

const AwardsSection = memo(({ awards, colors }: any) => {
  if (!awards?.length) return null;
  return (
    <View style={[styles.sectionCard, { backgroundColor: colors.surface, borderColor: colors.border, marginTop: 6 }]}>
      <View style={styles.sectionHeader}>
        <Award size={18} color={colors.primary} />
        <Text style={[styles.sectionTitle, { color: colors.text }]}>
          Awards & Recognition ({awards.length})
        </Text>
      </View>
      {awards.map((award: any, i: number) => (
        <View key={i} style={[styles.awardCard, { backgroundColor: colors.background, borderColor: colors.border }]}>
          <View style={styles.awardRow}>
            <Award size={14} color={colors.primary} />
            <Text style={[styles.awardName, { color: colors.text }]} numberOfLines={2}>
              {award?.name || "Award"}
            </Text>
          </View>
          {award?.year && (
            <Text style={[styles.awardYear, { color: colors.subText }]}>Year: {award.year}</Text>
          )}
          {award?.description && (
            <Text style={[styles.awardDesc, { color: colors.subText }]}>
              {decodeHtmlEntities(stripHtml(award.description))}
            </Text>
          )}
        </View>
      ))}
    </View>
  );
});

// ─── Main Screen ──────────────────────────────────────────────────────────────

const BookDetailsScreen = () => {
  const navigation = useNavigation();
  const colors     = useAppTheme();
  const route      = useRoute();
  const { bookId } = (route.params as any) || {};

  const [bookDetails,         setBookDetails]         = useState<any>(null);
  const [loading,             setLoading]             = useState(true);
  const [error,               setError]               = useState<string | null>(null);
  const [selectedEdition,     setSelectedEdition]     = useState<any>(null);
  const [showFullDescription, setShowFullDescription] = useState(false);
  const [purchaseCache,       setPurchaseCache]       = useState<Record<string, any>>({});
  const [purchaseChecked,     setPurchaseChecked]     = useState(false);

  const { snackbar, showSnackbar, hideSnackbar } = useSnackbar();

  // ── Wishlist ──────────────────────────────────────────────────
  const wishlistEntries = useWishlistStore((s) => s.wishlistEntries);
  const { toggleWishlist } = useWishlistService();

  const isWishlisted = useMemo(
    () => wishlistEntries.some((e) => e.bookId === bookId),
    [wishlistEntries, bookId]
  );

  // ── Animations ────────────────────────────────────────────────
  const fadeAnim  = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(24)).current;

  const runAnimations = useCallback(() => {
    Animated.parallel([
      Animated.timing(fadeAnim,  { toValue: 1, duration: 450, useNativeDriver: true }),
      Animated.timing(slideAnim, { toValue: 0, duration: 450, useNativeDriver: true }),
    ]).start();
  }, []);

  // ── Fetch ─────────────────────────────────────────────────────
  const fetchBookDetails = useCallback(async (id: string) => {
    setLoading(true);
    setError(null);
    try {
      const [bookResponse, editionsResponse] = await Promise.all([
        get__BookDetails(id),
        get__BookEditions(id).catch((err: any) => {
          console.warn("allEditions fetch failed:", err?.message);
          return { editions: [] };
        }),
      ]);

      if (!bookResponse) { setError("No book data available."); return; }

      const editions =
        editionsResponse?.editions?.length > 0
          ? editionsResponse.editions
          : bookResponse?.editions ?? [];

      if (editions.length === 0) { setError("No editions available for this book."); return; }

      const mergedBook = { ...bookResponse, editions };
      setBookDetails(mergedBook);
      const primary = editions.find((e: any) => e.isPrimary) || editions[0];
      setSelectedEdition(primary);
      runAnimations();
    } catch (err: any) {
      const msg = err?.response?.data?.message || err.message || "Unknown error";
      logError(msg, "Fatal");
      setError("Failed to load book details. Please try again.");
    } finally {
      setLoading(false);
    }
  }, [runAnimations]);

  useEffect(() => {
    if (bookId) fetchBookDetails(bookId);
    else { setError("Book ID not provided."); setLoading(false); }
  }, [bookId]);

  // ── Purchase check ────────────────────────────────────────────
  useEffect(() => {
    if (!bookId || !bookDetails?.editions?.length) return;
    Promise.all(
      bookDetails.editions.map((ed: any) =>
        isPurchased(bookId, ed._id).then((info: any) => [ed._id, info ?? null])
      )
    ).then((results: any[]) => {
      const cache: Record<string, any> = {};
      results.forEach(([id, info]) => { cache[id] = info; });
      setPurchaseCache(cache);
      setPurchaseChecked(true);
    });
  }, [bookId, bookDetails?.editions]);

  // ── Derived ───────────────────────────────────────────────────
  const mainImageUrl        = selectedEdition?.mainImage?.secure_url;
  const currentPurchaseInfo = selectedEdition ? purchaseCache[selectedEdition._id] : undefined;
  const isOwned             = purchaseChecked && !!currentPurchaseInfo;
  const anyOwned            = Object.values(purchaseCache).some(Boolean);

  const strippedDescription = useMemo(
    () => stripHtml(bookDetails?.description),
    [bookDetails?.description]
  );

  const authorsText = useMemo(
    () => bookDetails?.authors?.map((a: any) => a.name).filter(Boolean).join(", ") || "Unknown Author",
    [bookDetails?.authors]
  );

  // ── Wishlist toggle ───────────────────────────────────────────
  const handleToggleWishlist = useCallback(async () => {
    try {
      await toggleWishlist(bookId, {
        title:    bookDetails?.title,
        imageUrl: mainImageUrl,
        price:    selectedEdition?.currentPrice ?? selectedEdition?.price,
      });
      showSnackbar(
        isWishlisted ? "Removed from wishlist" : "Added to wishlist!",
        isWishlisted ? "error" : "success"
      );
    } catch {
      showSnackbar("Something went wrong. Please try again.", "error");
    }
  }, [bookId, bookDetails, mainImageUrl, selectedEdition, isWishlisted, toggleWishlist, showSnackbar]);

  // ── Cart ──────────────────────────────────────────────────────
  const handleAddToCart = useCallback(async () => {
    if (!selectedEdition?._id || !bookId) return;
    try {
      await AddTo__Cart(bookId, 1, selectedEdition._id);
      showSnackbar(`"${selectedEdition.editionName}" added to cart!`, "success");
    } catch (error: any) {
      showSnackbar(error?.response?.data?.message || "Failed to add to cart", "error");
    }
  }, [bookId, selectedEdition, showSnackbar]);

  // ── Buy now ───────────────────────────────────────────────────
  const handleBuyNow = useCallback(() => {
    if (!selectedEdition?._id || !bookId || !bookDetails) {
      showSnackbar("Missing info", "error"); return;
    }
    (navigation as any).navigate("PaymentWebView", {
      bookId,
      editionId: selectedEdition._id,
      title:     `${bookDetails.title} — ${selectedEdition.editionName}`,
      hasPdf:    !!selectedEdition?.files?.pdf?.fileUrl?.public_id,
      hasEpub:   !!selectedEdition?.files?.epub?.fileUrl?.public_id,
      amount:    selectedEdition.currentPrice ?? 0,
    });
  }, [bookId, selectedEdition, bookDetails, navigation, showSnackbar]);

  // ── Open PDF / ePub ───────────────────────────────────────────
  const handleOpenPdf = useCallback(() => {
    (navigation as any).navigate("PDFAnnotator", {
      bookId, editionId: selectedEdition._id,
      pdfUrl: currentPurchaseInfo?.signedPdfUrl,
      title:  `${bookDetails?.title} — ${selectedEdition?.editionName}`,
    });
  }, [navigation, bookId, selectedEdition, currentPurchaseInfo, bookDetails]);

  const handleOpenEpub = useCallback(() => {
    (navigation as any).navigate("EPubReader", {
      bookId, editionId: selectedEdition._id,
      epubUrl: currentPurchaseInfo?.signedEpubUrl,
      title:   `${bookDetails?.title} — ${selectedEdition?.editionName}`,
    });
  }, [navigation, bookId, selectedEdition, currentPurchaseInfo, bookDetails]);

  // ── Loading / Error states ────────────────────────────────────
  if (loading) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: colors.background, alignItems: "center", justifyContent: "center" }]}>
        <LottieView source={require("../../assets/animations/Loading.json")} style={{ width: 200, height: 200 }} autoPlay loop />
      </SafeAreaView>
    );
  }

  if (error || !bookDetails || !selectedEdition) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: colors.surface, alignItems: "center", justifyContent: "center" }]}>
        <Book size={52} color={`${colors.subText}60`} strokeWidth={1} />
        <Text style={{ color: colors.text, fontSize: 17, fontWeight: "700", marginTop: 16, marginBottom: 8, textAlign: "center" }}>
          Couldn't load book
        </Text>
        <Text style={{ color: colors.subText, fontSize: 14, textAlign: "center", paddingHorizontal: 32, lineHeight: 22 }}>
          {error || "No book details available."}
        </Text>
        <TouchableOpacity
          style={{ marginTop: 20, paddingHorizontal: 28, paddingVertical: 13, backgroundColor: colors.primary, borderRadius: 12 }}
          onPress={() => navigation.goBack()}
        >
          <Text style={{ color: "#fff", fontWeight: "700", fontSize: 15 }}>Go Back</Text>
        </TouchableOpacity>
      </SafeAreaView>
    );
  }

  // ── Main render ───────────────────────────────────────────────
  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <StatusBar barStyle="light-content" backgroundColor="rgba(0,0,0,1)" translucent={false} />

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>

        {/* ══════════ HERO ══════════ */}
        <View style={styles.heroSection}>
          {mainImageUrl ? (
            <Image source={{ uri: mainImageUrl }} style={styles.heroBg} contentFit="cover" blurRadius={14} cachePolicy="memory-disk" />
          ) : (
            <View style={[styles.heroBg, { backgroundColor: colors.primary }]} />
          )}

          <LinearGradient
            colors={["rgba(0,0,0,0.75)", "rgba(0,0,0,0.4)", colors.background]}
            style={StyleSheet.absoluteFillObject}
          />

          {/* ── Single clean hero header ── */}
          <Animated.View style={[styles.heroHeader, { opacity: fadeAnim }]}>
            <TouchableOpacity
              style={[styles.heroBtn, { backgroundColor: "rgba(255,255,255,0.15)" }]}
              onPress={() => navigation.goBack()}
              activeOpacity={0.8}
            >
              <ArrowLeft size={22} color="#fff" />
            </TouchableOpacity>

            <View style={styles.heroTitleWrap}>
              <Text style={styles.heroHeaderTitle} numberOfLines={1}>
                {bookDetails.title || "Book Title"}
              </Text>
              {bookDetails.alias ? (
                <Text style={styles.heroHeaderAlias} numberOfLines={1}>{bookDetails.alias}</Text>
              ) : null}
            </View>

            <TouchableOpacity
              style={[styles.heroBtn, { backgroundColor: "rgba(255,255,255,0.15)" }]}
              onPress={handleToggleWishlist}
              activeOpacity={0.8}
            >
              <Ionicons
                name={isWishlisted ? "heart" : "heart-outline"}
                size={22}
                color={isWishlisted ? "#FF4458" : "#fff"}
              />
            </TouchableOpacity>

            {anyOwned && (
              <View style={[styles.ownedIndicator, { backgroundColor: "rgba(22,163,74,0.25)" }]}>
                <BadgeCheck size={18} color="#4ADE80" />
              </View>
            )}
          </Animated.View>

          {/* Cover + pills */}
          <Animated.View style={[styles.heroCoverSection, { opacity: fadeAnim }]}>
            {mainImageUrl ? (
              <Image source={{ uri: mainImageUrl }} style={styles.bookCover} contentFit="cover" cachePolicy="memory-disk" />
            ) : (
              <View style={[styles.bookCoverFallback, { backgroundColor: `${colors.surface}CC` }]}>
                <Book size={52} color={colors.primary} strokeWidth={1.5} />
              </View>
            )}

            <Text style={styles.heroCoverTitle} numberOfLines={2}>
              {bookDetails.title || "Book Title"}
            </Text>

            <View style={styles.heroPills}>
              {bookDetails.publication && (
                <View style={[styles.heroPill, { backgroundColor: `${colors.primary}30`, borderColor: `${colors.primary}55` }]}>
                  <LibraryBig size={12} color={colors.primary} />
                  <Text style={[styles.heroPillText, { color: colors.primary }]} numberOfLines={1}>
                    {bookDetails.publication}
                  </Text>
                </View>
              )}
              {bookDetails.primaryLanguage && (
                <View style={[styles.heroPill, { backgroundColor: `${colors.secondary}25`, borderColor: `${colors.secondary}50` }]}>
                  <Languages size={12} color={colors.secondary} />
                  <Text style={[styles.heroPillText, { color: colors.secondary }]}>
                    {bookDetails.primaryLanguage}
                  </Text>
                </View>
              )}
            </View>
          </Animated.View>
        </View>

        {/* ══════════ CONTENT ══════════ */}
        <Animated.View style={[styles.contentSection, { opacity: fadeAnim, transform: [{ translateY: slideAnim }] }]}>

          <View style={styles.authorsRow}>
            <Users size={14} color={colors.subText} />
            <Text style={[styles.authorsText, { color: colors.subText }]}>{authorsText}</Text>
          </View>

          <View style={styles.statsRow}>
            {[
              { icon: <Book size={17} color={colors.primary} />,         value: bookDetails.editions?.length || 0,        label: "Editions" },
              { icon: <Star size={17} color="#F59E0B" fill="#F59E0B" />, value: bookDetails.averageRating?.toFixed(1) || "—", label: "Rating" },
              { icon: <Eye  size={17} color={colors.primary} />,         value: bookDetails.views || 0,                   label: "Views" },
            ].map((s, i) => (
              <View key={i} style={[styles.statCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
                {s.icon}
                <Text style={[styles.statValue, { color: colors.text }]}>{s.value}</Text>
                <Text style={[styles.statLabel, { color: colors.subText }]}>{s.label}</Text>
              </View>
            ))}
          </View>

          <View style={[styles.sectionCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <View style={styles.sectionHeader}>
              <Info size={17} color={colors.primary} />
              <Text style={[styles.sectionTitle, { color: colors.text }]}>Description</Text>
            </View>
            {strippedDescription ? (
              <>
                <Text style={[styles.descText, { color: colors.subText }]}>
                  {showFullDescription
                    ? strippedDescription
                    : `${strippedDescription.slice(0, 220)}${strippedDescription.length > 220 ? "…" : ""}`}
                </Text>
                {strippedDescription.length > 220 && (
                  <TouchableOpacity onPress={() => setShowFullDescription(!showFullDescription)} activeOpacity={0.7}>
                    <Text style={[styles.readMore, { color: colors.primary }]}>
                      {showFullDescription ? "Show Less" : "Read More"}
                    </Text>
                  </TouchableOpacity>
                )}
              </>
            ) : (
              <Text style={[styles.descText, { color: colors.subText }]}>No description available.</Text>
            )}
          </View>

          {bookDetails.tags?.length > 0 && (
            <View style={styles.tagsWrap}>
              {bookDetails.tags.map((tag: string, idx: number) => (
                <View key={idx} style={[styles.tag, { backgroundColor: `${colors.primary}14`, borderColor: `${colors.primary}35` }]}>
                  <Text style={[styles.tagText, { color: colors.primary }]}>#{tag}</Text>
                </View>
              ))}
            </View>
          )}

          <ProductInformationSection bookData={bookDetails} selectedEdition={selectedEdition} colors={colors} />
          <PreOrderSection preOrderDetails={bookDetails.preOrderDetails} />

          {bookDetails.editions?.length > 0 && (
            <AllEditionsSection
              editions={bookDetails.editions}
              selectedEdition={selectedEdition}
              onEditionSelect={setSelectedEdition}
              purchaseCache={purchaseCache}
              colors={colors}
            />
          )}

          <AwardsSection awards={bookDetails.awards} colors={colors} />
          <View style={{ height: 110 }} />
        </Animated.View>
      </ScrollView>

      {/* ══════════ BOTTOM BAR ══════════ */}
      <SafeAreaView
        edges={["bottom"]}
        style={[styles.bottomBar, { backgroundColor: colors.surface, borderTopColor: colors.border }]}
      >
        {!purchaseChecked ? (
          <View style={styles.bottomChecking}>
            <ActivityIndicator size="small" color={colors.primary} />
            <Text style={[styles.bottomCheckingText, { color: colors.subText }]}>Checking…</Text>
          </View>
        ) : isOwned ? (
          <View style={styles.bottomPurchased}>
            <View style={styles.bottomPurchasedLeft}>
              <View style={styles.bottomOwnedRow}>
                <BadgeCheck size={14} color="#16A34A" />
                <Text style={[styles.bottomOwnedLabel, { color: "#16A34A" }]}>Purchased</Text>
              </View>
              <Text style={[styles.bottomEditionName, { color: colors.text }]} numberOfLines={1}>
                {selectedEdition?.editionName}
              </Text>
            </View>
            <View style={styles.bottomReadBtns}>
              {selectedEdition?.files?.pdf?.fileUrl?.public_id && (
                <TouchableOpacity style={[styles.readBtn, { backgroundColor: colors.primary }]} onPress={handleOpenPdf} activeOpacity={0.8}>
                  <FileText size={15} color="#fff" />
                  <Text style={styles.readBtnText}>PDF</Text>
                </TouchableOpacity>
              )}
              {selectedEdition?.files?.epub?.fileUrl?.public_id && (
                <TouchableOpacity
                  style={[styles.readBtn, { backgroundColor: `${colors.primary}16`, borderWidth: 1.5, borderColor: colors.primary }]}
                  onPress={handleOpenEpub}
                  activeOpacity={0.8}
                >
                  <BookOpen size={15} color={colors.primary} />
                  <Text style={[styles.readBtnText, { color: colors.primary }]}>ePub</Text>
                </TouchableOpacity>
              )}
            </View>
          </View>
        ) : (
          <>
            <View style={styles.bottomPriceSection}>
              <Text style={[styles.bottomPriceLabel, { color: colors.subText }]}>Price</Text>
              <Text style={[styles.bottomPrice,      { color: colors.text }]}>
                ₹{selectedEdition?.currentPrice ?? selectedEdition?.price ?? "N/A"}
              </Text>
              <Text style={[styles.bottomEditionTag, { color: colors.subText }]} numberOfLines={1}>
                {selectedEdition?.editionName}
              </Text>
            </View>
            <View style={styles.bottomActions}>
              <TouchableOpacity
                style={[styles.cartBtn, { backgroundColor: `${colors.primary}16`, borderColor: colors.primary }]}
                onPress={handleAddToCart}
                activeOpacity={0.8}
              >
                <ShoppingCart size={20} color={colors.primary} />
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.buyNowBtn, { backgroundColor: colors.primary }]}
                onPress={handleBuyNow}
                activeOpacity={0.8}
              >
                <Text style={styles.buyNowText}>Buy Now</Text>
                <ChevronRight size={16} color="#fff" />
              </TouchableOpacity>
            </View>
          </>
        )}
      </SafeAreaView>

      <AppSnackbar
        visible={snackbar.visible}
        message={snackbar.message}
        type={snackbar.type}
        onDismiss={hideSnackbar}
        screen="BookDetails"
      />
    </SafeAreaView>
  );
};

export default BookDetailsScreen;

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  container:     { flex: 1 },
  scrollContent: { paddingBottom: 0 },

  heroSection:      { position: "relative", minHeight: height * 0.47, overflow: "hidden" },
  heroBg:           { position: "absolute", top: 0, left: 0, width, height: height * 0.47 },
  heroHeader:       { flexDirection: "row", alignItems: "center", paddingHorizontal: 14, paddingTop: 12, paddingBottom: 6, gap: 10, zIndex: 10 },
  heroBtn:          { width: 42, height: 42, borderRadius: 21, alignItems: "center", justifyContent: "center" },
  heroTitleWrap:    { flex: 1, alignItems: "center" },
  heroHeaderTitle:  { color: "#fff", fontSize: 17, fontWeight: "700" },
  heroHeaderAlias:  { color: "rgba(255,255,255,0.6)", fontSize: 12, marginTop: 2 },
  ownedIndicator:   { width: 38, height: 38, borderRadius: 19, alignItems: "center", justifyContent: "center" },

  heroCoverSection: { alignItems: "center", paddingTop: 6, paddingBottom: 24, zIndex: 2 },
  bookCover:        { width: width * 0.38, aspectRatio: 2 / 3, borderRadius: 14, shadowColor: "#000", shadowOffset: { width: 0, height: 10 }, shadowOpacity: 0.6, shadowRadius: 20, elevation: 18 },
  bookCoverFallback:{ width: width * 0.38, aspectRatio: 2 / 3, borderRadius: 14, alignItems: "center", justifyContent: "center" },
  heroCoverTitle:   { color: "#fff", fontSize: 20, fontWeight: "800", marginTop: 14, textAlign: "center", paddingHorizontal: 20 },
  heroPills:        { flexDirection: "row", gap: 8, marginTop: 10, flexWrap: "wrap", justifyContent: "center", paddingHorizontal: 16 },
  heroPill:         { flexDirection: "row", alignItems: "center", gap: 5, paddingHorizontal: 12, paddingVertical: 6, borderRadius: 20, borderWidth: 1, maxWidth: width * 0.44 },
  heroPillText:     { fontSize: 11, fontWeight: "600" },

  contentSection: { paddingHorizontal: 16, paddingTop: 14 },
  authorsRow:     { flexDirection: "row", alignItems: "center", gap: 7, marginBottom: 14, justifyContent: "center" },
  authorsText:    { fontSize: 14, fontWeight: "500" },
  statsRow:       { flexDirection: "row", gap: 10, marginBottom: 14 },
  statCard:       { flex: 1, borderRadius: 14, padding: 14, alignItems: "center", borderWidth: 1, gap: 5 },
  statValue:      { fontSize: 18, fontWeight: "800" },
  statLabel:      { fontSize: 11, fontWeight: "500" },

  sectionCard:   { borderRadius: 16, padding: 16, marginBottom: 12, borderWidth: 1 },
  sectionHeader: { flexDirection: "row", alignItems: "center", gap: 9, marginBottom: 12 },
  sectionTitle:  { fontSize: 16, fontWeight: "700" },
  descText:      { fontSize: 14, lineHeight: 22 },
  readMore:      { fontSize: 13, fontWeight: "700", marginTop: 8 },

  tagsWrap: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginBottom: 12 },
  tag:      { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 20, borderWidth: 1 },
  tagText:  { fontSize: 12, fontWeight: "600" },

  editionsSection:       { marginBottom: 12 },
  editionsSectionHeader: { flexDirection: "row", alignItems: "center", gap: 8, marginBottom: 6 },
  editionsSectionTitle:  { fontSize: 16, fontWeight: "700", flex: 1 },
  editionsCountBadge:    { paddingHorizontal: 9, paddingVertical: 3, borderRadius: 12 },
  editionsCountText:     { fontSize: 12, fontWeight: "700" },
  editionHint:           { fontSize: 12, marginBottom: 12 },
  editionTabsScroll:     { gap: 10, paddingBottom: 4 },
  editionTab:            { width: 148, borderRadius: 14, padding: 10, borderWidth: 1.5, position: "relative" },
  editionTabImage:       { width: "100%", aspectRatio: 2 / 2.6, borderRadius: 10, marginBottom: 8 },
  editionTabName:        { fontSize: 12, fontWeight: "700", marginBottom: 3 },
  editionTabPrice:       { fontSize: 13, fontWeight: "800" },
  editionBadge:          { position: "absolute", top: -7, right: -7, width: 22, height: 22, borderRadius: 11, alignItems: "center", justifyContent: "center" },
  editionDetailCard:     { borderRadius: 16, padding: 16, marginTop: 12, borderWidth: 1 },
  editionDetailTop:      { flexDirection: "row", alignItems: "flex-start", justifyContent: "space-between", gap: 10, marginBottom: 10 },
  editionDetailTitle:    { fontSize: 16, fontWeight: "800", flex: 1 },
  primaryTag:            { flexDirection: "row", alignItems: "center", gap: 4, paddingHorizontal: 9, paddingVertical: 4, borderRadius: 20, borderWidth: 1 },
  primaryTagText:        { fontSize: 11, fontWeight: "700" },
  editionMeta:           { flexDirection: "row", gap: 10, marginBottom: 14, flexWrap: "wrap" },
  editionMetaChip:       { flexDirection: "row", alignItems: "center", gap: 5, paddingHorizontal: 10, paddingVertical: 5, borderRadius: 10, borderWidth: 1 },
  editionMetaText:       { fontSize: 12, fontWeight: "500" },
  priceBox:              { borderRadius: 12, padding: 14, borderWidth: 1, gap: 7 },
  priceRow:              { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  priceLabel:            { fontSize: 13, fontWeight: "500" },
  priceLabelBold:        { fontSize: 14, fontWeight: "700" },
  priceValue:            { fontSize: 14, fontWeight: "600" },
  priceTotal:            { fontSize: 18, fontWeight: "800" },
  priceDivider:          { height: 1, marginVertical: 2 },
  editionSummaryLabel:   { fontSize: 14, fontWeight: "700", marginBottom: 6 },
  editionSummaryText:    { fontSize: 13, lineHeight: 20 },

  awardCard: { padding: 14, borderRadius: 12, marginBottom: 10, borderWidth: 1 },
  awardRow:  { flexDirection: "row", alignItems: "flex-start", gap: 7, marginBottom: 5 },
  awardName: { fontSize: 14, fontWeight: "700", flex: 1 },
  awardYear: { fontSize: 12, marginBottom: 4 },
  awardDesc: { fontSize: 13, lineHeight: 18 },

  bottomBar:          { position: "absolute", bottom: 0, left: 0, right: 0, paddingHorizontal: 16, paddingTop: 12, paddingBottom: 8, borderTopWidth: 1, shadowColor: "#000", shadowOffset: { width: 0, height: -3 }, shadowOpacity: 0.08, shadowRadius: 8, elevation: 12 },
  bottomChecking:     { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8, paddingVertical: 10 },
  bottomCheckingText: { fontSize: 14 },
  bottomPurchased:    { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  bottomPurchasedLeft:{ flex: 1, marginRight: 12 },
  bottomOwnedRow:     { flexDirection: "row", alignItems: "center", gap: 5, marginBottom: 2 },
  bottomOwnedLabel:   { fontSize: 12, fontWeight: "700" },
  bottomEditionName:  { fontSize: 15, fontWeight: "700" },
  bottomReadBtns:     { flexDirection: "row", gap: 10 },
  readBtn:            { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 6, paddingVertical: 12, paddingHorizontal: 16, borderRadius: 12 },
  readBtnText:        { fontSize: 14, fontWeight: "700", color: "#fff" },
  bottomPriceSection: { marginBottom: 10 },
  bottomPriceLabel:   { fontSize: 11, textTransform: "uppercase", letterSpacing: 0.5, marginBottom: 1 },
  bottomPrice:        { fontSize: 22, fontWeight: "800" },
  bottomEditionTag:   { fontSize: 11, marginTop: 1 },
  bottomActions:      { flexDirection: "row", gap: 10, alignItems: "center" },
  cartBtn:            { width: 50, height: 50, borderRadius: 14, alignItems: "center", justifyContent: "center", borderWidth: 1.5 },
  buyNowBtn:          { flex: 1, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 6, paddingVertical: 15, borderRadius: 14, shadowColor: "#000", shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.15, shadowRadius: 4, elevation: 3 },
  buyNowText:         { fontSize: 15, fontWeight: "700", color: "#fff", letterSpacing: 0.3 },
});