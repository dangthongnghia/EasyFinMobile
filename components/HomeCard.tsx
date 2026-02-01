// components/HomeCard.tsx
// Thẻ thống kê tài chính trên trang chủ

import React from "react";
import { View, StyleSheet } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { ArrowDown, ArrowUp, DotsThreeVertical } from "phosphor-react-native";
import Animated, { FadeInDown } from "react-native-reanimated";

import Typo from "./Typo";
import { colors, spacing, radius } from "../constants/theme";
import { scale, verticalScale } from "../utils/styling";
import { formatCurrency } from "../services/walletService";

interface HomeCardProps {
  totalBalance: number;
  totalIncome: number;
  totalExpense: number;
  loading?: boolean;
}

const HomeCard: React.FC<HomeCardProps> = ({
  totalBalance = 0,
  totalIncome = 0,
  totalExpense = 0,
  loading = false,
}) => {
  // Format hiển thị với loading state
  const displayBalance = loading ? "----" : formatCurrency(totalBalance);
  const displayIncome = loading ? "----" : `+${formatCurrency(totalIncome)}`;
  const displayExpense = loading ? "----" : `-${formatCurrency(totalExpense)}`;
  return (
    <Animated.View
      entering={FadeInDown.delay(200).springify()}
      style={styles.container}
    >
      <LinearGradient
        colors={["#1A1A2E", "#16213E", "#0F3460"]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.cardBackground}
      >
        {/* Decorative circles */}
        <View style={styles.decorCircle1} />
        <View style={styles.decorCircle2} />

        {/* Header - Total Balance */}
        <View style={styles.header}>
          <View style={styles.balanceHeader}>
            <Typo size={14} color={colors.neutral200} style={styles.opacity80}>
              Tổng số dư
            </Typo>
            <DotsThreeVertical
              size={scale(20)}
              color={colors.white}
              weight="bold"
            />
          </View>
          <Typo size={32} fontWeight="800" color={colors.white}>
            {displayBalance}
          </Typo>
        </View>

        {/* Stats Row - Income / Expense */}
        <View style={styles.statsRow}>
          {/* Income */}
          <View style={styles.statItem}>
            <View style={styles.statIcon}>
              <View style={[styles.iconCircle, styles.incomeIcon]}>
                <ArrowDown size={scale(16)} color={colors.success} weight="bold" />
              </View>
              <Typo size={12} color={colors.neutral200} style={styles.opacity70}>
                Thu nhập
              </Typo>
            </View>
            <Typo size={16} fontWeight="700" color={colors.success}>
              {displayIncome}
            </Typo>
          </View>

          {/* Divider */}
          <View style={styles.divider} />

          {/* Expense */}
          <View style={styles.statItem}>
            <View style={styles.statIcon}>
              <View style={[styles.iconCircle, styles.expenseIcon]}>
                <ArrowUp size={scale(16)} color={colors.error} weight="bold" />
              </View>
              <Typo size={12} color={colors.neutral200} style={styles.opacity70}>
                Chi tiêu
              </Typo>
            </View>
            <Typo size={16} fontWeight="700" color={colors.error}>
              {displayExpense}
            </Typo>
          </View>
        </View>
      </LinearGradient>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginVertical: spacing.md,
    borderRadius: radius["2xl"],
    overflow: "hidden",
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.3,
    shadowRadius: 20,
    elevation: 10,
  },
  cardBackground: {
    width: "100%",
    padding: spacing.lg,
    paddingVertical: verticalScale(24),
    borderRadius: radius["2xl"],
    position: "relative",
    overflow: "hidden",
  },
  decorCircle1: {
    position: "absolute",
    width: scale(150),
    height: scale(150),
    borderRadius: scale(75),
    backgroundColor: "rgba(34, 197, 94, 0.1)",
    top: -scale(30),
    right: -scale(30),
  },
  decorCircle2: {
    position: "absolute",
    width: scale(100),
    height: scale(100),
    borderRadius: scale(50),
    backgroundColor: "rgba(59, 130, 246, 0.1)",
    bottom: -scale(20),
    left: -scale(20),
  },
  header: {
    marginBottom: verticalScale(24),
  },
  balanceHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: spacing.xs,
  },
  opacity80: {
    opacity: 0.8,
  },
  opacity70: {
    opacity: 0.7,
  },
  statsRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: "rgba(255, 255, 255, 0.1)",
    borderRadius: radius.xl,
    padding: spacing.md,
  },
  statItem: {
    flex: 1,
    alignItems: "center",
    gap: spacing.xs,
  },
  statIcon: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.xs,
  },
  iconCircle: {
    width: scale(28),
    height: scale(28),
    borderRadius: scale(14),
    justifyContent: "center",
    alignItems: "center",
  },
  incomeIcon: {
    backgroundColor: "rgba(34, 197, 94, 0.2)",
  },
  expenseIcon: {
    backgroundColor: "rgba(239, 68, 68, 0.2)",
  },
  divider: {
    width: 1,
    height: verticalScale(40),
    backgroundColor: "rgba(255, 255, 255, 0.2)",
  },
});

export default HomeCard;
