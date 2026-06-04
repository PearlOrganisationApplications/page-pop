interface Message {
  id: string;
  text: string;
  image?: string;
  isUser: boolean;
  timestamp: Date;
  status?: "sending" | "sent" | "failed";
}

interface ChatScreenProps {
  // Add your props if needed
}


import React, { useState, useRef, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TextInput,
  TouchableOpacity,
  Image,
  KeyboardAvoidingView,
  Platform,
  Keyboard,
  Alert,
  Dimensions,
  ActivityIndicator,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withTiming,
  FadeInDown,
  FadeInUp,
  FadeInLeft,
  FadeInRight,
  Layout,
} from "react-native-reanimated";
import { MotiView, MotiText } from "moti";
import {
  ArrowLeft,
  Send,
  Image as ImageIcon,
  Smile,
  Check,
  CheckCheck,
  X,
  Camera,
  Paperclip,
  BookCopy,
} from "lucide-react-native";
import * as ImagePicker from "expo-image-picker";
import { useNavigation } from "@react-navigation/native";
import { useAppTheme } from "../../Constants/Colors/useAppTheme";

const { width } = Dimensions.get("window");
const AnimatedTouchable = Animated.createAnimatedComponent(TouchableOpacity);

const MessageBubble = ({
  message,
  colors,
  index,
}: {
  message: Message;
  colors: any;
  index: number;
}) => {
  const isUser = message.isUser;

  return (
    <Animated.View
      entering={
        isUser
          ? FadeInRight.delay(index * 50).springify()
          : FadeInLeft.delay(index * 50).springify()
      }
      layout={Layout.springify()}
      style={[
        styles.messageContainer,
        isUser ? styles.userMessage : styles.supportMessage,
      ]}
    >
      {/* Support Avatar */}
      {!isUser && (
        <MotiView
          from={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: "spring", delay: 100 }}
          style={[styles.avatar, { backgroundColor: colors.primary }]}
        >
          <Text style={styles.avatarText}>S</Text>
        </MotiView>
      )}

      {/* Message Bubble */}
      <View style={styles.bubbleWrapper}>
        <MotiView
          from={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: "spring", delay: 50 }}
          style={[
            styles.bubble,
            isUser
              ? { backgroundColor: colors.primary }
              : { backgroundColor: colors.surface },
          ]}
        >
          {/* Image if exists */}
          {message.image && (
            <MotiView
              from={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ type: "timing", duration: 300 }}
              style={styles.messageImageContainer}
            >
              <Image
                source={{ uri: message.image }}
                style={styles.messageImage}
                resizeMode="cover"
              />
            </MotiView>
          )}

          {/* Message Text */}
          {message.text && (
            <Text
              style={[
                styles.messageText,
                { color: isUser ? "#FFFFFF" : colors.text },
              ]}
            >
              {message.text}
            </Text>
          )}

          {/* Timestamp */}
          <View style={styles.messageFooter}>
            <Text
              style={[
                styles.timestamp,
                { color: isUser ? "rgba(255,255,255,0.7)" : colors.subText },
              ]}
            >
              {message.timestamp.toLocaleTimeString("en-US", {
                hour: "2-digit",
                minute: "2-digit",
              })}
            </Text>

            {/* Status indicators for user messages */}
            {isUser && (
              <View style={styles.statusIcon}>
                {message.status === "sending" && (
                  <ActivityIndicator size="small" color="rgba(255,255,255,0.7)" />
                )}
                {message.status === "sent" && (
                  <Check size={14} color="rgba(255,255,255,0.7)" />
                )}
                {message.status === "failed" && (
                  <X size={14} color="#FF6B6B" />
                )}
              </View>
            )}
          </View>
        </MotiView>
      </View>

      {/* User Avatar */}
      {isUser && (
        <MotiView
          from={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: "spring", delay: 100 }}
          style={[styles.avatar, { backgroundColor: colors.secondary }]}
        >
          <Text style={styles.avatarText}>U</Text>
        </MotiView>
      )}
    </Animated.View>
  );
};


