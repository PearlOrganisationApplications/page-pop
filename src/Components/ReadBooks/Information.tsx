// BookInfoBottomSheet.tsx
import React, { useState, useRef, useEffect, memo, useCallback } from 'react';
import { 
  View, 
  Text, 
  ScrollView, 
  TouchableOpacity, 
  Animated,
  StyleSheet,
  Platform,
  Dimensions,
  Modal,
  TouchableWithoutFeedback,
} from 'react-native';
import { 
  BookOpen, 
  Building2, 
  Users, 
  Copyright, 
  Info,
  X,
  ChevronDown
} from 'lucide-react-native';
import { useAppTheme } from '../../Constants/Colors/useAppTheme';

const { height: SCREEN_HEIGHT } = Dimensions.get('window');
const MODAL_HEIGHT = SCREEN_HEIGHT * 0.92;

// Mock book data
const bookInfo = {
  basic: {
    SKU: "BK-2024-001234",
    "Common ISBN": "978-3-16-148410-0",
    "PDF ISBN": "978-3-16-148410-7",
    "EPUB ISBN": "978-3-16-148410-8",
  },
  publication: {
    Publisher: "Penguin Random House",
    Brand: "Viking Press",
    "Publication Year": "2024",
    Edition: "1st Edition",
  },
  contributors: {
    Author: "John Smith",
    Editor: "Sarah Johnson",
    Illustrator: "Mike Davis",
    Translator: "Emma Wilson",
  },
  copyright: {
    "Copyright Holder": "Penguin Random House LLC",
    "Copyright Year": "2024",
    Region: "Worldwide",
  },
  additional: {
    Language: "English",
    Pages: "432",
    Format: "Hardcover, PDF, EPUB",
    Weight: "1.2 kg",
  }
};

// Memoized InfoCard for performance
const InfoCard = memo(({ title, IconComponent, data, index }: any) => {
  const colors = useAppTheme();
  const [expanded, setExpanded] = useState(false);
  const rotateAnim = useRef(new Animated.Value(0)).current;

  const toggleExpand = useCallback(() => {
    setExpanded(prev => !prev);
    Animated.timing(rotateAnim, {
      toValue: expanded ? 0 : 1,
      duration: 200,
      useNativeDriver: true,
    }).start();
  }, [expanded]);

  const rotateInterpolate = rotateAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '180deg'],
  });

  return (
    <View 
      style={[
        styles.card,
        { backgroundColor: colors.card }
      ]}
    >
      <TouchableOpacity
        style={[styles.cardHeader]}
        onPress={toggleExpand}
        activeOpacity={0.7}
      >
        <View style={styles.cardHeaderLeft}>
          <View style={[styles.iconContainer, { backgroundColor: colors.lightPrimary }]}>
            <IconComponent size={20} color={colors.primary} strokeWidth={2.5} />
          </View>
          <Text style={[styles.cardTitle, { color: colors.text }]}>{title}</Text>
        </View>
        <Animated.View style={{ transform: [{ rotate: rotateInterpolate }] }}>
          <ChevronDown size={20} color={colors.primary} strokeWidth={2.5} />
        </Animated.View>
      </TouchableOpacity>

      {expanded && (
        <View style={styles.cardContent}>
          {Object.entries(data).map(([key, value], idx) => (
            <View 
              key={key} 
              style={[
                styles.infoRow, 
                { 
                  borderBottomColor: colors.surfaceVariant,
                  borderBottomWidth: idx === Object.entries(data).length - 1 ? 0 : 1
                }
              ]}
            >
              <Text style={[styles.infoLabel, { color: colors.subText }]}>{key}</Text>
              <Text style={[styles.infoValue, { color: colors.text }]} numberOfLines={2}>
                {String(value)}
              </Text>
            </View>
          ))}
        </View>
      )}
    </View>
  );
});

interface BookInfoBottomSheetProps {
  visible: boolean;
  onClose: () => void;
}

