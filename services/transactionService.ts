// services/transactionService.ts
// Xử lý logic CRUD cho Transaction

import {
  collection,
  doc,
  setDoc,
  getDoc,
  getDocs,
  deleteDoc,
  updateDoc,
  query,
  where,
  orderBy,
  limit,
  Timestamp,
  increment,
  runTransaction,
} from "firebase/firestore";
import { db } from "../config/firebase";
import { uploadFileToCloudinary, ImageFile, isLocalFile } from "./imageService";

// ============ Types ============
export interface TransactionData {
  id?: string;
  type: "income" | "expense";
  amount: number;
  category: string;
  description?: string;
  walletId: string;
  date?: Date;
  image?: ImageFile;
}

// Type cho Transaction lấy từ Firestore (dùng với useFetchData)
export interface TransactionType {
  id: string;
  type: "income" | "expense";
  amount: number;
  category: string;
  description?: string;
  walletId: string;
  walletName?: string;
  date: Date;
  created: Date;
  userId: string;
  image?: string;
}

export interface TransactionResponse {
  id: string;
  type: "income" | "expense";
  amount: number;
  category: string;
  description?: string;
  walletId: string;
  date: Date;
  created: Date;
  image?: string;
}

interface ServiceResult {
  success: boolean;
  data?: TransactionResponse | TransactionResponse[];
  error?: string;
}

// Collection references
const TRANSACTIONS_COLLECTION = "transactions";
const WALLETS_COLLECTION = "wallets";

/**
 * Tạo mới hoặc cập nhật giao dịch
 * Sử dụng runTransaction để đảm bảo tính nhất quán khi cập nhật ví
 * @param userId - ID của người dùng
 * @param transactionData - Dữ liệu giao dịch
 * @returns Kết quả thao tác
 */
