import React, { useState, useEffect, useCallback } from "react";
import {
  View,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
} from "react-native";
import { useRouter } from "expo-router";
import { useFocusEffect } from "@react-navigation/native";
import { Image } from "expo-image";
import Animated, { FadeInDown, FadeInRight } from "react-native-reanimated";
import { Wallet as WalletIcon, Plus, TrendUp, TrendDown } from "phosphor-react-native";

import ScreenWrapper from "../../../components/ScreenWrapper";
import Typo from "../../../components/Typo";
import Loading from "../../../components/Loading";
import { useAuth } from "../../../context/authContext";
import { colors, spacing, radius } from "../../../constants/theme";
import { scale, verticalScale } from "../../../utils/styling";
import {
  getWallets,
  getTotalBalance,
  formatCurrency,
  WalletResponse,
} from "../../../services/walletService";

const Wallet = () => {
  const router = useRouter();
  const { user } = useAuth();
  const [wallets, setWallets] = useState<WalletResponse[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  // Load danh sách ví
  const loadWallets = async () => {
    if (!user?.uid) return;

    try {
      const result = await getWallets(user.uid);
      if (result.success && Array.isArray(result.data)) {
        setWallets(result.data);
      }
    } catch (error) {
      console.error("Error loading wallets:", error);
    } finally {
      setIsLoading(false);
      setRefreshing(false);
    }
  };

  // Load lại khi màn hình được focus
  useFocusEffect(
    useCallback(() => {
      loadWallets();
    }, [user?.uid])
  );

  // Pull to refresh
  const onRefresh = () => {
    setRefreshing(true);
    loadWallets();
  };

  // Tính tổng số dư
  const totalBalance = getTotalBalance(wallets);

  // Mở modal thêm ví
  const handleAddWallet = () => {
    router.push("/(modals)/walletModal");
  };

  // Mở modal sửa ví
  const handleEditWallet = (walletId: string) => {
    router.push({
      pathname: "/(modals)/walletModal",
      params: { walletId },
    });
  };

  // Render từng ví
  const renderWalletItem = (wallet: WalletResponse, index: number) => (
    <Animated.View
      key={wallet.id}
      entering={FadeInRight.delay(index * 100).springify()}
    >
      <TouchableOpacity
        style={styles.walletCard}
        activeOpacity={0.7}
        onPress={() => handleEditWallet(wallet.id)}
      >
        {/* Icon/Ảnh ví */}
        <View style={styles.walletIcon}>
          {wallet.image ? (
            <Image
              source={{ uri: wallet.image }}
              style={styles.walletImage}
              contentFit="cover"
              transition={200}
            />
          ) : (
            <WalletIcon size={scale(28)} color={colors.primary} weight="duotone" />
          )}
        </View>

        {/* Thông tin ví */}
        <View style={styles.walletInfo}>
          <Typo size={16} fontWeight="600" color={colors.text}>
            {wallet.name}
          </Typo>
          <Typo size={20} fontWeight="700" color={colors.primary}>
            {formatCurrency(wallet.amount)}
          </Typo>
        </View>

        {/* Stats nhỏ */}
        <View style={styles.walletStats}>
          <View style={styles.statItem}>
            <TrendUp size={scale(14)} color={colors.success} weight="bold" />
            <Typo size={11} color={colors.neutral400}>
              {formatCurrency(wallet.totalIncome)}
            </Typo>
          </View>
          <View style={styles.statItem}>
            <TrendDown size={scale(14)} color={colors.error} weight="bold" />
            <Typo size={11} color={colors.neutral400}>
              {formatCurrency(wallet.totalExpense)}
            </Typo>
          </View>
        </View>
      </TouchableOpacity>
    </Animated.View>
  );

  if (isLoading) {
    return (
      <ScreenWrapper bg={colors.black}>
        <View style={styles.loadingContainer}>
          <Loading />
        </View>
      </ScreenWrapper>
    );
  }

  return (
    <ScreenWrapper bg={colors.black}>
      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={colors.primary}
            colors={[colors.primary]}
          />
        }
      >
        {/* Total Balance Section */}
        <Animated.View
          entering={FadeInDown.delay(100).springify()}
          style={styles.balanceSection}
        >
          <Typo size={14} color={colors.neutral400}>
            Tổng số dư
          </Typo>
          <Typo size={36} fontWeight="800" color={colors.text}>
            {formatCurrency(totalBalance)}
          </Typo>
        </Animated.View>

        {/* My Wallets Section */}
        <View style={styles.walletsSection}>
          <View style={styles.sectionHeader}>
            <Typo size={18} fontWeight="700" color={colors.text}>
              Ví của tôi
            </Typo>
            <TouchableOpacity
              style={styles.addButton}
              onPress={handleAddWallet}
              activeOpacity={0.7}
            >
              <Plus size={scale(20)} color={colors.white} weight="bold" />
            </TouchableOpacity>
          </View>

          {/* Danh sách ví hoặc Empty State */}
          {wallets.length > 0 ? (
            <View style={styles.walletsList}>
              {wallets.map((wallet, index) => renderWalletItem(wallet, index))}
            </View>
          ) : (
            <Animated.View
              entering={FadeInDown.delay(200).springify()}
              style={styles.emptyState}
            >
              <WalletIcon size={scale(60)} color={colors.neutral600} weight="thin" />
              <Typo
                size={16}
                fontWeight="600"
                color={colors.neutral500}
                style={styles.emptyTitle}
              >
                Chưa có ví nào
              </Typo>
              <Typo size={14} color={colors.neutral400} textAlign="center">
                Nhấn nút + để tạo ví mới{"\n"}và bắt đầu quản lý tài chính
              </Typo>
            </Animated.View>
          )}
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
    paddingBottom: verticalScale(120),
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  // Balance Section
  balanceSection: {
    alignItems: "center",
    paddingVertical: verticalScale(30),
    marginBottom: spacing.lg,
  },
  // Wallets Section
  walletsSection: {
    flex: 1,
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: spacing.lg,
  },
  addButton: {
    backgroundColor: colors.primary,
    width: scale(40),
    height: scale(40),
    borderRadius: radius.lg,
    justifyContent: "center",
    alignItems: "center",
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
  },
  // Wallet List
  walletsList: {
    gap: spacing.md,
  },
  walletCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.neutral800,
    borderRadius: radius.xl,
    padding: spacing.md,
    gap: spacing.md,
  },
  walletIcon: {
    width: scale(56),
    height: scale(56),
    borderRadius: radius.lg,
    backgroundColor: colors.neutral700,
    justifyContent: "center",
    alignItems: "center",
    overflow: "hidden",
  },
  walletImage: {
    width: "100%",
    height: "100%",
  },
  walletInfo: {
    flex: 1,
    gap: spacing.xs,
  },
  walletStats: {
    alignItems: "flex-end",
    gap: spacing.xs,
  },
  statItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: scale(4),
  },
  // Empty State
  emptyState: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingVertical: verticalScale(80),
  },
  emptyTitle: {
    marginTop: spacing.md,
    marginBottom: spacing.xs,
  },
});

export default Wallet;
