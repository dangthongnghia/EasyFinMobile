// services/walletService.ts
// Xử lý logic CRUD cho Wallet

import {
  collection,
  doc,
  setDoc,
  getDoc,
  getDocs,
  deleteDoc,
  query,
  where,
  Timestamp,
  writeBatch,
  limit,
} from "firebase/firestore";
import { db } from "../config/firebase";
import { uploadFileToCloudinary, ImageFile, isLocalFile } from "./imageService";

// ============ Types ============
export interface WalletData {
  id?: string;
  name: string;
  image?: ImageFile;
  amount?: number;
  totalIncome?: number;
  totalExpense?: number;
  created?: Date | Timestamp;
}

// Type cho Wallet lấy từ Firestore (dùng với useFetchData)
export interface WalletType {
  id: string;
  name: string;
  image?: string;
  amount: number;
  totalIncome: number;
  totalExpense: number;
  created: Date;
  userId: string;
}

export interface WalletResponse {
  id: string;
  name: string;
  image?: string;
  amount: number;
  totalIncome: number;
  totalExpense: number;
  created: Date;
}

interface ServiceResult {
  success: boolean;
  data?: WalletResponse | WalletResponse[];
  error?: string;
}

// Collection reference
const WALLETS_COLLECTION = "wallets";

/**
 * Tạo mới hoặc cập nhật ví
 * @param userId - ID của người dùng
 * @param walletData - Dữ liệu ví
 * @returns Kết quả thao tác
 */
export const createOrUpdateWallet = async (
  userId: string,
  walletData: WalletData
): Promise<ServiceResult> => {
  try {
    if (!userId) {
      return { success: false, error: "Thiếu thông tin người dùng" };
    }

    if (!walletData.name?.trim()) {
      return { success: false, error: "Vui lòng nhập tên ví" };
    }

    // Chuẩn bị dữ liệu để lưu
    const dataToSave: Record<string, any> = {
      name: walletData.name.trim(),
      userId: userId,
      updatedAt: Timestamp.now(),
    };

    // Xử lý upload ảnh nếu là file local mới
    if (walletData.image && isLocalFile(walletData.image)) {
      console.log("Đang upload ảnh ví lên Cloudinary...");
      const uploadResult = await uploadFileToCloudinary(
        walletData.image,
        "wallets" // Folder trên Cloudinary
      );

      if (uploadResult.success && uploadResult.data) {
        dataToSave.image = uploadResult.data;
        console.log("Upload ảnh ví thành công:", uploadResult.data);
      } else {
        console.warn("Không thể upload ảnh ví:", uploadResult.error);
        // Tiếp tục lưu mà không có ảnh
      }
    } else if (typeof walletData.image === "string") {
      // Giữ nguyên URL ảnh cũ
      dataToSave.image = walletData.image;
    }

    let walletRef;
    let walletId: string;

    // Kiểm tra xem là tạo mới hay cập nhật
    if (walletData.id) {
      // Cập nhật ví có sẵn
      walletId = walletData.id;
      walletRef = doc(db, WALLETS_COLLECTION, walletId);
    } else {
      // Tạo mới ví
      walletRef = doc(collection(db, WALLETS_COLLECTION));
      walletId = walletRef.id;

      // Thiết lập giá trị mặc định cho ví mới
      dataToSave.amount = 0;
      dataToSave.totalIncome = 0;
      dataToSave.totalExpense = 0;
      dataToSave.created = Timestamp.now();
    }

    // Lưu vào Firestore với merge: true để không ghi đè dữ liệu cũ
    await setDoc(walletRef, dataToSave, { merge: true });

    console.log(`Ví "${walletData.name}" đã được ${walletData.id ? "cập nhật" : "tạo"} thành công!`);

    // Trả về dữ liệu ví đã lưu
    const savedWallet: WalletResponse = {
      id: walletId,
      name: dataToSave.name,
      image: dataToSave.image,
      amount: dataToSave.amount ?? 0,
      totalIncome: dataToSave.totalIncome ?? 0,
      totalExpense: dataToSave.totalExpense ?? 0,
      created: dataToSave.created?.toDate() ?? new Date(),
    };

    return { success: true, data: savedWallet };
  } catch (error: any) {
    console.error("Lỗi createOrUpdateWallet:", error);
    return {
      success: false,
      error: error.message || "Không thể lưu ví. Vui lòng thử lại.",
    };
  }
};

/**
 * Lấy danh sách tất cả ví của người dùng
 * @param userId - ID của người dùng
 * @returns Danh sách ví
 */
export const getWallets = async (userId: string): Promise<ServiceResult> => {
  try {
    if (!userId) {
      return { success: false, error: "Thiếu thông tin người dùng" };
    }

    // Query ví theo userId (không dùng orderBy để tránh cần composite index)
    const walletsQuery = query(
      collection(db, WALLETS_COLLECTION),
      where("userId", "==", userId)
    );

    const querySnapshot = await getDocs(walletsQuery);
    const wallets: WalletResponse[] = [];

    querySnapshot.forEach((doc) => {
      const data = doc.data();
      wallets.push({
        id: doc.id,
        name: data.name,
        image: data.image,
        amount: data.amount ?? 0,
        totalIncome: data.totalIncome ?? 0,
        totalExpense: data.totalExpense ?? 0,
        created: data.created?.toDate() ?? new Date(),
      });
    });

    // Sort phía client: mới nhất lên trước
    wallets.sort((a, b) => b.created.getTime() - a.created.getTime());

    return { success: true, data: wallets };
  } catch (error: any) {
    console.error("Lỗi getWallets:", error);
    return {
      success: false,
      error: error.message || "Không thể lấy danh sách ví.",
    };
  }
};