export const createOrUpdateTransaction = async (
  userId: string,
  transactionData: TransactionData
): Promise<ServiceResult> => {
  try {
    // Validate dữ liệu đầu vào
    if (!userId) {
      return { success: false, error: "Thiếu thông tin người dùng" };
    }

    if (!transactionData.walletId) {
      return { success: false, error: "Vui lòng chọn ví" };
    }

    if (!transactionData.amount || transactionData.amount <= 0) {
      return { success: false, error: "Số tiền phải lớn hơn 0" };
    }

    if (!transactionData.category) {
      return { success: false, error: "Vui lòng chọn danh mục" };
    }

    if (!transactionData.type) {
      return { success: false, error: "Vui lòng chọn loại giao dịch" };
    }

    // Chuẩn bị dữ liệu để lưu
    const dataToSave: Record<string, any> = {
      type: transactionData.type,
      amount: transactionData.amount,
      category: transactionData.category,
      description: transactionData.description?.trim() || "",
      walletId: transactionData.walletId,
      date: transactionData.date
        ? Timestamp.fromDate(new Date(transactionData.date))
        : Timestamp.now(),
      userId: userId,
      updatedAt: Timestamp.now(),
    };

    // Xử lý upload ảnh nếu là file local mới
    if (transactionData.image && isLocalFile(transactionData.image)) {
      console.log("Đang upload ảnh giao dịch lên Cloudinary...");
      const uploadResult = await uploadFileToCloudinary(
        transactionData.image,
        "transactions"
      );

      if (uploadResult.success && uploadResult.data) {
        dataToSave.image = uploadResult.data;
        console.log("Upload ảnh giao dịch thành công:", uploadResult.data);
      } else {
        console.warn("Không thể upload ảnh giao dịch:", uploadResult.error);
      }
    } else if (typeof transactionData.image === "string") {
      dataToSave.image = transactionData.image;
    }

    const isEditing = !!transactionData.id;
    let transactionId: string;
    let oldTransaction: TransactionType | null = null;

    // Nếu đang sửa, lấy dữ liệu giao dịch cũ
    if (isEditing && transactionData.id) {
      const oldRef = doc(db, TRANSACTIONS_COLLECTION, transactionData.id);
      const oldSnap = await getDoc(oldRef);
      if (oldSnap.exists()) {
        const data = oldSnap.data();
        oldTransaction = {
          id: oldSnap.id,
          type: data.type,
          amount: data.amount,
          category: data.category,
          walletId: data.walletId,
          date: data.date?.toDate(),
          created: data.created?.toDate(),
          userId: data.userId,
        };
      }
    }

    // Sử dụng runTransaction để đảm bảo atomic operation
    await runTransaction(db, async (transaction) => {
      const walletRef = doc(db, WALLETS_COLLECTION, transactionData.walletId);
      const walletSnap = await transaction.get(walletRef);

      if (!walletSnap.exists()) {
        throw new Error("Ví không tồn tại");
      }

      const walletData = walletSnap.data();
      const currentBalance = walletData.amount || 0;

      // Kiểm tra số dư khi chi tiêu
      if (transactionData.type === "expense") {
        let effectiveExpense = transactionData.amount;

        // Nếu đang sửa, tính chênh lệch thực tế
        if (isEditing && oldTransaction) {
          if (oldTransaction.type === "expense") {
            // Sửa chi tiêu: chỉ kiểm tra phần tăng thêm
            effectiveExpense = transactionData.amount - oldTransaction.amount;
          } else {
            // Đổi từ thu nhập sang chi tiêu: cần hoàn lại thu nhập + trừ chi tiêu
            effectiveExpense = transactionData.amount + oldTransaction.amount;
          }
        }

        if (effectiveExpense > 0 && effectiveExpense > currentBalance) {
          throw new Error(
            `Số dư không đủ! Số dư hiện tại: ${currentBalance.toLocaleString("vi-VN")} đ`
          );
        }
      }

      let transactionRef;

      if (isEditing && transactionData.id) {
        // Cập nhật giao dịch có sẵn
        transactionId = transactionData.id;
        transactionRef = doc(db, TRANSACTIONS_COLLECTION, transactionId);
        transaction.update(transactionRef, dataToSave);

        // Cập nhật lại số dư ví nếu có thay đổi
        if (oldTransaction) {
          // Hoàn tác giao dịch cũ
          if (oldTransaction.walletId === transactionData.walletId) {
            // Cùng ví: tính toán chênh lệch
            const oldAmount = oldTransaction.amount;
            const newAmount = transactionData.amount;
            const oldType = oldTransaction.type;
            const newType = transactionData.type;

            let amountDiff = 0;
            let incomeDiff = 0;
            let expenseDiff = 0;

            // Hoàn tác giao dịch cũ
            if (oldType === "income") {
              amountDiff -= oldAmount;
              incomeDiff -= oldAmount;
            } else {
              amountDiff += oldAmount;
              expenseDiff -= oldAmount;
            }

            // Áp dụng giao dịch mới
            if (newType === "income") {
              amountDiff += newAmount;
              incomeDiff += newAmount;
            } else {
              amountDiff -= newAmount;
              expenseDiff += newAmount;
            }

            transaction.update(walletRef, {
              amount: increment(amountDiff),
              totalIncome: increment(incomeDiff),
              totalExpense: increment(expenseDiff),
            });
          } else {
            // Khác ví: hoàn tác ví cũ, cập nhật ví mới
            const oldWalletRef = doc(db, WALLETS_COLLECTION, oldTransaction.walletId);

            // Hoàn tác ví cũ
            if (oldTransaction.type === "income") {
              transaction.update(oldWalletRef, {
                amount: increment(-oldTransaction.amount),
                totalIncome: increment(-oldTransaction.amount),
              });
            } else {
              transaction.update(oldWalletRef, {
                amount: increment(oldTransaction.amount),
                totalExpense: increment(-oldTransaction.amount),
              });
            }

            // Cập nhật ví mới
            if (transactionData.type === "income") {
              transaction.update(walletRef, {
                amount: increment(transactionData.amount),
                totalIncome: increment(transactionData.amount),
              });
            } else {
              transaction.update(walletRef, {
                amount: increment(-transactionData.amount),
                totalExpense: increment(transactionData.amount),
              });
            }
          }
        }
      } else {
        // Tạo mới giao dịch
        transactionRef = doc(collection(db, TRANSACTIONS_COLLECTION));
        transactionId = transactionRef.id;
        dataToSave.created = Timestamp.now();
        transaction.set(transactionRef, dataToSave);

        // Cập nhật số dư ví
        if (transactionData.type === "income") {
          transaction.update(walletRef, {
            amount: increment(transactionData.amount),
            totalIncome: increment(transactionData.amount),
          });
        } else {
          transaction.update(walletRef, {
            amount: increment(-transactionData.amount),
            totalExpense: increment(transactionData.amount),
          });
        }
      }
    });

    console.log(
      `Giao dịch đã được ${isEditing ? "cập nhật" : "tạo"} thành công!`
    );

    // Trả về dữ liệu giao dịch đã lưu
    const savedTransaction: TransactionResponse = {
      id: transactionId!,
      type: dataToSave.type,
      amount: dataToSave.amount,
      category: dataToSave.category,
      description: dataToSave.description,
      walletId: dataToSave.walletId,
      date: dataToSave.date?.toDate() ?? new Date(),
      created: dataToSave.created?.toDate() ?? new Date(),
      image: dataToSave.image,
    };

    return { success: true, data: savedTransaction };
  } catch (error: any) {
    console.error("Lỗi createOrUpdateTransaction:", error);
    return {
      success: false,
      error: error.message || "Không thể lưu giao dịch. Vui lòng thử lại.",
    };
  }
};

