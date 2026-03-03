// utils/naiveBayes.ts
// Thuật toán Naive Bayes để phân loại giao dịch

// ============ Types ============
export interface ClassificationResult {
  category: string;
  confidence: number;
  type: "income" | "expense";
}

export interface ParsedMessage {
  amount: number | null;
  classification: ClassificationResult | null;
  description: string;
  date: Date | null;
}

// ============ Naive Bayes Classifier ============
class NaiveBayesClassifier {
  private vocabulary: Set<string> = new Set();
  private wordCounts: Map<string, Map<string, number>> = new Map();
  private categoryCounts: Map<string, number> = new Map();
  private totalDocuments: number = 0;

  /**
   * Tokenizer - Tách câu thành các từ khóa
   * "Hôm nay đi cà phê" -> ["hôm", "nay", "đi", "cà", "phê"]
   */
  tokenize(text: string): string[] {
    return text
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "") // Bỏ dấu tiếng Việt để so sánh
      .split(/\s+/)
      .filter((token) => token.length > 1);
  }

  /**
   * Huấn luyện mô hình với một câu mẫu
   */
  train(text: string, category: string): void {
    const tokens = this.tokenize(text);

    // Tăng số lượng document của category
    this.categoryCounts.set(
      category,
      (this.categoryCounts.get(category) || 0) + 1
    );
    this.totalDocuments++;

    // Khởi tạo word counts cho category nếu chưa có
    if (!this.wordCounts.has(category)) {
      this.wordCounts.set(category, new Map());
    }

    const categoryWords = this.wordCounts.get(category)!;

    // Đếm số lần xuất hiện của mỗi từ trong category
    tokens.forEach((token) => {
      this.vocabulary.add(token);
      categoryWords.set(token, (categoryWords.get(token) || 0) + 1);
    });
  }

  /**
   * Phân loại một câu mới
   */
  classify(text: string): ClassificationResult | null {
    const tokens = this.tokenize(text);

    if (tokens.length === 0) {
      return null;
    }

    let bestCategory = "";
    let bestScore = -Infinity;
    const scores: Map<string, number> = new Map();

    // Tính xác suất cho mỗi category
    this.categoryCounts.forEach((count, category) => {
      // P(category) - Prior probability
      let score = Math.log(count / this.totalDocuments);

      const categoryWords = this.wordCounts.get(category)!;
      const totalWordsInCategory = Array.from(categoryWords.values()).reduce(
        (a, b) => a + b,
        0
      );

      // P(word|category) với Laplace smoothing
      tokens.forEach((token) => {
        const wordCount = categoryWords.get(token) || 0;
        // Laplace smoothing: (count + 1) / (total + vocabulary size)
        const probability =
          (wordCount + 1) / (totalWordsInCategory + this.vocabulary.size);
        score += Math.log(probability);
      });

      scores.set(category, score);

      if (score > bestScore) {
        bestScore = score;
        bestCategory = category;
      }
    });

    if (!bestCategory) {
      return null;
    }

    // Tính confidence (chuyển log-probability sang probability)
    const totalScore = Array.from(scores.values()).reduce(
      (sum, score) => sum + Math.exp(score),
      0
    );
    const confidence = Math.exp(bestScore) / totalScore;

    // Xác định type dựa trên category
    const incomeCategories = [
      "salary",
      "bonus",
      "investment",
      "freelance",
      "interest",
      "sales",
      "other_income",
    ];
    const type: "income" | "expense" = incomeCategories.includes(bestCategory)
      ? "income"
      : "expense";

    return {
      category: bestCategory,
      confidence: Math.min(confidence * 100, 99), // Giới hạn 99%
      type,
    };
  }

  /**
   * Kiểm tra mô hình đã được huấn luyện chưa
   */
  isTrained(): boolean {
    return this.totalDocuments > 0;
  }
}

// Singleton instance
export const classifier = new NaiveBayesClassifier();

// ============ Amount Extraction ============

/**
 * Trích xuất số tiền từ chuỗi
 * Hỗ trợ: "50k", "50K", "50000", "50.000", "5tr", "5 triệu", "5m"
 */
export const extractAmount = (text: string): number | null => {
  const normalizedText = text.toLowerCase().replace(/,/g, ".");

  // Pattern cho các dạng số tiền phổ biến
  const patterns = [
    // 5tr, 5 tr, 5triệu, 5 triệu
    /(\d+(?:\.\d+)?)\s*(?:tr(?:iệu)?|trieu)/gi,
    // 5m (triệu)
    /(\d+(?:\.\d+)?)\s*m(?:\s|$)/gi,
    // 50k, 50K, 50 k
    /(\d+(?:\.\d+)?)\s*k/gi,
    // 50.000, 50,000, 50000 (số lớn hơn 1000)
    /(\d{1,3}(?:[.,]\d{3})+)/g,
    // Số đơn giản >= 1000
    /(\d{4,})/g,
  ];

  for (const pattern of patterns) {
    const match = normalizedText.match(pattern);
    if (match) {
      const numStr = match[0];

      // Xử lý triệu
      if (/tr|trieu|m(?:\s|$)/i.test(numStr)) {
        const num = parseFloat(numStr.replace(/[^\d.]/g, ""));
        return num * 1000000;
      }

      // Xử lý nghìn (k)
      if (/k/i.test(numStr)) {
        const num = parseFloat(numStr.replace(/[^\d.]/g, ""));
        return num * 1000;
      }

      // Xử lý số có dấu chấm/phẩy phân cách
      const cleanNum = numStr.replace(/[.,]/g, "");
      const parsed = parseInt(cleanNum, 10);
      if (!isNaN(parsed) && parsed >= 1000) {
        return parsed;
      }
    }
  }

  // Tìm số đơn giản
  const simpleMatch = normalizedText.match(/\d+/);
  if (simpleMatch) {
    const num = parseInt(simpleMatch[0], 10);
    // Chỉ trả về nếu số >= 1000 (tránh nhầm với số lượng)
    if (num >= 1000) {
      return num;
    }
  }

  return null;
};

