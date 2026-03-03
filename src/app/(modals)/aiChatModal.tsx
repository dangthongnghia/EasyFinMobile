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
} from "react-native";
import { useRouter } from "expo-router";
import Animated, { FadeInDown, FadeInLeft, FadeInRight, FadeIn } from "react-native-reanimated";
import {
  X,
  PaperPlaneTilt,
  Robot,
  User,
  Plus,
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
  analyzeSpendingByCategory,
} from "../../../services/transactionService";
import {
  createOrUpdateConversation,
  getConversations,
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
  const { user } = useAuth();
  const scrollViewRef = useRef<ScrollView>(null);

  // State
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<Message[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [defaultWalletId, setDefaultWalletId] = useState<string | null>(null);
  const [currentConversationId, setCurrentConversationId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Ref để theo dõi messages mới nhất cho auto-save
  const messagesRef = useRef<Message[]>([]);
  const conversationIdRef = useRef<string | null>(null);

  // Sync refs
  useEffect(() => {
    messagesRef.current = messages;
  }, [messages]);

  useEffect(() => {
    conversationIdRef.current = currentConversationId;
  }, [currentConversationId]);

  // Khởi tạo AI, lấy ví mặc định, và tải tin nhắn cũ
  useEffect(() => {
    initAI();
    fetchDefaultWallet();
    loadLatestConversation();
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

  // Tải cuộc trò chuyện gần nhất
  const loadLatestConversation = async () => {
    if (!user?.uid) {
      addWelcomeMessage();
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    try {
      const result = await getConversations(user.uid, 1);
      if (result.success && Array.isArray(result.data) && result.data.length > 0) {
        const latest = result.data[0];
        setMessages(latest.messages);
        setCurrentConversationId(latest.id);
        setTimeout(() => scrollToBottom(), 300);
      } else {
        addWelcomeMessage();
      }
    } catch (error) {
      console.error("Lỗi tải cuộc trò chuyện:", error);
      addWelcomeMessage();
    } finally {
      setIsLoading(false);
    }
  };

  // Auto-save cuộc trò chuyện
  const autoSave = async (allMessages: Message[]) => {
    if (!user?.uid || allMessages.length <= 1) return;

    try {
      const result = await createOrUpdateConversation(
        user.uid,
        allMessages,
        conversationIdRef.current || undefined
      );

      if (result.success && result.data?.id) {
        setCurrentConversationId(result.data.id);
      }
    } catch (error) {
      console.log("Auto-save lỗi:", error);
    }
  };

  // Tạo cuộc trò chuyện mới
  const handleNewConversation = () => {
    setMessages([]);
    setCurrentConversationId(null);
    addWelcomeMessage();
  };

  // Thêm tin nhắn của bot + auto-save
  const addBotMessage = (text: string) => {
    const newMessage: Message = {
      id: Date.now().toString(),
      text,
      isUser: false,
      timestamp: new Date(),
    };
    setMessages((prev) => {
      const updated = [...prev, newMessage];
      // Auto-save sau khi thêm tin nhắn bot
      setTimeout(() => autoSave(updated), 500);
      return updated;
    });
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

      const { amount, classification, description, date } = parsed;
      const categoryLabel = getCategoryLabel(classification.category);
      const typeLabel = classification.type === "income" ? "Thu nhập" : "Chi tiêu";
      const transactionDate = date || new Date();

      // Tạo giao dịch
      const transactionData: TransactionData = {
        type: classification.type,
        amount: amount,
        category: classification.category,
        description: description,
        walletId: defaultWalletId,
        date: transactionDate,
      };

      const result = await createOrUpdateTransaction(user.uid, transactionData);

      if (result.success) {
        const dateStr = transactionDate.toLocaleDateString("vi-VN", {
          weekday: "long",
          day: "2-digit",
          month: "2-digit",
          year: "numeric",
        });
        addBotMessage(
          `✅ Đã thêm giao dịch thành công!\n\n` +
          `${typeLabel} ${formatCurrency(amount)} - ${categoryLabel}\n` +
          `📅 ${dateStr}`
        );

        // Phân tích chi tiêu nếu là expense
        if (classification.type === "expense") {
          try {
            const analysis = await analyzeSpendingByCategory(
              user.uid,
              classification.category,
              categoryLabel
            );

            if (analysis.success && analysis.data && analysis.data.abnormalCategories.length > 0) {
              const warnings = analysis.data.abnormalCategories.map((cat) => {
                return (
                  `⚠️ ${cat.suggestion}\n` +
                  `• Đã chi: ${formatCurrency(cat.totalAmount)} (${cat.percentOfTotal}% tổng chi tiêu)\n` +
                  `• Số lần: ${cat.transactionCount} giao dịch tháng này`
                );
              });

              addBotMessage(
                `🔔 Gợi ý tài chính:\n\n` +
                warnings.join("\n\n") +
                `\n\n${analysis.data.overallTip}`
              );
            }
          } catch (analysisError) {
            // Không ảnh hưởng đến giao dịch đã tạo thành công
            console.log("Lỗi phân tích chi tiêu:", analysisError);
          }
        }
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
    router.back();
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

  // Loading state
  if (isLoading) {
    return (
      <ModalWrapper>
        <View style={[styles.container, { justifyContent: "center", alignItems: "center" }]}>
          <Loading size="large" />
          <Typo size={14} color={colors.neutral400} style={{ marginTop: spacing.md }}>
            Đang tải tin nhắn...
          </Typo>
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
            <X size={24} color={colors.text} weight="bold" />
          </TouchableOpacity>

          <View style={styles.headerTitle}>
            <Robot size={scale(24)} color={colors.primary} weight="fill" />
            <Typo size={18} fontWeight="700" color={colors.text}>
              AI Chi Tiêu
            </Typo>
          </View>

          {/* Nút tạo mới */}
          <TouchableOpacity
            style={styles.headerButton}
            onPress={handleNewConversation}
            activeOpacity={0.7}
          >
            <Plus size={scale(22)} color={colors.primary} weight="bold" />
          </TouchableOpacity>
        </View>



        {/* Chat Area */}
        <KeyboardAvoidingView
          behavior="padding"
          style={styles.chatArea}
          keyboardVerticalOffset={Platform.OS === "ios" ? 90 : 40}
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
                // onSubmitEditing={handleSend}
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
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  closeButton: {
    width: scale(38),
    height: scale(38),
    borderRadius: radius.md,
    backgroundColor: colors.neutral100,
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
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    paddingBottom: spacing.lg,
  },
  messageContainer: {
    flexDirection: "row",
    alignItems: "flex-end",
    marginBottom: spacing.sm,
    gap: spacing.xs,
  },
  userMessageContainer: {
    justifyContent: "flex-end",
  },
  botMessageContainer: {
    justifyContent: "flex-start",
  },
  avatarBot: {
    width: scale(26),
    height: scale(26),
    borderRadius: scale(13),
    backgroundColor: colors.surfaceLight,
    justifyContent: "center",
    alignItems: "center",
  },
  avatarUser: {
    width: scale(26),
    height: scale(26),
    borderRadius: scale(13),
    backgroundColor: colors.primary,
    justifyContent: "center",
    alignItems: "center",
  },
  messageBubble: {
    maxWidth: "85%",
    padding: spacing.md,
    borderRadius: radius.xl,
  },
  userBubble: {
    backgroundColor: colors.primary,
    borderBottomRightRadius: radius.sm,
  },
  botBubble: {
    backgroundColor: colors.neutral100,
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
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderTopWidth: 1,
    borderTopColor: colors.neutral200,
  },
  inputWrapper: {
    flexDirection: "row",
    alignItems: "flex-end",
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.neutral200,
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
    backgroundColor: colors.neutral200,
  },
  // Header Actions
  headerActions: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.xs,
  },
  headerButton: {
    width: scale(38),
    height: scale(38),
    borderRadius: radius.md,
    backgroundColor: colors.neutral100,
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
    backgroundColor: colors.surfaceLight,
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
    backgroundColor: colors.white,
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
    backgroundColor: colors.surfaceLight,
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