/**
 * Xóa giao dịch và cập nhật số dư ví
 * @param transactionId - ID của giao dịch cần xóa
 * @returns Kết quả thao tác
 */
export const deleteTransaction = async (
  transactionId: string
): Promise<ServiceResult> => {
  try {
    if (!transactionId) {
      return { success: false, error: "Thiếu thông tin giao dịch" };
    }

    // Lấy thông tin giao dịch trước khi xóa
    const transactionRef = doc(db, TRANSACTIONS_COLLECTION, transactionId);
    const transactionSnap = await getDoc(transactionRef);

    if (!transactionSnap.exists()) {
      return { success: false, error: "Giao dịch không tồn tại" };
    }

    const transactionData = transactionSnap.data();

    // Sử dụng runTransaction để đảm bảo atomic operation
    await runTransaction(db, async (transaction) => {
      const walletRef = doc(db, WALLETS_COLLECTION, transactionData.walletId);
      const walletSnap = await transaction.get(walletRef);

      if (!walletSnap.exists()) {
        throw new Error("Ví không tồn tại");
      }

      // Cho phép số dư ví âm khi xóa thu nhập
      // Không cần kiểm tra số dư

      // Hoàn tác số dư ví
      if (transactionData.type === "income") {
        transaction.update(walletRef, {
          amount: increment(-transactionData.amount),
          totalIncome: increment(-transactionData.amount),
        });
      } else {
        transaction.update(walletRef, {
          amount: increment(transactionData.amount),
          totalExpense: increment(-transactionData.amount),
        });
      }

      // Xóa giao dịch
      transaction.delete(transactionRef);
    });

    console.log("Giao dịch đã được xóa thành công!");
    return { success: true };
  } catch (error: any) {
    console.error("Lỗi deleteTransaction:", error);
    return {
      success: false,
      error: error.message || "Không thể xóa giao dịch. Vui lòng thử lại.",
    };
  }
};

/**
 * Lấy danh sách giao dịch của user
 * @param userId - ID của người dùng
 * @param limitCount - Số lượng giao dịch cần lấy
 * @returns Kết quả thao tác
 */
export const getTransactions = async (
  userId: string,
  limitCount: number = 20
): Promise<ServiceResult> => {
  try {
    if (!userId) {
      return { success: false, error: "Thiếu thông tin người dùng" };
    }

    const transactionsQuery = query(
      collection(db, TRANSACTIONS_COLLECTION),
      where("userId", "==", userId),
      orderBy("date", "desc"),
      limit(limitCount)
    );

    const querySnapshot = await getDocs(transactionsQuery);
    const transactions: TransactionResponse[] = [];

    querySnapshot.forEach((doc) => {
      const data = doc.data();
      transactions.push({
        id: doc.id,
        type: data.type,
        amount: data.amount,
        category: data.category,
        description: data.description,
        walletId: data.walletId,
        date: data.date?.toDate() ?? new Date(),
        created: data.created?.toDate() ?? new Date(),
        image: data.image,
      });
    });

    return { success: true, data: transactions };
  } catch (error: any) {
    console.error("Lỗi getTransactions:", error);
    return {
      success: false,
      error: error.message || "Không thể lấy danh sách giao dịch.",
    };
  }
};

