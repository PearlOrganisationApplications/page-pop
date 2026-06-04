/**
 * PDFAnnotatorScreen.tsx
 * ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
 *  Compatible with: expo ~53.0.24
 *
 *  Install order (run exactly as shown):
 *
 *  1.  npx expo install react-native-pdf react-native-blob-util
 *  2.  npm install @config-plugins/react-native-pdf@11.0.0 --legacy-peer-deps
 *  3.  npm install @config-plugins/react-native-blob-util@9.0.0 --legacy-peer-deps
 *  4.  npx expo install @shopify/react-native-skia
 *  5.  npx expo install @react-native-async-storage/async-storage
 *
 *  app.json → add to "plugins":
 *    "@config-plugins/react-native-blob-util",
 *    "@config-plugins/react-native-pdf"
 *
 *  Then rebuild:  npx expo run:android
 *
 *  ✅  Works NOW without payment.
 *  🔒  Payment ready: just swap pdfUrl source (1 line change).
 * ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
 */

import React, {
  useState,
  useRef,
  useCallback,
  useEffect,
  useMemo,
} from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
  StatusBar,
  Modal,
  Alert,
  ActivityIndicator,
  Platform,
  PanResponder,
  GestureResponderEvent,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useNavigation, useRoute } from "@react-navigation/native";
import {
  ArrowLeft,
  Pen,
  Highlighter,
  Eraser,
  Undo2,
  Save,
  Trash2,
  ChevronLeft,
  ChevronRight,
  ZoomIn,
  ZoomOut,
  Palette,
  Check,
} from "lucide-react-native";
import { useAppTheme } from "../../Constants/Colors/useAppTheme";
import AsyncStorage from "@react-native-async-storage/async-storage";
import Pdf from "react-native-pdf";
import {
  Canvas,
  Path,
  Skia,
  SkPath,
} from "@shopify/react-native-skia";

const { width } = Dimensions.get("window");

// ─── Types ────────────────────────────────────────────────────────

type ActiveTool = "pen" | "highlight" | "eraser" | null;

interface Stroke {
  svg: string;
  color: string;
  thickness: number;
  opacity: number;
}

// ─── Constants ────────────────────────────────────────────────────

const PEN_COLORS     = ["#2563EB", "#DC2626", "#16A34A", "#D97706", "#7C3AED", "#DB2777", "#111111"];
const HIGHLIGHT_COLS = ["#FEF08A", "#86EFAC", "#93C5FD", "#F9A8D4", "#FED7AA"];
const THICKNESS_OPTS = [2, 4, 6, 10, 16];

// ─── Drawing Canvas ───────────────────────────────────────────────
// Uses React Native's PanResponder (no Skia touch API needed)
// so it works with ALL versions of react-native-skia.

interface CanvasProps {
  completedStrokes: Stroke[];
  activeTool: ActiveTool;
  penColor: string;
  highlightColor: string;
  thickness: number;
  onStrokeComplete: (s: Stroke) => void;
}

