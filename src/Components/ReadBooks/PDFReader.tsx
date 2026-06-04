import React, { useState } from 'react';
import { View, Text, ScrollView, StyleSheet, TouchableOpacity, StatusBar, Dimensions, Modal } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

const { width, height } = Dimensions.get('window');

// Dummy PDF Content with Annotations
const pdfContent = {
  title: "Introduction to React Native",
  pages: [
    {
      pageNumber: 1,
      content: [
        { type: 'heading', text: 'Introduction to React Native' },
        { type: 'subheading', text: 'Chapter 1: Getting Started' },
        { type: 'paragraph', text: 'React Native is an open-source mobile application framework created by Facebook. It is used to develop applications for Android, iOS, Web and UWP by enabling developers to use React along with native platform capabilities.', hasHighlight: true },
        { type: 'paragraph', text: 'The framework lets you create truly native applications and doesn\'t compromise your users\' experiences. It provides a core set of platform agnostic native components like View, Text, and Image that map directly to the platform\'s native UI building blocks.' },
        { type: 'subheading', text: 'Key Features', hasUnderline: true },
        { type: 'list', items: [
          'Cross-platform development',
          'Hot reloading for faster development',
          'Native performance',
          'Large community and ecosystem',
          'JavaScript and React knowledge reusability'
        ]},
      ],
      annotations: [
        { id: 1, type: 'note', text: 'Very important concept!', color: '#FFD700', icon: '📝' },
        { id: 2, type: 'bookmark', text: 'Start here', color: '#FF6B6B', icon: '🔖' },
      ]
    },
    {
      pageNumber: 2,
      content: [
        { type: 'heading', text: 'Core Components' },
        { type: 'paragraph', text: 'React Native provides several core components that are essential for building mobile applications. These components are the building blocks of any React Native application.', hasHighlight: true },
        { type: 'subheading', text: 'View Component' },
        { type: 'paragraph', text: 'The View component is the most fundamental component for building a UI. It is a container that supports layout with flexbox, style, touch handling, and accessibility controls.' },
        { type: 'subheading', text: 'Text Component', hasUnderline: true },
        { type: 'paragraph', text: 'The Text component is used for displaying text. It supports nesting, styling, and touch handling. All text in React Native must be wrapped in a Text component.' },
        { type: 'subheading', text: 'Best Practices' },
        { type: 'list', items: [
          'Use functional components with hooks',
          'Implement proper error boundaries',
          'Optimize performance with memoization',
          'Follow consistent naming conventions'
        ]},
      ],
      annotations: [
        { id: 3, type: 'note', text: 'Review this section', color: '#4ECDC4', icon: '💡' },
        { id: 4, type: 'question', text: 'How does this work?', color: '#95E1D3', icon: '❓' },
      ]
    },
    {
      pageNumber: 3,
      content: [
        { type: 'heading', text: 'Styling in React Native' },
        { type: 'paragraph', text: 'React Native uses JavaScript objects for styling instead of CSS. The StyleSheet API provides an abstraction similar to CSS, optimized for performance and consistency across platforms.', hasHighlight: true },
        { type: 'subheading', text: 'Flexbox Layout' },
        { type: 'paragraph', text: 'React Native uses Flexbox for layout, similar to web CSS. However, there are some differences in default values. For example, flexDirection defaults to column instead of row.' },
        { type: 'paragraph', text: 'Understanding flexbox is crucial for creating responsive layouts that work well on different screen sizes and orientations.', hasUnderline: true },
        { type: 'subheading', text: 'Common Style Properties' },
        { type: 'list', items: [
          'backgroundColor: Sets the background color',
          'padding: Adds space inside the component',
          'margin: Adds space outside the component',
          'borderRadius: Rounds the corners',
          'shadowColor: Adds shadow effects (iOS)'
        ]},
      ],
      annotations: [
        { id: 5, type: 'note', text: 'Practice this!', color: '#F38181', icon: '⭐' },
        { id: 6, type: 'bookmark', text: 'Important reference', color: '#AA96DA', icon: '🔖' },
      ]
    }
  ]
};

