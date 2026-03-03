// services/chatService.ts
// Xử lý logic CRUD cho AI Chat Conversations

import {
  collection,
  doc,
  setDoc,
  getDoc,
  getDocs,
  deleteDoc,
  query,
  where,
  orderBy,
  Timestamp,
  writeBatch,
  limit,
  updateDoc,
  serverTimestamp,
} from "firebase/firestore";
import { db } from "../config/firebase";

// ============ Types ============
export interface ChatMessage {
  id: string;
  text: string;
  isUser: boolean;
  timestamp: Date;
}

export interface ChatConversation {
  id?: string;
  title: string;
  messages: ChatMessage[];
  createdAt?: Date | Timestamp;
  updatedAt?: Date | Timestamp;
  userId: string;
  messageCount: number;
}

export interface ChatConversationResponse {
  id: string;
  title: string;
  messages: ChatMessage[];
  createdAt: Date;
  updatedAt: Date;
  userId: string;
  messageCount: number;
}

export interface ResponseType {
  success: boolean;
  data?: any;
  error?: string;
}

// ============ Collection Ref ============
const getConversationsRef = (userId: string) => {
  return collection(db, "chatConversations");
};

// ============ Helper Functions ============
// Tạo tiêu đề cho cuộc hội thoại từ tin nhắn đầu tiên của user
const generateTitle = (messages: ChatMessage[]): string => {
  const firstUserMessage = messages.find((m) => m.isUser);
  if (firstUserMessage) {
    const text = firstUserMessage.text.trim();
    return text.length > 50 ? text.substring(0, 50) + "..." : text;
  }
  return "Cuộc trò chuyện mới";
};

// Chuyển đổi Timestamp sang Date
const convertTimestamp = (timestamp: any): Date => {
  if (timestamp instanceof Timestamp) {
    return timestamp.toDate();
  }
  if (timestamp instanceof Date) {
    return timestamp;
  }
  return new Date();
};

// ============ CRUD Operations ============

/**
 * Tạo hoặc cập nhật cuộc hội thoại
 */
export const createOrUpdateConversation = async (
  userId: string,
  messages: ChatMessage[],
  conversationId?: string
): Promise<ResponseType> => {
  try {
    if (!userId) {
      return { success: false, error: "Thiếu userId" };
    }

    const conversationsRef = collection(db, "chatConversations");
    const title = generateTitle(messages);

    if (conversationId) {
      // Cập nhật cuộc hội thoại hiện có
      const docRef = doc(conversationsRef, conversationId);
      const docSnap = await getDoc(docRef);

      if (!docSnap.exists()) {
        return { success: false, error: "Cuộc hội thoại không tồn tại" };
      }

      // Kiểm tra quyền sở hữu
      const existingData = docSnap.data();
      if (existingData.userId !== userId) {
        return { success: false, error: "Không có quyền truy cập" };
      }

      await updateDoc(docRef, {
        messages: messages.map((m) => ({
          ...m,
          timestamp: m.timestamp instanceof Date ? Timestamp.fromDate(m.timestamp) : m.timestamp,
        })),
        title,
        updatedAt: serverTimestamp(),
        messageCount: messages.length,
      });

      return { success: true, data: { id: conversationId } };
    } else {
      // Tạo cuộc hội thoại mới
      const newDocRef = doc(conversationsRef);
      const conversationData = {
        id: newDocRef.id,
        title,
        messages: messages.map((m) => ({
          ...m,
          timestamp: m.timestamp instanceof Date ? Timestamp.fromDate(m.timestamp) : m.timestamp,
        })),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
        userId,
        messageCount: messages.length,
      };

      await setDoc(newDocRef, conversationData);

      return { success: true, data: { id: newDocRef.id } };
    }
  } catch (error: any) {
    console.error("Lỗi tạo/cập nhật cuộc hội thoại:", error);
    return { success: false, error: error.message };
  }
};

/**
 * Lấy danh sách cuộc hội thoại của user
 */