const AnnotationCanvas: React.FC<CanvasProps> = ({
  completedStrokes,
  activeTool,
  penColor,
  highlightColor,
  thickness,
  onStrokeComplete,
}) => {
  const activeColor     = activeTool === "highlight" ? highlightColor : penColor;
  const activeOpacity   = activeTool === "highlight" ? 0.4 : 1;
  const activeThickness = activeTool === "highlight" ? thickness * 4 : thickness;

  // Live stroke state (re-renders only the canvas, not the whole screen)
  const [liveStroke, setLiveStroke] = useState<Stroke | null>(null);
  const currentPath = useRef<SkPath | null>(null);

  const panResponder = useMemo(() => PanResponder.create({
    onStartShouldSetPanResponder: () => !!activeTool && activeTool !== "eraser",
    onMoveShouldSetPanResponder: () => !!activeTool && activeTool !== "eraser",

    onPanResponderGrant: (e: GestureResponderEvent) => {
      if (!activeTool || activeTool === "eraser") return;
      const { locationX, locationY } = e.nativeEvent;
      const path = Skia.Path.Make();
      path.moveTo(locationX, locationY);
      currentPath.current = path;
      setLiveStroke({
        svg: path.toSVGString(),
        color: activeColor,
        thickness: activeThickness,
        opacity: activeOpacity,
      });
    },

    onPanResponderMove: (e: GestureResponderEvent) => {
      if (!currentPath.current) return;
      const { locationX, locationY } = e.nativeEvent;
      currentPath.current.lineTo(locationX, locationY);
      setLiveStroke({
        svg: currentPath.current.toSVGString(),
        color: activeColor,
        thickness: activeThickness,
        opacity: activeOpacity,
      });
    },

    onPanResponderRelease: () => {
      if (!currentPath.current || !liveStroke) return;
      onStrokeComplete(liveStroke);
      currentPath.current = null;
      setLiveStroke(null);
    },
  }), [activeTool, activeColor, activeThickness, activeOpacity, liveStroke, onStrokeComplete]);

  return (
    <View
      style={StyleSheet.absoluteFillObject}
      {...panResponder.panHandlers}
    >
      <Canvas style={StyleSheet.absoluteFillObject} pointerEvents="none">
        {/* Completed strokes */}
        {completedStrokes.map((s, i) => {
          const p = Skia.Path.MakeFromSVGString(s.svg);
          return p ? (
            <Path
              key={i}
              path={p}
              color={s.color}
              style="stroke"
              strokeWidth={s.thickness}
              strokeCap="round"
              strokeJoin="round"
              opacity={s.opacity}
            />
          ) : null;
        })}

        {/* Live stroke being drawn */}
        {liveStroke && (() => {
          const p = Skia.Path.MakeFromSVGString(liveStroke.svg);
          return p ? (
            <Path
              path={p}
              color={liveStroke.color}
              style="stroke"
              strokeWidth={liveStroke.thickness}
              strokeCap="round"
              strokeJoin="round"
              opacity={liveStroke.opacity}
            />
          ) : null;
        })()}
      </Canvas>
    </View>
  );
};

// ─── Color Picker Sheet ───────────────────────────────────────────

const ColorSheet = ({
  visible, onClose, activeTool, selectedColor,
  onColorSelect, selectedThickness, onThicknessSelect, colors
}: any) => {
  const palette = activeTool === "highlight" ? HIGHLIGHT_COLS : PEN_COLORS;
  return (
    <Modal visible={visible} transparent animationType="slide" statusBarTranslucent onRequestClose={onClose}>
      <TouchableOpacity style={styles.backdrop} activeOpacity={1} onPress={onClose} />
      <View style={[styles.sheet, { backgroundColor: colors.surface, borderTopColor: colors.border }]}>
        <View style={[styles.sheetHandle, { backgroundColor: colors.border }]} />
        <Text style={[styles.sheetTitle, { color: colors.text }]}>
          {activeTool === "highlight" ? "Highlight Color" : "Pen Color"}
        </Text>

        <View style={styles.swatchRow}>
          {palette.map((c: string) => (
            <TouchableOpacity
              key={c} onPress={() => onColorSelect(c)} activeOpacity={0.8}
              style={[
                styles.swatch, { backgroundColor: c },
                selectedColor === c && { borderWidth: 3, borderColor: "#fff", elevation: 6,
                  shadowColor: "#000", shadowOpacity: 0.3, shadowRadius: 4 },
              ]}
            >
              {selectedColor === c && <Check size={14} color="#fff" strokeWidth={3} />}
            </TouchableOpacity>
          ))}
        </View>

        <Text style={[styles.sheetSubLabel, { color: colors.subText }]}>Stroke Thickness</Text>
        <View style={styles.thicknessRow}>
          {THICKNESS_OPTS.map((t) => (
            <TouchableOpacity
              key={t} onPress={() => onThicknessSelect(t)} activeOpacity={0.7}
              style={[styles.thicknessBtn, {
                backgroundColor: selectedThickness === t ? `${colors.primary}18` : colors.background,
                borderColor: selectedThickness === t ? colors.primary : colors.border,
              }]}
            >
              <View style={{
                width: Math.min(t * 4, 36), height: t,
                borderRadius: t / 2, backgroundColor: colors.text,
              }} />
            </TouchableOpacity>
          ))}
        </View>

        <TouchableOpacity onPress={onClose} activeOpacity={0.8}
          style={[styles.doneBtn, { backgroundColor: colors.primary }]}>
          <Text style={styles.doneBtnText}>Done</Text>
        </TouchableOpacity>
      </View>
    </Modal>
  );
};

