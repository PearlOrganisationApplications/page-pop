/**
 * EPubReaderScreen.tsx
 * ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
 *
 *  ✅  WORKS RIGHT NOW — payment NOT required yet.
 *      Pass epubUrl from selectedEdition.files.epub.fileUrl.public_id
 *      When payment is ready → swap epubUrl with signedUrl (ONE LINE CHANGE).
 *
 *  ━━ INSTALL (Expo SDK 53) ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
 *
 *    npm install @epubjs-react-native/core \
 *      @epubjs-react-native/expo-file-system \
 *      react-native-webview \
 *      react-native-gesture-handler \
 *      @react-native-async-storage/async-storage
 *
 *  ━━ Wrap root in ReaderProvider — in your App.tsx / root layout ━━━━━━━━━
 *
 *    import { ReaderProvider } from "@epubjs-react-native/core";
 *    export default function App() {
 *      return <ReaderProvider><YourNavigator /></ReaderProvider>;
 *    }
 *
 *  ━━ Rebuild dev client after installing ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
 *
 *    npx expo run:android      OR      eas build --profile development
 *
 *  ━━ Register in your Stack Navigator ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
 *
 *    <Stack.Screen name="EPubReader" component={EPubReaderScreen} />
 *
 *  ━━ Navigate TO it (from BookDetailsScreen or PaymentWebView) ━━━━━━━━━━━
 *
 *    // ✅ RIGHT NOW — no payment, direct URL:
 *    navigation.navigate("EPubReader", {
 *      bookId:    bookDetails._id,
 *      editionId: selectedEdition._id,
 *      epubUrl:   `https://your-s3-base/${selectedEdition.files.epub.fileUrl.public_id}`,
 *      title:     bookDetails.title,
 *    });
 *
 *    // 🔒 AFTER PAYMENT — one line swap:
 *    //  epubUrl: orderResponse.data.signedEpubUrl    ← only this changes
 *
 * ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
 */

import React, { useState, useCallback, useEffect } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
  StatusBar,
  Modal,
  ScrollView,
  ActivityIndicator,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useNavigation, useRoute } from "@react-navigation/native";
import {
  ArrowLeft,
  Settings2,
  List,
  BookmarkPlus,
  Bookmark,
  Minus,
  Plus,
  AlignJustify,
  Check,
  ChevronLeft,
  ChevronRight,
} from "lucide-react-native";
import { useAppTheme } from "../../Constants/Colors/useAppTheme";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Reader, ReaderProvider, useReader } from "@epubjs-react-native/core";
import { useFileSystem } from "@epubjs-react-native/expo-file-system";

const { width, height } = Dimensions.get("window");

// ─── Types & Constants ────────────────────────────────────────────────────────

type Theme = "light" | "sepia" | "dark";

interface ReaderSettings {
  fontSize: number;
  theme: Theme;
  fontFamily: "Georgia" | "System";
  lineHeight: number;
}

const DEFAULT_SETTINGS: ReaderSettings = {
  fontSize: 18,
  theme: "light",
  fontFamily: "Georgia",
  lineHeight: 1.6,
};

const THEMES: Record<Theme, { bg: string; fg: string; label: string }> = {
  light: { bg: "#FAFAF8", fg: "#1C1C1E", label: "Light" },
  sepia: { bg: "#F5ECD7", fg: "#3D2B1F", label: "Sepia" },
  dark:  { bg: "#1A1A1A", fg: "#E5E5E0", label: "Dark"  },
};

// ─── Settings Sheet ───────────────────────────────────────────────────────────

