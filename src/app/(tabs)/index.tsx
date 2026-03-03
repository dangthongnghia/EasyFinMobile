// src/app/(tabs)/index.tsx
// Trang chủ - Home Screen

import React, { useMemo } from "react";
import { View, StyleSheet, ScrollView, TouchableOpacity } from "react-native";
import { useRouter } from "expo-router";
import Animated, { FadeInDown, FadeInRight } from "react-native-reanimated";
import { MagnifyingGlass, Plus, Receipt, Sparkle } from "phosphor-react-native";
import { where, orderBy, limit } from "firebase/firestore";

import ScreenWrapper from "../../../components/ScreenWrapper";
import Typo from "../../../components/Typo";
import HomeCard from "../../../components/HomeCard";
import TransactionItem, { TransactionType } from "../../../components/TransactionItem";
import Loading from "../../../components/Loading";
import { useAuth } from "../../../context/authContext";
import useFetchData from "../../../hooks/useFetchData";
import { colors, spacing, radius } from "../../../constants/theme";
import { scale, verticalScale } from "../../../utils/styling";
import { WalletType } from "../../../services/walletService";

const Home = () => {
  const router = useRouter();
  const { user } = useAuth();

  // Fetch wallets để tính tổng
  const { data: wallets, loading: walletsLoading } = useFetchData<WalletType>(
    "wallets",
    user?.uid ? [where("userId", "==", user.uid)] : []
  );

  // Fetch giao dịch gần đây (giới hạn 5)
  const { data: transactions, loading: transactionsLoading } =
    useFetchData<TransactionType>(
      "transactions",
      user?.uid
        ? [where("userId", "==", user.uid), orderBy("date", "desc"), limit(5)]
        : []
    );

  // Tính toán tổng số liệu từ wallets
  const stats = useMemo(() => {
    const totalBalance = wallets.reduce((sum, w) => sum + (w.amount || 0), 0);
    const totalIncome = wallets.reduce(
      (sum, w) => sum + (w.totalIncome || 0),
      0
    );
    const totalExpense = wallets.reduce(
      (sum, w) => sum + (w.totalExpense || 0),
      0
    );
    return { totalBalance, totalIncome, totalExpense };
  }, [wallets]);

  // Mở modal thêm giao dịch
  const handleAddTransaction = () => {
    router.push("/(modals)/transactionModal");
  };
  const handleChatWithAI = () => {
    router.push("/(modals)/aiChatModal");
  };

  // Mở chi tiết giao dịch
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

  // Mở modal tìm kiếm
  const handleOpenSearch = () => {
    router.push("/(modals)/searchModal");
  };

  // Mở modal AI Chat
  const handleOpenAIChat = () => {
    router.push("/(modals)/aiChatModal");
  };

  // Loading state
  const isLoading = walletsLoading || transactionsLoading;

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
          <View>
            <Typo size={14} color={colors.neutral400}>
              Xin chào,
            </Typo>
            <Typo size={22} fontWeight="700" color={colors.text}>
              {user?.name || "Người dùng"}
            </Typo>
          </View>
          <View style={styles.headerActions}>
            {/* AI Chat Button */}
            <TouchableOpacity
              style={styles.headerButton}
              activeOpacity={0.7}
              onPress={handleOpenAIChat}
            >
              <Sparkle
                size={scale(22)}
                color={colors.primary}
                weight="fill"
              />
            </TouchableOpacity>
            {/* Search Button */}
            <TouchableOpacity
              style={styles.headerButton}
              activeOpacity={0.7}
              onPress={handleOpenSearch}
            >
              <MagnifyingGlass
                size={scale(22)}
                color={colors.text}
                weight="bold"
              />
            </TouchableOpacity>
          </View>
        </Animated.View>

        {/* Home Card - Stats */}
        <HomeCard
          totalBalance={stats.totalBalance}
          totalIncome={stats.totalIncome}
          totalExpense={stats.totalExpense}
          loading={walletsLoading}
        />

        {/* Recent Transactions */}
        <Animated.View
          entering={FadeInDown.delay(400).springify()}
          style={styles.transactionsSection}
        >
          <View style={styles.sectionHeader}>
            <Typo size={18} fontWeight="700" color={colors.text}>
              Giao dịch gần đây
            </Typo>
            <TouchableOpacity activeOpacity={0.7}>
              <Typo size={14} color={colors.primary}>
                Xem tất cả
              </Typo>
            </TouchableOpacity>
          </View>

          {isLoading ? (
            <View style={styles.loadingContainer}>
              <Loading />
            </View>
          ) : transactions.length > 0 ? (
            <View style={styles.transactionsList}>
              {transactions.map((item, index) => (
                <TransactionItem
                  key={item.id}
                  item={item}
                  index={index}
                  onPress={handleTransactionPress}
                />
              ))}
            </View>
          ) : (
            <View style={styles.emptyState}>
              <Receipt
                size={scale(50)}
                color={colors.neutral600}
                weight="thin"
              />
              <Typo
                size={14}
                color={colors.neutral400}
                textAlign="center"
                style={styles.emptyText}
              >
                Chưa có giao dịch nào.{"\n"}Hãy thêm giao dịch đầu tiên!
              </Typo>
            </View>
          )}
        </Animated.View>
      </ScrollView>

      {/* Floating Action Button */}
      <Animated.View
        entering={FadeInRight.delay(600).springify()}
        style={styles.fabContainer}
      >
        <TouchableOpacity
          style={styles.fab}
          onPress={handleAddTransaction}
          activeOpacity={0.8}
        >
          <Plus size={scale(28)} color={colors.white} weight="bold" />
        </TouchableOpacity>
      </Animated.View>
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
  headerActions: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
  },
  headerButton: {
    width: scale(44),
    height: scale(44),
    borderRadius: radius.lg,
    backgroundColor: colors.white,
    justifyContent: "center",
    alignItems: "center",
    shadowColor: colors.black,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 3,
  },
  transactionsSection: {
    marginTop: spacing.lg,
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: spacing.md,
  },
  transactionsList: {
    gap: spacing.sm,
  },
  loadingContainer: {
    paddingVertical: verticalScale(40),
    alignItems: "center",
  },
  emptyState: {
    alignItems: "center",
    paddingVertical: verticalScale(40),
    backgroundColor: colors.white,
    borderRadius: radius.lg,
    shadowColor: colors.black,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2,
  },
  emptyText: {
    marginTop: spacing.md,
  },
  // Floating Action Button
  fabContainer: {
    position: "absolute",
    bottom: verticalScale(100),
    right: spacing.lg,
    paddingTop: 20,
  },
  fab: {
    width: scale(60),
    height: scale(60),
    borderRadius: scale(30),
    backgroundColor: colors.primary,
    justifyContent: "center",
    alignItems: "center",
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.4,
    shadowRadius: 10,
    elevation: 8,
    paddingTop: 2,
  },
});

export default Home;
