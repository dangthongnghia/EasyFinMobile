import React from "react";
import { View, StyleSheet, ScrollView } from "react-native";
import ScreenWrapper from "../../../components/ScreenWrapper";
import Typo from "../../../components/Typo";
import { colors, spacing } from "../../../constants/theme";
import { useAuth } from "../../../context/authContext";
import { verticalScale } from "../../../utils/styling";

const Home = () => {
  const { user } = useAuth();

  return (
    <ScreenWrapper>
      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Typo size={14} color={colors.neutral400}>
              Xin chào,
            </Typo>
            <Typo size={20} fontWeight="700" color={colors.text}>
              {user?.name || "Người dùng"}
            </Typo>
          </View>
        </View>

        {/* Balance Card */}
        <View style={styles.balanceCard}>
          <Typo size={14} color={colors.white} style={{ opacity: 0.8 }}>
            Tổng số dư
          </Typo>
          <Typo size={32} fontWeight="700" color={colors.white}>
            0 ₫
          </Typo>
          <View style={styles.balanceRow}>
            <View style={styles.balanceItem}>
              <Typo size={12} color={colors.white} style={{ opacity: 0.7 }}>
                Thu nhập
              </Typo>
              <Typo size={16} fontWeight="600" color={colors.success}>
                +0 ₫
              </Typo>
            </View>
            <View style={styles.balanceItem}>
              <Typo size={12} color={colors.white} style={{ opacity: 0.7 }}>
                Chi tiêu
              </Typo>
              <Typo size={16} fontWeight="600" color={colors.error}>
                -0 ₫
              </Typo>
            </View>
          </View>
        </View>

        {/* Recent Transactions */}
        <View style={styles.section}>
          <Typo size={18} fontWeight="600" color={colors.text}>
            Giao dịch gần đây
          </Typo>
          <View style={styles.emptyState}>
            <Typo size={14} color={colors.neutral400} textAlign="center">
              Chưa có giao dịch nào.{"\n"}Hãy thêm giao dịch đầu tiên!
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
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: spacing.lg,
  },
  balanceCard: {
    backgroundColor: colors.primaryLight,
    borderRadius: 20,
    padding: spacing.xl,
    marginBottom: spacing.xl,
  },
  balanceRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: spacing.lg,
  },
  balanceItem: {
    flex: 1,
  },
  section: {
    marginBottom: spacing.xl,
  },
  emptyState: {
    backgroundColor: colors.neutral800,
    borderRadius: 12,
    padding: spacing.xl,
    marginTop: spacing.md,
    alignItems: "center",
  },
});

export default Home;