/**
 * Lấy chi tiết một giao dịch
 * @param transactionId - ID của giao dịch
 * @returns Kết quả thao tác
 */
export const getTransaction = async (
  transactionId: string
): Promise<ServiceResult> => {
  try {
    if (!transactionId) {
      return { success: false, error: "Thiếu thông tin giao dịch" };
    }

    const transactionRef = doc(db, TRANSACTIONS_COLLECTION, transactionId);
    const transactionSnap = await getDoc(transactionRef);

    if (!transactionSnap.exists()) {
      return { success: false, error: "Giao dịch không tồn tại" };
    }

    const data = transactionSnap.data();
    const transaction: TransactionResponse = {
      id: transactionSnap.id,
      type: data.type,
      amount: data.amount,
      category: data.category,
      description: data.description,
      walletId: data.walletId,
      date: data.date?.toDate() ?? new Date(),
      created: data.created?.toDate() ?? new Date(),
      image: data.image,
    };

    return { success: true, data: transaction };
  } catch (error: any) {
    console.error("Lỗi getTransaction:", error);
    return {
      success: false,
      error: error.message || "Không thể lấy thông tin giao dịch.",
    };
  }
};

/**
 * Lấy giao dịch theo ví
 * @param walletId - ID của ví
 * @param limitCount - Số lượng giao dịch cần lấy
 * @returns Kết quả thao tác
 */
export const getTransactionsByWallet = async (
  walletId: string,
  limitCount: number = 20
): Promise<ServiceResult> => {
  try {
    if (!walletId) {
      return { success: false, error: "Thiếu thông tin ví" };
    }

    const transactionsQuery = query(
      collection(db, TRANSACTIONS_COLLECTION),
      where("walletId", "==", walletId),
      orderBy("date", "desc"),
      limit(limitCount)
    );

    const querySnapshot = await getDocs(transactionsQuery);
    const transactions: TransactionResponse[] = [];

    querySnapshot.forEach((doc) => {
      const data = doc.data();
      transactions.push({
        id: doc.id,
        type: data.type,
        amount: data.amount,
        category: data.category,
        description: data.description,
        walletId: data.walletId,
        date: data.date?.toDate() ?? new Date(),
        created: data.created?.toDate() ?? new Date(),
        image: data.image,
      });
    });

    return { success: true, data: transactions };
  } catch (error: any) {
    console.error("Lỗi getTransactionsByWallet:", error);
    return {
      success: false,
      error: error.message || "Không thể lấy danh sách giao dịch.",
    };
  }
};

// ============ Statistics Types ============
export interface ChartDataItem {
  value: number;
  label?: string;
  frontColor?: string;
  spacing?: number;
  labelWidth?: number;
  labelTextStyle?: object;
  topLabelComponent?: () => React.ReactNode;
}

export interface DayStats {
  day: string;
  income: number;
  expense: number;
}

export interface MonthStats {
  month: string;
  income: number;
  expense: number;
}

export interface YearStats {
  year: string;
  income: number;
  expense: number;
}

export interface StatsResult {
  success: boolean;
  data?: ChartDataItem[];
  transactions?: TransactionResponse[];
  totalIncome?: number;
  totalExpense?: number;
  error?: string;
}

// ============ Statistics Functions ============

/**
 * Lấy ngày bắt đầu của tuần (Thứ 2)
 */
const getStartOfWeek = (date: Date): Date => {
  const d = new Date(date);
  const day = d.getDay();
  const diff = d.getDate() - day + (day === 0 ? -6 : 1); // Adjust khi là Chủ Nhật
  d.setDate(diff);
  d.setHours(0, 0, 0, 0);
  return d;
};