export default function SupportChatScreen({}: ChatScreenProps) {
  const navigation = useNavigation();
  const colors = useAppTheme();
  const flatListRef = useRef<FlatList>(null);

  // States
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "1",
      text: "Hello! 👋 Welcome to our support chat. How can we help you today?",
      isUser: false,
      timestamp: new Date(Date.now() - 60000),
      status: "sent",
    },
  ]);
  const [inputText, setInputText] = useState("");
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [isTyping, setIsTyping] = useState(false);
  const [keyboardVisible, setKeyboardVisible] = useState(false);

  // Animations
  const sendButtonScale = useSharedValue(1);
  const inputBoxScale = useSharedValue(1);

  // Keyboard listeners
  useEffect(() => {
    const showSubscription = Keyboard.addListener("keyboardDidShow", () => {
      setKeyboardVisible(true);
      scrollToBottom();
    });
    const hideSubscription = Keyboard.addListener("keyboardDidHide", () => {
      setKeyboardVisible(false);
    });

    return () => {
      showSubscription.remove();
      hideSubscription.remove();
    };
  }, []);

  // Scroll to bottom when new message
  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const scrollToBottom = () => {
    setTimeout(() => {
      flatListRef.current?.scrollToEnd({ animated: true });
    }, 100);
  };

  // Request permissions
  const requestPermissions = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== "granted") {
      Alert.alert(
        "Permission Required",
        "Please grant permission to access your photos."
      );
      return false;
    }
    return true;
  };

  // Pick image from gallery
  const pickImage = async () => {
    const hasPermission = await requestPermissions();
    if (!hasPermission) return;

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [4, 3],
      quality: 0.8,
    });

    if (!result.canceled && result.assets[0]) {
      setSelectedImage(result.assets[0].uri);
      inputBoxScale.value = withSpring(1.05, {}, () => {
        inputBoxScale.value = withSpring(1);
      });
    }
  };

  // Take photo with camera
  const takePhoto = async () => {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== "granted") {
      Alert.alert(
        "Permission Required",
        "Please grant permission to access your camera."
      );
      return;
    }

    const result = await ImagePicker.launchCameraAsync({
      allowsEditing: true,
      aspect: [4, 3],
      quality: 0.8,
    });

    if (!result.canceled && result.assets[0]) {
      setSelectedImage(result.assets[0].uri);
    }
  };

  // Show image picker options
  const showImageOptions = () => {
    Alert.alert("Add Image", "Choose an option", [
      { text: "Take Photo", onPress: takePhoto },
      { text: "Choose from Gallery", onPress: pickImage },
      { text: "Cancel", style: "cancel" },
    ]);
  };

  // Remove selected image
  const removeSelectedImage = () => {
    setSelectedImage(null);
  };

  // Send message
  const sendMessage = () => {
    if (!inputText.trim() && !selectedImage) return;

    const newMessage: Message = {
      id: Date.now().toString(),
      text: inputText.trim(),
      image: selectedImage || undefined,
      isUser: true,
      timestamp: new Date(),
      status: "sending",
    };

    setMessages((prev) => [...prev, newMessage]);
    setInputText("");
    setSelectedImage(null);

    // Animate send button
    sendButtonScale.value = withSpring(1.3, {}, () => {
      sendButtonScale.value = withSpring(1);
    });

    // Simulate message sent
    setTimeout(() => {
      setMessages((prev) =>
        prev.map((msg) =>
          msg.id === newMessage.id ? { ...msg, status: "sent" } : msg
        )
      );

      // Simulate support response
      simulateSupportResponse();
    }, 1000);

    Keyboard.dismiss();
  };

  // Simulate support team typing and response
  const simulateSupportResponse = () => {
    setIsTyping(true);

    setTimeout(() => {
      setIsTyping(false);
      const responses = [
        "Thanks for reaching out! Let me help you with that.",
        "I understand your concern. I'm checking this for you now.",
        "That's a great question! Here's what I found...",
        "I'll assist you right away. One moment please.",
      ];

      const randomResponse =
        responses[Math.floor(Math.random() * responses.length)];

      const supportMessage: Message = {
        id: Date.now().toString(),
        text: randomResponse,
        isUser: false,
        timestamp: new Date(),
        status: "sent",
      };

      setMessages((prev) => [...prev, supportMessage]);
    }, 2000);
  };

  // Animated styles
  const sendButtonAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: sendButtonScale.value }],
  }));

  const inputBoxAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: inputBoxScale.value }],
  }));

  const canSend = inputText.trim().length > 0 || selectedImage !== null;

  return (
    <SafeAreaView
      style={[styles.container, { backgroundColor: colors.background }]}
      edges={["top"]}
    >
      {/* Header */}
      <Animated.View
        entering={FadeInDown.springify()}
        style={[styles.header, { backgroundColor: colors.card }]}
      >
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={styles.backButton}
        >
          <ArrowLeft color={colors.text} size={24} />
        </TouchableOpacity>

        <View style={styles.headerInfo}>
          <MotiView
            from={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: "spring", delay: 200 }}
            style={[styles.headerAvatar, { backgroundColor: colors.primary }]}
          >
            <BookCopy color={colors.white} size={24} />
          </MotiView>

          <View style={styles.headerTextContainer}>
            <Text style={[styles.headerTitle, { color: colors.text }]}>
              Support Team
            </Text>
            <Text style={[styles.headerSubtitle, { color: colors.subText }]}>
              {isTyping ? "Typing..." : "Usually replies instantly"}
            </Text>
          </View>
        </View>

        <TouchableOpacity style={styles.headerAction}>
          <View
            style={[styles.onlineIndicator, { backgroundColor: "#4ADE80" }]}
          />
        </TouchableOpacity>
      </Animated.View>

      {/* Messages List */}
      <FlatList
        ref={flatListRef}
        data={messages}
        keyExtractor={(item) => item.id}
        renderItem={({ item, index }) => (
          <MessageBubble message={item} colors={colors} index={index} />
        )}
        contentContainerStyle={styles.messagesList}
        showsVerticalScrollIndicator={false}
        onContentSizeChange={scrollToBottom}
        ListFooterComponent={
          isTyping ? (
            <Animated.View
              entering={FadeInLeft.springify()}
              style={[styles.messageContainer, styles.supportMessage]}
            >
              <MotiView
                from={{ scale: 0 }}
                animate={{ scale: 1 }}
                style={[styles.avatar, { backgroundColor: colors.primary }]}
              >
                <Text style={styles.avatarText}>S</Text>
              </MotiView>
              <View style={styles.bubbleWrapper}>
                <View
                  style={[
                    styles.bubble,
                    styles.typingBubble,
                    { backgroundColor: colors.surface },
                  ]}
                >
                  <MotiView
                    from={{ opacity: 0.3 }}
                    animate={{ opacity: 1 }}
                    transition={{
                      type: "timing",
                      duration: 600,
                      loop: true,
                    }}
                    style={styles.typingDot}
                  />
                  <MotiView
                    from={{ opacity: 0.3 }}
                    animate={{ opacity: 1 }}
                    transition={{
                      type: "timing",
                      duration: 600,
                      delay: 200,
                      loop: true,
                    }}
                    style={styles.typingDot}
                  />
                  <MotiView
                    from={{ opacity: 0.3 }}
                    animate={{ opacity: 1 }}
                    transition={{
                      type: "timing",
                      duration: 600,
                      delay: 400,
                      loop: true,
                    }}
                    style={styles.typingDot}
                  />
                </View>
              </View>
            </Animated.View>
          ) : null
        }
      />

      {/* Input Area */}
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        keyboardVerticalOffset={Platform.OS === "ios" ? 0 : 0}
      >
        <Animated.View
          style={[
            styles.inputContainer,
            inputBoxAnimatedStyle,
            {
              backgroundColor: colors.card,
              borderTopColor: colors.border,
            },
          ]}
        >
          {/* Selected Image Preview */}
          {selectedImage && (
            <Animated.View
              entering={FadeInUp.springify()}
              style={styles.selectedImageContainer}
            >
              <Image
                source={{ uri: selectedImage }}
                style={styles.selectedImage}
              />
              <TouchableOpacity
                onPress={removeSelectedImage}
                style={[
                  styles.removeImageButton,
                  { backgroundColor: colors.red },
                ]}
              >
                <X size={16} color="#FFF" />
              </TouchableOpacity>
            </Animated.View>
          )}

          <View style={styles.inputRow}>
            {/* Attachment Button */}
            <TouchableOpacity
              onPress={showImageOptions}
              style={[
                styles.iconButton,
                { backgroundColor: colors.surface },
              ]}
            >
              <Paperclip size={20} color={colors.primary} />
            </TouchableOpacity>

            {/* Text Input */}
            <Animated.View
              style={[styles.textInputContainer, { backgroundColor: colors.surface }]}
            >
              <TextInput
                value={inputText}
                onChangeText={setInputText}
                placeholder="Type a message..."
                placeholderTextColor={colors.subText}
                style={[styles.textInput, { color: colors.text }]}
                multiline
                maxLength={1000}
              />
            </Animated.View>

            {/* Send Button */}
            <AnimatedTouchable
              onPress={sendMessage}
              disabled={!canSend}
              style={[
                styles.sendButton,
                sendButtonAnimatedStyle,
                {
                  backgroundColor: canSend
                    ? colors.primary
                    : colors.surfaceVariant,
                },
              ]}
              activeOpacity={0.8}
            >
              <Send
                size={20}
                color={canSend ? "#FFFFFF" : colors.subText}
              />
            </AnimatedTouchable>
          </View>
        </Animated.View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}


