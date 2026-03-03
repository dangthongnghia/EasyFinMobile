import React, { useMemo } from "react";
import {
  View,
  StyleSheet,
  FlatList,
  TouchableOpacity,
} from "react-native";
import { useRouter } from "expo-router";
import Animated, { FadeInDown } from "react-native-reanimated";
import { Wallet as WalletIcon, Plus } from "phosphor-react-native";
import { where, orderBy } from "firebase/firestore";

import ScreenWrapper from "../../../components/ScreenWrapper";
import Typo from "../../../components/Typo";
import Loading from "../../../components/Loading";
import WalletListItem from "../../../components/WalletListItem";
import { useAuth } from "../../../context/authContext";
import useFetchData from "../../../hooks/useFetchData";
import { colors, spacing, radius } from "../../../constants/theme";
import { scale, verticalScale } from "../../../utils/styling";
import { WalletType, formatCurrency } from "../../../services/walletService";

const Wallet = () => {
  const router = useRouter();
  const { user } = useAuth();

  // Sử dụng useFetchData với real-time listener
  const { data: wallets, loading, error } = useFetchData<WalletType>(
    "wallets",
    user?.uid
      ? [
        where("userId", "==", user.uid),
        orderBy("created", "desc"),
      ]
      : []
  );

  // Tính tổng số dư bằng reduce
  const totalBalance = useMemo(() => {
    return wallets.reduce((total, wallet) => total + (wallet.amount || 0), 0);
  }, [wallets]);

  // Mở modal thêm ví
  const handleAddWallet = () => {
    router.push("/(modals)/walletModal");
  };

  // Mở modal sửa ví - truyền dữ liệu qua params
  const handleEditWallet = (wallet: WalletType) => {
    router.push({
      pathname: "/(modals)/walletModal",
      params: {
        id: wallet.id,
        name: wallet.name,
        image: wallet.image || "",
      },
    });
  };

  // Render từng item ví
  const renderItem = ({ item, index }: { item: WalletType; index: number }) => (
    <WalletListItem
      item={item}
      index={index}
      onPress={handleEditWallet}
    />
  );

  // Header component cho FlatList
  const ListHeader = () => (
    <>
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

      {/* Section Header */}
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
    </>
  );

  // Empty component
  const ListEmpty = () => (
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
  );

  // Loading state
  if (loading) {
    return (
      <ScreenWrapper bg={colors.background}>
        <View style={styles.loadingContainer}>
          <Loading />
        </View>
      </ScreenWrapper>
    );
  }

  // Error state
  if (error) {
    return (
      <ScreenWrapper bg={colors.background}>
        <View style={styles.loadingContainer}>
          <Typo size={14} color={colors.error} textAlign="center">
            {error}
          </Typo>
        </View>
      </ScreenWrapper>
    );
  }

  return (
    <ScreenWrapper bg={colors.background}>
      <FlatList
        data={wallets}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        ListHeaderComponent={ListHeader}
        ListEmptyComponent={ListEmpty}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      />
    </ScreenWrapper>
  );
};

const styles = StyleSheet.create({
  content: {
    padding: spacing.lg,
    paddingBottom: verticalScale(120),
    flexGrow: 1,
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
  // Section Header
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