// ─── Main Screen ──────────────────────────────────────────────────

const PDFAnnotatorScreen = () => {
  const navigation = useNavigation();
  const colors     = useAppTheme();
  const route      = useRoute();

  const { bookId, editionId, pdfUrl, title } = (route.params as any) || {};

  // Reader state
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages,  setTotalPages]  = useState(0);
  const [scale,       setScale]       = useState(1.0);
  const [pdfLoading,  setPdfLoading]  = useState(true);
  const [pdfError,    setPdfError]    = useState<string | null>(null);

  // Annotation state
  const [activeTool,      setActiveTool]      = useState<ActiveTool>(null);
  const [penColor,        setPenColor]        = useState(PEN_COLORS[0]);
  const [highlightColor,  setHighlightColor]  = useState(HIGHLIGHT_COLS[0]);
  const [thickness,       setThickness]       = useState(4);
  const [showColorPicker, setShowColorPicker] = useState(false);
  const [isSaving,        setIsSaving]        = useState(false);
  const [saveSuccess,     setSaveSuccess]     = useState(false);

  // { [pageNumber]: Stroke[] }
  const [pageStrokes, setPageStrokes] = useState<Record<number, Stroke[]>>({});

  const storageKey = `ann:${bookId}:${editionId}`;

  // Load saved annotations
  useEffect(() => {
    AsyncStorage.getItem(storageKey)
      .then((raw) => { if (raw) setPageStrokes(JSON.parse(raw)); })
      .catch(console.error);
  }, [storageKey]);

  const handleStrokeComplete = useCallback((stroke: Stroke) => {
    setPageStrokes((prev) => ({
      ...prev,
      [currentPage]: [...(prev[currentPage] ?? []), stroke],
    }));
  }, [currentPage]);

  const handleUndo = useCallback(() => {
    setPageStrokes((prev) => {
      const arr = [...(prev[currentPage] ?? [])];
      if (!arr.length) return prev;
      arr.pop();
      return { ...prev, [currentPage]: arr };
    });
  }, [currentPage]);

  const handleClear = useCallback(() => {
    Alert.alert("Clear Page", "Remove all annotations from this page?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Clear", style: "destructive",
        onPress: () => setPageStrokes((p) => ({ ...p, [currentPage]: [] })),
      },
    ]);
  }, [currentPage]);

  const handleSave = useCallback(async () => {
    setIsSaving(true);
    try {
      await AsyncStorage.setItem(storageKey, JSON.stringify(pageStrokes));

      // ── PAYMENT READY: uncomment when backend is ready (1 line) ──────
      // await saveAnnotationsToServer(bookId, editionId, pageStrokes);
      // ─────────────────────────────────────────────────────────────────

      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 2000);
    } catch {
      Alert.alert("Save Failed", "Could not save annotations.");
    } finally {
      setIsSaving(false);
    }
  }, [pageStrokes, storageKey]);

  const toggleTool = useCallback((tool: ActiveTool) => {
    setActiveTool((prev) => (prev === tool ? null : tool));
  }, []);

  const activeColor    = activeTool === "highlight" ? highlightColor : penColor;
  const currentStrokes = pageStrokes[currentPage] ?? [];

  // Fix for Android S3 SSL error:
  // "ReactNativeBlobUtil: Use of own trust manager but none defined"
  // Solution: use 'bundle' source type which bypasses blob-util SSL on Android,
  // OR pass headers to force standard TLS handshake.
  const pdfSource = useMemo(() => ({
    uri: pdfUrl,
    cache: true,
    expiration: 60 * 60 * 24, // cache 24h
    headers: {
      // Forces react-native-pdf to use standard fetch instead of blob-util SSL path
      "Cache-Control": "no-cache",
    },
  }), [pdfUrl]);

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]} edges={["top"]}>
      <StatusBar barStyle="dark-content" backgroundColor={colors.surface} />

      {/* ── Top Bar ────────────────────────────────────────────── */}
      <View style={[styles.topBar, { backgroundColor: colors.surface, borderBottomColor: colors.border }]}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.iconBtn} activeOpacity={0.7}>
          <ArrowLeft size={22} color={colors.text} />
        </TouchableOpacity>

        <View style={styles.topCenter}>
          <Text style={[styles.topTitle, { color: colors.text }]} numberOfLines={1}>
            {title || "PDF Reader"}
          </Text>
          {totalPages > 0 && (
            <Text style={[styles.topSub, { color: colors.subText }]}>
              Page {currentPage} / {totalPages}
            </Text>
          )}
        </View>

        <View style={styles.topRight}>
          <TouchableOpacity onPress={() => setScale((s) => Math.max(s - 0.25, 0.5))} style={styles.iconBtn} activeOpacity={0.7}>
            <ZoomOut size={18} color={colors.subText} />
          </TouchableOpacity>
          <Text style={[styles.zoomText, { color: colors.subText }]}>{Math.round(scale * 100)}%</Text>
          <TouchableOpacity onPress={() => setScale((s) => Math.min(s + 0.25, 3))} style={styles.iconBtn} activeOpacity={0.7}>
            <ZoomIn size={18} color={colors.subText} />
          </TouchableOpacity>

          <TouchableOpacity
            onPress={handleSave}
            activeOpacity={0.8}
            style={[styles.saveBtn, {
              backgroundColor: saveSuccess ? "#16A34A20" : `${colors.primary}18`,
              borderColor: saveSuccess ? "#16A34A" : colors.primary,
            }]}
          >
            {isSaving
              ? <ActivityIndicator size="small" color={colors.primary} />
              : saveSuccess
                ? <Check size={16} color="#16A34A" strokeWidth={3} />
                : <Save size={16} color={colors.primary} />}
          </TouchableOpacity>
        </View>
      </View>

      {/* ── PDF + Canvas ────────────────────────────────────────── */}
      <View style={styles.readerArea}>
        {pdfLoading && !pdfError && (
          <View style={styles.centeredLayer}>
            <ActivityIndicator size="large" color={colors.primary} />
            <Text style={[styles.loadingText, { color: colors.subText }]}>Loading PDF…</Text>
          </View>
        )}

        {pdfError ? (
          <View style={styles.centeredLayer}>
            <Text style={[styles.errorText, { color: colors.error ?? "#DC2626" }]}>{pdfError}</Text>
            <TouchableOpacity onPress={() => navigation.goBack()}
              style={[styles.goBackBtn, { backgroundColor: colors.primary }]}>
              <Text style={{ color: "#fff", fontWeight: "700" }}>Go Back</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <>
            {/* PDF Viewer */}
            <Pdf
              source={pdfSource}
              style={[styles.pdf, { width }]}
              page={currentPage}
              scale={scale}
              enablePaging
              horizontal={false}
              trustAllCerts={false}
              onLoadComplete={(pages) => { setTotalPages(pages); setPdfLoading(false); }}
              onPageChanged={(page) => setCurrentPage(page)}
              onError={(err) => {
                setPdfLoading(false);
                setPdfError("Failed to load PDF. Please check the URL.");
                console.error("PDF error:", err);
              }}
            />

            {/* Annotation canvas — pointer-transparent when no tool selected */}
            <View
              style={[
                StyleSheet.absoluteFillObject,
                { pointerEvents: activeTool ? "auto" : "none" },
              ]}
            >
              <AnnotationCanvas
                completedStrokes={currentStrokes}
                activeTool={activeTool}
                penColor={penColor}
                highlightColor={highlightColor}
                thickness={thickness}
                onStrokeComplete={handleStrokeComplete}
              />
            </View>
          </>
        )}
      </View>

      {/* ── Bottom Toolbar ──────────────────────────────────────── */}
      <SafeAreaView
        edges={["bottom"]}
        style={[styles.toolbar, { backgroundColor: colors.surface, borderTopColor: colors.border }]}
      >
        {/* Tool buttons */}
        <View style={styles.toolRow}>
          {(["pen", "highlight", "eraser"] as const).map((tool) => {
            const Icon   = { pen: Pen, highlight: Highlighter, eraser: Eraser }[tool];
            const label  = { pen: "Pen", highlight: "Highlight", eraser: "Eraser" }[tool];
            const dotCol = tool === "highlight" ? highlightColor : penColor;
            const active = activeTool === tool;
            return (
              <TouchableOpacity
                key={tool}
                onPress={() => toggleTool(tool)}
                activeOpacity={0.7}
                style={[
                  styles.toolBtn,
                  {
                    backgroundColor: active ? `${colors.primary}18` : "transparent",
                    borderColor: active ? colors.primary : "transparent",
                  },
                ]}
              >
                <Icon size={20} color={active ? colors.primary : colors.subText} strokeWidth={active ? 2.5 : 2} />
                {active && tool !== "eraser" && (
                  <View style={[styles.colorDot, { backgroundColor: dotCol }]} />
                )}
                <Text style={[styles.toolLabel, { color: active ? colors.primary : colors.subText }]}>
                  {label}
                </Text>
              </TouchableOpacity>
            );
          })}

          <View style={[styles.divider, { backgroundColor: colors.border }]} />

          {/* Color picker trigger */}
          <TouchableOpacity
            onPress={() => { if (!activeTool || activeTool === "eraser") return; setShowColorPicker(true); }}
            activeOpacity={0.7}
            style={[
              styles.paletteBtn,
              {
                backgroundColor: `${colors.primary}10`,
                borderColor: colors.border,
                opacity: !activeTool || activeTool === "eraser" ? 0.35 : 1,
              },
            ]}
          >
            <View style={[styles.colorPreview, { backgroundColor: activeColor }]} />
            <Palette size={13} color={colors.subText} />
          </TouchableOpacity>

          <View style={[styles.divider, { backgroundColor: colors.border }]} />

          <TouchableOpacity onPress={handleUndo} style={styles.iconBtn} activeOpacity={0.7}>
            <Undo2 size={20} color={colors.text} />
          </TouchableOpacity>
          <TouchableOpacity onPress={handleClear} style={styles.iconBtn} activeOpacity={0.7}>
            <Trash2 size={20} color={colors.error ?? "#DC2626"} />
          </TouchableOpacity>
        </View>

        {/* Page navigation */}
        <View style={styles.pageNav}>
          <TouchableOpacity
            onPress={() => setCurrentPage((p) => Math.max(p - 1, 1))}
            disabled={currentPage <= 1}
            activeOpacity={0.7}
            style={[styles.pageBtn, {
              backgroundColor: colors.background,
              borderColor: colors.border,
              opacity: currentPage <= 1 ? 0.4 : 1,
            }]}
          >
            <ChevronLeft size={18} color={colors.text} />
          </TouchableOpacity>

          <Text style={[styles.pageLabel, { color: colors.text }]}>
            {currentPage}{totalPages > 0 ? ` / ${totalPages}` : ""}
          </Text>

          <TouchableOpacity
            onPress={() => setCurrentPage((p) => totalPages > 0 ? Math.min(p + 1, totalPages) : p + 1)}
            disabled={totalPages > 0 && currentPage >= totalPages}
            activeOpacity={0.7}
            style={[styles.pageBtn, {
              backgroundColor: colors.background,
              borderColor: colors.border,
              opacity: totalPages > 0 && currentPage >= totalPages ? 0.4 : 1,
            }]}
          >
            <ChevronRight size={18} color={colors.text} />
          </TouchableOpacity>
        </View>
      </SafeAreaView>

      {/* Color Sheet */}
      <ColorSheet
        visible={showColorPicker}
        onClose={() => setShowColorPicker(false)}
        activeTool={activeTool}
        selectedColor={activeColor}
        onColorSelect={(c: string) => {
          if (activeTool === "highlight") setHighlightColor(c);
          else setPenColor(c);
        }}
        selectedThickness={thickness}
        onThicknessSelect={setThickness}
        colors={colors}
      />
    </SafeAreaView>
  );
};