// ============ Date Extraction ============

/**
 * Trích xuất ngày từ tin nhắn
 * Hỗ trợ: "hôm nay", "hôm qua", "hôm kia", "thứ 2-7", "chủ nhật", "ngày dd/mm"
 */
export const extractDate = (text: string): Date | null => {
  const normalizedText = text.toLowerCase().trim();
  const today = new Date();
  today.setHours(12, 0, 0, 0);

  // Hôm nay
  if (/h[oô]m\s*nay/i.test(normalizedText)) {
    return today;
  }

  // Hôm qua
  if (/h[oô]m\s*qua/i.test(normalizedText)) {
    const yesterday = new Date(today);
    yesterday.setDate(today.getDate() - 1);
    return yesterday;
  }

  // Hôm kia
  if (/h[oô]m\s*kia/i.test(normalizedText)) {
    const dayBeforeYesterday = new Date(today);
    dayBeforeYesterday.setDate(today.getDate() - 2);
    return dayBeforeYesterday;
  }

  // Thứ 2 - Chủ nhật (tìm ngày gần nhất trong quá khứ)
  const dayOfWeekMap: Record<string, number> = {
    "chu nhat": 0, "cn": 0, "chủ nhật": 0,
    "thu 2": 1, "thứ 2": 1, "thứ hai": 1, "thu hai": 1, "t2": 1,
    "thu 3": 2, "thứ 3": 2, "thứ ba": 2, "thu ba": 2, "t3": 2,
    "thu 4": 3, "thứ 4": 3, "thứ tư": 3, "thu tu": 3, "t4": 3,
    "thu 5": 4, "thứ 5": 4, "thứ năm": 4, "thu nam": 4, "t5": 4,
    "thu 6": 5, "thứ 6": 5, "thứ sáu": 5, "thu sau": 5, "t6": 5,
    "thu 7": 6, "thứ 7": 6, "thứ bảy": 6, "thu bay": 6, "t7": 6,
  };

  for (const [keyword, targetDay] of Object.entries(dayOfWeekMap)) {
    if (normalizedText.includes(keyword)) {
      const result = new Date(today);
      const currentDay = today.getDay();
      // Tính số ngày cần lùi lại
      let diff = currentDay - targetDay;
      if (diff <= 0) diff += 7; // Nếu cùng ngày hoặc ngày tương lai → lùi 1 tuần
      result.setDate(today.getDate() - diff);
      return result;
    }
  }

  // Ngày cụ thể: "ngày 28", "ngày 28/2", "28/2", "28/02"
  const datePatterns = [
    /ng[àa]y\s*(\d{1,2})\/(\d{1,2})/i,  // ngày dd/mm
    /ng[àa]y\s*(\d{1,2})/i,              // ngày dd
    /(\d{1,2})\/(\d{1,2})/,               // dd/mm
  ];

  for (const pattern of datePatterns) {
    const match = normalizedText.match(pattern);
    if (match) {
      const day = parseInt(match[1], 10);
      const month = match[2] ? parseInt(match[2], 10) - 1 : today.getMonth();
      const year = today.getFullYear();

      const result = new Date(year, month, day, 12, 0, 0);
      // Nếu ngày trong tương lai, lùi về năm trước
      if (result > today) {
        result.setFullYear(year - 1);
      }
      // Kiểm tra ngày hợp lệ
      if (!isNaN(result.getTime()) && result.getDate() === day) {
        return result;
      }
    }
  }

  return null;
};

// ============ Main Parser ============

/**
 * Phân tích tin nhắn của người dùng
 */
export const parseMessage = (message: string): ParsedMessage => {
  const amount = extractAmount(message);
  const classification = classifier.classify(message);
  const date = extractDate(message);

  // Tạo mô tả từ tin nhắn (loại bỏ số tiền)
  let description = message
    .replace(/\d+(?:[.,]\d+)?(?:\s*(?:k|tr(?:iệu)?|trieu|m|đ|dong|vnd))?/gi, "")
    .trim();

  // Giới hạn độ dài mô tả
  if (description.length > 100) {
    description = description.substring(0, 100) + "...";
  }

  return {
    amount,
    classification,
    description: description || message,
    date,
  };
};