/**
 * Lấy nhãn ngày trong tuần (T2, T3, T4, T5, T6, T7, CN)
 */
const getDayLabel = (date: Date): string => {
  const days = ["CN", "T2", "T3", "T4", "T5", "T6", "T7"];
  return days[date.getDay()];
};

/**
 * Lấy nhãn tháng ngắn gọn (Th1, Th2, ...)
 */
const getMonthLabel = (date: Date): string => {
  const months = [
    "Th1", "Th2", "Th3", "Th4", "Th5", "Th6",
    "Th7", "Th8", "Th9", "Th10", "Th11", "Th12",
  ];
  return months[date.getMonth()];
};

/**
 * Thống kê theo tuần (7 ngày gần nhất)
 * @param userId - ID của người dùng
 * @returns Dữ liệu biểu đồ và giao dịch
 */
export const fetchWeeklyStats = async (
  userId: string
): Promise<StatsResult> => {
  try {
    if (!userId) {
      return { success: false, error: "Thiếu thông tin người dùng" };
    }

    // Tính khoảng thời gian 7 ngày
    const today = new Date();
    today.setHours(23, 59, 59, 999);

    const startOfWeek = getStartOfWeek(today);

    // Query giao dịch trong tuần
    const transactionsQuery = query(
      collection(db, TRANSACTIONS_COLLECTION),
      where("userId", "==", userId),
      where("date", ">=", Timestamp.fromDate(startOfWeek)),
      where("date", "<=", Timestamp.fromDate(today)),
      orderBy("date", "desc")
    );

    const querySnapshot = await getDocs(transactionsQuery);
    const transactions: TransactionResponse[] = [];

    // Tạo khung dữ liệu cho 7 ngày
    const weekData: Map<string, DayStats> = new Map();
    const dayLabels = ["T2", "T3", "T4", "T5", "T6", "T7", "CN"];

    // Khởi tạo dữ liệu cho mỗi ngày trong tuần
    for (let i = 0; i < 7; i++) {
      const date = new Date(startOfWeek);
      date.setDate(startOfWeek.getDate() + i);
      const dayLabel = getDayLabel(date);
      weekData.set(dayLabel, { day: dayLabel, income: 0, expense: 0 });
    }

    let totalIncome = 0;
    let totalExpense = 0;

    // Nhóm dữ liệu theo ngày
    querySnapshot.forEach((doc) => {
      const data = doc.data();
      const transactionDate = data.date?.toDate() ?? new Date();
      const dayLabel = getDayLabel(transactionDate);

      const stats = weekData.get(dayLabel);
      if (stats) {
        if (data.type === "income") {
          stats.income += data.amount;
          totalIncome += data.amount;
        } else {
          stats.expense += data.amount;
          totalExpense += data.amount;
        }
      }

      transactions.push({
        id: doc.id,
        type: data.type,
        amount: data.amount,
        category: data.category,
        description: data.description,
        walletId: data.walletId,
        date: transactionDate,
        created: data.created?.toDate() ?? new Date(),
        image: data.image,
      });
    });

    // Chuyển đổi sang format cho biểu đồ (flatMap)
    const chartData: ChartDataItem[] = dayLabels.flatMap((dayLabel) => {
      const stats = weekData.get(dayLabel) || { income: 0, expense: 0 };
      return [
        {
          value: stats.income,
          label: dayLabel,
          frontColor: "#10B981", // Success color
          spacing: 2,
          labelWidth: 30,
          labelTextStyle: { color: "#6B7280", fontSize: 11 },
        },
        {
          value: stats.expense,
          frontColor: "#ef4444", // Error color
          spacing: 18,
        },
      ];
    });

    return {
      success: true,
      data: chartData,
      transactions,
      totalIncome,
      totalExpense,
    };
  } catch (error: any) {
    console.error("Lỗi fetchWeeklyStats:", error);
    return {
      success: false,
      error: error.message || "Không thể lấy thống kê tuần.",
    };
  }
};