const SettingsSheet = ({ visible, onClose, settings, onChange, colors }: {
  visible: boolean; onClose: () => void;
  settings: ReaderSettings; onChange: (s: ReaderSettings) => void; colors: any;
}) => {
  const patch = (p: Partial<ReaderSettings>) => onChange({ ...settings, ...p });
  return (
    <Modal visible={visible} transparent animationType="slide" statusBarTranslucent onRequestClose={onClose}>
      <TouchableOpacity style={styles.backdrop} activeOpacity={1} onPress={onClose} />
      <View style={[styles.sheet, { backgroundColor: colors.surface, borderTopColor: colors.border }]}>
        <View style={[styles.sheetHandle, { backgroundColor: colors.border }]} />
        <Text style={[styles.sheetTitle, { color: colors.text }]}>Reading Settings</Text>

        {/* Font size */}
        <View style={styles.settingRow}>
          <Text style={[styles.settingLabel, { color: colors.text }]}>Font Size</Text>
          <View style={styles.stepper}>
            <TouchableOpacity onPress={() => patch({ fontSize: Math.max(settings.fontSize - 1, 14) })}
              style={[styles.stepBtn, { borderColor: colors.border }]} activeOpacity={0.7}>
              <Minus size={14} color={colors.text} />
            </TouchableOpacity>
            <Text style={[styles.stepVal, { color: colors.text }]}>{settings.fontSize}</Text>
            <TouchableOpacity onPress={() => patch({ fontSize: Math.min(settings.fontSize + 1, 28) })}
              style={[styles.stepBtn, { borderColor: colors.border }]} activeOpacity={0.7}>
              <Plus size={14} color={colors.text} />
            </TouchableOpacity>
          </View>
        </View>

        {/* Line height */}
        <View style={styles.settingRow}>
          <AlignJustify size={16} color={colors.subText} />
          <Text style={[styles.settingLabel, { color: colors.text }]}>Line Spacing</Text>
          <View style={styles.stepper}>
            <TouchableOpacity onPress={() => patch({ lineHeight: parseFloat(Math.max(settings.lineHeight - 0.1, 1.2).toFixed(1)) })}
              style={[styles.stepBtn, { borderColor: colors.border }]} activeOpacity={0.7}>
              <Minus size={14} color={colors.text} />
            </TouchableOpacity>
            <Text style={[styles.stepVal, { color: colors.text }]}>{settings.lineHeight.toFixed(1)}</Text>
            <TouchableOpacity onPress={() => patch({ lineHeight: parseFloat(Math.min(settings.lineHeight + 0.1, 2.0).toFixed(1)) })}
              style={[styles.stepBtn, { borderColor: colors.border }]} activeOpacity={0.7}>
              <Plus size={14} color={colors.text} />
            </TouchableOpacity>
          </View>
        </View>

        {/* Font family */}
        <View style={styles.settingRow}>
          <Text style={[styles.settingLabel, { color: colors.text }]}>Font</Text>
          <View style={styles.segmented}>
            {(["Georgia", "System"] as const).map((f) => (
              <TouchableOpacity key={f} onPress={() => patch({ fontFamily: f })} activeOpacity={0.7}
                style={[styles.segBtn, { backgroundColor: settings.fontFamily === f ? colors.primary : colors.background, borderColor: colors.border }]}>
                <Text style={[styles.segLabel, { color: settings.fontFamily === f ? "#fff" : colors.text, fontFamily: f }]}>
                  {f === "Georgia" ? "Serif" : "Sans"}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Theme */}
        <Text style={[styles.settingLabel, { color: colors.text }]}>Background</Text>
        <View style={styles.themeRow}>
          {(Object.keys(THEMES) as Theme[]).map((t) => {
            const cfg = THEMES[t];
            const active = settings.theme === t;
            return (
              <TouchableOpacity key={t} onPress={() => patch({ theme: t })} activeOpacity={0.8}
                style={[styles.themeBtn, { backgroundColor: cfg.bg, borderColor: active ? colors.primary : colors.border, borderWidth: active ? 2 : 1 }]}>
                <Text style={[styles.themeAa, { color: cfg.fg }]}>Aa</Text>
                <Text style={[styles.themeLabel, { color: active ? colors.primary : colors.subText }]}>{cfg.label}</Text>
                {active && (
                  <View style={[styles.themeCheck, { backgroundColor: colors.primary }]}>
                    <Check size={10} color="#fff" strokeWidth={3} />
                  </View>
                )}
              </TouchableOpacity>
            );
          })}
        </View>

        <TouchableOpacity onPress={onClose} activeOpacity={0.8} style={[styles.doneBtn, { backgroundColor: colors.primary }]}>
          <Text style={styles.doneBtnText}>Done</Text>
        </TouchableOpacity>
      </View>
    </Modal>
  );
};

// ─── TOC Sheet ────────────────────────────────────────────────────────────────

const TocSheet = ({ visible, onClose, toc, onNavigate, colors }: {
  visible: boolean; onClose: () => void; toc: any[]; onNavigate: (href: string) => void; colors: any;
}) => (
  <Modal visible={visible} transparent animationType="slide" statusBarTranslucent onRequestClose={onClose}>
    <TouchableOpacity style={styles.backdrop} activeOpacity={1} onPress={onClose} />
    <View style={[styles.tocSheet, { backgroundColor: colors.surface, borderTopColor: colors.border }]}>
      <View style={[styles.sheetHandle, { backgroundColor: colors.border }]} />
      <View style={styles.tocHeader}>
        <Text style={[styles.sheetTitle, { color: colors.text }]}>Contents</Text>
        <TouchableOpacity onPress={onClose} activeOpacity={0.7}><ArrowLeft size={20} color={colors.subText} /></TouchableOpacity>
      </View>
      {toc.length === 0 ? (
        <View style={styles.tocEmpty}>
          <Text style={[styles.tocEmptyText, { color: colors.subText }]}>
            Table of contents will appear once the book loads.
          </Text>
        </View>
      ) : (
        <ScrollView showsVerticalScrollIndicator={false}>
          {toc.map((item: any, idx: number) => (
            <TouchableOpacity key={idx} onPress={() => { onNavigate(item.href); onClose(); }} activeOpacity={0.7}
              style={[styles.tocItem, { borderBottomColor: colors.border }]}>
              <Text style={[styles.tocItemText, { color: colors.text }]} numberOfLines={2}>{item.label}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      )}
    </View>
  </Modal>
);

// ─── Inner reader (must be inside ReaderProvider) ─────────────────────────────

const ReaderInner = ({ epubUrl, title, bookId, editionId }: {
  epubUrl: string; title: string; bookId: string; editionId: string;
}) => {
  const navigation = useNavigation();
  const colors     = useAppTheme();

  const { goToLocation, changeFontSize, changeTheme, toc, currentLocation, progress, isLoading } = useReader();

  const [settings,      setSettings]      = useState<ReaderSettings>(DEFAULT_SETTINGS);
  const [showSettings,  setShowSettings]  = useState(false);
  const [showToc,       setShowToc]       = useState(false);
  const [bookmarked,    setBookmarked]    = useState(false);
  const [initialCfi,    setInitialCfi]    = useState<string | undefined>(undefined);

  const progressKey = `epub:progress:${bookId}:${editionId}`;
  const bookmarkKey = `epub:bookmark:${bookId}:${editionId}`;

  // Load saved position and bookmarks
  useEffect(() => {
    AsyncStorage.getItem(progressKey).then((raw) => {
      if (raw) { const { cfi } = JSON.parse(raw); if (cfi) setInitialCfi(cfi); }
    }).catch(console.error);
    AsyncStorage.getItem(bookmarkKey).then((raw) => {
      if (raw) setBookmarked(JSON.parse(raw).length > 0);
    }).catch(console.error);
  }, []);

  // Auto-save reading position when it changes
  useEffect(() => {
    const cfi = currentLocation?.start?.cfi;
    if (!cfi) return;
    AsyncStorage.setItem(progressKey, JSON.stringify({ cfi })).catch(console.error);

    // ━━ PAYMENT READY — uncomment when backend is ready (ONE LINE): ━━━━
    // await saveReadingProgressToServer(bookId, editionId, cfi, progress);
    // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  }, [currentLocation]);

  // Apply settings to epub renderer
  const applySettings = useCallback((s: ReaderSettings) => {
    changeFontSize(`${s.fontSize}px`);
    changeTheme({
      body: {
        background: THEMES[s.theme].bg,
        color: THEMES[s.theme].fg,
        "font-family": s.fontFamily,
        "font-size": `${s.fontSize}px`,
        "line-height": `${s.lineHeight}`,
        padding: "0 24px",
      },
    });
  }, [changeFontSize, changeTheme]);

  const handleSettingsChange = useCallback((s: ReaderSettings) => {
    setSettings(s);
    applySettings(s);
  }, [applySettings]);

  // Bookmark toggle
  const handleBookmark = useCallback(async () => {
    const cfi = currentLocation?.start?.cfi;
    try {
      const raw = await AsyncStorage.getItem(bookmarkKey);
      const arr: string[] = raw ? JSON.parse(raw) : [];
      if (cfi && !arr.includes(cfi)) {
        arr.push(cfi);
        setBookmarked(true);
      } else if (cfi) {
        const filtered = arr.filter((c) => c !== cfi);
        await AsyncStorage.setItem(bookmarkKey, JSON.stringify(filtered));
        setBookmarked(filtered.length > 0);
        return;
      }
      await AsyncStorage.setItem(bookmarkKey, JSON.stringify(arr));
    } catch (e) { console.error("bookmark error:", e); }
  }, [currentLocation, bookmarkKey]);

  const pct = Math.round((progress ?? 0) * 100);
  const themeColors = THEMES[settings.theme];

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]} edges={["top"]}>
      <StatusBar barStyle="dark-content" backgroundColor={colors.surface} />

      {/* ─── Top Bar ──────────────────────────────────────────────────── */}
      <View style={[styles.topBar, { backgroundColor: colors.surface, borderBottomColor: colors.border }]}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.iconBtn} activeOpacity={0.7}>
          <ArrowLeft size={22} color={colors.text} />
        </TouchableOpacity>

        <View style={styles.topCenter}>
          <Text style={[styles.topTitle, { color: colors.text }]} numberOfLines={1}>{title}</Text>
          {pct > 0 && <Text style={[styles.topSub, { color: colors.subText }]}>{pct}% read</Text>}
        </View>

        <View style={styles.topRight}>
          <TouchableOpacity onPress={handleBookmark} style={styles.iconBtn} activeOpacity={0.7}>
            {bookmarked
              ? <Bookmark size={20} color={colors.primary} fill={colors.primary} />
              : <BookmarkPlus size={20} color={colors.subText} />}
          </TouchableOpacity>
          <TouchableOpacity onPress={() => setShowToc(true)} style={styles.iconBtn} activeOpacity={0.7}>
            <List size={20} color={colors.subText} />
          </TouchableOpacity>
          <TouchableOpacity onPress={() => setShowSettings(true)} activeOpacity={0.7}
            style={[styles.iconBtn, { backgroundColor: `${colors.primary}15`, borderRadius: 10 }]}>
            <Settings2 size={20} color={colors.primary} />
          </TouchableOpacity>
        </View>
      </View>

      {/* ─── Progress Bar ─────────────────────────────────────────────── */}
      <View style={[styles.progressTrack, { backgroundColor: colors.border }]}>
        <View style={[styles.progressFill, { width: `${pct}%`, backgroundColor: colors.primary }]} />
      </View>

      {/* ─── Loading indicator ────────────────────────────────────────── */}
      {isLoading && (
        <View style={styles.loadingLayer}>
          <ActivityIndicator size="large" color={colors.primary} />
          <Text style={[styles.loadingText, { color: colors.subText }]}>Opening eBook…</Text>
        </View>
      )}

      {/* ─── ePub Reader ──────────────────────────────────────────────── */}
      <Reader
        src={epubUrl}
        width={width}
        height={height - 160}
        fileSystem={useFileSystem}
        initialLocation={initialCfi}
        defaultTheme={{
          body: {
            background: themeColors.bg,
            color: themeColors.fg,
            "font-family": settings.fontFamily,
            "font-size": `${settings.fontSize}px`,
            "line-height": `${settings.lineHeight}`,
            padding: "0 24px",
          },
        }}
        enableSwipe
        onDisplayError={(err: any) => console.error("ePub display error:", err)}
      />

      {/* ─── Page Nav Bar ─────────────────────────────────────────────── */}
      <SafeAreaView edges={["bottom"]} style={[styles.pageNavBar, { backgroundColor: colors.surface, borderTopColor: colors.border }]}>
        <View style={styles.pageNavInner}>
          <TouchableOpacity style={[styles.pageBtn, { backgroundColor: colors.background, borderColor: colors.border }]} activeOpacity={0.7}>
            <ChevronLeft size={20} color={colors.text} />
          </TouchableOpacity>
          <Text style={[styles.pageLabel, { color: colors.subText }]}>
            {pct > 0 ? `${pct}% complete` : "Swipe left / right to navigate"}
          </Text>
          <TouchableOpacity style={[styles.pageBtn, { backgroundColor: colors.background, borderColor: colors.border }]} activeOpacity={0.7}>
            <ChevronRight size={20} color={colors.text} />
          </TouchableOpacity>
        </View>
      </SafeAreaView>

      {/* ─── Modals ───────────────────────────────────────────────────── */}
      <SettingsSheet visible={showSettings} onClose={() => setShowSettings(false)} settings={settings} onChange={handleSettingsChange} colors={colors} />
      <TocSheet visible={showToc} onClose={() => setShowToc(false)} toc={toc ?? []} onNavigate={goToLocation} colors={colors} />
    </SafeAreaView>
  );
};

// ─── Export wrapper ───────────────────────────────────────────────────────────

const EPubReaderScreen = () => {
  const route = useRoute();
  const { bookId, editionId, epubUrl, title } = (route.params as any) || {};
  return (
    <ReaderProvider>
      <ReaderInner bookId={bookId} editionId={editionId} epubUrl={epubUrl} title={title || "eBook"} />
    </ReaderProvider>
  );
};

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  container: { flex: 1 },
  topBar: { flexDirection: "row", alignItems: "center", paddingHorizontal: 10, paddingVertical: 10, borderBottomWidth: 1, gap: 6 },
  topCenter: { flex: 1, alignItems: "center" },
  topTitle: { fontSize: 15, fontWeight: "700" },
  topSub: { fontSize: 11, marginTop: 1 },
  topRight: { flexDirection: "row", alignItems: "center", gap: 4 },
  iconBtn: { padding: 7, borderRadius: 8 },
  progressTrack: { height: 3 },
  progressFill: { height: 3 },
  loadingLayer: { ...StyleSheet.absoluteFillObject, alignItems: "center", justifyContent: "center", gap: 14, zIndex: 5 },
  loadingText: { fontSize: 14 },
  pageNavBar: { borderTopWidth: 1 },
  pageNavInner: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: 20, paddingVertical: 10 },
  pageBtn: { width: 36, height: 36, borderRadius: 10, borderWidth: 1, alignItems: "center", justifyContent: "center" },
  pageLabel: { fontSize: 13, fontWeight: "500" },
  backdrop: { flex: 1, backgroundColor: "rgba(0,0,0,0.35)" },
  sheet: { borderTopLeftRadius: 22, borderTopRightRadius: 22, paddingHorizontal: 24, paddingTop: 14, paddingBottom: 36, borderTopWidth: 1, gap: 18 },
  sheetHandle: { width: 42, height: 4, borderRadius: 2, alignSelf: "center", marginBottom: 4 },
  sheetTitle: { fontSize: 17, fontWeight: "700", textAlign: "center" },
  settingRow: { flexDirection: "row", alignItems: "center", gap: 10 },
  settingLabel: { flex: 1, fontSize: 14, fontWeight: "600" },
  stepper: { flexDirection: "row", alignItems: "center", gap: 12 },
  stepBtn: { width: 34, height: 34, borderRadius: 8, borderWidth: 1, alignItems: "center", justifyContent: "center" },
  stepVal: { fontSize: 15, fontWeight: "600", minWidth: 32, textAlign: "center" },
  segmented: { flexDirection: "row", gap: 8 },
  segBtn: { paddingHorizontal: 16, paddingVertical: 8, borderRadius: 8, borderWidth: 1 },
  segLabel: { fontSize: 14 },
  themeRow: { flexDirection: "row", gap: 12 },
  themeBtn: { flex: 1, height: 78, borderRadius: 12, alignItems: "center", justifyContent: "center", gap: 4, position: "relative" },
  themeAa: { fontSize: 22, fontFamily: "Georgia", fontWeight: "600" },
  themeLabel: { fontSize: 11, fontWeight: "600" },
  themeCheck: { position: "absolute", top: 6, right: 6, width: 18, height: 18, borderRadius: 9, alignItems: "center", justifyContent: "center" },
  doneBtn: { paddingVertical: 15, borderRadius: 14, alignItems: "center", marginTop: 4 },
  doneBtnText: { fontSize: 15, fontWeight: "700", color: "#fff" },
  tocSheet: { height: height * 0.6, borderTopLeftRadius: 22, borderTopRightRadius: 22, paddingHorizontal: 20, paddingTop: 14, borderTopWidth: 1 },
  tocHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 16 },
  tocItem: { paddingVertical: 14, borderBottomWidth: 0.5 },
  tocItemText: { fontSize: 14, fontWeight: "500" },
  tocEmpty: { flex: 1, alignItems: "center", justifyContent: "center" },
  tocEmptyText: { fontSize: 14, textAlign: "center", lineHeight: 22 },
});

export default EPubReaderScreen;