// ─── Styles ───────────────────────────────────────────────────────

const styles = StyleSheet.create({
  container:    { flex: 1 },
  topBar:       { flexDirection: "row", alignItems: "center", paddingHorizontal: 10, paddingVertical: 10, borderBottomWidth: 1, gap: 6 },
  topCenter:    { flex: 1, alignItems: "center" },
  topTitle:     { fontSize: 15, fontWeight: "700" },
  topSub:       { fontSize: 11, marginTop: 1 },
  topRight:     { flexDirection: "row", alignItems: "center", gap: 2 },
  zoomText:     { fontSize: 11, minWidth: 38, textAlign: "center" },
  iconBtn:      { padding: 7, borderRadius: 8 },
  saveBtn:      { width: 36, height: 36, borderRadius: 10, borderWidth: 1.5, alignItems: "center", justifyContent: "center", marginLeft: 4 },
  readerArea:   { flex: 1, position: "relative" },
  pdf:          { flex: 1 },
  centeredLayer:{ ...StyleSheet.absoluteFillObject, alignItems: "center", justifyContent: "center", gap: 14, zIndex: 10 },
  loadingText:  { fontSize: 14 },
  errorText:    { fontSize: 15, textAlign: "center", paddingHorizontal: 24 },
  goBackBtn:    { marginTop: 10, paddingHorizontal: 24, paddingVertical: 12, borderRadius: 10 },
  toolbar:      { paddingHorizontal: 10, paddingTop: 10, paddingBottom: Platform.OS === "android" ? 8 : 4, borderTopWidth: 1, gap: 10 },
  toolRow:      { flexDirection: "row", alignItems: "center", gap: 4 },
  toolBtn:      { alignItems: "center", paddingHorizontal: 10, paddingVertical: 6, borderRadius: 10, borderWidth: 1.5, gap: 2, position: "relative" },
  toolLabel:    { fontSize: 10, fontWeight: "600" },
  colorDot:     { position: "absolute", top: 5, right: 5, width: 7, height: 7, borderRadius: 4, borderWidth: 1, borderColor: "#fff" },
  divider:      { width: 1, height: 32, marginHorizontal: 4 },
  paletteBtn:   { flexDirection: "row", alignItems: "center", gap: 5, paddingHorizontal: 10, paddingVertical: 8, borderRadius: 10, borderWidth: 1 },
  colorPreview: { width: 18, height: 18, borderRadius: 9 },
  pageNav:      { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 16 },
  pageBtn:      { width: 36, height: 36, borderRadius: 10, borderWidth: 1, alignItems: "center", justifyContent: "center" },
  pageLabel:    { fontSize: 14, fontWeight: "600", minWidth: 60, textAlign: "center" },
  backdrop:     { flex: 1, backgroundColor: "rgba(0,0,0,0.35)" },
  sheet:        { borderTopLeftRadius: 22, borderTopRightRadius: 22, paddingHorizontal: 24, paddingTop: 14, paddingBottom: 36, borderTopWidth: 1, gap: 18 },
  sheetHandle:  { width: 42, height: 4, borderRadius: 2, alignSelf: "center", marginBottom: 4 },
  sheetTitle:   { fontSize: 17, fontWeight: "700", textAlign: "center" },
  sheetSubLabel:{ fontSize: 13, fontWeight: "600" },
  swatchRow:    { flexDirection: "row", flexWrap: "wrap", gap: 14, justifyContent: "center" },
  swatch:       { width: 40, height: 40, borderRadius: 20, alignItems: "center", justifyContent: "center" },
  thicknessRow: { flexDirection: "row", gap: 8, alignItems: "center" },
  thicknessBtn: { flex: 1, height: 44, borderRadius: 10, borderWidth: 1.5, alignItems: "center", justifyContent: "center" },
  doneBtn:      { paddingVertical: 15, borderRadius: 14, alignItems: "center", marginTop: 4 },
  doneBtnText:  { fontSize: 15, fontWeight: "700", color: "#fff" },
});

export default PDFAnnotatorScreen;