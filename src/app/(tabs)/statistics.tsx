import React from "react";
import { View, StyleSheet, ScrollView } from "react-native";
import ScreenWrapper from "../../../components/ScreenWrapper";
import Typo from "../../../components/Typo";
import { colors, spacing } from "../../../constants/theme";
import { verticalScale } from "../../../utils/styling";
import { ChartBar } from "phosphor-react-native";

const Statistics = () => {
  return (
    <ScreenWrapper>
      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.header}>
          <Typo size={24} fontWeight="700" color={colors.text}>
            Thống kê
          </Typo>
        </View>

        {/* Summary Cards */}
        <View style={styles.summaryRow}>
          <View style={[styles.summaryCard, styles.incomeCard]}>
            <Typo size={12} color={colors.white} style={{ opacity: 0.8 }}>
              Tổng thu
            </Typo>
            <Typo size={18} fontWeight="700" color={colors.white}>
              0 ₫
            </Typo>
          </View>
          <View style={[styles.summaryCard, styles.expenseCard]}>
            <Typo size={12} color={colors.white} style={{ opacity: 0.8 }}>
              Tổng chi
            </Typo>
            <Typo size={18} fontWeight="700" color={colors.white}>
              0 ₫
            </Typo>
          </View>
        </View>

        {/* Empty State for Chart */}
        <View style={styles.chartContainer}>
          <View style={styles.emptyChart}>
            <ChartBar size={60} color={colors.neutral300} weight="thin" />
            <Typo
              size={16}
              fontWeight="600"
              color={colors.neutral500}
              style={styles.emptyTitle}
            >
              Chưa có dữ liệu
            </Typo>
            <Typo size={14} color={colors.neutral400} textAlign="center">
              Thêm giao dịch để xem thống kê chi tiêu
            </Typo>
          </View>
        </View>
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
    marginBottom: spacing.xl,
  },
  summaryRow: {
    flexDirection: "row",
    gap: spacing.md,
    marginBottom: spacing.xl,
  },
  summaryCard: {
    flex: 1,
    padding: spacing.lg,
    borderRadius: 16,
  },
  incomeCard: {
    backgroundColor: colors.success,
  },
  expenseCard: {
    backgroundColor: colors.error,
  },
  chartContainer: {
    backgroundColor: colors.neutral800,
    borderRadius: 16,
    padding: spacing.xl,
    minHeight: verticalScale(300),
  },
  emptyChart: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingVertical: verticalScale(60),
  },
  emptyTitle: {
    marginTop: spacing.md,
    marginBottom: spacing.xs,
  },
});

export default Statistics;
