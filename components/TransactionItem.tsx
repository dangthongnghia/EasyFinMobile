// components/TransactionItem.tsx
// Component hiển thị từng giao dịch

import React from "react";
import { View, StyleSheet, TouchableOpacity } from "react-native";
import Animated, { FadeInDown } from "react-native-reanimated";
import {
  ShoppingCart,
  House,
  Coffee,
  ForkKnife,
  Car,
  Bag,
  FilmSlate,
  Receipt,
  Heartbeat,
  GraduationCap,
  Briefcase,
  Laptop,
  ChartLineUp,
  Gift,
  Percent,
  Storefront,
  DotsThree,
} from "phosphor-react-native";

import Typo from "./Typo";
import { colors, spacing, radius } from "../constants/theme";
import { scale, verticalScale } from "../utils/styling";
import { formatCurrency } from "../services/walletService";
import { getCategoryByValue } from "../constants/data";

// Transaction Type
export interface TransactionType {
  id: string;
  type: "income" | "expense";
  amount: number;
  category: string;
  description?: string;
  walletId: string;
  date: Date;
  created: Date;
  userId: string;
  image?: string;
}

interface TransactionItemProps {
  item: TransactionType;
  index: number;
  onPress?: (item: TransactionType) => void;
}

// Map icon name to component
const iconMap: { [key: string]: React.ElementType } = {
  ShoppingCart,
  House,
  Coffee,
  ForkKnife,
  Car,
  Bag,
  FilmSlate,
  Receipt,
  Heartbeat,
  GraduationCap,
  Briefcase,
  Laptop,
  ChartLineUp,
  Gift,
  Percent,
  Storefront,
  DotsThree,
};

const TransactionItem: React.FC<TransactionItemProps> = ({
  item,
  index,
  onPress,
}) => {
  // Lấy thông tin category
  const category = getCategoryByValue(item.category);
  const IconComponent = category ? iconMap[category.icon] : DotsThree;
  const bgColor = category?.bgColor || colors.neutral400;

  // Format date
  const formatDate = (date: Date) => {
    const d = new Date(date);
    const validDate = d instanceof Date && !isNaN(d.getTime()) ? d : new Date();
    return validDate.toLocaleDateString("vi-VN", {
      day: "2-digit",
      month: "short",
    });
  };

  // Animation delay dựa trên index
  const animationDelay = index * 60;

  return (
    <Animated.View
      entering={FadeInDown.delay(animationDelay).springify().damping(14)}
    >
      <TouchableOpacity
        style={styles.container}
        activeOpacity={0.7}
        onPress={() => onPress?.(item)}
      >
        {/* Icon Category */}
        <View style={[styles.iconContainer, { backgroundColor: bgColor }]}>
          <IconComponent size={scale(22)} color={colors.white} weight="fill" />
        </View>

        {/* Info */}
        <View style={styles.infoContainer}>
          <Typo size={15} fontWeight="600" color={colors.text} numberOfLines={1}>
            {category?.label || "Khác"}
          </Typo>
          <Typo
            size={12}
            color={colors.textLight}
            numberOfLines={1}
            style={styles.description}
          >
            {item.description || "Không có mô tả"}
          </Typo>
        </View>

        {/* Amount & Date */}
        <View style={styles.amountContainer}>
          <Typo
            size={15}
            fontWeight="700"
            color={item.type === "income" ? colors.success : colors.error}
          >
            {item.type === "income" ? "+" : "-"}
            {formatCurrency(item.amount)}
          </Typo>
          <Typo size={11} color={colors.neutral400}>
            {formatDate(item.date)}
          </Typo>
        </View>
      </TouchableOpacity>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.white,
    borderRadius: radius.xl,
    padding: spacing.md,
    marginBottom: spacing.sm,
    // Subtle shadow
    shadowColor: colors.black,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2,
  },
  iconContainer: {
    width: scale(46),
    height: scale(46),
    borderRadius: radius.lg,
    justifyContent: "center",
    alignItems: "center",
  },
  infoContainer: {
    flex: 1,
    marginLeft: spacing.md,
    gap: scale(2),
  },
  description: {
    maxWidth: scale(150),
  },
  amountContainer: {
    alignItems: "flex-end",
    gap: scale(2),
  },
});

export default TransactionItem;