export default function PDFReader() {
  const [currentPage, setCurrentPage] = useState(0);
  const [zoom, setZoom] = useState(1);
  const [showAnnotations, setShowAnnotations] = useState(true);
  const [selectedAnnotation, setSelectedAnnotation] = useState<any>(null);
  const [annotations, setAnnotations] = useState(pdfContent.pages.map(page => page.annotations));

  const totalPages = pdfContent.pages.length;

  const handleNextPage = () => {
    if (currentPage < totalPages - 1) {
      setCurrentPage(currentPage + 1);
    }
  };

  const handlePrevPage = () => {
    if (currentPage > 0) {
      setCurrentPage(currentPage - 1);
    }
  };

  const handleZoomIn = () => {
    if (zoom < 1.5) {
      setZoom(zoom + 0.1);
    }
  };

  const handleZoomOut = () => {
    if (zoom > 0.7) {
      setZoom(zoom - 0.1);
    }
  };

  const handleAnnotationPress = (annotation: any) => {
    setSelectedAnnotation(annotation);
  };

  const handleDeleteAnnotation = () => {
    if (selectedAnnotation) {
      const updatedAnnotations = [...annotations];
      updatedAnnotations[currentPage] = updatedAnnotations[currentPage].filter(
        ann => ann.id !== selectedAnnotation.id
      );
      setAnnotations(updatedAnnotations);
      setSelectedAnnotation(null);
    }
  };

  const handleAddAnnotation = (type: string) => {
    const newAnnotation = {
      id: Date.now(),
      type: type,
      text: type === 'note' ? 'New note' : type === 'bookmark' ? 'Bookmark' : 'Question',
      color: type === 'note' ? '#FFD700' : type === 'bookmark' ? '#FF6B6B' : '#95E1D3',
      icon: type === 'note' ? '📝' : type === 'bookmark' ? '🔖' : '❓'
    };
    
    const updatedAnnotations = [...annotations];
    updatedAnnotations[currentPage] = [...updatedAnnotations[currentPage], newAnnotation];
    setAnnotations(updatedAnnotations);
  };

  const renderContent = (item: any, index: number) => {
    switch (item.type) {
      case 'heading':
        return (
          <View key={index} style={item.hasHighlight ? styles.highlightedContent : null}>
            <Text style={[styles.heading, { fontSize: 28 * zoom }]}>
              {item.text}
            </Text>
          </View>
        );
      case 'subheading':
        return (
          <View key={index} style={item.hasHighlight ? styles.highlightedContent : null}>
            <Text style={[
              styles.subheading, 
              { fontSize: 20 * zoom },
              item.hasUnderline && styles.underlinedText
            ]}>
              {item.text}
            </Text>
          </View>
        );
      case 'paragraph':
        return (
          <View key={index} style={item.hasHighlight ? styles.highlightedContent : null}>
            <Text style={[
              styles.paragraph, 
              { fontSize: 16 * zoom },
              item.hasUnderline && styles.underlinedText
            ]}>
              {item.text}
            </Text>
          </View>
        );
      case 'list':
        return (
          <View key={index} style={styles.listContainer}>
            {item.items.map((listItem: string, i: number) => (
              <View key={i} style={styles.listItem}>
                <Text style={[styles.bullet, { fontSize: 16 * zoom }]}>•</Text>
                <Text style={[styles.listText, { fontSize: 16 * zoom }]}>
                  {listItem}
                </Text>
              </View>
            ))}
          </View>
        );
      default:
        return null;
    }
  };

  const page = pdfContent.pages[currentPage];
  const currentAnnotations = annotations[currentPage];

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" />
      
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle} numberOfLines={1}>
          {pdfContent.title}
        </Text>
      </View>

      {/* PDF Canvas */}
      <ScrollView 
        style={styles.pdfCanvas}
        contentContainerStyle={styles.pdfContent}
        showsVerticalScrollIndicator={true}
      >
        <View style={[styles.page, { transform: [{ scale: zoom }] }]}>
          {/* Page Header */}
          <View style={styles.pageHeader}>
            <Text style={styles.pageNumber}>Page {page.pageNumber} of {totalPages}</Text>
          </View>

          {/* Content */}
          <View style={styles.contentContainer}>
            {page.content.map((item, index) => renderContent(item, index))}
          </View>

          {/* Page Footer */}
          <View style={styles.pageFooter}>
            <Text style={styles.footerText}>{pdfContent.title}</Text>
            <Text style={styles.footerPage}>{page.pageNumber}</Text>
          </View>

          {/* Annotations Overlay */}
          {showAnnotations && (
            <View style={styles.annotationsContainer}>
              {currentAnnotations.map((annotation, index) => (
                <TouchableOpacity
                  key={annotation.id}
                  style={[
                    styles.annotationBadge,
                    { 
                      backgroundColor: annotation.color,
                      top: 100 + (index * 80),
                      right: 10
                    }
                  ]}
                  onPress={() => handleAnnotationPress(annotation)}
                >
                  <Text style={styles.annotationIcon}>{annotation.icon}</Text>
                </TouchableOpacity>
              ))}
            </View>
          )}
        </View>
      </ScrollView>

      {/* Bottom Toolbar with Horizontal Scroll */}
      <View style={styles.toolbarContainer}>
        <ScrollView 
          horizontal 
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.toolbar}
        >
          {/* Navigation Section */}
          <View style={styles.toolbarSection}>
            <TouchableOpacity 
              style={[styles.toolbarButton, currentPage === 0 && styles.disabledButton]}
              onPress={handlePrevPage}
              disabled={currentPage === 0}
            >
              <Ionicons name="chevron-back" size={22} color={currentPage === 0 ? "#999" : "#333"} />
            </TouchableOpacity>
            
            <Text style={styles.pageIndicator}>
              {currentPage + 1} / {totalPages}
            </Text>
            
            <TouchableOpacity 
              style={[styles.toolbarButton, currentPage === totalPages - 1 && styles.disabledButton]}
              onPress={handleNextPage}
              disabled={currentPage === totalPages - 1}
            >
              <Ionicons name="chevron-forward" size={22} color={currentPage === totalPages - 1 ? "#999" : "#333"} />
            </TouchableOpacity>
          </View>

          <View style={styles.toolbarDivider} />

          {/* Zoom Controls */}
          <View style={styles.toolbarSection}>
            <TouchableOpacity 
              style={[styles.toolbarButton, zoom <= 0.7 && styles.disabledButton]}
              onPress={handleZoomOut}
              disabled={zoom <= 0.7}
            >
              <Ionicons name="remove" size={22} color={zoom <= 0.7 ? "#999" : "#333"} />
            </TouchableOpacity>
            
            <Text style={styles.zoomIndicator}>{Math.round(zoom * 100)}%</Text>
            
            <TouchableOpacity 
              style={[styles.toolbarButton, zoom >= 1.5 && styles.disabledButton]}
              onPress={handleZoomIn}
              disabled={zoom >= 1.5}
            >
              <Ionicons name="add" size={22} color={zoom >= 1.5 ? "#999" : "#333"} />
            </TouchableOpacity>
          </View>

          <View style={styles.toolbarDivider} />

          {/* Annotation Controls */}
          <View style={styles.toolbarSection}>
            <TouchableOpacity 
              style={[styles.toolbarButton, showAnnotations && styles.activeButton]}
              onPress={() => setShowAnnotations(!showAnnotations)}
            >
              <Ionicons name="eye" size={22} color={showAnnotations ? "#2196F3" : "#333"} />
            </TouchableOpacity>
            
            <TouchableOpacity 
              style={styles.toolbarButton}
              onPress={() => handleAddAnnotation('note')}
            >
              <Ionicons name="create-outline" size={22} color="#333" />
            </TouchableOpacity>
            
            <TouchableOpacity 
              style={styles.toolbarButton}
              onPress={() => handleAddAnnotation('bookmark')}
            >
              <Ionicons name="bookmark-outline" size={22} color="#333" />
            </TouchableOpacity>
            
            <TouchableOpacity 
              style={styles.toolbarButton}
              onPress={() => handleAddAnnotation('question')}
            >
              <Ionicons name="help-circle-outline" size={22} color="#333" />
            </TouchableOpacity>
          </View>

          <View style={styles.toolbarDivider} />

          {/* Actions */}
          <View style={styles.toolbarSection}>
            <TouchableOpacity style={styles.toolbarButton}>
              <Ionicons name="search" size={22} color="#333" />
            </TouchableOpacity>
            
            <TouchableOpacity style={styles.toolbarButton}>
              <Ionicons name="share-social-outline" size={22} color="#333" />
            </TouchableOpacity>
            
            <TouchableOpacity style={styles.toolbarButton}>
              <Ionicons name="download-outline" size={22} color="#333" />
            </TouchableOpacity>
            
            <TouchableOpacity style={styles.toolbarButton}>
              <Ionicons name="print-outline" size={22} color="#333" />
            </TouchableOpacity>
          </View>
        </ScrollView>
      </View>

      {/* Annotation Detail Modal */}
      <Modal
        visible={selectedAnnotation !== null}
        transparent
        animationType="fade"
        onRequestClose={() => setSelectedAnnotation(null)}
      >
        <TouchableOpacity 
          style={styles.modalOverlay}
          activeOpacity={1}
          onPress={() => setSelectedAnnotation(null)}
        >
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalIcon}>{selectedAnnotation?.icon}</Text>
              <Text style={styles.modalTitle}>{selectedAnnotation?.type.toUpperCase()}</Text>
            </View>
            <Text style={styles.modalText}>{selectedAnnotation?.text}</Text>
            <View style={styles.modalActions}>
              <TouchableOpacity 
                style={[styles.modalButton, styles.deleteButton]}
                onPress={handleDeleteAnnotation}
              >
                <Ionicons name="trash-outline" size={20} color="#fff" />
                <Text style={styles.modalButtonText}>Delete</Text>
              </TouchableOpacity>
              <TouchableOpacity 
                style={[styles.modalButton, styles.closeButton]}
                onPress={() => setSelectedAnnotation(null)}
              >
                <Ionicons name="close-outline" size={20} color="#fff" />
                <Text style={styles.modalButtonText}>Close</Text>
              </TouchableOpacity>
            </View>
          </View>
        </TouchableOpacity>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#2c3e50',
    paddingHorizontal: 16,
    paddingTop: 20,
    paddingBottom: 20,
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#fff',
    textAlign: 'center',
  },
  pdfCanvas: {
    flex: 1,
    backgroundColor: '#e0e0e0',
  },
  pdfContent: {
    padding: 20,
    alignItems: 'center',
  },
  page: {
    width: width - 40,
    minHeight: height * 0.8,
    backgroundColor: '#fff',
    borderRadius: 4,
    padding: 20,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    position: 'relative',
  },
  pageHeader: {
    marginBottom: 20,
    paddingBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  pageNumber: {
    fontSize: 12,
    color: '#666',
    textAlign: 'right',
  },
  contentContainer: {
    flex: 1,
  },
  heading: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#1a1a1a',
    marginBottom: 20,
    textAlign: 'center',
    lineHeight: 36,
  },
  subheading: {
    fontSize: 20,
    fontWeight: '600',
    color: '#2c3e50',
    marginTop: 20,
    marginBottom: 12,
    lineHeight: 28,
  },
  paragraph: {
    fontSize: 16,
    color: '#333',
    lineHeight: 26,
    marginBottom: 16,
    textAlign: 'justify',
  },
  listContainer: {
    marginBottom: 16,
    marginLeft: 8,
  },
  listItem: {
    flexDirection: 'row',
    marginBottom: 8,
    alignItems: 'flex-start',
  },
  bullet: {
    fontSize: 16,
    color: '#2c3e50',
    marginRight: 12,
    marginTop: 2,
  },
  listText: {
    flex: 1,
    fontSize: 16,
    color: '#333',
    lineHeight: 24,
  },
  highlightedContent: {
    backgroundColor: 'rgba(255, 235, 59, 0.3)',
    paddingHorizontal: 4,
    paddingVertical: 2,
    borderRadius: 2,
  },
  underlinedText: {
    textDecorationLine: 'underline',
    textDecorationColor: '#FF5722',
    textDecorationStyle: 'solid',
  },
  pageFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 30,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: '#e0e0e0',
  },
  footerText: {
    fontSize: 11,
    color: '#999',
    fontStyle: 'italic',
  },
  footerPage: {
    fontSize: 11,
    color: '#999',
    fontWeight: '600',
  },
  annotationsContainer: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    width: 60,
  },
  annotationBadge: {
    position: 'absolute',
    width: 50,
    height: 50,
    borderRadius: 25,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
  },
  annotationIcon: {
    fontSize: 24,
  },
  toolbarContainer: {
    backgroundColor: '#fff',
    borderTopWidth: 1,
    borderTopColor: '#e0e0e0',
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  toolbar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 12,
  },
  toolbarSection: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 8,
  },
  toolbarDivider: {
    width: 1,
    height: 30,
    backgroundColor: '#e0e0e0',
    marginHorizontal: 8,
  },
  toolbarButton: {
    padding: 8,
    borderRadius: 6,
    backgroundColor: '#f0f0f0',
  },
  activeButton: {
    backgroundColor: '#E3F2FD',
  },
  disabledButton: {
    opacity: 0.4,
  },
  pageIndicator: {
    fontSize: 13,
    fontWeight: '600',
    color: '#333',
    minWidth: 55,
    textAlign: 'center',
  },
  zoomIndicator: {
    fontSize: 13,
    fontWeight: '600',
    color: '#333',
    minWidth: 45,
    textAlign: 'center',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 24,
    width: width * 0.85,
    maxWidth: 400,
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
    gap: 12,
  },
  modalIcon: {
    fontSize: 32,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  modalText: {
    fontSize: 16,
    color: '#666',
    lineHeight: 24,
    marginBottom: 24,
  },
  modalActions: {
    flexDirection: 'row',
    gap: 12,
  },
  modalButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 12,
    borderRadius: 8,
  },
  deleteButton: {
    backgroundColor: '#F44336',
  },
  closeButton: {
    backgroundColor: '#607D8B',
  },
  modalButtonText: {
    color: '#fff',
    fontSize: 15,
    fontWeight: '600',
  },
});