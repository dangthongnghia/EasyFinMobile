// constants/data.ts
// Dữ liệu danh mục giao dịch

import { colors } from "./theme";

// ============ Transaction Types ============
export interface TransactionTypeOption {
  label: string;
  value: "income" | "expense";
}

export const transactionTypes: TransactionTypeOption[] = [
  { label: "Chi tiêu", value: "expense" },
  { label: "Thu nhập", value: "income" },
];

// ============ Expense Categories ============
export interface CategoryType {
  label: string;
  value: string;
  icon: string; // Tên icon từ Phosphor
  bgColor: string;
  type: "expense" | "income";
}

export const expenseCategories: CategoryType[] = [
  {
    label: "Thực phẩm",
    value: "groceries",
    icon: "ShoppingCart",
    bgColor: "#4ADE80", // Green
    type: "expense",
  },
  {
    label: "Tiền thuê",
    value: "rent",
    icon: "House",
    bgColor: "#F472B6", // Pink
    type: "expense",
  },
  {
    label: "Cà phê",
    value: "coffee",
    icon: "Coffee",
    bgColor: "#A78BFA", // Purple
    type: "expense",
  },
  {
    label: "Ăn uống",
    value: "eating_out",
    icon: "ForkKnife",
    bgColor: "#FB923C", // Orange
    type: "expense",
  },
  {
    label: "Di chuyển",
    value: "transport",
    icon: "Car",
    bgColor: "#60A5FA", // Blue
    type: "expense",
  },
  {
    label: "Mua sắm",
    value: "shopping",
    icon: "Bag",
    bgColor: "#F87171", // Red
    type: "expense",
  },
  {
    label: "Giải trí",
    value: "entertainment",
    icon: "FilmSlate",
    bgColor: "#FBBF24", // Yellow
    type: "expense",
  },
  {
    label: "Hóa đơn",
    value: "bills",
    icon: "Receipt",
    bgColor: "#38BDF8", // Sky
    type: "expense",
  },
  {
    label: "Sức khỏe",
    value: "health",
    icon: "Heartbeat",
    bgColor: "#FB7185", // Rose
    type: "expense",
  },
  {
    label: "Giáo dục",
    value: "education",
    icon: "GraduationCap",
    bgColor: "#818CF8", // Indigo
    type: "expense",
  },
  {
    label: "Khác",
    value: "other_expense",
    icon: "DotsThree",
    bgColor: "#94A3B8", // Slate
    type: "expense",
  },
];

// ============ Income Categories ============
export const incomeCategories: CategoryType[] = [
  {
    label: "Lương",
    value: "salary",
    icon: "Briefcase",
    bgColor: "#22C55E", // Primary green
    type: "income",
  },
  {
    label: "Freelance",
    value: "freelance",
    icon: "Laptop",
    bgColor: "#3B82F6", // Blue
    type: "income",
  },
  {
    label: "Đầu tư",
    value: "investment",
    icon: "ChartLineUp",
    bgColor: "#8B5CF6", // Violet
    type: "income",
  },
  {
    label: "Tiền thưởng",
    value: "bonus",
    icon: "Gift",
    bgColor: "#F59E0B", // Amber
    type: "income",
  },
  {
    label: "Lãi suất",
    value: "interest",
    icon: "Percent",
    bgColor: "#14B8A6", // Teal
    type: "income",
  },
  {
    label: "Bán hàng",
    value: "sales",
    icon: "Storefront",
    bgColor: "#EC4899", // Pink
    type: "income",
  },
  {
    label: "Khác",
    value: "other_income",
    icon: "DotsThree",
    bgColor: "#94A3B8", // Slate
    type: "income",
  },
];

// ============ All Categories ============
export const allCategories = [...expenseCategories, ...incomeCategories];

/**
 * Lấy thông tin category theo value
 */
export const getCategoryByValue = (value: string): CategoryType | undefined => {
  return allCategories.find((cat) => cat.value === value);
};

/**
 * Lấy danh sách categories theo type
 */
export const getCategoriesByType = (type: "expense" | "income"): CategoryType[] => {
  return type === "expense" ? expenseCategories : incomeCategories;
};