export const getConversations = async (
  userId: string,
  limitCount: number = 20
): Promise<ResponseType> => {
  try {
    if (!userId) {
      return { success: false, error: "Thiếu userId" };
    }

    const conversationsRef = collection(db, "chatConversations");
    const q = query(
      conversationsRef,
      where("userId", "==", userId),
      orderBy("updatedAt", "desc"),
      limit(limitCount)
    );

    const querySnapshot = await getDocs(q);
    const conversations: ChatConversationResponse[] = [];

    querySnapshot.forEach((doc) => {
      const data = doc.data();
      conversations.push({
        id: doc.id,
        title: data.title,
        messages: data.messages.map((m: any) => ({
          ...m,
          timestamp: convertTimestamp(m.timestamp),
        })),
        createdAt: convertTimestamp(data.createdAt),
        updatedAt: convertTimestamp(data.updatedAt),
        userId: data.userId,
        messageCount: data.messageCount,
      });
    });

    return { success: true, data: conversations };
  } catch (error: any) {
    console.error("Lỗi lấy danh sách cuộc hội thoại:", error);
    return { success: false, error: error.message };
  }
};

/**
 * Lấy chi tiết một cuộc hội thoại
 */
export const getConversation = async (
  userId: string,
  conversationId: string
): Promise<ResponseType> => {
  try {
    if (!userId || !conversationId) {
      return { success: false, error: "Thiếu thông tin" };
    }

    const docRef = doc(db, "chatConversations", conversationId);
    const docSnap = await getDoc(docRef);

    if (!docSnap.exists()) {
      return { success: false, error: "Cuộc hội thoại không tồn tại" };
    }

    const data = docSnap.data();

    // Kiểm tra quyền sở hữu
    if (data.userId !== userId) {
      return { success: false, error: "Không có quyền truy cập" };
    }

    const conversation: ChatConversationResponse = {
      id: docSnap.id,
      title: data.title,
      messages: data.messages.map((m: any) => ({
        ...m,
        timestamp: convertTimestamp(m.timestamp),
      })),
      createdAt: convertTimestamp(data.createdAt),
      updatedAt: convertTimestamp(data.updatedAt),
      userId: data.userId,
      messageCount: data.messageCount,
    };

    return { success: true, data: conversation };
  } catch (error: any) {
    console.error("Lỗi lấy chi tiết cuộc hội thoại:", error);
    return { success: false, error: error.message };
  }
};

/**
 * Xóa một cuộc hội thoại
 */
export const deleteConversation = async (
  userId: string,
  conversationId: string
): Promise<ResponseType> => {
  try {
    if (!userId || !conversationId) {
      return { success: false, error: "Thiếu thông tin" };
    }

    const docRef = doc(db, "chatConversations", conversationId);
    const docSnap = await getDoc(docRef);

    if (!docSnap.exists()) {
      return { success: false, error: "Cuộc hội thoại không tồn tại" };
    }

    // Kiểm tra quyền sở hữu
    const data = docSnap.data();
    if (data.userId !== userId) {
      return { success: false, error: "Không có quyền truy cập" };
    }

    await deleteDoc(docRef);

    return { success: true, data: { id: conversationId } };
  } catch (error: any) {
    console.error("Lỗi xóa cuộc hội thoại:", error);
    return { success: false, error: error.message };
  }
};

/**
 * Xóa tất cả cuộc hội thoại của user
 */
export const deleteAllConversations = async (userId: string): Promise<ResponseType> => {
  try {
    if (!userId) {
      return { success: false, error: "Thiếu userId" };
    }

    const conversationsRef = collection(db, "chatConversations");
    const q = query(conversationsRef, where("userId", "==", userId));
    const querySnapshot = await getDocs(q);

    if (querySnapshot.empty) {
      return { success: true, data: { deletedCount: 0 } };
    }

    const batch = writeBatch(db);
    let deletedCount = 0;

    querySnapshot.forEach((doc) => {
      batch.delete(doc.ref);
      deletedCount++;
    });

    await batch.commit();

    return { success: true, data: { deletedCount } };
  } catch (error: any) {
    console.error("Lỗi xóa tất cả cuộc hội thoại:", error);
    return { success: false, error: error.message };
  }
};
