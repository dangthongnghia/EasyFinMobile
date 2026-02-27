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
  { text: "được tặng", category: "gift_income" },
  { text: "nhận quà", category: "gift_income" },
  { text: "tiền mừng", category: "gift_income" },
  { text: "lì xì", category: "gift_income" },
  { text: "quà sinh nhật", category: "gift_income" },

  // Kinh doanh
  { text: "bán hàng", category: "business" },
  { text: "thu tiền", category: "business" },
  { text: "khách trả", category: "business" },
  { text: "bán đồ", category: "business" },
  { text: "bán đồ cũ", category: "business" },
  { text: "doanh thu", category: "business" },

  // Thu nhập khác
  { text: "thu nhập", category: "other_income" },
  { text: "tiền về", category: "other_income" },
  { text: "nhận tiền", category: "other_income" },
  { text: "cho vay trả", category: "other_income" },
  { text: "hoàn tiền", category: "other_income" },

  // ========== EXPENSE (Chi tiêu) ==========
  // Thực phẩm & Đồ uống
  { text: "ăn", category: "food" },
  { text: "ăn sáng", category: "food" },
  { text: "ăn trưa", category: "food" },
  { text: "ăn tối", category: "food" },
  { text: "ăn uống", category: "food" },
  { text: "cơm", category: "food" },
  { text: "cơm tấm", category: "food" },
  { text: "phở", category: "food" },
  { text: "bún", category: "food" },
  { text: "bánh mì", category: "food" },
  { text: "pizza", category: "food" },
  { text: "burger", category: "food" },
  { text: "gà rán", category: "food" },
  { text: "lẩu", category: "food" },
  { text: "nhậu", category: "food" },
  { text: "đi ăn", category: "food" },
  { text: "gọi đồ ăn", category: "food" },
  { text: "grab food", category: "food" },
  { text: "shopee food", category: "food" },
  { text: "now", category: "food" },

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
  { text: "tặng", category: "gift" },
  { text: "quà", category: "gift" },
  { text: "sinh nhật", category: "gift" },
  { text: "kỷ niệm", category: "gift" },
  { text: "từ thiện", category: "gift" },
  { text: "quyên góp", category: "gift" },

  // Chi tiêu khác
  { text: "chi", category: "other" },
  { text: "trả", category: "other" },
  { text: "thanh toán", category: "other" },
  { text: "chuyển khoản", category: "other" },
  { text: "tiêu", category: "other" },
  { text: "mất", category: "other" },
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
  bonus: "Thưởng",
  investment: "Đầu tư",
  gift_income: "Quà tặng",
  business: "Kinh doanh",
  other_income: "Thu nhập khác",

  // Expense
  food: "Ăn uống",
  coffee: "Cà phê & Đồ uống",
  shopping: "Mua sắm",
  transport: "Di chuyển",
  entertainment: "Giải trí",
  bills: "Hóa đơn",
  health: "Y tế",
  education: "Giáo dục",
  gift: "Quà tặng",
  other: "Chi tiêu khác",
};

/**
 * Lấy tên hiển thị của category
 */
export const getCategoryLabel = (category: string): string => {
  return categoryLabels[category] || category;
};