/**
 * Thống kê theo tháng (12 tháng gần nhất)
 * @param userId - ID của người dùng
 * @returns Dữ liệu biểu đồ và giao dịch
 */
export const fetchMonthlyStats = async (
  userId: string
): Promise<StatsResult> => {
  try {
    if (!userId) {
      return { success: false, error: "Thiếu thông tin người dùng" };
    }

    // Tính khoảng thời gian 12 tháng
    const today = new Date();
    today.setHours(23, 59, 59, 999);

    const startDate = new Date(today);
    startDate.setMonth(startDate.getMonth() - 11);
    startDate.setDate(1);
    startDate.setHours(0, 0, 0, 0);

    // Query giao dịch trong 12 tháng
    const transactionsQuery = query(
      collection(db, TRANSACTIONS_COLLECTION),
      where("userId", "==", userId),
      where("date", ">=", Timestamp.fromDate(startDate)),
      where("date", "<=", Timestamp.fromDate(today)),
      orderBy("date", "desc")
    );

    const querySnapshot = await getDocs(transactionsQuery);
    const transactions: TransactionResponse[] = [];

    // Tạo khung dữ liệu cho 12 tháng
    const monthData: Map<string, MonthStats> = new Map();
    const monthLabels: string[] = [];

    for (let i = 0; i < 12; i++) {
      const date = new Date(startDate);
      date.setMonth(startDate.getMonth() + i);
      const monthLabel = getMonthLabel(date);
      const key = `${date.getFullYear()}-${date.getMonth()}`;
      monthLabels.push(key);
      monthData.set(key, { month: monthLabel, income: 0, expense: 0 });
    }

    let totalIncome = 0;
    let totalExpense = 0;

    // Nhóm dữ liệu theo tháng
    querySnapshot.forEach((doc) => {
      const data = doc.data();
      const transactionDate = data.date?.toDate() ?? new Date();
      const key = `${transactionDate.getFullYear()}-${transactionDate.getMonth()}`;

      const stats = monthData.get(key);
      if (stats) {
        if (data.type === "income") {
          stats.income += data.amount;
          totalIncome += data.amount;
        } else {
          stats.expense += data.amount;
          totalExpense += data.amount;
        }
      }

      transactions.push({
        id: doc.id,
        type: data.type,
        amount: data.amount,
        category: data.category,
        description: data.description,
        walletId: data.walletId,
        date: transactionDate,
        created: data.created?.toDate() ?? new Date(),
        image: data.image,
      });
    });

    // Chuyển đổi sang format cho biểu đồ
    const chartData: ChartDataItem[] = monthLabels.flatMap((key) => {
      const stats = monthData.get(key) || { month: "", income: 0, expense: 0 };
      return [
        {
          value: stats.income,
          label: stats.month,
          frontColor: "#10B981",
          spacing: 2,
          labelWidth: 28,
          labelTextStyle: { color: "#6B7280", fontSize: 10 },
        },
        {
          value: stats.expense,
          frontColor: "#ef4444",
          spacing: 10,
        },
      ];
    });

    return {
      success: true,
      data: chartData,
      transactions,
      totalIncome,
      totalExpense,
    };
  } catch (error: any) {
    console.error("Lỗi fetchMonthlyStats:", error);
    return {
      success: false,
      error: error.message || "Không thể lấy thống kê tháng.",
    };
  }
};

/**
 * Thống kê theo năm (từ năm có giao dịch đầu tiên đến hiện tại)
 * @param userId - ID của người dùng
 * @returns Dữ liệu biểu đồ và giao dịch
 */
