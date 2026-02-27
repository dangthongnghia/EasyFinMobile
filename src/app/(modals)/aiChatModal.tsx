// src/app/(modals)/aiChatModal.tsx
// Modal AI Chat để thêm giao dịch bằng ngôn ngữ tự nhiên

import React, { useState, useEffect, useRef } from "react";
import {
  View,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Alert,
} from "react-native";
import { useRouter, useLocalSearchParams } from "expo-router";
import Animated, { FadeInDown, FadeInLeft, FadeInRight, FadeIn } from "react-native-reanimated";
import { 
  X, 
  PaperPlaneTilt, 
  Robot, 
  User, 
  List, 
  Plus,
  FloppyDisk,
  Trash,
  CaretLeft,
} from "phosphor-react-native";

import ModalWrapper from "../../../components/ModalWrapper";
import Typo from "../../../components/Typo";
import Loading from "../../../components/Loading";
import { useAuth } from "../../../context/authContext";
import { colors, spacing, radius } from "../../../constants/theme";
import { scale, verticalScale } from "../../../utils/styling";
import { parseMessage } from "../../../utils/naiveBayes";
import { initAI, isAIReady, getCategoryLabel } from "../../../utils/aiTrainer";
import { formatCurrency, getWallets } from "../../../services/walletService";
import {
  createOrUpdateTransaction,
  TransactionData,
} from "../../../services/transactionService";
import {
  createOrUpdateConversation,
  getConversations,
  getConversation,
  deleteConversation,
  ChatMessage,
  ChatConversationResponse,
} from "../../../services/chatService";

// ============ Types ============
interface Message {
  id: string;
  text: string;
  isUser: boolean;
  timestamp: Date;
}