const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 12,
    gap: 12,
    elevation: 2,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
  },
  backButton: {
    width: 40,
    height: 40,
    alignItems: "center",
    justifyContent: "center",
  },
  headerInfo: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  headerAvatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: "center",
    justifyContent: "center",
  },
  headerAvatarText: {
    fontSize: 20,
  },
  headerTextContainer: {
    flex: 1,
  },
  headerTitle: {
    fontSize: 16,
    fontWeight: "700",
  },
  headerSubtitle: {
    fontSize: 12,
    marginTop: 2,
  },
  headerAction: {
    width: 40,
    height: 40,
    alignItems: "center",
    justifyContent: "center",
  },
  onlineIndicator: {
    width: 12,
    height: 12,
    borderRadius: 6,
  },
  messagesList: {
    paddingHorizontal: 16,
    paddingVertical: 20,
    gap: 16,
  },
  messageContainer: {
    flexDirection: "row",
    gap: 10,
    maxWidth: "85%",
  },
  userMessage: {
    alignSelf: "flex-end",
    flexDirection: "row-reverse",
  },
  supportMessage: {
    alignSelf: "flex-start",
  },
  avatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
  },
  avatarText: {
    color: "#FFF",
    fontSize: 14,
    fontWeight: "700",
  },
  bubbleWrapper: {
    flex: 1,
  },
  bubble: {
    borderRadius: 16,
    padding: 12,
  },
  messageImageContainer: {
    marginBottom: 8,
    borderRadius: 12,
    overflow: "hidden",
  },
  messageImage: {
    width: "100%",
    height: 180,
    borderRadius: 12,
  },
  messageText: {
    fontSize: 15,
    lineHeight: 20,
  },
  messageFooter: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    marginTop: 4,
  },
  timestamp: {
    fontSize: 11,
  },
  statusIcon: {
    marginLeft: 2,
  },
  typingBubble: {
    flexDirection: "row",
    gap: 4,
    paddingVertical: 16,
    paddingHorizontal: 20,
  },
  typingDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: "#94A3B8",
  },
  inputContainer: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderTopWidth: 1,
  },
  selectedImageContainer: {
    marginBottom: 12,
    position: "relative",
  },
  selectedImage: {
    width: 80,
    height: 80,
    borderRadius: 12,
  },
  removeImageButton: {
    position: "absolute",
    top: -6,
    right: -6,
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  inputRow: {
    flexDirection: "row",
    alignItems: "flex-end",
    gap: 10,
  },
  iconButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: "center",
    justifyContent: "center",
  },
  textInputContainer: {
    flex: 1,
    borderRadius: 22,
    paddingHorizontal: 16,
    paddingVertical: 10,
    maxHeight: 100,
  },
  textInput: {
    fontSize: 15,
    lineHeight: 20,
  },
  sendButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: "center",
    justifyContent: "center",
  },
});

