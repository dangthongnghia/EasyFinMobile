// utils/aiTrainer.ts
// Dữ liệu huấn luyện cho AI phân loại giao dịch

import { classifier } from "./naiveBayes";

// ============ Training Data ============
// Dữ liệu mẫu để huấn luyện mô hình Naive Bayes

const trainingData: { text: string; category: string }[] = [
  // ========== INCOME (Thu nhập) ==========
  // Lương
  { text: "lương", category: "salary" },
  { text: "nhận lương", category: "salary" },
  { text: "lương về", category: "salary" },
  { text: "lương tháng", category: "salary" },
  { text: "tiền lương", category: "salary" },
  { text: "chuyển lương", category: "salary" },
  { text: "trả lương", category: "salary" },
  { text: "lĩnh lương", category: "salary" },

  // Thưởng
  { text: "thưởng", category: "bonus" },
  { text: "được thưởng", category: "bonus" },
  { text: "tiền thưởng", category: "bonus" },
  { text: "bonus", category: "bonus" },
  { text: "thưởng tết", category: "bonus" },
  { text: "thưởng dự án", category: "bonus" },

  // Đầu tư
  { text: "lãi", category: "investment" },
  { text: "lãi suất", category: "investment" },
  { text: "cổ tức", category: "investment" },
  { text: "đầu tư", category: "investment" },
  { text: "lợi nhuận", category: "investment" },
  { text: "tiền lãi", category: "investment" },

  // Quà tặng thu nhập
  { text: "được tặng", category: "bonus" },
  { text: "nhận quà", category: "bonus" },
  { text: "tiền mừng", category: "bonus" },
  { text: "lì xì", category: "bonus" },
  { text: "quà sinh nhật", category: "bonus" },

  // Kinh doanh
  { text: "bán hàng", category: "sales" },
  { text: "thu tiền", category: "sales" },
  { text: "khách trả", category: "sales" },
  { text: "bán đồ", category: "sales" },
  { text: "bán đồ cũ", category: "sales" },
  { text: "doanh thu", category: "sales" },

  // Thu nhập khác
  { text: "thu nhập", category: "other_income" },
  { text: "tiền về", category: "other_income" },
  { text: "nhận tiền", category: "other_income" },
  { text: "cho vay trả", category: "other_income" },
  { text: "hoàn tiền", category: "other_income" },

  // ========== EXPENSE (Chi tiêu) ==========
  // Thực phẩm & Đồ uống
  { text: "ăn", category: "eating_out" },
  { text: "ăn sáng", category: "eating_out" },
  { text: "ăn trưa", category: "eating_out" },
  { text: "ăn tối", category: "eating_out" },
  { text: "ăn uống", category: "eating_out" },
  { text: "cơm", category: "eating_out" },
  { text: "cơm tấm", category: "eating_out" },
  { text: "phở", category: "eating_out" },
  { text: "bún", category: "eating_out" },
  { text: "bánh mì", category: "eating_out" },
  { text: "pizza", category: "eating_out" },
  { text: "burger", category: "eating_out" },
  { text: "gà rán", category: "eating_out" },
  { text: "lẩu", category: "eating_out" },
  { text: "nhậu", category: "eating_out" },
  { text: "đi ăn", category: "eating_out" },
  { text: "gọi đồ ăn", category: "eating_out" },
  { text: "grab food", category: "eating_out" },
  { text: "shopee food", category: "eating_out" },
  { text: "now", category: "eating_out" },

  // Cafe & Trà sữa
  { text: "cà phê", category: "coffee" },
  { text: "cafe", category: "coffee" },
  { text: "coffee", category: "coffee" },
  { text: "trà sữa", category: "coffee" },
  { text: "trà", category: "coffee" },
  { text: "nước", category: "coffee" },
  { text: "uống", category: "coffee" },
  { text: "highlands", category: "coffee" },
  { text: "starbucks", category: "coffee" },
  { text: "phúc long", category: "coffee" },
  { text: "gongcha", category: "coffee" },
  { text: "tocotoco", category: "coffee" },
  { text: "sinh tố", category: "coffee" },
  { text: "nước ép", category: "coffee" },

  // Mua sắm
  { text: "mua", category: "shopping" },
  { text: "mua sắm", category: "shopping" },
  { text: "shopping", category: "shopping" },
  { text: "quần áo", category: "shopping" },
  { text: "áo", category: "shopping" },
  { text: "quần", category: "shopping" },
  { text: "giày", category: "shopping" },
  { text: "dép", category: "shopping" },
  { text: "túi xách", category: "shopping" },
  { text: "đồng hồ", category: "shopping" },
  { text: "kính", category: "shopping" },
  { text: "mỹ phẩm", category: "shopping" },
  { text: "shopee", category: "shopping" },
  { text: "lazada", category: "shopping" },
  { text: "tiki", category: "shopping" },

  // Di chuyển
  { text: "grab", category: "transport" },
  { text: "xe ôm", category: "transport" },
  { text: "taxi", category: "transport" },
  { text: "gojek", category: "transport" },
  { text: "be", category: "transport" },
  { text: "đổ xăng", category: "transport" },
  { text: "xăng", category: "transport" },
  { text: "gửi xe", category: "transport" },
  { text: "đậu xe", category: "transport" },
  { text: "vé xe", category: "transport" },
  { text: "đi lại", category: "transport" },

  // Giải trí
  { text: "phim", category: "entertainment" },
  { text: "xem phim", category: "entertainment" },
  { text: "rạp", category: "entertainment" },
  { text: "cgv", category: "entertainment" },
  { text: "lotte", category: "entertainment" },
  { text: "galaxy", category: "entertainment" },
  { text: "game", category: "entertainment" },
  { text: "nạp game", category: "entertainment" },
  { text: "karaoke", category: "entertainment" },
  { text: "netflix", category: "entertainment" },
  { text: "spotify", category: "entertainment" },
  { text: "youtube", category: "entertainment" },
  { text: "chơi", category: "entertainment" },
  { text: "giải trí", category: "entertainment" },

  // Hóa đơn & Tiện ích
  { text: "điện", category: "bills" },
  { text: "tiền điện", category: "bills" },
  { text: "nước", category: "bills" },
  { text: "tiền nước", category: "bills" },
  { text: "internet", category: "bills" },
  { text: "wifi", category: "bills" },
  { text: "điện thoại", category: "bills" },
  { text: "cước", category: "bills" },
  { text: "hóa đơn", category: "bills" },
  { text: "thuê nhà", category: "bills" },
  { text: "tiền nhà", category: "bills" },

  // Y tế
  { text: "thuốc", category: "health" },
  { text: "khám", category: "health" },
  { text: "khám bệnh", category: "health" },
  { text: "bác sĩ", category: "health" },
  { text: "bệnh viện", category: "health" },
  { text: "phòng khám", category: "health" },
  { text: "y tế", category: "health" },
  { text: "sức khỏe", category: "health" },

  // Giáo dục
  { text: "học phí", category: "education" },
  { text: "học", category: "education" },
  { text: "khóa học", category: "education" },
  { text: "sách", category: "education" },
  { text: "vở", category: "education" },
  { text: "học online", category: "education" },
  { text: "udemy", category: "education" },
  { text: "coursera", category: "education" },

  // Quà tặng chi tiêu
  { text: "tặng", category: "other_expense" },
  { text: "quà", category: "other_expense" },
  { text: "sinh nhật", category: "other_expense" },
  { text: "kỷ niệm", category: "other_expense" },
  { text: "từ thiện", category: "other_expense" },
  { text: "quyên góp", category: "other_expense" },

  // Chi tiêu khác
  { text: "chi", category: "other_expense" },
  { text: "trả", category: "other_expense" },
  { text: "thanh toán", category: "other_expense" },
  { text: "chuyển khoản", category: "other_expense" },
  { text: "tiêu", category: "other_expense" },
  { text: "mất", category: "other_expense" },
];