/**
 * Lấy thông tin một ví theo ID
 * @param walletId - ID của ví
 * @returns Thông tin ví
 */
export const getWalletById = async (walletId: string): Promise<ServiceResult> => {
  try {
    if (!walletId) {
      return { success: false, error: "Thiếu ID ví" };
    }

    const walletRef = doc(db, WALLETS_COLLECTION, walletId);
    const walletSnap = await getDoc(walletRef);

    if (!walletSnap.exists()) {
      return { success: false, error: "Không tìm thấy ví" };
    }

    const data = walletSnap.data();
    const wallet: WalletResponse = {
      id: walletSnap.id,
      name: data.name,
      image: data.image,
      amount: data.amount ?? 0,
      totalIncome: data.totalIncome ?? 0,
      totalExpense: data.totalExpense ?? 0,
      created: data.created?.toDate() ?? new Date(),
    };

    return { success: true, data: wallet };
  } catch (error: any) {
    console.error("Lỗi getWalletById:", error);
    return {
      success: false,
      error: error.message || "Không thể lấy thông tin ví.",
    };
  }
};

// Collection reference cho transactions
const TRANSACTIONS_COLLECTION = "transactions";

/**
 * Xóa tất cả giao dịch liên quan đến một ví
 * Sử dụng batch để xóa theo lô, tối ưu hiệu suất
 * @param walletId - ID của ví
 * @returns Số giao dịch đã xóa
 */
const deleteTransactionsByWalletId = async (
  walletId: string
): Promise<number> => {
  let totalDeleted = 0;
  const BATCH_SIZE = 500; // Firestore giới hạn 500 operations per batch

  // Sử dụng vòng lặp while để xóa theo batch
  // Vì số lượng giao dịch có thể rất lớn
  while (true) {
    // Query transactions theo walletId, giới hạn BATCH_SIZE mỗi lần
    const transactionsQuery = query(
      collection(db, TRANSACTIONS_COLLECTION),
      where("walletId", "==", walletId),
      limit(BATCH_SIZE)
    );

    const snapshot = await getDocs(transactionsQuery);

    // Nếu không còn giao dịch nào thì thoát
    if (snapshot.empty) {
      break;
    }

    // Tạo batch để xóa
    const batch = writeBatch(db);
    snapshot.docs.forEach((docSnapshot) => {
      batch.delete(docSnapshot.ref);
    });

    // Commit batch
    await batch.commit();
    totalDeleted += snapshot.size;

    console.log(`Đã xóa ${snapshot.size} giao dịch của ví ${walletId}`);

    // Nếu số lượng ít hơn BATCH_SIZE thì đã hết
    if (snapshot.size < BATCH_SIZE) {
      break;
    }
  }

  return totalDeleted;
};

/**
 * Xóa ví và tất cả giao dịch liên quan (Cascade Delete)
 * @param walletId - ID của ví cần xóa
 * @returns Kết quả xóa
 */
export const deleteWallet = async (walletId: string): Promise<ServiceResult> => {
  try {
    if (!walletId) {
      return { success: false, error: "Thiếu ID ví" };
    }

    // Kiểm tra ví có tồn tại không
    const walletRef = doc(db, WALLETS_COLLECTION, walletId);
    const walletSnap = await getDoc(walletRef);

    if (!walletSnap.exists()) {
      return { success: false, error: "Ví không tồn tại" };
    }

    // Bước 1: Xóa tất cả giao dịch liên quan đến ví (Cascade Delete)
    console.log(`Bắt đầu xóa giao dịch của ví ${walletId}...`);
    const deletedCount = await deleteTransactionsByWalletId(walletId);
    console.log(`Đã xóa tổng cộng ${deletedCount} giao dịch`);

    // Bước 2: Xóa ví
    await deleteDoc(walletRef);

    console.log(`Đã xóa ví ${walletId} và ${deletedCount} giao dịch liên quan`);
    return { success: true };
  } catch (error: any) {
    console.error("Lỗi deleteWallet:", error);
    return {
      success: false,
      error: error.message || "Không thể xóa ví.",
    };
  }
};

/**
 * Tính tổng số dư tất cả các ví
 * @param wallets - Danh sách ví
 * @returns Tổng số dư
 */
export const getTotalBalance = (wallets: WalletResponse[]): number => {
  return wallets.reduce((total, wallet) => total + (wallet.amount || 0), 0);
};

/**
 * Format số tiền hiển thị
 * @param amount - Số tiền
 * @param currency - Đơn vị tiền tệ
 * @returns Chuỗi đã format
 */
export const formatCurrency = (
  amount: number,
  currency: string = "VND"
): string => {
  if (currency === "VND") {
    return new Intl.NumberFormat("vi-VN", {
      style: "currency",
      currency: "VND",
      maximumFractionDigits: 0,
    }).format(amount);
  }

  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: currency,
  }).format(amount);
};