export const fetchYearlyStats = async (
  userId: string
): Promise<StatsResult> => {
  try {
    if (!userId) {
      return { success: false, error: "Thiếu thông tin người dùng" };
    }

    const currentYear = new Date().getFullYear();

    // Tìm giao dịch cũ nhất để xác định năm bắt đầu
    const oldestQuery = query(
      collection(db, TRANSACTIONS_COLLECTION),
      where("userId", "==", userId),
      orderBy("date", "asc"),
      limit(1)
    );

    const oldestSnapshot = await getDocs(oldestQuery);
    let startYear = currentYear;

    if (!oldestSnapshot.empty) {
      const oldestDoc = oldestSnapshot.docs[0];
      const oldestDate = oldestDoc.data().date?.toDate();
      if (oldestDate) {
        startYear = oldestDate.getFullYear();
      }
    }

    // Tạo khoảng thời gian từ năm bắt đầu đến hiện tại
    const startDate = new Date(startYear, 0, 1, 0, 0, 0, 0);
    const endDate = new Date(currentYear, 11, 31, 23, 59, 59, 999);

    // Query tất cả giao dịch
    const transactionsQuery = query(
      collection(db, TRANSACTIONS_COLLECTION),
      where("userId", "==", userId),
      where("date", ">=", Timestamp.fromDate(startDate)),
      where("date", "<=", Timestamp.fromDate(endDate)),
      orderBy("date", "desc")
    );

    const querySnapshot = await getDocs(transactionsQuery);
    const transactions: TransactionResponse[] = [];

    // Tạo khung dữ liệu cho các năm
    const yearData: Map<number, YearStats> = new Map();
    const years: number[] = [];

    for (let year = startYear; year <= currentYear; year++) {
      years.push(year);
      yearData.set(year, { year: year.toString(), income: 0, expense: 0 });
    }

    let totalIncome = 0;
    let totalExpense = 0;

    // Nhóm dữ liệu theo năm
    querySnapshot.forEach((doc) => {
      const data = doc.data();
      const transactionDate = data.date?.toDate() ?? new Date();
      const year = transactionDate.getFullYear();

      const stats = yearData.get(year);
      if (stats) {
        if (data.type === "income") {
          stats.income += data.amount;
          totalIncome += data.amount;
        } else {
          stats.expense += data.amount;
          totalExpense += data.amount;
        }
      }

      transactions.push({
        id: doc.id,
        type: data.type,
        amount: data.amount,
        category: data.category,
        description: data.description,
        walletId: data.walletId,
        date: transactionDate,
        created: data.created?.toDate() ?? new Date(),
        image: data.image,
      });
    });

    // Chuyển đổi sang format cho biểu đồ
    const chartData: ChartDataItem[] = years.flatMap((year) => {
      const stats = yearData.get(year) || { year: "", income: 0, expense: 0 };
      return [
        {
          value: stats.income,
          label: year.toString(),
          frontColor: "#10B981",
          spacing: 2,
          labelWidth: 40,
          labelTextStyle: { color: "#6B7280", fontSize: 11 },
        },
        {
          value: stats.expense,
          frontColor: "#ef4444",
          spacing: 25,
        },
      ];
    });

    return {
      success: true,
      data: chartData,
      transactions,
      totalIncome,
      totalExpense,
    };
  } catch (error: any) {
    console.error("Lỗi fetchYearlyStats:", error);
    return {
      success: false,
      error: error.message || "Không thể lấy thống kê năm.",
    };
  }
};

// ============ Spending Analysis ============

export interface SpendingAnalysis {
  category: string;
  categoryLabel: string;
  totalAmount: number;
  transactionCount: number;
  percentOfTotal: number;
  isAbnormal: boolean;
  suggestion: string;
}

export interface AnalysisResult {
  success: boolean;
  data?: {
    totalExpense: number;
    abnormalCategories: SpendingAnalysis[];
    overallTip: string;
  };
  error?: string;
}

/**
 * Phân tích chi tiêu theo danh mục trong tháng hiện tại
 * Cảnh báo nếu một danh mục chiếm > 30% tổng chi tiêu hoặc có > 5 giao dịch
 */