// ============ Training Function ============

let isInitialized = false;

/**
 * Khởi tạo và huấn luyện mô hình AI
 */
export const initAI = (): void => {
  if (isInitialized) {
    console.log("AI đã được khởi tạo trước đó");
    return;
  }

  console.log("Đang khởi tạo AI...");

  // Huấn luyện mô hình với dữ liệu mẫu
  trainingData.forEach(({ text, category }) => {
    classifier.train(text, category);
  });

  isInitialized = true;
  console.log(`AI đã được huấn luyện với ${trainingData.length} mẫu dữ liệu`);
};

/**
 * Kiểm tra AI đã được khởi tạo chưa
 */
export const isAIReady = (): boolean => {
  return isInitialized && classifier.isTrained();
};

// ============ Category Mapping ============

// Map category sang tên hiển thị tiếng Việt
export const categoryLabels: Record<string, string> = {
  // Income
  salary: "Lương",
  bonus: "Tiền thưởng",
  investment: "Đầu tư",
  freelance: "Freelance",
  interest: "Lãi suất",
  sales: "Bán hàng",
  other_income: "Thu nhập khác",

  // Expense
  groceries: "Thực phẩm",
  eating_out: "Ăn uống",
  coffee: "Cà phê",
  rent: "Tiền thuê",
  shopping: "Mua sắm",
  transport: "Di chuyển",
  entertainment: "Giải trí",
  bills: "Hóa đơn",
  health: "Sức khỏe",
  education: "Giáo dục",
  other_expense: "Chi tiêu khác",
};

/**
 * Lấy tên hiển thị của category
 */
export const getCategoryLabel = (category: string): string => {
  return categoryLabels[category] || category;
};
