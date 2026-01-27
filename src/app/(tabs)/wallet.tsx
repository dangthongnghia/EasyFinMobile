import React from "react";
import { View, StyleSheet, ScrollView } from "react-native";
import ScreenWrapper from "../../../components/ScreenWrapper";
import Typo from "../../../components/Typo";
import { colors, spacing } from "../../../constants/theme";
import { verticalScale } from "../../../utils/styling";
import { Wallet as WalletIcon, Plus } from "phosphor-react-native";
import { TouchableOpacity } from "react-native";

const Wallet = () => {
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
            Ví tiền
          </Typo>
          <TouchableOpacity style={styles.addButton}>
            <Plus size={20} color={colors.white} weight="bold" />
          </TouchableOpacity>
        </View>

        {/* Empty State */}
        <View style={styles.emptyState}>
          <WalletIcon size={60} color={colors.neutral300} weight="thin" />
          <Typo
            size={16}
            fontWeight="600"
            color={colors.neutral500}
            style={styles.emptyTitle}
          >
            Chưa có ví nào
          </Typo>
          <Typo size={14} color={colors.neutral400} textAlign="center">
            Tạo ví để bắt đầu quản lý tài chính của bạn
          </Typo>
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
    marginBottom: spacing.xl,
  },
  addButton: {
    backgroundColor: colors.primary,
    width: 40,
    height: 40,
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
  },
  emptyState: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingVertical: verticalScale(100),
  },
  emptyTitle: {
    marginTop: spacing.md,
    marginBottom: spacing.xs,
  },
});

export default Wallet;