export const analyzeSpendingByCategory = async (
  userId: string,
  currentCategory: string,
  categoryLabel: string
): Promise<AnalysisResult> => {
  try {
    if (!userId) {
      return { success: false, error: "Thiếu thông tin người dùng" };
    }

    // Lấy ngày đầu tháng hiện tại
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

    // Lấy tất cả giao dịch trong tháng (lọc type trong code để tránh composite index)
    const transactionsQuery = query(
      collection(db, TRANSACTIONS_COLLECTION),
      where("userId", "==", userId),
      where("date", ">=", Timestamp.fromDate(startOfMonth)),
      orderBy("date", "desc")
    );

    const querySnapshot = await getDocs(transactionsQuery);

    if (querySnapshot.empty) {
      return { success: true, data: { totalExpense: 0, abnormalCategories: [], overallTip: "" } };
    }

    // Phân tích theo danh mục (chỉ lấy expense)
    const categoryMap: Record<string, { total: number; count: number }> = {};
    let totalExpense = 0;

    querySnapshot.forEach((doc) => {
      const data = doc.data();
      // Lọc chỉ expense trong code
      if (data.type !== "expense") return;

      const cat = data.category;
      const amount = data.amount || 0;

      if (!categoryMap[cat]) {
        categoryMap[cat] = { total: 0, count: 0 };
      }
      categoryMap[cat].total += amount;
      categoryMap[cat].count++;
      totalExpense += amount;
    });

    if (totalExpense === 0) {
      return { success: true, data: { totalExpense: 0, abnormalCategories: [], overallTip: "" } };
    }

    // Tìm danh mục bất thường
    const abnormalCategories: SpendingAnalysis[] = [];
    const tips: Record<string, string> = {
      coffee: "☕ Bạn đang chi khá nhiều cho cà phê & đồ uống. Thử pha cà phê tại nhà để tiết kiệm nhé!",
      eating_out: "🍽️ Chi tiêu ăn uống ngoài hơi cao. Cân nhắc nấu ăn tại nhà vài ngày trong tuần!",
      shopping: "🛍️ Mua sắm tháng này hơi nhiều rồi. Hãy cân nhắc trước khi mua thêm nhé!",
      entertainment: "🎬 Chi phí giải trí khá cao. Thử tìm các hoạt động miễn phí hoặc chi phí thấp!",
      transport: "🚗 Chi phí di chuyển cao. Cân nhắc sử dụng phương tiện công cộng để tiết kiệm!",
      bills: "💡 Hóa đơn tháng này hơi cao. Kiểm tra lại các dịch vụ đang sử dụng nhé!",
      health: "💊 Chi phí y tế khá nhiều. Đừng quên chăm sóc sức khỏe phòng ngừa!",
    };

    // Kiểm tra danh mục hiện tại
    const currentCatData = categoryMap[currentCategory];
    if (currentCatData) {
      const percent = (currentCatData.total / totalExpense) * 100;
      const isAbnormal = percent > 30 || currentCatData.count >= 5;

      if (isAbnormal) {
        abnormalCategories.push({
          category: currentCategory,
          categoryLabel: categoryLabel,
          totalAmount: currentCatData.total,
          transactionCount: currentCatData.count,
          percentOfTotal: Math.round(percent),
          isAbnormal: true,
          suggestion: tips[currentCategory] || `📊 Bạn đã chi ${Math.round(percent)}% tổng chi tiêu cho ${categoryLabel}. Hãy cân nhắc điều chỉnh!`,
        });
      }
    }

    // Kiểm tra các danh mục khác cũng bất thường
    for (const [cat, data] of Object.entries(categoryMap)) {
      if (cat === currentCategory) continue;
      const percent = (data.total / totalExpense) * 100;
      if (percent > 40 || data.count >= 8) {
        const label = tips[cat] ? cat : "other";
        abnormalCategories.push({
          category: cat,
          categoryLabel: categoryLabel,
          totalAmount: data.total,
          transactionCount: data.count,
          percentOfTotal: Math.round(percent),
          isAbnormal: true,
          suggestion: tips[cat] || `📊 Danh mục này chiếm ${Math.round(percent)}% chi tiêu tháng.`,
        });
      }
    }

    let overallTip = "";
    if (abnormalCategories.length > 0) {
      overallTip = "💰 Hãy xem xét phân bổ chi tiêu hợp lý hơn để tiết kiệm hiệu quả!";
    }

    return {
      success: true,
      data: { totalExpense, abnormalCategories, overallTip },
    };
  } catch (error: any) {
    console.error("Lỗi analyzeSpendingByCategory:", error);
    return { success: false, error: error.message };
  }
};
