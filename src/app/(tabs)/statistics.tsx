// src/app/(tabs)/statistics.tsx
// Màn hình thống kê với biểu đồ

import React, { useState, useEffect, useCallback } from "react";
import { View, StyleSheet, ScrollView, ActivityIndicator } from "react-native";
import { useRouter } from "expo-router";
import SegmentedControl from "@react-native-segmented-control/segmented-control";
import { BarChart } from "react-native-gifted-charts";
import Animated, { FadeInDown } from "react-native-reanimated";

import ScreenWrapper from "../../../components/ScreenWrapper";
import Typo from "../../../components/Typo";
import TransactionItem from "../../../components/TransactionItem";
import { useAuth } from "../../../context/authContext";
import { colors, spacing, radius } from "../../../constants/theme";
import { scale, verticalScale } from "../../../utils/styling";
import { formatCurrency } from "../../../services/walletService";
import {
  fetchWeeklyStats,
  fetchMonthlyStats,
  fetchYearlyStats,
  ChartDataItem,
  TransactionResponse,
  TransactionType,
} from "../../../services/transactionService";

// Các tab thống kê
const TABS = ["Tuần", "Tháng", "Năm"];

const Statistics = () => {
  const router = useRouter();
  const { user } = useAuth();

  // State
  const [activeIndex, setActiveIndex] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [chartData, setChartData] = useState<ChartDataItem[]>([]);
  const [transactions, setTransactions] = useState<TransactionResponse[]>([]);
  const [totalIncome, setTotalIncome] = useState(0);
  const [totalExpense, setTotalExpense] = useState(0);

  // Fetch dữ liệu thống kê dựa trên tab đang chọn
  const fetchStats = useCallback(async () => {
    if (!user?.uid) return;

    setIsLoading(true);
    try {
      let result;

      switch (activeIndex) {
        case 0:
          result = await fetchWeeklyStats(user.uid);
          break;
        case 1:
          result = await fetchMonthlyStats(user.uid);
          break;
        case 2:
          result = await fetchYearlyStats(user.uid);
          break;
        default:
          result = await fetchWeeklyStats(user.uid);
      }

      if (result.success) {
        setChartData(result.data || []);
        setTransactions(result.transactions || []);
        setTotalIncome(result.totalIncome || 0);
        setTotalExpense(result.totalExpense || 0);
      } else {
        console.error("Lỗi fetch stats:", result.error);
        setChartData([]);
        setTransactions([]);
      }
    } catch (error) {
      console.error("Lỗi fetchStats:", error);
    } finally {
      setIsLoading(false);
    }
  }, [user?.uid, activeIndex]);

  // Lắng nghe sự thay đổi tab
  useEffect(() => {
    fetchStats();
  }, [fetchStats]);

  // Xử lý bấm vào giao dịch
  const handleTransactionPress = (item: TransactionType) => {
    router.push({
      pathname: "/(modals)/transactionModal",
      params: {
        id: item.id,
        type: item.type,
        amount: item.amount.toString(),
        category: item.category,
        description: item.description || "",
        walletId: item.walletId,
        date: item.date.toISOString(),
        image: item.image || "",
      },
    });
  };

  // Tính giá trị lớn nhất cho biểu đồ
  const maxValue = Math.max(
    ...chartData.map((item) => item.value),
    1000 // Giá trị tối thiểu để tránh biểu đồ rỗng
  );

  // Tính khoảng cách động dựa trên tab
  const getBarSpacing = () => {
    switch (activeIndex) {
      case 0: // Tuần - ít dữ liệu, khoảng cách rộng
        return 18;
      case 1: // Tháng - nhiều dữ liệu, khoảng cách hẹp
        return 10;
      case 2: // Năm - tùy thuộc số năm
        return 25;
      default:
        return 18;
    }
  };

  // Tính chiều rộng cột dựa trên tab
  const getBarWidth = () => {
    switch (activeIndex) {
      case 0:
        return 14;
      case 1:
        return 10;
      case 2:
        return 16;
      default:
        return 14;
    }
  };

  // Tiêu đề khoảng thời gian
  const getPeriodTitle = () => {
    switch (activeIndex) {
      case 0:
        return "Tuần này";
      case 1:
        return "12 tháng gần nhất";
      case 2:
        return "Theo năm";
      default:
        return "";
    }
  };

  return (
    <ScreenWrapper>
      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <Animated.View
          entering={FadeInDown.delay(100).springify()}
          style={styles.header}
        >
          <Typo size={24} fontWeight="700" color={colors.text}>
            Thống kê
          </Typo>
        </Animated.View>

        {/* Segmented Control */}
        <Animated.View
          entering={FadeInDown.delay(150).springify()}
          style={styles.segmentContainer}
        >
          <SegmentedControl
            values={TABS}
            selectedIndex={activeIndex}
            onChange={(event) =>
              setActiveIndex(event.nativeEvent.selectedSegmentIndex)
            }
            style={styles.segmentedControl}
            backgroundColor={colors.neutral100}
            tintColor={colors.primary}
            fontStyle={{
              color: colors.neutral500,
              fontSize: 14,
            }}
            activeFontStyle={{
              color: colors.white,
              fontSize: 14,
              fontWeight: "600",
            }}
          />
        </Animated.View>

        {/* Summary Cards */}
        <Animated.View
          entering={FadeInDown.delay(200).springify()}
          style={styles.summaryRow}
        >
          <View style={[styles.summaryCard, styles.incomeCard]}>
            <Typo size={12} color={colors.white} style={{ opacity: 0.8 }}>
              Tổng thu
            </Typo>
            <Typo size={18} fontWeight="700" color={colors.white}>
              {isLoading ? "----" : formatCurrency(totalIncome)}
            </Typo>
          </View>
          <View style={[styles.summaryCard, styles.expenseCard]}>
            <Typo size={12} color={colors.white} style={{ opacity: 0.8 }}>
              Tổng chi
            </Typo>
            <Typo size={18} fontWeight="700" color={colors.white}>
              {isLoading ? "----" : formatCurrency(totalExpense)}
            </Typo>
          </View>
        </Animated.View>

        {/* Chart Container */}
        <Animated.View
          entering={FadeInDown.delay(250).springify()}
          style={styles.chartContainer}
        >
          <View style={styles.chartHeader}>
            <Typo size={16} fontWeight="600" color={colors.text}>
              {getPeriodTitle()}
            </Typo>
            <View style={styles.legendContainer}>
              <View style={styles.legendItem}>
                <View style={[styles.legendDot, { backgroundColor: colors.success }]} />
                <Typo size={11} color={colors.neutral400}>
                  Thu nhập
                </Typo>
              </View>
              <View style={styles.legendItem}>
                <View style={[styles.legendDot, { backgroundColor: colors.error }]} />
                <Typo size={11} color={colors.neutral400}>
                  Chi tiêu
                </Typo>
              </View>
            </View>
          </View>

          {isLoading ? (
            <View style={styles.loadingContainer}>
              <ActivityIndicator size="large" color={colors.primary} />
              <Typo size={14} color={colors.neutral400} style={{ marginTop: spacing.md }}>
                Đang tải dữ liệu...
              </Typo>
            </View>
          ) : chartData.length > 0 ? (
            <View style={styles.chartWrapper}>
              <BarChart
                data={chartData}
                barWidth={getBarWidth()}
                spacing={getBarSpacing()}
                roundedTop
                roundedBottom
                hideRules
                xAxisThickness={0}
                yAxisThickness={0}
                yAxisTextStyle={{
                  color: colors.neutral500,
                  fontSize: 10,
                }}
                noOfSections={4}
                maxValue={maxValue * 1.2}
                isAnimated
                animationDuration={500}
                barBorderRadius={4}
                height={verticalScale(180)}
                initialSpacing={10}
                endSpacing={10}
                yAxisLabelPrefix=""
                yAxisLabelSuffix=""
                formatYLabel={(label) => {
                  const num = parseFloat(label);
                  if (num >= 1000000) {
                    return `${(num / 1000000).toFixed(1)}M`;
                  } else if (num >= 1000) {
                    return `${(num / 1000).toFixed(0)}K`;
                  }
                  return label;
                }}
              />
            </View>
          ) : (
            <View style={styles.emptyChart}>
              <Typo size={14} color={colors.neutral400} textAlign="center">
                Chưa có giao dịch trong khoảng thời gian này
              </Typo>
            </View>
          )}
        </Animated.View>

        {/* Transactions List */}
        <Animated.View
          entering={FadeInDown.delay(300).springify()}
          style={styles.transactionsSection}
        >
          <View style={styles.sectionHeader}>
            <Typo size={18} fontWeight="700" color={colors.text}>
              Chi tiết giao dịch
            </Typo>
            <Typo size={13} color={colors.neutral400}>
              {transactions.length} giao dịch
            </Typo>
          </View>

          {isLoading ? (
            <View style={styles.loadingTransactions}>
              <ActivityIndicator size="small" color={colors.primary} />
            </View>
          ) : transactions.length > 0 ? (
            <View style={styles.transactionsList}>
              {transactions.slice(0, 10).map((item, index) => (
                <TransactionItem
                  key={item.id}
                  item={item as TransactionType}
                  index={index}
                  onPress={handleTransactionPress}
                />
              ))}
              {transactions.length > 10 && (
                <Typo
                  size={13}
                  color={colors.neutral400}
                  textAlign="center"
                  style={{ marginTop: spacing.md }}
                >
                  Và {transactions.length - 10} giao dịch khác...
                </Typo>
              )}
            </View>
          ) : (
            <View style={styles.emptyTransactions}>
              <Typo size={14} color={colors.neutral400} textAlign="center">
                Chưa có giao dịch nào
              </Typo>
            </View>
          )}
        </Animated.View>
      </ScrollView>
    </ScreenWrapper>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    padding: spacing.lg,
    paddingBottom: verticalScale(100),
  },
  header: {
    marginBottom: spacing.lg,
  },
  segmentContainer: {
    marginBottom: spacing.lg,
  },
  segmentedControl: {
    height: verticalScale(40),
  },
  summaryRow: {
    flexDirection: "row",
    gap: spacing.md,
    marginBottom: spacing.lg,
  },
  summaryCard: {
    flex: 1,
    padding: spacing.lg,
    borderRadius: radius.xl,
  },
  incomeCard: {
    backgroundColor: colors.success,
  },
  expenseCard: {
    backgroundColor: colors.error,
  },
  chartContainer: {
    backgroundColor: colors.white,
    borderRadius: radius.xl,
    padding: spacing.lg,
    marginBottom: spacing.lg,
    shadowColor: colors.black,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2,
  },
  chartHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: spacing.lg,
  },
  legendContainer: {
    flexDirection: "row",
    gap: spacing.md,
  },
  legendItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.xs,
  },
  legendDot: {
    width: scale(8),
    height: scale(8),
    borderRadius: scale(4),
  },
  chartWrapper: {
    alignItems: "center",
    paddingTop: spacing.sm,
  },
  loadingContainer: {
    height: verticalScale(200),
    justifyContent: "center",
    alignItems: "center",
  },
  emptyChart: {
    height: verticalScale(150),
    justifyContent: "center",
    alignItems: "center",
  },
  transactionsSection: {
    marginTop: spacing.sm,
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: spacing.md,
  },
  transactionsList: {
    gap: spacing.xs,
  },
  loadingTransactions: {
    paddingVertical: spacing.xl,
    alignItems: "center",
  },
  emptyTransactions: {
    paddingVertical: spacing.xl,
    backgroundColor: colors.white,
    borderRadius: radius.xl,
    alignItems: "center",
  },
});

export default Statistics;