export default function BookInfoBottomSheet({ visible, onClose }: BookInfoBottomSheetProps) {
  const colors = useAppTheme();
  const slideAnim = useRef(new Animated.Value(SCREEN_HEIGHT)).current;
  const backdropAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (visible) {
      Animated.parallel([
        Animated.timing(slideAnim, {
          toValue: 0,
          duration: 300,
          useNativeDriver: true,
        }),
        Animated.timing(backdropAnim, {
          toValue: 1,
          duration: 300,
          useNativeDriver: true,
        })
      ]).start();
    } else {
      Animated.parallel([
        Animated.timing(slideAnim, {
          toValue: SCREEN_HEIGHT,
          duration: 250,
          useNativeDriver: true,
        }),
        Animated.timing(backdropAnim, {
          toValue: 0,
          duration: 250,
          useNativeDriver: true,
        })
      ]).start();
    }
  }, [visible]);

  const handleClose = useCallback(() => {
    onClose();
  }, [onClose]);

  if (!visible) return null;

  return (
    <Modal
      visible={visible}
      transparent
      animationType="none"
      statusBarTranslucent
      onRequestClose={handleClose}
    >
      <View style={styles.modalContainer}>
        {/* Backdrop */}
        <TouchableWithoutFeedback onPress={handleClose}>
          <Animated.View 
            style={[
              styles.backdrop,
              {
                opacity: backdropAnim.interpolate({
                  inputRange: [0, 1],
                  outputRange: [0, 0.5],
                })
              }
            ]}
          />
        </TouchableWithoutFeedback>

        {/* Bottom Sheet */}
        <Animated.View
          style={[
            styles.bottomSheet,
            { backgroundColor: colors.background },
            {
              transform: [{ translateY: slideAnim }]
            }
          ]}
        >
          {/* Handle Bar */}
          <View style={styles.handleContainer}>
            <View style={[styles.handle, { backgroundColor: colors.subText, opacity: 0.3 }]} />
          </View>

          {/* Header */}
          <View style={styles.sheetHeader}>
            <View style={styles.headerTextContainer}>
              <Text style={[styles.sheetTitle, { color: colors.text }]}>
                Book Details
              </Text>
              <Text style={[styles.sheetSubtitle, { color: colors.subText }]}>
                Complete metadata information
              </Text>
            </View>
            <TouchableOpacity 
              onPress={handleClose}
              style={[styles.closeButton, { backgroundColor: colors.surface }]}
              activeOpacity={0.7}
            >
              <X size={20} color={colors.text} strokeWidth={2.5} />
            </TouchableOpacity>
          </View>

          {/* Scrollable Content */}
          <ScrollView
            style={styles.scrollView}
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={false}
            removeClippedSubviews={true}
            // @ts-ignore
            maxToRenderPerBatch={3}
            updateCellsBatchingPeriod={50}
            windowSize={5}
          >
            <InfoCard 
              title="Basic Information" 
              IconComponent={BookOpen}
              data={bookInfo.basic}
              index={0}
            />
            
            <InfoCard 
              title="Publication Details" 
              IconComponent={Building2}
              data={bookInfo.publication}
              index={1}
            />
            
            <InfoCard 
              title="Contributors" 
              IconComponent={Users}
              data={bookInfo.contributors}
              index={2}
            />
            
            <InfoCard 
              title="Copyright Information" 
              IconComponent={Copyright}
              data={bookInfo.copyright}
              index={3}
            />
            
            <InfoCard 
              title="Additional Details" 
              IconComponent={Info}
              data={bookInfo.additional}
              index={4}
            />

            {/* Bottom Spacing */}
            <View style={{ height: 20 }} />
          </ScrollView>
        </Animated.View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  modalContainer: {
    flex: 1,
  },
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: '#000',
  },
  bottomSheet: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: MODAL_HEIGHT,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: -2 },
        shadowOpacity: 0.2,
        shadowRadius: 12,
      },
      android: {
        elevation: 12,
      },
    }),
  },
  handleContainer: {
    alignItems: 'center',
    paddingVertical: 10,
  },
  handle: {
    width: 36,
    height: 4,
    borderRadius: 2,
  },
  sheetHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  headerTextContainer: {
    flex: 1,
  },
  sheetTitle: {
    fontSize: 26,
    fontWeight: '800',
    marginBottom: 4,
    letterSpacing: 0.3,
  },
  sheetSubtitle: {
    fontSize: 13,
    fontWeight: '500',
  },
  closeButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 12,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingBottom: 24,
  },
  card: {
    borderRadius: 20,
    marginBottom: 12,
    overflow: 'hidden',
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 0.8 },
        shadowOpacity: 0.02,
        shadowRadius: 6,
      },
      android: {
        elevation: 1,
      },
    }),
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 18,
  },
  cardHeaderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  iconContainer: {
    width: 40,
    height: 40,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 14,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '700',
    flex: 1,
    letterSpacing: 0.2,
  },
  cardContent: {
    paddingTop: 4,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    paddingHorizontal: 18,
    paddingVertical: 14,
  },
  infoLabel: {
    fontSize: 13,
    fontWeight: '600',
    flex: 1,
    paddingRight: 12,
  },
  infoValue: {
    fontSize: 14,
    fontWeight: '600',
    flex: 1.2,
    textAlign: 'right',
  },
});