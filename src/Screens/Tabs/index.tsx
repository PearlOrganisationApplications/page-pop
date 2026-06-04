/**
 * HomeScreen.tsx
 * ─────────────────────────────────────────────────────────────
 * Loads all data on first focus, then keeps it cached in stores.
 * Wishlist is loaded via useWishlistService — no manual transform,
 * no polling, no duplicate fetch logic.
 */

import React, {
  useCallback,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  View,
  StyleSheet,
  ScrollView,
  StatusBar,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useFocusEffect } from "@react-navigation/native";
import LottieView from "lottie-react-native";

import Header              from "../../Components/Home/Header";
import DigitalLibrary      from "../../Components/Home/DigitalBooksSection/index";
import DailyPicksSection   from "../../Components/Home/DailyPicksSection/BookCards";
import TopAuthorsSection   from "../../Components/Home/TopAuthorsSection";
import Genre               from "../../Components/Home/Genre/index";
import { AppSnackbar }     from "../../Components/AppSnackbar/AppSnackbar";
import { useAppTheme }     from "../../Constants/Colors/useAppTheme";
import { useThemeStore }   from "../../Constants/Context/useThemeStore";
import { useCategoryStore } from "../../Constants/Context/useCategories";
import { useAllBooksStore } from "../../Constants/Context/useAllBooks";
import { useTopBooksStore } from "../../Constants/Context/useTopBooks";
import { useUserProfileStore } from "../../Constants/Context/useUserProfileStore";
import { useWishlistService }  from "../../Constants/Context/useWishlistService";
import { useSnackbar }         from "../../Components/AppSnackbar/useSnackbar";

import { get__AllCategories }       from "../../API/EndPoint/Categories";
import { get__AllBooks, get__TopBooks } from "../../API/EndPoint/Books";
import { get__UserProfile }         from "../../API/EndPoint/Profile";
import { logError }                 from "../../../firebaseSetup";

// ─── Memoized section components ─────────────────────────────────────────────
const MemoizedHeader           = React.memo(Header);
const MemoizedGenre            = React.memo(Genre);
const MemoizedDigitalLibrary   = React.memo(DigitalLibrary);
const MemoizedDailyPicks       = React.memo(DailyPicksSection);
const MemoizedTopAuthors       = React.memo(TopAuthorsSection);

// ─── Screen ───────────────────────────────────────────────────────────────────

export default function HomeScreen() {
  const [loading, setLoading] = useState(true);
  const hasLoadedOnce = useRef(false);

  const colors = useAppTheme();
  const { theme } = useThemeStore();
  const { snackbar, hideSnackbar } = useSnackbar();

  // Memoize so child memo comparators don't break on reference changes
  const memoColors = useMemo(() => colors, [colors]);
  const memoTheme  = useMemo(() => theme,  [theme]);

  // ── Stores ────────────────────────────────────────────────────
  const { setCategories } = useCategoryStore();
  const { categories }    = useCategoryStore();
  const { setAllBooks, allBooks } = useAllBooksStore();
  const { setTopBooks }   = useTopBooksStore();
  const { setUserProfile } = useUserProfileStore();

  // ── Wishlist — one line, service handles everything ───────────
  const { loadWishlist } = useWishlistService();

  // ── Data fetchers ─────────────────────────────────────────────
  const fetchCategories = useCallback(async () => {
    try {
      const res = await get__AllCategories();
      setCategories(res?.data || []);
    } catch (e: any) {
      logError({ message: e?.message }, "Fatal");
    }
  }, [setCategories]);

  const fetchAllBooks = useCallback(async () => {
    try {
      const res = await get__AllBooks();
      setAllBooks(res?.data || []);
    } catch (e: any) {
      logError({ message: e?.response?.data?.message || e?.message }, "Fatal");
    }
  }, [setAllBooks]);

  const fetchTopBooks = useCallback(async () => {
    try {
      const res = await get__TopBooks();
      setTopBooks(res?.data || []);
    } catch (e: any) {
      logError({ message: e?.response?.data?.message || e?.message }, "Fatal");
    }
  }, [setTopBooks]);

  const fetchUserProfile = useCallback(async () => {
    try {
      const res = await get__UserProfile();
      setUserProfile(res?.data || []);
    } catch (e: any) {
      logError({ message: e?.response?.data?.message || e?.message }, "Fatal");
    }
  }, [setUserProfile]);

  // ── Focus effect — load everything once, profile on every focus ─
  useFocusEffect(
    useCallback(() => {
      // Always refresh profile on focus (e.g. after edit)
      fetchUserProfile();

      if (hasLoadedOnce.current) return;

      const loadAll = async () => {
        try {
          setLoading(true);
          await Promise.all([
            fetchCategories(),
            fetchAllBooks(),
            fetchTopBooks(),
            fetchUserProfile(),
            loadWishlist(),   // ✅ single call — service handles transform + store
          ]);
        } catch (err) {
          console.error("HomeScreen load error:", err);
        } finally {
          setLoading(false);
          hasLoadedOnce.current = true;
        }
      };

      loadAll();
    }, [
      fetchCategories,
      fetchAllBooks,
      fetchTopBooks,
      fetchUserProfile,
      loadWishlist,
    ])
  );

  // ── Loading state ─────────────────────────────────────────────
  if (loading) {
    return (
      <SafeAreaView
        style={[
          styles.container,
          {
            backgroundColor: memoColors.background,
            justifyContent: "center",
            alignItems: "center",
          },
        ]}
      >
        <LottieView
          source={require("../../assets/animations/Loading.json")}
          style={{ width: 200, height: 200 }}
          autoPlay
          loop
        />
      </SafeAreaView>
    );
  }

  // ── Main render ───────────────────────────────────────────────
  return (
    <SafeAreaView
      style={[styles.container, { backgroundColor: memoColors.background }]}
    >
      <StatusBar
        barStyle={memoTheme === "Dark" ? "light-content" : "dark-content"}
        backgroundColor={memoColors.background}
      />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
        removeClippedSubviews
        scrollEventThrottle={16}
        decelerationRate="normal"
        overScrollMode="never"
      >
        <MemoizedHeader colors={memoColors} theme={memoTheme} />

        {/* Genre chips — max 6, tap → CategoryBooksScreen */}
        <MemoizedGenre
          categories={categories}
          colors={memoColors}
          theme={memoTheme}
        />

        {/* Digital Library — 3 books, View All → DigitalLibrary */}
        <MemoizedDigitalLibrary
          colors={memoColors}
          theme={memoTheme}
          booksData={allBooks}
        />

        {/* Top Picks — 3 books from topBooks store */}
        <MemoizedDailyPicks
          colors={memoColors}
          theme={memoTheme}
        />

        {/* Top Publishers */}
        <MemoizedTopAuthors
          colors={memoColors}
          theme={memoTheme}
        />
      </ScrollView>

      <View style={styles.snackbarWrap}>
        <AppSnackbar
          visible={snackbar.visible}
          message={snackbar.message}
          type={snackbar.type}
          onDismiss={hideSnackbar}
          screen="Home"
        />
      </View>
    </SafeAreaView>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  container: { flex: 1 },
  scrollContent: {
    paddingTop: 30,
    paddingBottom: 115,
  },
  snackbarWrap: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 40,
    zIndex: 999,
  },
});