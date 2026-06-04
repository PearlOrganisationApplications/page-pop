import React, { useState, useRef, useEffect } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  TextInput,
  Modal,
  StyleSheet,
  Dimensions,
  StatusBar,
} from "react-native";
import {
  BookOpen,
  Bookmark,
  Highlighter,
  MessageSquare,
  Settings,
  ChevronLeft,
  ChevronRight,
  Menu,
  X,
  Search,
  Sun,
  Moon,
  Type,
  Palette,
} from "lucide-react-native";

const { width, height } = Dimensions.get("window");

export default function EPUBReader() {
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(250);
  const [showMenu, setShowMenu] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [showAnnotations, setShowAnnotations] = useState(false);
  const [selectedText, setSelectedText] = useState("");
  const [showAnnotationMenu, setShowAnnotationMenu] = useState(false);
  const [showNoteModal, setShowNoteModal] = useState(false);
  const [noteText, setNoteText] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [showSearch, setShowSearch] = useState(false);

  // Settings
  type Theme = "light" | "sepia" | "dark";
  const [fontSize, setFontSize] = useState(18);
  const [theme, setTheme] = useState<Theme>("sepia");
  const [fontFamily, setFontFamily] = useState("serif");
  const [lineHeight, setLineHeight] = useState(1.6);

  // Annotations
  const [highlights, setHighlights] = useState([
    {
      id: 1,
      text: "The great Gatsby believed in...",
      color: "#fef08a",
      page: 15,
      note: "",
    },
    {
      id: 2,
      text: "So we beat on, boats against...",
      color: "#bfdbfe",
      page: 180,
      note: "Final line - symbolism",
    },
  ]);
  const [bookmarks, setBookmarks] = useState([5, 23, 45, 120]);
  const [notes, setNotes] = useState([
    {
      id: 1,
      page: 32,
      text: "Important theme about American Dream",
      timestamp: "2 days ago",
    },
    {
      id: 2,
      page: 89,
      text: "Character development - Gatsby",
      timestamp: "1 day ago",
    },
  ]);

  const themes = {
    light: { bg: "#ffffff", text: "#1f2937", secondary: "#f3f4f6" },
    sepia: { bg: "#f9f6f0", text: "#4a3f35", secondary: "#f1ede3" },
    dark: { bg: "#1a1a1a", text: "#e5e5e5", secondary: "#2d2d2d" },
  };

  const currentTheme = themes[theme];

  const handleHighlight = (color: any) => {
    if (selectedText) {
      const newHighlight = {
        id: Date.now(),
        text: selectedText,
        color: color,
        page: currentPage,
        note: "",
      };
      setHighlights([...highlights, newHighlight]);
      setShowAnnotationMenu(false);
      setSelectedText("");
    }
  };

  const toggleBookmark = () => {
    if (bookmarks.includes(currentPage)) {
      setBookmarks(bookmarks.filter((p) => p !== currentPage));
    } else {
      setBookmarks([...bookmarks, currentPage].sort((a, b) => a - b));
    }
  };

  const addNote = () => {
    if (noteText.trim()) {
      const newNote = {
        id: Date.now(),
        page: currentPage,
        text: noteText,
        timestamp: "Just now",
      };
      setNotes([newNote, ...notes]);
      setNoteText("");
      setShowNoteModal(false);
    }
  };

  const goToPage = (page: any) => {
    setCurrentPage(page);
    setShowAnnotations(false);
    setShowMenu(false);
  };

  // Sample book content
  const bookContent = `Chapter ${Math.ceil(currentPage / 10)}

In my younger and more vulnerable years my father gave me some advice that I've been turning over in my mind ever since.

"Whenever you feel like criticizing anyone," he told me, "just remember that all the people in this world haven't had the advantages that you've had."

He didn't say any more, but we've always been unusually communicative in a reserved way, and I understood that he meant a great deal more than that. In consequence, I'm inclined to reserve all judgments, a habit that has opened up many curious natures to me and also made me the victim of not a few veteran bores.

The abnormal mind is quick to detect and attach itself to this quality when it appears in a normal person, and so it came about that in college I was unjustly accused of being a politician, because I was privy to the secret griefs of wild, unknown men.

Most of the confidences were unsought—frequently I have feigned sleep, preoccupation, or a hostile levity when I realized by some unmistakable sign that an intimate revelation was quivering on the horizon; for the intimate revelations of young men, or at least the terms in which they express them, are usually plagiaristic and marred by obvious suppressions.`;

  return (
    <View style={[styles.container, { backgroundColor: currentTheme.bg }]}>
      <StatusBar
        barStyle={theme === "dark" ? "light-content" : "dark-content"}
      />

      {/* Top Bar */}
      <View
        style={[styles.topBar, { backgroundColor: currentTheme.secondary }]}
      >
        <TouchableOpacity
          onPress={() => setShowMenu(!showMenu)}
          style={styles.iconButton}
        >
          <Menu size={24} color={currentTheme.text} />
        </TouchableOpacity>

        <Text style={[styles.bookTitle, { color: currentTheme.text }]}>
          The Great Gatsby
        </Text>

        <View style={styles.topBarRight}>
          <TouchableOpacity
            onPress={() => setShowSearch(!showSearch)}
            style={styles.iconButton}
          >
            <Search size={22} color={currentTheme.text} />
          </TouchableOpacity>
          <TouchableOpacity onPress={toggleBookmark} style={styles.iconButton}>
            <Bookmark
              size={22}
              color={
                bookmarks.includes(currentPage) ? "#ef4444" : currentTheme.text
              }
              fill={bookmarks.includes(currentPage) ? "#ef4444" : "none"}
            />
          </TouchableOpacity>
        </View>
      </View>

      {/* Search Bar */}
      {showSearch && (
        <View
          style={[
            styles.searchBar,
            { backgroundColor: currentTheme.secondary },
          ]}
        >
          <TextInput
            style={[styles.searchInput, { color: currentTheme.text }]}
            placeholder="Search in book..."
            placeholderTextColor={currentTheme.text + "80"}
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
          <TouchableOpacity onPress={() => setShowSearch(false)}>
            <X size={20} color={currentTheme.text} />
          </TouchableOpacity>
        </View>
      )}

      {/* Main Content */}
      <ScrollView
        style={styles.contentContainer}
        contentContainerStyle={styles.contentInner}
      >
        <TouchableOpacity
          activeOpacity={1}
          onLongPress={() => {
            setSelectedText("selected sample text");
            setShowAnnotationMenu(true);
          }}
        >
          <Text
            style={[
              styles.bookText,
              {
                color: currentTheme.text,
                fontSize: fontSize,
                fontFamily: fontFamily,
                lineHeight: fontSize * lineHeight,
              },
            ]}
          >
            {bookContent}
          </Text>
        </TouchableOpacity>

        {/* Highlight overlay samples */}
        {highlights
          .filter((h) => h.page === currentPage)
          .map((highlight) => (
            <View
              key={highlight.id}
              style={[
                styles.highlightOverlay,
                { backgroundColor: highlight.color },
              ]}
            />
          ))}
      </ScrollView>

      {/* Bottom Bar */}
      <View
        style={[styles.bottomBar, { backgroundColor: currentTheme.secondary }]}
      >
        <TouchableOpacity
          onPress={() => currentPage > 1 && setCurrentPage(currentPage - 1)}
          style={styles.navButton}
          disabled={currentPage === 1}
        >
          <ChevronLeft
            size={24}
            color={
              currentPage === 1 ? currentTheme.text + "40" : currentTheme.text
            }
          />
        </TouchableOpacity>

        <View style={styles.pageInfo}>
          <Text style={[styles.pageText, { color: currentTheme.text }]}>
            {currentPage} / {totalPages}
          </Text>
          <View style={styles.progressBar}>
            <View
              style={[
                styles.progressFill,
                { width: `${(currentPage / totalPages) * 100}%` },
              ]}
            />
          </View>
        </View>

        <TouchableOpacity
          onPress={() =>
            currentPage < totalPages && setCurrentPage(currentPage + 1)
          }
          style={styles.navButton}
          disabled={currentPage === totalPages}
        >
          <ChevronRight
            size={24}
            color={
              currentPage === totalPages
                ? currentTheme.text + "40"
                : currentTheme.text
            }
          />
        </TouchableOpacity>
      </View>

      {/* Floating Action Buttons */}
      <View style={styles.fabContainer}>
        <TouchableOpacity
          style={[styles.fab, { backgroundColor: "#3b82f6" }]}
          onPress={() => setShowAnnotations(!showAnnotations)}
        >
          <Highlighter size={22} color="#ffffff" />
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.fab, { backgroundColor: "#8b5cf6" }]}
          onPress={() => setShowNoteModal(true)}
        >
          <MessageSquare size={22} color="#ffffff" />
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.fab, { backgroundColor: "#64748b" }]}
          onPress={() => setShowSettings(true)}
        >
          <Settings size={22} color="#ffffff" />
        </TouchableOpacity>
      </View>

      {/* Side Menu */}
      <Modal
        visible={showMenu}
        transparent
        animationType="slide"
        onRequestClose={() => setShowMenu(false)}
      >
        <TouchableOpacity
          style={styles.modalOverlay}
          activeOpacity={1}
          onPress={() => setShowMenu(false)}
        >
          <View
            style={[styles.sideMenu, { backgroundColor: currentTheme.bg }]}
            onStartShouldSetResponder={() => true}
          >
            <View style={styles.menuHeader}>
              <Text style={[styles.menuTitle, { color: currentTheme.text }]}>
                Table of Contents
              </Text>
              <TouchableOpacity onPress={() => setShowMenu(false)}>
                <X size={24} color={currentTheme.text} />
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.menuContent}>
              {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((chapter) => (
                <TouchableOpacity
                  key={chapter}
                  style={styles.menuItem}
                  onPress={() => goToPage(chapter * 20)}
                >
                  <Text
                    style={[styles.menuItemText, { color: currentTheme.text }]}
                  >
                    Chapter {chapter}
                  </Text>
                  <Text
                    style={[
                      styles.menuItemPage,
                      { color: currentTheme.text + "80" },
                    ]}
                  >
                    Page {chapter * 20}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        </TouchableOpacity>
      </Modal>

      {/* Annotations Panel */}
      <Modal
        visible={showAnnotations}
        transparent
        animationType="slide"
        onRequestClose={() => setShowAnnotations(false)}
      >
        <TouchableOpacity
          style={styles.modalOverlay}
          activeOpacity={1}
          onPress={() => setShowAnnotations(false)}
        >
          <View
            style={[
              styles.annotationsPanel,
              { backgroundColor: currentTheme.bg },
            ]}
            onStartShouldSetResponder={() => true}
          >
            <View style={styles.menuHeader}>
              <Text style={[styles.menuTitle, { color: currentTheme.text }]}>
                Annotations
              </Text>
              <TouchableOpacity onPress={() => setShowAnnotations(false)}>
                <X size={24} color={currentTheme.text} />
              </TouchableOpacity>
            </View>

            <View style={styles.annotationTabs}>
              <TouchableOpacity style={[styles.tab, styles.activeTab]}>
                <Text style={styles.activeTabText}>
                  Highlights ({highlights.length})
                </Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.tab}>
                <Text style={[styles.tabText, { color: currentTheme.text }]}>
                  Notes ({notes.length})
                </Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.tab}>
                <Text style={[styles.tabText, { color: currentTheme.text }]}>
                  Bookmarks ({bookmarks.length})
                </Text>
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.annotationList}>
              {highlights.map((highlight) => (
                <TouchableOpacity
                  key={highlight.id}
                  style={[
                    styles.annotationItem,
                    { backgroundColor: currentTheme.secondary },
                  ]}
                  onPress={() => goToPage(highlight.page)}
                >
                  <View
                    style={[
                      styles.highlightColor,
                      { backgroundColor: highlight.color },
                    ]}
                  />
                  <View style={styles.annotationContent}>
                    <Text
                      style={[
                        styles.annotationText,
                        { color: currentTheme.text },
                      ]}
                    >
                      "{highlight.text}"
                    </Text>
                    <Text
                      style={[
                        styles.annotationMeta,
                        { color: currentTheme.text + "80" },
                      ]}
                    >
                      Page {highlight.page}
                    </Text>
                  </View>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        </TouchableOpacity>
      </Modal>

      {/* Annotation Menu (appears on text selection) */}
      {showAnnotationMenu && (
        <View
          style={[styles.annotationMenu, { backgroundColor: currentTheme.bg }]}
        >
          <TouchableOpacity
            style={styles.colorButton}
            onPress={() => handleHighlight("#fef08a")}
          >
            <View
              style={[styles.colorCircle, { backgroundColor: "#fef08a" }]}
            />
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.colorButton}
            onPress={() => handleHighlight("#bfdbfe")}
          >
            <View
              style={[styles.colorCircle, { backgroundColor: "#bfdbfe" }]}
            />
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.colorButton}
            onPress={() => handleHighlight("#bbf7d0")}
          >
            <View
              style={[styles.colorCircle, { backgroundColor: "#bbf7d0" }]}
            />
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.colorButton}
            onPress={() => handleHighlight("#fecaca")}
          >
            <View
              style={[styles.colorCircle, { backgroundColor: "#fecaca" }]}
            />
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.menuActionButton}
            onPress={() => {
              setShowAnnotationMenu(false);
              setShowNoteModal(true);
            }}
          >
            <MessageSquare size={20} color={currentTheme.text} />
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.menuActionButton}
            onPress={() => setShowAnnotationMenu(false)}
          >
            <X size={20} color={currentTheme.text} />
          </TouchableOpacity>
        </View>
      )}

      {/* Note Modal */}
      <Modal
        visible={showNoteModal}
        transparent
        animationType="fade"
        onRequestClose={() => setShowNoteModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View
            style={[styles.noteModal, { backgroundColor: currentTheme.bg }]}
          >
            <Text style={[styles.modalTitle, { color: currentTheme.text }]}>
              Add Note
            </Text>
            <TextInput
              style={[
                styles.noteInput,
                {
                  color: currentTheme.text,
                  backgroundColor: currentTheme.secondary,
                },
              ]}
              placeholder="Write your note..."
              placeholderTextColor={currentTheme.text + "60"}
              value={noteText}
              onChangeText={setNoteText}
              multiline
              numberOfLines={4}
            />
            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={[styles.modalButton, styles.cancelButton]}
                onPress={() => {
                  setShowNoteModal(false);
                  setNoteText("");
                }}
              >
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalButton, styles.saveButton]}
                onPress={addNote}
              >
                <Text style={styles.saveButtonText}>Save</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Settings Modal */}
      <Modal
        visible={showSettings}
        transparent
        animationType="slide"
        onRequestClose={() => setShowSettings(false)}
      >
        <TouchableOpacity
          style={styles.modalOverlay}
          activeOpacity={1}
          onPress={() => setShowSettings(false)}
        >
          <View
            style={[styles.settingsPanel, { backgroundColor: currentTheme.bg }]}
            onStartShouldSetResponder={() => true}
          >
            <View style={styles.menuHeader}>
              <Text style={[styles.menuTitle, { color: currentTheme.text }]}>
                Reading Settings
              </Text>
              <TouchableOpacity onPress={() => setShowSettings(false)}>
                <X size={24} color={currentTheme.text} />
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.settingsContent}>
              {/* Theme */}
              <View style={styles.settingSection}>
                <Text
                  style={[styles.settingLabel, { color: currentTheme.text }]}
                >
                  Theme
                </Text>
                <View style={styles.themeButtons}>
                  <TouchableOpacity
                    style={[
                      styles.themeButton,
                      theme === "light" && styles.activeTheme,
                      { backgroundColor: "#ffffff" },
                    ]}
                    onPress={() => setTheme("light")}
                  >
                    <Sun size={20} color="#1f2937" />
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[
                      styles.themeButton,
                      theme === "sepia" && styles.activeTheme,
                      { backgroundColor: "#f9f6f0" },
                    ]}
                    onPress={() => setTheme("sepia")}
                  >
                    <BookOpen size={20} color="#4a3f35" />
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[
                      styles.themeButton,
                      theme === "dark" && styles.activeTheme,
                      { backgroundColor: "#1a1a1a" },
                    ]}
                    onPress={() => setTheme("dark")}
                  >
                    <Moon size={20} color="#e5e5e5" />
                  </TouchableOpacity>
                </View>
              </View>

              {/* Font Size */}
              <View style={styles.settingSection}>
                <Text
                  style={[styles.settingLabel, { color: currentTheme.text }]}
                >
                  Font Size: {fontSize}px
                </Text>
                <View style={styles.sliderContainer}>
                  <TouchableOpacity
                    onPress={() => fontSize > 12 && setFontSize(fontSize - 2)}
                  >
                    <Text
                      style={[
                        styles.sliderButton,
                        { color: currentTheme.text },
                      ]}
                    >
                      A-
                    </Text>
                  </TouchableOpacity>
                  <View style={styles.sliderTrack}>
                    <View
                      style={[
                        styles.sliderThumb,
                        { left: `${((fontSize - 12) / 18) * 100}%` },
                      ]}
                    />
                  </View>
                  <TouchableOpacity
                    onPress={() => fontSize < 30 && setFontSize(fontSize + 2)}
                  >
                    <Text
                      style={[
                        styles.sliderButton,
                        { color: currentTheme.text },
                      ]}
                    >
                      A+
                    </Text>
                  </TouchableOpacity>
                </View>
              </View>

              {/* Font Family */}
              <View style={styles.settingSection}>
                <Text
                  style={[styles.settingLabel, { color: currentTheme.text }]}
                >
                  Font Family
                </Text>
                <View style={styles.fontButtons}>
                  <TouchableOpacity
                    style={[
                      styles.fontButton,
                      fontFamily === "serif" && styles.activeFontButton,
                    ]}
                    onPress={() => setFontFamily("serif")}
                  >
                    <Text
                      style={[
                        styles.fontButtonText,
                        { color: currentTheme.text },
                      ]}
                    >
                      Serif
                    </Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[
                      styles.fontButton,
                      fontFamily === "sans-serif" && styles.activeFontButton,
                    ]}
                    onPress={() => setFontFamily("sans-serif")}
                  >
                    <Text
                      style={[
                        styles.fontButtonText,
                        { color: currentTheme.text },
                      ]}
                    >
                      Sans
                    </Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[
                      styles.fontButton,
                      fontFamily === "monospace" && styles.activeFontButton,
                    ]}
                    onPress={() => setFontFamily("monospace")}
                  >
                    <Text
                      style={[
                        styles.fontButtonText,
                        { color: currentTheme.text },
                      ]}
                    >
                      Mono
                    </Text>
                  </TouchableOpacity>
                </View>
              </View>

              {/* Line Height */}
              <View style={styles.settingSection}>
                <Text
                  style={[styles.settingLabel, { color: currentTheme.text }]}
                >
                  Line Spacing: {lineHeight.toFixed(1)}
                </Text>
                <View style={styles.lineHeightButtons}>
                  <TouchableOpacity
                    style={[
                      styles.lineHeightButton,
                      lineHeight === 1.4 && styles.activeLineHeight,
                    ]}
                    onPress={() => setLineHeight(1.4)}
                  >
                    <Text
                      style={[
                        styles.lineHeightText,
                        { color: currentTheme.text },
                      ]}
                    >
                      Compact
                    </Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[
                      styles.lineHeightButton,
                      lineHeight === 1.6 && styles.activeLineHeight,
                    ]}
                    onPress={() => setLineHeight(1.6)}
                  >
                    <Text
                      style={[
                        styles.lineHeightText,
                        { color: currentTheme.text },
                      ]}
                    >
                      Normal
                    </Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[
                      styles.lineHeightButton,
                      lineHeight === 1.8 && styles.activeLineHeight,
                    ]}
                    onPress={() => setLineHeight(1.8)}
                  >
                    <Text
                      style={[
                        styles.lineHeightText,
                        { color: currentTheme.text },
                      ]}
                    >
                      Relaxed
                    </Text>
                  </TouchableOpacity>
                </View>
              </View>
            </ScrollView>
          </View>
        </TouchableOpacity>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  topBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 12,
    elevation: 2,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  topBarRight: {
    flexDirection: "row",
    gap: 8,
  },
  iconButton: {
    padding: 8,
  },
  bookTitle: {
    fontSize: 18,
    fontWeight: "600",
  },
  searchBar: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 12,
    gap: 12,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
  },
  contentContainer: {
    flex: 1,
  },
  contentInner: {
    paddingHorizontal: 24,
    paddingVertical: 32,
  },
  bookText: {
    textAlign: "justify",
  },
  highlightOverlay: {
    position: "absolute",
    opacity: 0.4,
  },
  bottomBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 16,
    elevation: 2,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  navButton: {
    padding: 8,
  },
  pageInfo: {
    flex: 1,
    alignItems: "center",
    paddingHorizontal: 24,
  },
  pageText: {
    fontSize: 14,
    fontWeight: "500",
    marginBottom: 8,
  },
  progressBar: {
    width: "100%",
    height: 4,
    backgroundColor: "#e5e7eb",
    borderRadius: 2,
    overflow: "hidden",
  },
  progressFill: {
    height: "100%",
    backgroundColor: "#3b82f6",
  },
  fabContainer: {
    position: "absolute",
    right: 16,
    bottom: 100,
    gap: 12,
  },
  fab: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: "center",
    justifyContent: "center",
    elevation: 4,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    justifyContent: "flex-end",
  },
  sideMenu: {
    width: width * 0.85,
    height: height * 0.85,
    borderTopRightRadius: 20,
    borderTopLeftRadius: 20,
    padding: 20,
  },
  annotationsPanel: {
    width: width,
    height: height * 0.75,
    borderTopRightRadius: 20,
    borderTopLeftRadius: 20,
    padding: 20,
  },
  settingsPanel: {
    width: width,
    height: height * 0.7,
    borderTopRightRadius: 20,
    borderTopLeftRadius: 20,
    padding: 20,
  },
  menuHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 20,
  },
  menuTitle: {
    fontSize: 24,
    fontWeight: "700",
  },
  menuContent: {
    flex: 1,
  },
  menuItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#e5e7eb",
  },
  menuItemText: {
    fontSize: 16,
    fontWeight: "500",
  },
  menuItemPage: {
    fontSize: 14,
  },
  annotationTabs: {
    flexDirection: "row",
    marginBottom: 16,
    gap: 8,
  },
  tab: {
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 20,
  },
  activeTab: {
    backgroundColor: "#3b82f6",
  },
  tabText: {
    fontSize: 14,
  },
  activeTabText: {
    fontSize: 14,
    color: "#ffffff",
    fontWeight: "600",
  },
  annotationList: {
    flex: 1,
  },
  annotationItem: {
    flexDirection: "row",
    padding: 12,
    borderRadius: 8,
    marginBottom: 12,
  },
  highlightColor: {
    width: 4,
    borderRadius: 2,
    marginRight: 12,
  },
  annotationContent: {
    flex: 1,
  },
  annotationText: {
    fontSize: 14,
    marginBottom: 4,
  },
  annotationMeta: {
    fontSize: 12,
  },
  annotationMenu: {
    position: "absolute",
    top: 200,
    left: 20,
    right: 20,
    flexDirection: "row",
    padding: 12,
    borderRadius: 12,
    elevation: 4,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    alignItems: "center",
    justifyContent: "center",
    gap: 12,
  },
  colorButton: {
    padding: 4,
  },
  colorCircle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    borderWidth: 2,
    borderColor: "#fff",
  },
  menuActionButton: {
    padding: 8,
  },
  noteModal: {
    margin: 20,
    padding: 24,
    borderRadius: 16,
    elevation: 5,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: "700",
    marginBottom: 16,
  },
  noteInput: {
    borderRadius: 8,
    padding: 12,
    minHeight: 120,
    textAlignVertical: "top",
    marginBottom: 16,
    fontSize: 15,
  },
  modalButtons: {
    flexDirection: "row",
    gap: 12,
  },
  modalButton: {
    flex: 1,
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
  },
  cancelButton: {
    backgroundColor: "#e5e7eb",
  },
  cancelButtonText: {
    fontSize: 16,
    fontWeight: "600",
    color: "#374151",
  },
  saveButton: {
    backgroundColor: "#3b82f6",
  },
  saveButtonText: {
    fontSize: 16,
    fontWeight: "600",
    color: "#ffffff",
  },
  settingsContent: {
    flex: 1,
  },
  settingSection: {
    marginBottom: 32,
  },
  settingLabel: {
    fontSize: 16,
    fontWeight: "600",
    marginBottom: 12,
  },
  themeButtons: {
    flexDirection: "row",
    gap: 12,
  },
  themeButton: {
    width: 80,
    height: 80,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 3,
    borderColor: "transparent",
  },
  activeTheme: {
    borderColor: "#3b82f6",
  },
  sliderContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 16,
  },
  sliderButton: {
    fontSize: 20,
    fontWeight: "700",
    width: 40,
    textAlign: "center",
  },
  sliderTrack: {
    flex: 1,
    height: 6,
    backgroundColor: "#e5e7eb",
    borderRadius: 3,
    position: "relative",
  },
  sliderThumb: {
    position: "absolute",
    width: 20,
    height: 20,
    backgroundColor: "#3b82f6",
    borderRadius: 10,
    top: -7,
    marginLeft: -10,
  },
  fontButtons: {
    flexDirection: "row",
    gap: 12,
  },
  fontButton: {
    flex: 1,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 8,
    backgroundColor: "#e5e7eb",
    alignItems: "center",
    justifyContent: "center",
  },
  activeFontButton: {
    backgroundColor: "#3b82f6",
  },
  fontButtonText: {
    fontSize: 14,
    fontWeight: "600",
  },
  lineHeightButtons: {
    flexDirection: "row",
    gap: 12,
  },
  lineHeightButton: {
    flex: 1,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 8,
    backgroundColor: "#e5e7eb",
    alignItems: "center",
    justifyContent: "center",
  },
  activeLineHeight: {
    backgroundColor: "#3b82f6",
  },
  lineHeightText: {
    fontSize: 14,
    fontWeight: "600",
  },
});
