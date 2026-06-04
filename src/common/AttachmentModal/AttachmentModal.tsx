import React from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Modal,
  Pressable,
  Dimensions,
} from "react-native";
import { MotiView, AnimatePresence } from "moti";
import { Camera, Image as ImageIcon, FileText, X } from "lucide-react-native";

const { height } = Dimensions.get("window");

interface AttachmentModalProps {
  isVisible: boolean;
  onClose: () => void;
  onCameraPress: () => void;
  onGalleryPress: () => void;
  colors: any;
}

export const AttachmentModal = ({
  isVisible,
  onClose,
  onCameraPress,
  onGalleryPress,
  colors,
}: AttachmentModalProps) => {
  return (
    <Modal
      visible={isVisible}
      transparent
      animationType="none"
      onRequestClose={onClose}
    >
      <Pressable style={styles.overlay} onPress={onClose}>
        <AnimatePresence>
          {isVisible && (
            <MotiView
              from={{ translateY: 300 }}
              animate={{ translateY: 0 }}
              exit={{ translateY: 300 }}
              transition={{ type: "spring", damping: 20, stiffness: 150 }}
              style={[styles.modalContainer, { backgroundColor: colors.card }]}
            >
              <View style={styles.header}>
                <Text style={[styles.title, { color: colors.text }]}>Upload File</Text>
                <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
                  <X size={20} color={colors.subText} />
                </TouchableOpacity>
              </View>

              <View style={styles.optionsGrid}>
                <OptionItem
                  icon={<Camera size={28} color={colors.primary} />}
                  label="Camera"
                  onPress={() => { onCameraPress(); onClose(); }}
                  colors={colors}
                />
                <OptionItem
                  icon={<ImageIcon size={28} color="#4ADE80" />}
                  label="Gallery"
                  onPress={() => { onGalleryPress(); onClose(); }}
                  colors={colors}
                />
                <OptionItem
                  icon={<FileText size={28} color="#60A5FA" />}
                  label="Document"
                  onPress={() => { onClose(); }} // Add document logic here
                  colors={colors}
                />
              </View>
            </MotiView>
          )}
        </AnimatePresence>
      </Pressable>
    </Modal>
  );
};

const OptionItem = ({ icon, label, onPress, colors }: any) => (
  <TouchableOpacity onPress={onPress} style={styles.optionWrapper}>
    <View style={[styles.iconContainer, { backgroundColor: colors.surface }]}>
      {icon}
    </View>
    <Text style={[styles.optionLabel, { color: colors.text }]}>{label}</Text>
  </TouchableOpacity>
);

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "flex-end",
  },
  modalContainer: {
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 24,
    paddingBottom: 40,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 25,
  },
  title: {
    fontSize: 18,
    fontWeight: "700",
  },
  closeBtn: {
    padding: 4,
  },
  optionsGrid: {
    flexDirection: "row",
    justifyContent: "space-around",
  },
  optionWrapper: {
    alignItems: "center",
    gap: 8,
  },
  iconContainer: {
    width: 60,
    height: 60,
    borderRadius: 30,
    alignItems: "center",
    justifyContent: "center",
    elevation: 2,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  optionLabel: {
    fontSize: 14,
    fontWeight: "500",
  },
});