// ============ Component ============
const AIChatModal = () => {
  const router = useRouter();
  const params = useLocalSearchParams();
  const { user } = useAuth();
  const scrollViewRef = useRef<ScrollView>(null);

  // State
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<Message[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [defaultWalletId, setDefaultWalletId] = useState<string | null>(null);
  
  // State cho sao lưu
  const [showHistory, setShowHistory] = useState(false);
  const [conversations, setConversations] = useState<ChatConversationResponse[]>([]);
  const [currentConversationId, setCurrentConversationId] = useState<string | null>(null);
  const [isLoadingHistory, setIsLoadingHistory] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);

  // Khởi tạo AI và lấy ví mặc định
  useEffect(() => {
    initAI();
    fetchDefaultWallet();
    loadConversationsList();
    
    // Kiểm tra nếu có conversationId từ params
    if (params.conversationId && typeof params.conversationId === "string") {
      loadConversation(params.conversationId);
    } else {
      // Tin nhắn chào mừng cho cuộc trò chuyện mới
      addWelcomeMessage();
    }
  }, []);

  // Thêm tin nhắn chào mừng
  const addWelcomeMessage = () => {
    const welcomeMessage: Message = {
      id: Date.now().toString(),
      text:
        "Xin chào! 👋 Tôi là trợ lý AI của EasyFin.\n\n" +
        "Bạn có thể nhập giao dịch theo cách tự nhiên, ví dụ:\n" +
        '• "Ăn phở 50k"\n' +
        '• "Lương về 10 triệu"\n' +
        '• "Cà phê 35000"\n\n' +
        "Tôi sẽ tự động phân loại và lưu giao dịch cho bạn!",
      isUser: false,
      timestamp: new Date(),
    };
    setMessages([welcomeMessage]);
  };

  // Lấy ví mặc định
  const fetchDefaultWallet = async () => {
    if (!user?.uid) return;

    try {
      const result = await getWallets(user.uid);
      if (result.success && Array.isArray(result.data) && result.data.length > 0) {
        setDefaultWalletId(result.data[0].id);
      }
    } catch (error) {
      console.error("Lỗi lấy ví mặc định:", error);
    }
  };

  // Tải danh sách cuộc hội thoại
  const loadConversationsList = async () => {
    if (!user?.uid) return;

    setIsLoadingHistory(true);
    try {
      const result = await getConversations(user.uid);
      if (result.success && Array.isArray(result.data)) {
        setConversations(result.data);
      }
    } catch (error) {
      console.error("Lỗi tải danh sách cuộc hội thoại:", error);
    } finally {
      setIsLoadingHistory(false);
    }
  };

  // Tải một cuộc hội thoại cụ thể
  const loadConversation = async (conversationId: string) => {
    if (!user?.uid) return;

    setIsLoadingHistory(true);
    try {
      const result = await getConversation(user.uid, conversationId);
      if (result.success && result.data) {
        setMessages(result.data.messages);
        setCurrentConversationId(conversationId);
        setShowHistory(false);
        setHasUnsavedChanges(false);
      }
    } catch (error) {
      console.error("Lỗi tải cuộc hội thoại:", error);
    } finally {
      setIsLoadingHistory(false);
    }
  };

  // Lưu cuộc hội thoại
  const saveConversation = async () => {
    if (!user?.uid || messages.length <= 1) {
      Alert.alert("Thông báo", "Không có gì để lưu.");
      return;
    }

    setIsSaving(true);
    try {
      const result = await createOrUpdateConversation(
        user.uid,
        messages,
        currentConversationId || undefined
      );

      if (result.success) {
        setCurrentConversationId(result.data.id);
        setHasUnsavedChanges(false);
        await loadConversationsList();
        Alert.alert("Thành công", "Đã lưu cuộc trò chuyện!");
      } else {
        Alert.alert("Lỗi", result.error || "Không thể lưu cuộc trò chuyện");
      }
    } catch (error: any) {
      Alert.alert("Lỗi", error.message || "Đã xảy ra lỗi");
    } finally {
      setIsSaving(false);
    }
  };

  // Xóa một cuộc hội thoại
  const handleDeleteConversation = (conversationId: string) => {
    Alert.alert(
      "Xác nhận xóa",
      "Bạn có chắc muốn xóa cuộc trò chuyện này?",
      [
        { text: "Hủy", style: "cancel" },
        {
          text: "Xóa",
          style: "destructive",
          onPress: async () => {
            if (!user?.uid) return;

            try {
              const result = await deleteConversation(user.uid, conversationId);
              if (result.success) {
                // Nếu đang xem cuộc hội thoại này, tạo mới
                if (currentConversationId === conversationId) {
                  handleNewConversation();
                }
                await loadConversationsList();
              }
            } catch (error) {
              console.error("Lỗi xóa cuộc hội thoại:", error);
            }
          },
        },
      ]
    );
  };

  // Tạo cuộc hội thoại mới
  const handleNewConversation = () => {
    if (hasUnsavedChanges && messages.length > 1) {
      Alert.alert(
        "Có thay đổi chưa lưu",
        "Bạn có muốn lưu cuộc trò chuyện hiện tại trước khi tạo mới?",
        [
          { text: "Không", onPress: () => startNewConversation() },
          { text: "Lưu", onPress: async () => {
            await saveConversation();
            startNewConversation();
          }},
        ]
      );
    } else {
      startNewConversation();
    }
  };

  const startNewConversation = () => {
    setMessages([]);
    setCurrentConversationId(null);
    setHasUnsavedChanges(false);
    setShowHistory(false);
    addWelcomeMessage();
  };

  // Thêm tin nhắn của bot
  const addBotMessage = (text: string) => {
    const newMessage: Message = {
      id: Date.now().toString(),
      text,
      isUser: false,
      timestamp: new Date(),
    };
    setMessages((prev) => [...prev, newMessage]);
    setHasUnsavedChanges(true);
    scrollToBottom();
  };

  // Thêm tin nhắn của user
  const addUserMessage = (text: string) => {
    const newMessage: Message = {
      id: Date.now().toString(),
      text,
      isUser: true,
      timestamp: new Date(),
    };
    setMessages((prev) => [...prev, newMessage]);
    setHasUnsavedChanges(true);
    scrollToBottom();
  };

  // Cuộn xuống cuối
  const scrollToBottom = () => {
    setTimeout(() => {
      scrollViewRef.current?.scrollToEnd({ animated: true });
    }, 100);
  };

  // Xử lý gửi tin nhắn
  const handleSend = async () => {
    const trimmedInput = input.trim();
    if (!trimmedInput || isProcessing) return;

    // Kiểm tra điều kiện
    if (!user?.uid) {
      addBotMessage("❌ Vui lòng đăng nhập để sử dụng tính năng này.");
      return;
    }

    if (!defaultWalletId) {
      addBotMessage("❌ Bạn chưa có ví nào. Vui lòng tạo ví trước khi thêm giao dịch.");
      return;
    }

    if (!isAIReady()) {
      addBotMessage("⏳ AI đang khởi động, vui lòng thử lại sau giây lát...");
      initAI();
      return;
    }

    // Thêm tin nhắn user
    addUserMessage(trimmedInput);
    setInput("");
    setIsProcessing(true);

    // Giả lập độ trễ để UX tự nhiên hơn
    await new Promise((resolve) => setTimeout(resolve, 500));

    try {
      // Phân tích tin nhắn
      const parsed = parseMessage(trimmedInput);

      // Kiểm tra kết quả phân tích
      if (!parsed.amount) {
        addBotMessage(
          "🤔 Tôi không tìm thấy số tiền trong tin nhắn của bạn.\n\n" +
          "Vui lòng thử lại với format như: \"Ăn phở 50k\" hoặc \"Lương 10 triệu\""
        );
        setIsProcessing(false);
        return;
      }

      if (!parsed.classification) {
        addBotMessage(
          "🤔 Tôi không hiểu loại giao dịch này.\n\n" +
          "Vui lòng mô tả rõ hơn, ví dụ: \"Mua sắm\", \"Ăn uống\", \"Lương\"..."
        );
        setIsProcessing(false);
        return;
      }

      const { amount, classification, description } = parsed;
      const categoryLabel = getCategoryLabel(classification.category);
      const typeLabel = classification.type === "income" ? "Thu nhập" : "Chi tiêu";

      // Thông báo đang xử lý
      addBotMessage(
        `💡 Tôi hiểu là:\n` +
        `• Loại: ${typeLabel}\n` +
        `• Danh mục: ${categoryLabel}\n` +
        `• Số tiền: ${formatCurrency(amount)}\n` +
        `• Độ tin cậy: ${classification.confidence.toFixed(0)}%\n\n` +
        `⏳ Đang thêm vào ví...`
      );

      // Tạo giao dịch
      const transactionData: TransactionData = {
        type: classification.type,
        amount: amount,
        category: classification.category,
        description: description,
        walletId: defaultWalletId,
        date: new Date(),
      };

      const result = await createOrUpdateTransaction(user.uid, transactionData);

      // Giả lập độ trễ
      await new Promise((resolve) => setTimeout(resolve, 300));

      if (result.success) {
        addBotMessage(
          `✅ Đã thêm giao dịch thành công!\n\n` +
          `${typeLabel} ${formatCurrency(amount)} - ${categoryLabel}`
        );
      } else {
        addBotMessage(`❌ Không thể thêm giao dịch: ${result.error}`);
      }
    } catch (error: any) {
      addBotMessage(`❌ Đã xảy ra lỗi: ${error.message || "Vui lòng thử lại"}`);
    } finally {
      setIsProcessing(false);
    }
  };

  // Đóng modal
  const handleClose = () => {
    if (hasUnsavedChanges && messages.length > 1) {
      Alert.alert(
        "Có thay đổi chưa lưu",
        "Bạn có muốn lưu cuộc trò chuyện trước khi đóng?",
        [
          { text: "Không", onPress: () => router.back() },
          { text: "Lưu", onPress: async () => {
            await saveConversation();
            router.back();
          }},
        ]
      );
    } else {
      router.back();
    }
  };

  // Format thời gian
  const formatTime = (date: Date) => {
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);

    if (minutes < 1) return "Vừa xong";
    if (minutes < 60) return `${minutes} phút trước`;
    if (hours < 24) return `${hours} giờ trước`;
    if (days < 7) return `${days} ngày trước`;
    return date.toLocaleDateString("vi-VN");
  };

  // Render tin nhắn
  const renderMessage = (message: Message, index: number) => {
    const isUser = message.isUser;
    const AnimatedView = isUser ? FadeInRight : FadeInLeft;

    return (
      <Animated.View
        key={message.id}
        entering={AnimatedView.delay(index * 50).springify()}
        style={[
          styles.messageContainer,
          isUser ? styles.userMessageContainer : styles.botMessageContainer,
        ]}
      >
        {/* Avatar */}
        {!isUser && (
          <View style={styles.avatarBot}>
            <Robot size={scale(18)} color={colors.primary} weight="fill" />
          </View>
        )}

        {/* Message Bubble */}
        <View
          style={[
            styles.messageBubble,
            isUser ? styles.userBubble : styles.botBubble,
          ]}
        >
          <Typo
            size={14}
            color={isUser ? colors.white : colors.text}
            style={styles.messageText}
          >
            {message.text}
          </Typo>
        </View>

        {/* User Avatar */}
        {isUser && (
          <View style={styles.avatarUser}>
            <User size={scale(18)} color={colors.white} weight="fill" />
          </View>
        )}
      </Animated.View>
    );
  };

  // Render danh sách lịch sử hội thoại
  const renderHistoryItem = (conversation: ChatConversationResponse) => (
    <Animated.View
      key={conversation.id}
      entering={FadeIn.delay(100)}
      style={styles.historyItem}
    >
      <TouchableOpacity
        style={styles.historyItemContent}
        onPress={() => loadConversation(conversation.id)}
        activeOpacity={0.7}
      >
        <View style={styles.historyItemIcon}>
          <Robot size={scale(20)} color={colors.primary} weight="fill" />
        </View>
        <View style={styles.historyItemText}>
          <Typo size={14} fontWeight="600" color={colors.white} numberOfLines={1}>
            {conversation.title}
          </Typo>
          <Typo size={12} color={colors.neutral400}>
            {conversation.messageCount} tin nhắn • {formatTime(conversation.updatedAt)}
          </Typo>
        </View>
      </TouchableOpacity>
      <TouchableOpacity
        style={styles.historyDeleteButton}
        onPress={() => handleDeleteConversation(conversation.id)}
        activeOpacity={0.7}
      >
        <Trash size={scale(18)} color={colors.error} />
      </TouchableOpacity>
    </Animated.View>
  );

  // Render màn hình lịch sử
  if (showHistory) {
    return (
      <ModalWrapper>
        <View style={styles.container}>
          {/* Header */}
          <View style={styles.header}>
            <TouchableOpacity 
              onPress={() => setShowHistory(false)} 
              style={styles.closeButton}
            >
              <CaretLeft size={24} color={colors.white} weight="bold" />
            </TouchableOpacity>

            <View style={styles.headerTitle}>
              <List size={scale(24)} color={colors.primary} weight="fill" />
              <Typo size={18} fontWeight="700" color={colors.white}>
                Lịch sử trò chuyện
              </Typo>
            </View>

            <TouchableOpacity
              style={styles.headerButton}
              onPress={handleNewConversation}
              activeOpacity={0.7}
            >
              <Plus size={scale(22)} color={colors.primary} weight="bold" />
            </TouchableOpacity>
          </View>

          {/* History List */}
          <ScrollView
            style={styles.historyList}
            contentContainerStyle={styles.historyListContent}
            showsVerticalScrollIndicator={false}
          >
            {isLoadingHistory ? (
              <View style={styles.loadingContainer}>
                <Loading size="large" />
              </View>
            ) : conversations.length === 0 ? (
              <View style={styles.emptyContainer}>
                <Robot size={scale(60)} color={colors.neutral600} weight="thin" />
                <Typo size={16} color={colors.neutral500} style={{ marginTop: spacing.md }}>
                  Chưa có cuộc trò chuyện nào
                </Typo>
                <TouchableOpacity
                  style={styles.newChatButton}
                  onPress={handleNewConversation}
                  activeOpacity={0.7}
                >
                  <Plus size={scale(18)} color={colors.white} weight="bold" />
                  <Typo size={14} fontWeight="600" color={colors.white}>
                    Bắt đầu trò chuyện mới
                  </Typo>
                </TouchableOpacity>
              </View>
            ) : (
              conversations.map(renderHistoryItem)
            )}
          </ScrollView>
        </View>
      </ModalWrapper>
    );
  }

  return (
    <ModalWrapper>
      <View style={styles.container}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={handleClose} style={styles.closeButton}>
            <X size={24} color={colors.white} weight="bold" />
          </TouchableOpacity>

          <View style={styles.headerTitle}>
            <Robot size={scale(24)} color={colors.primary} weight="fill" />
            <Typo size={18} fontWeight="700" color={colors.white}>
              AI Assistant
            </Typo>
          </View>

          <View style={styles.headerActions}>
            {/* Nút lưu */}
            <TouchableOpacity
              style={[styles.headerButton, isSaving && styles.headerButtonDisabled]}
              onPress={saveConversation}
              disabled={isSaving || messages.length <= 1}
              activeOpacity={0.7}
            >
              {isSaving ? (
                <Loading size="small" />
              ) : (
                <FloppyDisk 
                  size={scale(22)} 
                  color={messages.length > 1 ? colors.primary : colors.neutral600} 
                  weight={hasUnsavedChanges ? "fill" : "regular"} 
                />
              )}
            </TouchableOpacity>

            {/* Nút lịch sử */}
            <TouchableOpacity
              style={styles.headerButton}
              onPress={() => {
                loadConversationsList();
                setShowHistory(true);
              }}
              activeOpacity={0.7}
            >
              <List size={scale(22)} color={colors.primary} weight="bold" />
            </TouchableOpacity>
          </View>
        </View>

        {/* Indicator cuộc hội thoại hiện tại */}
        {currentConversationId && (
          <Animated.View entering={FadeIn} style={styles.currentConversationBar}>
            <Typo size={12} color={colors.neutral400}>
              📝 Đang xem cuộc trò chuyện đã lưu
            </Typo>
            <TouchableOpacity onPress={handleNewConversation}>
              <Typo size={12} color={colors.primary} fontWeight="600">
                + Tạo mới
              </Typo>
            </TouchableOpacity>
          </Animated.View>
        )}

        {/* Chat Area */}
        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : "height"}
          style={styles.chatArea}
          keyboardVerticalOffset={Platform.OS === "ios" ? 90 : 0}
        >
          <ScrollView
            ref={scrollViewRef}
            style={styles.messagesContainer}
            contentContainerStyle={styles.messagesContent}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
          >
            {messages.map((msg, index) => renderMessage(msg, index))}

            {/* Typing Indicator */}
            {isProcessing && (
              <Animated.View
                entering={FadeInLeft.springify()}
                style={[styles.messageContainer, styles.botMessageContainer]}
              >
                <View style={styles.avatarBot}>
                  <Robot size={scale(18)} color={colors.primary} weight="fill" />
                </View>
                <View style={[styles.messageBubble, styles.botBubble, styles.typingBubble]}>
                  <Loading size="small" />
                </View>
              </Animated.View>
            )}
          </ScrollView>

          {/* Input Area */}
          <Animated.View
            entering={FadeInDown.delay(200).springify()}
            style={styles.inputContainer}
          >
            <View style={styles.inputWrapper}>
              <TextInput
                style={styles.textInput}
                placeholder="Nhập giao dịch... (VD: Ăn phở 50k)"
                placeholderTextColor={colors.neutral500}
                value={input}
                onChangeText={setInput}
                multiline
                maxLength={200}
                editable={!isProcessing}
                onSubmitEditing={handleSend}
                returnKeyType="send"
              />
              <TouchableOpacity
                style={[
                  styles.sendButton,
                  (!input.trim() || isProcessing) && styles.sendButtonDisabled,
                ]}
                onPress={handleSend}
                disabled={!input.trim() || isProcessing}
                activeOpacity={0.7}
              >
                <PaperPlaneTilt
                  size={scale(22)}
                  color={input.trim() && !isProcessing ? colors.white : colors.neutral500}
                  weight="fill"
                />
              </TouchableOpacity>
            </View>
          </Animated.View>
        </KeyboardAvoidingView>
      </View>
    </ModalWrapper>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingTop: spacing["2xl"],
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
  },
  closeButton: {
    width: scale(44),
    height: scale(44),
    borderRadius: radius.lg,
    backgroundColor: colors.neutral800,
    justifyContent: "center",
    alignItems: "center",
  },
  headerTitle: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
  },
  chatArea: {
    flex: 1,
  },
  messagesContainer: {
    flex: 1,
  },
  messagesContent: {
    padding: spacing.lg,
    paddingBottom: spacing.xl,
  },
  messageContainer: {
    flexDirection: "row",
    alignItems: "flex-end",
    marginBottom: spacing.md,
    gap: spacing.sm,
  },
  userMessageContainer: {
    justifyContent: "flex-end",
  },
  botMessageContainer: {
    justifyContent: "flex-start",
  },
  avatarBot: {
    width: scale(32),
    height: scale(32),
    borderRadius: scale(16),
    backgroundColor: colors.neutral800,
    justifyContent: "center",
    alignItems: "center",
  },
  avatarUser: {
    width: scale(32),
    height: scale(32),
    borderRadius: scale(16),
    backgroundColor: colors.primary,
    justifyContent: "center",
    alignItems: "center",
  },
  messageBubble: {
    maxWidth: "75%",
    padding: spacing.md,
    borderRadius: radius.xl,
  },
  userBubble: {
    backgroundColor: colors.primary,
    borderBottomRightRadius: radius.sm,
  },
  botBubble: {
    backgroundColor: colors.neutral700,
    borderBottomLeftRadius: radius.sm,
  },
  typingBubble: {
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.lg,
  },
  messageText: {
    lineHeight: 20,
  },
  inputContainer: {
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.md,
    borderTopWidth: 1,
    borderTopColor: colors.neutral800,
  },
  inputWrapper: {
    flexDirection: "row",
    alignItems: "flex-end",
    backgroundColor: colors.neutral800,
    borderRadius: radius.xl,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    gap: spacing.sm,
  },
  textInput: {
    flex: 1,
    fontSize: scale(15),
    color: colors.text,
    maxHeight: verticalScale(100),
    width: "100%",
  },
  sendButton: {
    width: scale(40),
    height: scale(40),
    borderRadius: scale(20),
    backgroundColor: colors.primary,
    justifyContent: "center",
    alignItems: "center",
  },
  sendButtonDisabled: {
    backgroundColor: colors.neutral700,
  },
  // Header Actions
  headerActions: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.xs,
  },
  headerButton: {
    width: scale(44),
    height: scale(44),
    borderRadius: radius.lg,
    backgroundColor: colors.neutral800,
    justifyContent: "center",
    alignItems: "center",
  },
  headerButtonDisabled: {
    opacity: 0.5,
  },
  currentConversationBar: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    backgroundColor: colors.neutral800,
    marginHorizontal: spacing.lg,
    borderRadius: radius.md,
    marginBottom: spacing.sm,
  },
  // History Styles
  historyList: {
    flex: 1,
  },
  historyListContent: {
    padding: spacing.lg,
  },
  historyItem: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.neutral800,
    borderRadius: radius.lg,
    marginBottom: spacing.sm,
    overflow: "hidden",
  },
  historyItemContent: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    padding: spacing.md,
    gap: spacing.md,
  },
  historyItemIcon: {
    width: scale(40),
    height: scale(40),
    borderRadius: radius.md,
    backgroundColor: colors.neutral700,
    justifyContent: "center",
    alignItems: "center",
  },
  historyItemText: {
    flex: 1,
    gap: spacing.xs / 2,
  },
  historyDeleteButton: {
    padding: spacing.md,
    justifyContent: "center",
    alignItems: "center",
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingVertical: spacing.xl * 2,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingVertical: spacing.xl * 2,
  },
  newChatButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    backgroundColor: colors.primary,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderRadius: radius.lg,
    marginTop: spacing.lg,
  },
});

export default AIChatModal;
